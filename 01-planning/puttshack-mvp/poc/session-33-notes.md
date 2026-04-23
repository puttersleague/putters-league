# Session 33 POC Notes — Web App Deployment + Test 1A Spine Smoke

**Date:** 2026-04-21
**Scope:** Deploy `Code.gs` as a Google Apps Script Web App and execute Test 1A per `poc-plan.md` §4 (POST/GET/direct-edit + latency + error + quota).
**Headline:** **Test 1A FAILS on the GET p95 < 2s threshold.** Median GET latency is ~2.33s and p95 is ~3.05s — both above the 2s bar. All other checks (POST integrity, quota, error shapes) passed. Per `poc-plan.md` §5, **Phase 1 FAIL → Variants A and B are dead; next session commits to Variant C.**

---

## Artifacts

| Item | Value |
|---|---|
| Sheet ID | `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8` |
| Apps Script account | `puttersleagueadmin@gmail.com` (throwaway Gmail) |
| Apps Script file | `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` |
| `SHARED_SECRET` | `plpspoc-apr-26` (rotated from default this session) |
| Active deployment | "POC Test 1A v3" (Version 3 in Apps Script versioning) |
| `/exec` URL | `https://script.google.com/macros/s/AKfycbxqiAxF0AcT3-NXypawDLbkBLX27ZxDwLDlmRcGJq97xodei0Qp8ou5YGQH2x3-HMo3/exec` |
| Deployment settings | Execute as: Me; Who has access: Anyone |

Archived deployments created during diagnosis: "Puttshack POC Test 1A" (v1 — no `doPost` exposed, snapshot pre-dated the POST code), v2 (intermediate). Final testing used v3 only.

---

## What ran

### (a) POST one score — **PASS**

Request:
```
curl -sS -L '<EXEC_URL>' \
  -H 'Content-Type: application/json' \
  -d '{"secret":"plpspoc-apr-26","player_id":"P002","player_name":"Maria Garcia","league_night_id":"LN-20260421","course_id":"1","points":412,"entered_by":"Josh"}'
```
Response:
```
{"ok":true,"submission_id":"0ce6f701-7a6d-4d0d-8f1d-4dafe5da7fa0","points":412}
```
Effect: Scores tab got a new row. Leaderboard re-aggregated on next GET — Maria Garcia rounds_played went 10 → 11, total_points went 5294 → 5706.

### (b) GET leaderboard — **PASS (functionally); FAIL on latency threshold**

Response (abridged):
```
{"ok":true,"leaderboard":[
  {"rank":1,"player_id":"P002","player_name":"Maria Garcia","rounds_played":11,"total_points":5706,"avg_per_round":518.73},
  {"rank":2,"player_id":"P006","player_name":"Sofia Rodriguez","rounds_played":1,"total_points":678,"avg_per_round":678},
  {"rank":"","player_id":"","player_name":"","rounds_played":0,"total_points":528,"avg_per_round":176},
  {"rank":4,"player_id":"P003","player_name":"Wei Chen","rounds_played":1,"total_points":403,"avg_per_round":403},
  {"rank":5,"player_id":"P004","player_name":"Aisha Patel","rounds_played":1,"total_points":222,"avg_per_round":222}
],"fetched_at":"2026-04-21T16:40:13.926Z"}
```
Row with empty `player_id`/`player_name` is the Session 32 Form-edit-response orphan row (3 submissions collapsed, 528 total points) — known issue, deferred to Option B/C fix.

### (c) Direct phone edit — **inconclusive on strict threshold, functionally fast**

Josh edited a `Scores` row `points` cell on the Google Sheets mobile app: `412 → 999` on a Maria Garcia row. Commit time reported as "12:46 ET" (minute precision only). First sampling GET at 12:47:04 ET already reflected the change: `total_points: 5706 → 6293` (delta +587, matches 999 − 412). Subsequent samples at :09, :14, :19, :23 all stable at 6293.

Lag bounded by `(12:47:04 − 12:46:59) = 5s` on the fastest end and `(12:47:04 − 12:46:00) = 64s` on the slowest end. The real floor is the GET latency itself (~2.33s median) since `Leaderboard` is a QUERY that recomputes on every read — edit propagates as soon as the QUERY re-runs, which is the next GET. Without a finer commit timestamp, this check is inconclusive against the strict `<5s` threshold. Qualitatively: the edit was visible on the next sample, within expected GET budget. Strict rubric reading: ambiguous.

Verdict unchanged either way — Test 1A already fails on M1.

### Mobile Sheets app on 4G — qualitative check

Josh: "Sheets mobile app was ok. I do not think it's an ideal surface for onsite Admins on a league night though." This reconfirms Session 31's elimination of the Sheets mobile app as an admin surface on its own merits, independent of Test 1A's latency fail.

---

## Measurements

### M1 / M2 — Latency table (n=10 each; hot path, 1s sleep between calls)

| Operation | n | min (s) | median (s) | p95 (s) | max (s) | notes |
|---|---|---|---|---|---|---|
| GET leaderboard | 10 | 1.90 | 2.33 | 3.05 | 3.06 | **fails < 2s p95** |
| POST score | 10 | 2.09 | 2.41 | 3.02 | 3.02 | all 10 rows landed; no drops/dupes |
| Direct-edit lag | 1 | n/a | TBD | n/a | n/a | awaiting phone test |

Raw GET samples sorted: `1.90, 2.04, 2.09, 2.15, 2.16, 2.49, 2.63, 2.96, 3.05, 3.06`.
Raw POST samples sorted: `2.09, 2.17, 2.22, 2.37, 2.40, 2.42, 2.42, 2.61, 2.91, 3.02`.

### M3 — Error-shape sanity (all return structured JSON, not HTML)

| Input | Expected shape | Actual response |
|---|---|---|
| GET `?secret=wrong-secret` | ok:false error:unauthorized | `{"ok":false,"error":"unauthorized"}` |
| POST body = `not-json-at-all` | ok:false parse error | `{"ok":false,"error":"Unexpected token 'o', \"not-json-at-all\" is not valid JSON"}` |
| POST with `"points":"four hundred"` | ok:false points must be number | `{"ok":false,"error":"points must be a number"}` |
| POST with `"secret":"nope"` | ok:false unauthorized | `{"ok":false,"error":"unauthorized"}` |

All four error cases return valid JSON with the expected `ok:false` shape and descriptive `error` strings. No HTML leaks on error paths.

### M4 — Quota check (10 sequential POSTs)

- Scores tab row count delta after M2 run: **+10** (exactly 10 new rows, one per POST). No silent drops, no duplicates.
- Apps Script Executions tab across Sessions 32+33: 39 executions over 7 days, all status "Completed." No quota-exceeded events, no `Exception: Service invoked too many times`, no HTTP 429s.
- 10 LoadTest players P001–P010 with points 101–110 all visible on leaderboard at rounds_played=1 each.

---

## Rubric application — `poc-plan.md` §4 Test 1A pass thresholds

| Check | Threshold | Result | Pass? |
|---|---|---|---|
| GET p95 latency | < 2s | ~3.05s | ❌ FAIL |
| Direct-edit visible in GET | within 5s | bounded 5–64s (minute-precision commit); functionally next-GET | ⚠️ inconclusive |
| Sequential POSTs (10) | zero quota errors | 0 errors, 10/10 rows | ✅ PASS |
| Mobile Sheet edit on 4G | no visible jank | "ok but not ideal as admin surface" (reconfirms Session 31) | ✅ no jank / ❌ not admin-grade |
| Error shapes | structured JSON on bad secret + malformed body | all 4 structured | ✅ PASS |

---

## Verdict

**Test 1A: FAIL.**

One-line justification: GET p95 latency is ~3.05s (median ~2.33s), which is above the §4 pass threshold of <2s. Even with direct-edit and mobile-jank checks unresolved, the rubric's any-fail rule already closes the verdict.

---

## Next action

**Per `poc-plan.md` §5 rubric — Phase 1 FAIL → Variants A and B are dead. Skip Phase 2. Next session commits to Variant C (Hub Lite + /admin over Supabase).**

Session 34's original scope — "variant survey + advice on approaches not yet considered" — is **still valuable** before committing, since Variant C wasn't the only alternative on the table. Session 35's load test is **cancelled** for the Sheet-Primary spine (Variant C is structurally different; a different load test would be scoped from scratch).

Recommend Session 34 agenda:
1. Confirm Variant C commit (or widen to approaches-not-yet-considered per the Session 31 ask).
2. Retire or revise `03-dev/` artifacts to Variant C spine.
3. Update scope-tracker.xlsx.
4. Close out the six Skinny MVP validation questions.

---

## Findings surfaced

### F1 (2026-04-21): GET p95 latency exceeds 2s budget on hot path

**Observation.** Ten sequential GETs to `/exec?secret=...` with 1s pacing returned latencies of 1.90s, 2.04s, 2.09s, 2.15s, 2.16s, 2.49s, 2.63s, 2.96s, 3.05s, 3.06s. Only one sample cleared the 2s threshold. Not a cold-start artifact — the first sample (1.90s) was the fastest. Apps Script's network path (script.google.com → 302 → script.googleusercontent.com) imposes a floor latency that sits at or above 2s on a warm container. This is the rubric-killing finding for Variants A and B.

**Cost against Variants A and B.** Player-Hub-style GET traffic is the load-bearing read path for Variant A/B (the leaderboard that players refresh during a league night). A 2.33s median read for an anonymous JSON pull is a poor mobile UX for a real-time leaderboard and leaves no headroom for anything (network on 4G, Sheet growth, concurrent writers). Variant C's Supabase-backed read path is sub-500ms by design — structural, not tunable.

### F2 (2026-04-21): Apps Script POST redirect pattern is POST→302→GET, not POST→302→POST

**Observation.** Initial curl POST attempts used `-X POST --post301 --post302 --post303`, which forces POST to be preserved across redirects. Against Apps Script Web Apps that returned HTTP 405 from the `/macros/echo` endpoint after the 302. Removing `-X POST` and the `--post30x` flags (so curl converts POST→GET on the 302 per RFC 7231 browser behavior) returned the expected `{"ok":true,...}` response. Apps Script's pattern: client POSTs, script runs `doPost`, response is stashed at `/echo?user_content_key=<token>`, client is redirected there and retrieves with GET. Any client library that "helpfully" preserves POST on 302 will 405 silently.

**Cost against Variants A and B.** Any programmatic client talking to the Apps Script spine — a Next.js Player Hub, a CI load harness, a partner integration — needs to be written with this quirk documented. Trivial cost for the spec writer, non-trivial for a debugger who has never hit it (cost us ~20 minutes this session).

### F3 (2026-04-21): Apps Script deployment snapshot lag — edits via "Manage deployments" + same-version dropdown silently serve stale code

**Observation.** First curl attempts hit an existing deployment that returned HTTP 405 on POST because its frozen snapshot predated the `doPost` code save. Redeploying via "Manage deployments → edit → Version: New version" was tried and still failed; creating a fully new deployment ("New deployment" → Web app, v3) resolved it only after the POST redirect flag issue (F2) was also fixed, so F3 and F2 were entangled during diagnosis. Confirmed that the v2 deployment _was_ correctly routing POST to `doPost` (Executions tab showed v2 and v3 `doPost` runs completing successfully during the 12:22–12:32 PM window) — the 405s curl saw during v2 tests were caused by F2's redirect-flag bug, not a deployment snapshot problem. Net: F3 applied only to the original (archived) "Puttshack POC Test..." deployment, not to v2/v3.

**Cost against Variants A and B.** Apps Script deployment versioning is a known footgun. Editing code without explicitly re-deploying a new version continues to serve a frozen snapshot. For an MVP where the admin is also the developer, this is a tax on every bug-fix iteration: every `Code.gs` change requires a conscious "Deploy → Manage deployments → Edit → Version: New version → Deploy." Variant C's Next.js + Vercel auto-deploys on git push — structurally doesn't have this failure mode.

---

## Operational artifacts to clean up next session

- Sheets tab has 11 test rows (1 POST from (a) + 10 from M2) written as LoadTest Players P001–P010 + Maria. Run `clearScores()` from Apps Script menu before any real data is entered.
- 3 archived deployments ("Puttshack POC Test...", v2) can be deleted from Manage Deployments — cosmetic only, no functional impact.
- Orphan row from Session 32 Form-edit-response still present on Leaderboard (rank=""). Deferred per Session 32 Option A decision; stays as-is unless Option B is implemented.

# Next Session Prompt — WeLevel track: Phase B execution + Phase 0 kickoff + Q1a Agents

**Paste this into a fresh Claude Code session to start the next WeLevel-track session. Actual session number assigned at wrap-up based on what ran across both tracks.**

> Note: there are two live tracks. This prompt covers the **WeLevel track**. The other live track is the **variant survey + Session 33 verdict reframe** (see `docs/PROJECT-NOTES.md` Planned Future Sessions §36 for variant-survey scope). If Josh wants the variant survey first, use that scope instead — the WeLevel track below is a parallel, independent sequence.

---

This session carries forward Session 36's deferred Phase B (account ownership + git init + smoke test — maps to PROJECT-NOTES Planned Future Sessions §40) and adds the next two WeLevel-track sessions folded together: **Phase 0 kickoff** (AM email send + response capture) and **Q1a WeLevel Agents characterization** (maps to PROJECT-NOTES §41). Net goal: infrastructure accounts consolidated under `puttersleagueadmin@gmail.com`, project git-initialized with baseline commit, PIT smoke-test validated, AM email sent, and a drafted "WeLevel Agents — Capabilities & Guardrails" section ready to append to the Dashboard Reference.

Role: product/engineering generalist with strong Claude Code fluency and GoHighLevel / LeadConnector familiarity. Mix of Josh-at-keyboard live work (accounts, git, smoke test) + async Claude work (read voice-ai.json, draft Agents section, wait on AM response).

CONTEXT

Read `docs/PROJECT-NOTES.md` for full project context — especially **Session 36 entry (last committed, Apr 22)** and Session 35 entry (Apr 22). Note: Session 36 delivered all Phase A async work (deliverable review + open-items closure + new docs); Phase B was deferred at Josh's request. Session 36 also surfaced the multi-ticket onboarding gap and landed it as `docs/Data-Flow-S1.md` §1.5.

After reading context docs and notes in this prompt, please provide me with a brief explanation  in plain language of what we are trying to accomplish in this session.

Read these deliverables for current state:

1. `docs/Infrastructure-Overview.md` — §3 Account Ownership tables (current state + target state + setup checklist) is the execution roadmap for Phase B tasks B1–B6.
2. `marketing/WeLevel-PL-Setup-Spec.md` rev 2+ — now has §0 "Answering review questions" (floor-vs-full S1 config), §11 with Session 36 resolution lines, Workflow A multi-ticket branching in §5.1, Workflow C verification note in §5.3.
3. `marketing/WeLevel-Tech-Integration-Guide.md` rev 2+ — now has §0 Apps Script durability answer with 8 mitigations to wire in Session 43, new §3.1 Fever landing.
4. `marketing/WeLevel-GHL-Appointments-Overview.md` — with §0 Player UX.
5. `marketing/WeLevel-NPS-Brief.md`.
6. `docs/Data-Flow-S1.md` — §0 N-emails answer + §1 pipe + §1.5 multi-ticket + §2 Supabase vs Sheets effort.
7. `marketing/welevel-am-phase0-email-draft.md` — ready to send.
8. `03-dev/scripts/ghl-admin/README.md` — smoke-test scaffold + PIT generation steps.

YOUR TASKS

## Phase B — Account ownership + git init + smoke test (from Session 36)


1. **Workspace decision (B1).** Confirm whether `puttersleagueadmin@gmail.com` stays a regular Gmail or upgrades to Google Workspace on `puttersleague.com` ($7/user/mo). Default recommendation: stay on regular Gmail for S1 (no team handoff yet); revisit post-pilot.
JS NOTE - confirmed to stay on regular Gmail for S1

2. **GoDaddy state verification (B2).** Josh logs into GoDaddy and reports verbatim: account holder email, billing email, exact A + CNAME records on `puttersleague.com`. Capture into `docs/Infrastructure-Overview.md` §3 current-state table.
JS NOTE - I do not have access to the GoDaddy account.
3. **GitHub Organization creation (B3).** Josh signs in as `puttersleagueadmin@gmail.com` at https://github.com/account/organizations/new — create `puttersleague` (verify handle availability; fallback `putters-league`). Free tier, public repos OK for S1. Capture org URL + handle.

4. **Vercel team creation (B4).** Josh creates Vercel team "Putters League" under `puttersleagueadmin@gmail.com`; connect to the GitHub org from B3. Free Hobby tier. Capture team URL + slug.

5. **Sheet / Form / Apps Script ownership verification (B5).** Josh opens Google Drive as `puttersleagueadmin@gmail.com`; checks owner of POC Sheet + Form + Apps Script project. If owned by a throwaway Gmail (per Session 30+ notes), transfer ownership. Apps Script Script Properties travel with the project. Capture ownership state.
JS Note: clarification. I own the 'puttersleagueadmin@gmail.com` and the POC Sheet + Form + Apps Script project. The gmail account is not share and is 2FA to me only.

6. **Update `docs/Infrastructure-Overview.md` §3 in place (B6).** Fill in verified/created values from B2–B5 into both tables (current-state + target-state). Check off items in the setup checklist as they land. Preserve structure.

7. **Git init + baseline commit + push (B7).** Run this single compound command to init + write `.gitignore`:

   ```bash
   cd /Users/joshsearcy/Documents/Work/projects/putters-league && git init -b main && cat > .gitignore <<'EOF'
   # macOS
   .DS_Store

   # Environment & secrets
   .env
   .env.*
   !.env.example
   *.key
   *.pem
   *.p12

   # Dependencies
   node_modules/

   # Build outputs
   dist/
   build/
   .next/
   out/
   .vercel/

   # Logs
   *.log
   npm-debug.log*
   yarn-debug.log*
   yarn-error.log*

   # IDE
   .vscode/
   .idea/
   *.swp
   *.swo

   # OS
   Thumbs.db

   # Claude Code local state (project-level)
   .claude/settings.local.json
   EOF
   ```

   Then add the remote (adjust `puttersleague` to actual org handle from B3 if different), stage, baseline-commit, and push:

   ```bash
   git -C /Users/joshsearcy/Documents/Work/projects/putters-league remote add origin git@github.com:puttersleague/putters-league.git
   git -C /Users/joshsearcy/Documents/Work/projects/putters-league add -A
   git -C /Users/joshsearcy/Documents/Work/projects/putters-league commit -m "baseline: initial commit of Putters League project state"
   git -C /Users/joshsearcy/Documents/Work/projects/putters-league push -u origin main
   ```

   No `--force`, no `--no-verify`. If the push fails on handle mismatch: `git remote set-url origin ...` and retry.

8. **Q4 smoke-test run (B8).** Josh generates a Private Integration Token in WeLevel (Settings → Integrations → Private Integrations → Create) with these scopes:
   - `contacts.readonly`, `contacts.write`
   - `locations/customFields.readonly`, `locations/customFields.write`
   - `opportunities.readonly`, `opportunities.write`
   - `workflows.readonly`
   - `conversations.readonly`

   Populate `03-dev/scripts/ghl-admin/.env.local` from `.env.example`. Run:
   ```
   cd /Users/joshsearcy/Documents/Work/projects/putters-league/03-dev/scripts/ghl-admin
   node --env-file=.env.local ghl-smoke-test.mjs
   ```
   Expected: prints "OK: authenticated against location QAn1gatCY9viCg3VGEwD", total 44 contacts, first 5 contact names/emails/tags. On failure: diagnose (401 = bad PIT; 403 = missing scope; 422 = malformed query; network = DNS/proxy) and fix before moving on.

## Phase 0 kickoff — AM email + response capture

9. **Send the Phase 0 AM email.** Josh copies `marketing/welevel-am-phase0-email-draft.md` into his email client, edits the salutation if an AM first name is known, and sends. The email asks five SLA-tone questions: surface operation split, A2P 10DLC status + per-message cost, Community feature license/toggle, Voice AI per-minute rate, data-export/retention/portability guarantees.

10. **Capture the AM response** (as an async task; may not resolve within-session). When the reply arrives:
    - Append a "Capabilities & Contractual Scope" section to `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md` with the AM's answers verbatim (or paraphrased where appropriate).
    - Update `docs/Infrastructure-Overview.md` §5 Cost Envelope with the confirmed SMS per-message rate (A2P) and Voice AI per-minute rate.
    - Resolve the Community feature row in `WeLevel-Dashboard-Reference.md`.
    - Flag any follow-up questions for a second AM exchange.

## Q1a — WeLevel Agents characterization

11. **Read `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/voice-ai.json`** (~115KB OpenAPI spec). Summarize: agent resource model, configuration endpoints, supported call-handling primitives (greeting, FAQ, handoff, recording, transcription), guardrails (blocked topics, escalation triggers, per-minute limits), and how the API surfaces calls + transcripts back to the platform.

12. **Draft "WeLevel Agents — Capabilities & Guardrails" section** to append to `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`. Cover four agent types per PROJECT-NOTES §41: **Voice AI** (our 805-PUTT-OFF inbound FAQ), **Conversation AI** (inbound SMS/email reply drafting), **Workflow AI** (draft-assist inside conversations inbox), **Marketing AI** (content auto-generate — pilot = OFF, documented for continuity). Per agent: capabilities, where it lives in the UI, config knobs, guardrails (where we must set filters, escalation rules, blocked topics), per-minute or per-message cost signal if known, pilot enable/disable recommendation.

13. **Confirm pilot AI agent scope with Josh.** Default: inbound Voice AI FAQ + Workflow AI draft-assist ON; Conversation AI outbound + Marketing AI autogenerate OFF. Present as a three-column table (agent | pilot state | rationale).

## Build-time prerequisites for Session 42

14. **Run the two build-time risk tests flagged in Session 36 Setup Spec review** (optional; can defer to Session 42 start):
    - **Workflow A `pl_source` branch timing** (§5.1 risk note): create a test contact via API with `pl_source` set at create time; observe whether Workflow A's branch step reads the correct value. If the race is real (branch sees empty `pl_source`), update Workflow A spec to use "Custom Field Changed: `pl_source`" trigger instead of Contact Created.
    - **Workflow C "Custom Field Changed" trigger verification** (§5.3 risk note): create a stub workflow with trigger "Custom Field Changed: `pl_last_league_night`"; PUT a date value on a test contact via API; observe whether the workflow fires. If it does not, fall back to a time-based workflow scheduled from Apps Script (e.g., schedule a one-off run at `now + 2h` via the GHL API after each finalized score).

## Session wrap

15. When Josh says "Summarize this session," update `docs/PROJECT-NOTES.md` with a new session entry matching the Session 36 entry format — assign the next unused session number based on what actually ran across both tracks. Then regenerate `docs/next-session-prompt.md` for the **next** WeLevel-track session:
    - If Phase 0 closed fully (AM replied + dashboard reference updated): next session = **Q3 execution — WeLevel PL setup build** (scope maps to PROJECT-NOTES §42). Requires Session 36's recommended amendments committed (NPS field promotion if NPS goes S1; Appointments-based Workflow B; multi-ticket branching in Workflow A).
    - If Phase 0 still open (no AM reply): next session = continuation of Phase 0 + Q1a, same scope.

CONSTRAINTS

- **Do NOT start configuring WeLevel yet** (custom fields, pipeline, workflows, AI agents). That's Session 42 and depends on Session 41 Phase 0 closure. This session is accounts + smoke-test + AM email + Agents characterization only.
- **Do NOT start the variant survey** (that's the other track's Session 36). If Josh wants that instead, abandon this prompt and use the variant-survey scope from PROJECT-NOTES §36.
- **No destructive git operations** on the project. `git init` + baseline commit + push is the only mutation. No rebases, no force pushes.
- **No account deletions / transfers** without explicit Josh approval per action.
- **Respect the Supabase-vs-Sheets ambiguity** — Agreed Decisions entries at lines 78–79 still reference Supabase as system of record; formal reconciliation is Session 38 after variant survey.
- Do not touch `03-dev/migrations/`, `03-dev/scaffold-plan.md`, `03-dev/runbook-external-setup.md`, or any Session 35/36 committed specs unless explicitly directed.
- Do not invent answers to the AM email questions — wait for the actual reply, or mark items "⏳ awaiting AM response" in docs.

OUTPUT FORMAT

- Account URLs + handles (tasks B2–B5): updated in `docs/Infrastructure-Overview.md` §3 in place
- Git init output (task B7): raw stdout for each of the 4 commands + final `git log --oneline` + `git remote -v`
- Smoke-test result (task B8): raw stdout + any diagnosis
- AM email send confirmation (task 9): Josh confirms sent; timestamp noted in session entry
- Agents characterization section (tasks 11–13): drafted as a new section in `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`
- Pilot scope table (task 13): shown in chat; Josh acks or adjusts
- Build-time test results (task 14): chat output + update to Setup Spec §5.1/§5.3 notes based on findings

SESSION MANAGEMENT

When Josh says "Summarize this session," update `docs/PROJECT-NOTES.md` with a new session entry (Session 36 entry format), assign the next unused session number, and regenerate `docs/next-session-prompt.md` per task 15. Update "Last Updated" in-place; demote previous to "Prior update" / "Earlier update" as appropriate.

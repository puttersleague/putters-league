# The Demo Spine, in Plain Language

A stakeholder-facing walkthrough of the working demo you can show Amanda, Bryan, and Puttshack. Use this as a script for live walk-throughs, a handout, or an email body. Adapt freely.

---

## What you are looking at

A working version of the league scoring system, built from tools you already know. Five pieces do the work. Each one is replaceable without rebuilding the others.

## The five pieces

**1. The score entry form.** A Google Form. On league night, your admins open it on a phone, tap the player, the course, and the score, then submit. Google sign-in records which admin entered each score, so every row has an audit trail.

**2. The form trigger.** A piece of Google Apps Script code that watches the form. Every time an admin submits, the trigger stamps the entry with a time and a submission ID, then writes it to the database. This runs in under two seconds per submission.

**3. The database.** A Google Sheet with two tabs. The "Scores" tab stores every submission as a row. The "Leaderboard" tab adds them up automatically: total points per player, rounds played, average per round, sorted from first to last. Any change to the Scores tab flows through to the Leaderboard tab without human intervention.

**4. The public leaderboard page.** A web page at leaderboard-web-chi.vercel.app. It reads the Sheet every 60 seconds and displays the standings. Anyone with the link can watch it update during the event. This is the page you would embed on puttersleague.com or put on a TV at the venue.

**5. The programmable endpoint.** A URL that accepts score submissions from other software. You do not need this for the admin workflow today. It is the bridge that future apps, such as a player-facing mobile app or a Fever data import, will use to send scores in without a person filling out a form.

## What the load test proved

- **10 scores submitted in sequence.** All 10 landed correctly. Zero dropped, zero duplicated.
- **10 leaderboard page loads.** All 10 returned accurate data. Median response was 2.33 seconds.
- **Bad data handling.** Four separate error scenarios (wrong password, malformed request, non-numeric score, invalid secret). All four returned clean error responses instead of crashing.
- **Google quota usage.** 39 operations over seven days. Zero rate-limit errors.

## What to say to stakeholders

The system works end-to-end today. A score entered on a phone appears on the public leaderboard within a minute. The full flow of "admin enters score, player sees it on the leaderboard, total updates automatically" runs on real infrastructure you can hit from any browser.

This is a four-week season learning vehicle, not the final product. It is not built to run three venues at the same time or to let players enter their own scores through an app. Those upgrades come after we run a real season and confirm the format with paying players. The pieces swap out one at a time when we are ready, so upgrading the database, the form, or the public page does not require rebuilding the others.

## Expected questions and short answers

**Q: How fast does the leaderboard update after a score?**
Within about a minute. The page refreshes its data every 60 seconds.

**Q: Can two admins enter scores at the same time?**
Yes. Form submissions are written one at a time on Google's side, so two phones submitting at the same moment both land cleanly.

**Q: What happens if Google is down?**
The Form, the Sheet, and the leaderboard all rely on Google. If Google goes down, all three stop. This is a known limit of the MVP. Puttshack's in-venue scoreboards show scores regardless, so the event keeps running.

**Q: Can anyone submit a score?**
No. The form requires Google sign-in and captures the submitter's email. Only admins share the URL.

**Q: What scales first when we grow?**
The public leaderboard page. Once we add a second venue or need sub-second updates, we move the database off the Sheet and onto Supabase. The form and the admin workflow can stay the same during that swap.

---

Source: Putters League Puttshack MVP, Session 33 load test, April 21, 2026.

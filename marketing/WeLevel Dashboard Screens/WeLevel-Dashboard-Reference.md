# WeLevel Dashboard Reference

**Created:** April 5, 2026
**Source:** Screenshots of WeLevel dashboard at app.welevel.net (PL account, Location ID: QAn1gatCY9viCg3VGEwD)
**Screenshots stored:** `WeLevel Dashboard Screens/` (15 screenshots)

---

## Platform

WeLevel is built on **LeadConnector**, a white-label of **GoHighLevel (GHL)**. This is significant for integration planning:
- GoHighLevel has a well-documented REST API
- Supports webhooks, Zapier, Make, and custom API integrations
- 1,282 marketplace apps available for extending functionality
- LeadConnector mobile app available on iOS and Android (CRM management, not player-facing)

---

## Business Profile

| Field | Value |
|---|---|
| Business Name | Putters League |
| Legal Name | Putters League LLC |
| Address | 3187 Andrews Court, Atlanta, 30305, Georgia |
| Email | bryanworldwide@gmail.com |
| Phone | +1 404-587-4865 |
| Location ID | QAn1gatCY9viCg3VGEwD |
| Time Zone | GMT-04:00 America/New_York (EDT) |

---

## Section-by-Section Status

### Contacts
- **44 contacts** as of Apr 5, 2026
- Known contacts: Josh Searcy, Sam Krause (sam@usgolf.biz), Colton Watson (bobbleheadcotton...), Veronica, and others
- Mix of real contacts and guest visitors
- Some tagged "from Instagram" — organic social leads
- Page 1 of 3 (20 per page)
- Fields visible: Contact name, Phone, Email, Business name, Created (EDT), Last activity, Tags

### Opportunities
- **Direct Sales Pipeline** configured
- 4 stages: Positive Response, Proposal Sent, Consult, Scheduled Intro Call
- All stages at 0 opportunities, $0.00
- Pipeline exists but not actively used

### Payments
- **Stripe connected** (green checkmark on setup page)
- Full payment infrastructure available: Invoices, Subscriptions, Payment Links, Products, Coupons, Gift Cards, Transactions
- Integrations tab available
- No invoices generated yet

### AI Agents
- **Not yet configured**
- Tabs available: Getting Started, Agent Studio, Voice AI, Conversation AI, Knowledge Base, Content AI, Agent Logs
- Voice AI and Conversation AI both available
- Setup wizard: Create Voice Agent → Test & Talk → Assign Phone Number & Go Live
- This is where the 805-PUTT-OFF phone agent would be configured

### Marketing
- **Social Planner** available
- Tabs: Planner, Content, Comments, Statistics, Social Listening, Settings
- Social accounts connected (icons visible for multiple platforms)
- Date range set Nov 2025 - May 2026
- No scheduled posts visible
- Also available: Emails, Trigger Links, Brand Boards, Ad Manager

### Automation
- **5 workflows** created (all Jan 8, 2026):
  1. AUBREY | WELEVEL AUTOMATIONS
  2. Back Ops
  3. Customer Experience
  4. Marketing
  5. Sales
- These are WeLevel's standard automation templates, not PL-customized
- "Build using AI" option available for creating new workflows
- Global Workflow Settings accessible

### Sites / Funnels
- **3 funnels:**
  1. A2P 10DLC Compliance (1 funnel, Jan 6, 2026)
  2. Generic Automation (1 funnel, Jan 6, 2026)
  3. **Putters League** (3 steps, Feb 1, 2026)
- Also available: Websites, Stores, Webinars, Blogs, Forms, Surveys, Chat Widget
- The PL funnel is likely the current puttersleague.com lead capture flow

### Media Storage
- Brand assets uploaded: PL logo, mini golf action photos, putting images, target/bullseye graphics, Southern-themed graphic, video file
- Mix of marketing and social media assets
- 3 folders configured

### Reputation
- **Setup incomplete**
- Google Business Profile not connected
- Reviews AI not configured
- Review widget not created
- 0 reviews received, 0 invites sent
- Review link set to Facebook
- Competitor Analysis tab available

### Reporting
- Available report types: Custom Reports, Google Ads, Facebook Ads Report, Attribution Report, Call Report, Agent Report, Appointment Report, Local Marketing Audit
- Custom reports support multi-page, scheduled delivery, and insights
- Dashboards available for real-time metrics
- Not yet configured with data

### App Marketplace
- **1,282 apps** available
- Featured/visible: CloseBot (lead qualification), Canva, Kixie PowerCall & SMS, Zoom for Workflows, WhatsApp ChatBot, Appointwise
- Filterable by Collections, Categories, App Contains, Business Niche, Built By, Pricing
- "Installed Apps" tab available (not shown what's installed)

### Mobile App
- **LeadConnector** mobile app
- Available on iOS App Store and Google Play Store
- CRM management app for conversations across Google My Business, Facebook, Instagram, Messages
- "Invite users to download app" feature available
- Not a player-facing app — this is for PL admin/staff to manage CRM on the go

### WeLevel GPT
- Sales enablement AI "by Andy Skuot"
- Prompts: "I need help selling to a client", "Create a short pitch for WeLevel", "How can WeLevel help my client grow?", "Write an email to a client for me"
- WeLevel's internal sales tool, not PL-specific
- Has projects: Art Analysis, Photography Instructor, Baby Gates Prep, etc. (WeLevel's other clients)

---

## Integration Implications for PL

### WeLevel → PL (Player Data)
GoHighLevel's API supports:
- **Webhooks:** Can trigger on contact creation, opportunity stage change, form submission, etc. A new league enrollment contact in WeLevel can automatically push to PL's Supabase.
- **REST API:** Full CRUD on contacts, opportunities, custom fields. PL backend can poll or pull data.
- **Zapier/Make:** If direct API integration is too heavy for pilot, middleware can bridge WeLevel → Supabase.
- **Custom fields:** GHL supports custom contact fields. League-specific data (enrollment count, group size, preferred partners) can be stored and passed.

### Payments (Fallback)
Stripe is already connected in WeLevel. If Fever's payment processing doesn't confirm:
- WeLevel can handle league enrollment payments directly via Stripe
- Payment links, invoices, and subscriptions are all available
- Products and coupons can be configured for league pricing ($75/4-week league)

### Automation (Post-Purchase Flow)
The existing workflow templates can be customized for:
- Post-purchase email with group setup link
- Pre-event reminders (48hrs, 24hrs before league night)
- Re-enrollment campaigns at end of league season
- Walk-up follow-up (visited website but didn't register)

### Funnels (Registration)
The existing "Putters League" funnel (3 steps) could be extended to:
- League registration landing page
- Payment collection (via connected Stripe)
- Group setup / partner invitation flow
- This could serve as the pilot registration path if Fever isn't ready

### AI Agents (805-PUTT-OFF)
Voice AI and Conversation AI are available but not configured. WeLevel's deliverable under "unlimited services":
- Inbound call handling at 805-PUTT-OFF
- FAQ answering about leagues, schedules, venues
- Lead capture from callers
- Could also power a chatbot on puttersleague.com

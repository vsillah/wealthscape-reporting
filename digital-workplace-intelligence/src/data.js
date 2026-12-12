// Joonta — data for the Digital Workplace prototype.
//
// Shapes follow .claude/skills/value-stack-discovery/data-schema.md where one exists
// (MARKET_SIGNALS, CUSTOMER_PAINS, OUTCOMES, JOB_MAP, RECOMMENDATIONS), plus additions
// for the workday, the tools, the wave planner and the scorecard.
//
// EVIDENCE RULES FOR THIS FILE
// - ROLE_SCOPE and MARKET_SIGNALS are public, dated claims with a link and a stated scope.
// - CUSTOMER_PAINS are hypotheses. Nobody at BCG was interviewed.
// - OUTCOMES imp/sat values are directional estimates, not survey results.
// - WORKDAY, GROUPS, CAPABILITIES and everything under TOOLS are sample data.
//   Agents, rooms, the case and the incident are invented for illustration.
// - CAPABILITY_MATRIX and BUILD_BUY are intentionally omitted: rating BCG's current
//   stack would need internal data this outside-in view does not have.

export const AUTHOR = {
  name: "Vambah Sillah",
  date: "December 2026",
  disclaimer:
    "An outside-in prototype prepared for discussion. It uses public sources and clearly marked estimates and sample data, with no access to BCG internal data. It is not affiliated with or endorsed by BCG.",
};

export const SOURCES = {
  posting: {
    label: "BCG job posting, Global IT Executive Director, Digital Workplace Solutions",
    date: "viewed 4 Dec 2026",
    url: "https://www.linkedin.com/jobs/view/4479174683/",
    kind: "BCG job posting",
  },
  clientZero: {
    label: "BCG, “BCG as client zero”",
    date: "11 Nov 2026",
    url: "https://www.bcg.com/publications/2026/bcg-ai-transformation-client-zero",
    kind: "BCG publication",
  },
  aiAtWork: {
    label: "BCG, “AI at Work 2026”",
    date: "3 Jun 2026",
    url: "https://www.bcg.com/publications/2026/ai-at-work-why-strategy-matters-more-than-tools",
    kind: "BCG research",
  },
  cio: {
    label: "CIO, interview with BCG CIO Merim Becirovic",
    date: "18 Nov 2026",
    url: "https://www.cio.com/article/4248115/how-bcg-turns-client-innovation-into-enterprise-ai.html",
    kind: "Press interview",
  },
};

// The six areas this prototype covers. The first four are the portfolios named in the
// posting; the last two are responsibilities the posting assigns across them.
export const AREAS = {
  collab:    { name: "Digital Collaboration",           short: "Collaboration", tone: "c1" },
  personal:  { name: "Personal Productivity & devices", short: "Devices",       tone: "c2" },
  workplace: { name: "Workplace Technology & rooms",    short: "Rooms & network", tone: "c3" },
  events:    { name: "Meetings & Events",               short: "Meetings",      tone: "c4" },
  ops:       { name: "Service operations & resilience", short: "Service ops",   tone: "c5" },
  econ:      { name: "Cost to serve & investment",      short: "Economics",     tone: "c6" },
};

// What the role covers, paraphrased from the public posting (scope: this role).
export const ROLE_SCOPE = {
  source: "posting",
  quote: "balancing employee experience, productivity, resilience and cost-to-serve",
  quoteContext: "How the posting describes the role’s investment decisions",
  items: [
    { area: "collab",    body: "Collaboration platforms, meeting technologies, team productivity tools and GenAI capabilities." },
    { area: "personal",  body: "End-to-end device strategy across laptops and mobile." },
    { area: "workplace", body: "Office connectivity, hybrid meeting rooms and workplace infrastructure." },
    { area: "events",    body: "Virtual and in-person meeting experiences and the platforms behind firm events." },
    { area: "ops",       body: "Service quality, operational resilience, reliability and device integrity." },
    { area: "econ",      body: "Portfolio investment decisions, performance and cost to serve." },
  ],
};

const SCOPE_BCG = "BCG firmwide";
const SCOPE_SURVEY = "Survey of about 12,000 employees across companies, not BCG-specific";

// Public signals on one lever, AI at work. Each stat is taken from its source.
export const MARKET_SIGNALS = [
  { tag: "Usage is high", stat: "90%+", unit: "of BCGers use AI",
    body: "By early 2026 more than 90% of BCGers were using AI and roughly 60% used it habitually.",
    source: "clientZero", scope: SCOPE_BCG },
  { tag: "Building outpaced reuse", stat: "45,000", unit: "custom GPTs",
    body: "More than 11,000 people built about 45,000 custom GPTs. BCG notes these were not 45,000 durable applications and names duplicate, hard-to-reuse solutions as a challenge.",
    source: "clientZero", scope: SCOPE_BCG },
  { tag: "People are the constraint", stat: "70 / 30", unit: "people vs technology",
    body: "BCG’s CIO puts adoption and changing how people work at about 70% of a transformation, against 30% for technology and models.",
    source: "cio", scope: "Statement by BCG’s CIO" },
  { tag: "A platform exists", stat: "100+", unit: "use cases on Genie",
    body: "BCG Genie, the internal platform for building and governing agents, runs more than 100 use cases from HR to tech support.",
    source: "cio", scope: SCOPE_BCG },
  { tag: "Saved time goes unguided", stat: "66%", unit: "get little or no guidance",
    body: "Two thirds of frontline employees get limited or no guidance on what to do with the time AI saves them.",
    source: "aiAtWork", scope: SCOPE_SURVEY },
  { tag: "Measure value", stat: "8 hrs", unit: "saved per week",
    body: "42% of regular frontline AI users say AI saves them about eight hours a week. The study’s second imperative for CEOs is to measure value, not adoption.",
    source: "aiAtWork", scope: SCOPE_SURVEY },
];

// Hypotheses to test in the first 30 days. No BCG employee was interviewed for these.
export const CUSTOMER_PAINS = [
  { pain: "Friction shows up where the workday crosses teams: a device issue becomes a support issue, a room fault becomes a client moment.", test: "Follow one working week with three case teams" },
  { pain: "A tech problem during client work pulls a person out of the task and into a separate support channel.", test: "Ticket data and time-to-resume sampling" },
  { pain: "Room faults are found when the meeting starts, when they could be found an hour earlier.", test: "Room telemetry and start-delay sampling" },
  { pain: "Joining a case mid-stream means reconstructing context from threads, decks and people’s memory.", test: "Shadow two mid-case joiners" },
  { pain: "With thousands of AI tools published, finding a trusted one takes longer than building a new one.", test: "Search logs and interviews with builders" },
  { pain: "Leaders can see usage and spend separately, and have a harder time seeing experience and cost to serve side by side.", test: "Review of current reporting with portfolio leads" },
];

// The eight steps of a working week on a case.
export const JOB_MAP = [
  { n: 1, step: "Plan",      goal: "Agree the week’s work and who does what" },
  { n: 2, step: "Find",      goal: "Locate people, prior work and trusted tools" },
  { n: 3, step: "Set up",    goal: "Get the device, access and room ready" },
  { n: 4, step: "Check",     goal: "Confirm everything works before a client moment" },
  { n: 5, step: "Do",        goal: "Meet, co-create and produce the deliverable" },
  { n: 6, step: "Track",     goal: "See what is slowing the team down and what it costs" },
  { n: 7, step: "Fix",       goal: "Resolve a problem and get back to the task" },
  { n: 8, step: "Close out", goal: "Capture decisions, hand off and reuse what was learned" },
];

// imp / sat on a 0–10 scale. DIRECTIONAL ESTIMATES, to be replaced by a BCGer survey.
export const OUTCOMES = [
  { n: 1,  area: "collab",    step: 2, imp: 8.9, sat: 3.3, text: "Minimize the time it takes to find a trusted AI tool or agent for the task at hand" },
  { n: 2,  area: "collab",    step: 2, imp: 8.6, sat: 3.0, text: "Minimize the likelihood of rebuilding a tool a colleague has already built" },
  { n: 3,  area: "collab",    step: 1, imp: 9.2, sat: 4.0, text: "Minimize the time it takes to bring a new team member up to speed on case context" },
  { n: 4,  area: "collab",    step: 5, imp: 8.0, sat: 5.0, text: "Minimize the number of tools needed to co-create a client deliverable" },
  { n: 5,  area: "collab",    step: 8, imp: 9.4, sat: 2.5, text: "Increase the share of AI-saved time that goes back into client value" },
  { n: 6,  area: "personal",  step: 3, imp: 8.2, sat: 4.5, text: "Minimize the working time lost when a laptop is replaced or refreshed" },
  { n: 7,  area: "personal",  step: 3, imp: 8.8, sat: 4.0, text: "Minimize the time it takes to get secure access to case tools on day one" },
  { n: 8,  area: "personal",  step: 5, imp: 8.4, sat: 4.2, text: "Minimize the effort to do real work from a phone while traveling" },
  { n: 9,  area: "workplace", step: 4, imp: 8.7, sat: 5.5, text: "Minimize the time it takes to start a hybrid meeting in any office room" },
  { n: 10, area: "workplace", step: 5, imp: 9.3, sat: 6.5, text: "Minimize the likelihood that connectivity fails during a client session" },
  { n: 11, area: "ops",       step: 7, imp: 9.0, sat: 3.8, text: "Minimize the time it takes to fix a tech problem without leaving the task" },
  { n: 12, area: "events",    step: 1, imp: 8.5, sat: 4.4, text: "Minimize the effort to set up a client workshop across locations" },
  { n: 13, area: "events",    step: 8, imp: 9.1, sat: 3.6, text: "Minimize the time it takes to turn a meeting into decisions and owners" },
  { n: 14, area: "events",    step: 5, imp: 8.3, sat: 4.8, text: "Minimize the likelihood that remote participants are left out of a hybrid event" },
  { n: 15, area: "econ",      step: 6, imp: 9.0, sat: 2.8, text: "Minimize the time it takes leaders to see which tools create value" },
  { n: 16, area: "collab",    step: 4, imp: 9.3, sat: 4.3, text: "Increase confidence that an AI agent’s output can be trusted before it is used" },
  { n: 17, area: "ops",       step: 7, imp: 9.2, sat: 5.2, text: "Minimize the time it takes to restore service after an incident" },
  { n: 18, area: "ops",       step: 6, imp: 9.5, sat: 6.2, text: "Minimize the likelihood that a platform outage stops client work" },
  { n: 19, area: "econ",      step: 6, imp: 8.8, sat: 2.9, text: "Minimize the time it takes to see cost to serve next to employee experience" },
  { n: 20, area: "econ",      step: 1, imp: 8.4, sat: 3.6, text: "Minimize the number of overlapping tools paid for to do the same job" },
];

// Sample needs-based groups. Real groups come from the survey, by shared needs.
export const GROUPS = [
  { id: "conveners", name: "Conveners",      optionDescription: "prepare and close meetings", who: "Prepare and close collaborative moments.", outcomes: [9, 10, 12, 14, 8, 13] },
  { id: "caseteams", name: "Deliverers",      optionDescription: "turn evidence into outputs", who: "Synthesize evidence into case and client outputs.", outcomes: [3, 4, 5, 13, 11] },
  { id: "enablers",  name: "Enablers",       optionDescription: "clear workday blockers", who: "Remove blockers and restore flow.", outcomes: [11, 6, 7, 17] },
  { id: "builders",  name: "Builders",       optionDescription: "create and reuse capabilities", who: "Create, reuse and govern capabilities.", outcomes: [1, 2, 16, 15] },
  { id: "leaders",   name: "Stewards",       optionDescription: "balance value and risk", who: "Allocate attention, value, risk and investment.", outcomes: [19, 20, 15, 18, 17] },
  { id: "teamleads", name: "Orchestrators",  optionDescription: "balance team capacity", who: "Balance capacity, staffing, milestones and commitments.", outcomes: [3, 5, 13, 15, 19] },
];

export const groupOptionLabel = (group) => `${group.name} — ${group.optionDescription}`;

// Synthetic team-planning signals derived from the sample associate journey above.
// They illustrate the questions a team lead would bring into one planning view;
// they are not BCG staffing, billing, sales or performance data.
export const TEAM_LEAD_SIGNALS = {
  period: "Illustrative current week",
  capacity: {
    active: 14,
    clientDelivery: 72,
    internal: 28,
    highLoad: 3,
    available: 2,
  },
  flow: {
    openLeads: 7,
    converted: 3,
    conversionRate: 43,
    meetingsBeforeConversion: "2.3",
    hoursBeforeConversion: "6.5",
  },
  success: {
    onTimeHandoffs: 86,
    timeToDecision: "1.4d",
    handoffQuality: "4.2/5",
    rework: 12,
  },
  actions: [
    {
      id: "rebalance",
      status: "Priority",
      title: "Move two planning tasks off the high-load bench",
      detail: "Two associates are available while three are above the sample load threshold.",
      view: "waves",
      label: "Open wave planner",
    },
    {
      id: "flow",
      status: "Watch",
      title: "Review the two longest lead threads",
      detail: "Use meeting count and time before conversion as a staffing signal, not a sales forecast.",
      view: "scorecard",
      label: "Open scorecard",
    },
  ],
};

// Synthetic case-planning data for the Team leads view. It illustrates how a
// manager could connect associate load, a case journey and the meetings that
// move each milestone forward; it is not staffing, utilization or billing data.
export const TEAM_LEAD_CASE_PLAN = {
  horizon: "Illustrative 2-week planning horizon",
  case: {
    name: "Project Meridian",
    detail: "Consumer strategy case · options review",
    stage: "Options review",
    next: "Thursday · 13:00",
    deliverable: "Decision brief",
  },
  members: [
    { id: "amara", name: "Amara Nwosu", portrait: "/assets/personas/amara-nwosu.webp", role: "Project leader", load: 68, openCases: 2, availability: "4h open", note: "Can facilitate the client decision" },
    { id: "jordan", name: "Jordan Lee", portrait: "/assets/personas/jordan-lee.webp", role: "Associate", load: 84, openCases: 3, availability: "30m open", note: "At the sample load threshold" },
    { id: "sam", name: "Sam Okafor", portrait: "/assets/personas/sam-okafor.webp", role: "Associate", load: 61, openCases: 2, availability: "1.5d open", note: "Room to take evidence review" },
  ],
  calendar: [
    {
      id: "mon-7", label: "Mon 7", date: "Dec 7", meetings: [
        { id: "m1", time: "09:00", duration: "30m", title: "Case team stand-up", type: "Internal", owner: "amara", milestone: "scope" },
        { id: "m2", time: "14:00", duration: "45m", title: "Option framing review", type: "Working session", owner: "jordan", milestone: "scope" },
      ],
    },
    {
      id: "tue-8", label: "Tue 8", date: "Dec 8", meetings: [
        { id: "m3", time: "10:30", duration: "60m", title: "Evidence and assumption review", type: "Working session", owner: "jordan", milestone: "evidence" },
      ],
    },
    {
      id: "wed-9", label: "Wed 9", date: "Dec 9", meetings: [
        { id: "m4", time: "15:00", duration: "30m", title: "Team lead load check", type: "Planning", owner: "sam", milestone: "evidence" },
      ],
    },
    {
      id: "thu-10", label: "Thu 10", date: "Dec 10", meetings: [
        { id: "m5", time: "13:00", duration: "90m", title: "Client options review", type: "Client", owner: "amara", milestone: "decision" },
      ],
    },
    {
      id: "fri-11", label: "Fri 11", date: "Dec 11", meetings: [
        { id: "m6", time: "11:00", duration: "45m", title: "Decision brief handoff", type: "Internal", owner: "jordan", milestone: "report" },
      ],
    },
  ],
  milestones: [
    {
      id: "scope", status: "Done", due: "Mon 7", title: "Confirm the option frame", deliverable: "Decision frame and owner map", owner: "Amara Nwosu", meetingIds: ["m1", "m2"], note: "Align the team on the decision to make before more analysis is assigned.",
    },
    {
      id: "evidence", status: "In progress", due: "Wed 9", title: "Validate the evidence and assumptions", deliverable: "Evidence register with open questions", owner: "Jordan Lee", meetingIds: ["m3", "m4"], note: "Use one review block and one load check so the evidence work does not stay invisible in the case plan.",
    },
    {
      id: "decision", status: "Next", due: "Thu 10", title: "Make the client decision", deliverable: "Agreed option and decision brief inputs", owner: "Amara Nwosu", meetingIds: ["m5"], note: "The client meeting is the milestone; the dashboard connects it to the preparation work behind it.",
    },
    {
      id: "report", status: "Planned", due: "Fri 11", title: "Hand off the report", deliverable: "Draft decision brief and follow-up owners", owner: "Jordan Lee", meetingIds: ["m6"], note: "Close the loop by carrying decisions and owners into the next client-facing artifact.",
    },
  ],
};

// Sample investments. `lifts` maps outcome number → estimated satisfaction gain.
// effort: S = 1 unit, M = 2, L = 3.
export const CAPABILITIES = [
  { id: "refresh",  name: "Zero-touch device refresh",        area: "personal",  effort: "L", lifts: { 6: 3.0, 7: 2.5 },   body: "A replacement laptop arrives ready, with access restored on first sign-in." },
  { id: "mobile",   name: "Mobile case workspace",            area: "personal",  effort: "L", lifts: { 8: 3.5 },           body: "Review, comment and approve from a phone." },
  { id: "rooms",    name: "Room readiness and health checks", area: "workplace", effort: "L", lifts: { 9: 2.5, 10: 1.5 },  body: "Every room checked before the meeting, with one-tap join in every office." },
  { id: "kit",      name: "Workshop setup kit",               area: "events",    effort: "M", lifts: { 12: 3.5, 14: 2.5 }, body: "A repeatable setup for multi-location workshops, with checks for remote participants." },
  { id: "decide",   name: "Meeting to decisions",             area: "events",    effort: "M", lifts: { 13: 4.0, 4: 1.5 },  body: "Decisions and owners captured from each meeting into the team’s workspace." },
  { id: "support",  name: "Support in the flow of work",      area: "ops",       effort: "M", lifts: { 11: 4.0, 17: 1.0 }, body: "Support in chat that resolves common issues and hands off the rest with context." },
  { id: "failover", name: "Incident playbooks with failover", area: "ops",       effort: "L", lifts: { 17: 2.5, 18: 2.5 }, body: "Known failure modes switch to a backup path and tell affected people what happened." },
  { id: "handoff",  name: "Case context handoff",             area: "collab",    effort: "M", lifts: { 3: 3.5 },           body: "A briefing for a joining team member, drawn from the case knowledge base." },
  { id: "finder",   name: "Trusted tool finder",              area: "collab",    effort: "M", lifts: { 1: 3.5, 2: 2.0 },   body: "Search and ranking in the agent marketplace, with usage and review signals." },
  { id: "reuse",    name: "Reuse-before-build check",         area: "collab",    effort: "S", lifts: { 2: 3.5, 20: 1.0 },  body: "At creation time, show similar tools that are already published." },
  { id: "trust",    name: "Agent trust labels",               area: "collab",    effort: "S", lifts: { 16: 3.5, 1: 1.0 },  body: "Review status, data sources and owner shown on every agent." },
  { id: "guidance", name: "Saved-time guidance",              area: "collab",    effort: "S", lifts: { 5: 3.5 },           body: "Team norms and prompts for where returned hours should go." },
  { id: "costview", name: "Cost-to-serve view",               area: "econ",      effort: "M", lifts: { 19: 4.5, 15: 2.5 }, body: "Run cost per employee by portfolio, next to experience scores." },
  { id: "score",    name: "Value scorecard",                  area: "econ",      effort: "M", lifts: { 15: 2.5, 5: 1.5 },  body: "Outcome-level measurement leaders can read in one view." },
  { id: "rational", name: "Tool rationalization review",      area: "econ",      effort: "M", lifts: { 20: 3.0 },          body: "Find overlapping tools doing the same job and retire the weaker one." },
];

// Illustrative connector map for the hub. These are not live integrations or BCG
// telemetry; each row shows the shape of a future permissioned data flow.
export const VENDOR_BRANDS = {
  googleCalendar: { name: "Google Calendar", mark: "G", tone: "google", brandIcon: "https://calendar.google.com/googlecalendar/images/favicons_2020q4/calendar_31.ico", brandLabel: "Google Calendar official mark" },
  outlook: { name: "Outlook", mark: "O", tone: "outlook", brandIcon: "https://outlook.office.com/mail/favicon.ico", brandLabel: "Outlook official mark" },
  zoom: { name: "Zoom", mark: "Z", tone: "zoom", brandIcon: "https://zoom.us/favicon.ico", brandLabel: "Zoom official mark" },
  teams: { name: "Microsoft Teams", mark: "T", tone: "teams", brandIcon: "https://teams.microsoft.com/favicon.ico", brandLabel: "Microsoft Teams official mark" },
  readAi: { name: "Read AI", mark: "R", tone: "read-ai", brandIcon: "https://cdn.prod.website-files.com/614e5e239ea0f25fe5b6a797/615f71de842b191ea061fda6_ReadLogomark_256x256.png", brandLabel: "Read AI official mark" },
};

export const CALENDAR_PROVIDERS = [
  { id: "google-calendar", ...VENDOR_BRANDS.googleCalendar, status: "sample" },
  { id: "outlook", ...VENDOR_BRANDS.outlook, status: "sample" },
  { id: "apple-calendar", name: "Apple Calendar", mark: "A", tone: "apple", status: "sample" },
  { id: "zoom-scheduler", ...VENDOR_BRANDS.zoom, name: "Zoom Scheduler", status: "sample" },
];

export const INTEGRATIONS = [
  {
    id: "email",
    name: "Email",
    role: "Relationship context",
    icon: "handoff",
    status: "off",
    statusLabel: "Not connected",
    collects: "Thread subject, participants, decisions and follow-up signals",
    lands: "Client relationship and Decision brief",
    access: "Selected mailbox or shared case folder only",
    refresh: "When a message is received or filed",
    next: "Choose an email source to continue",
    view: "brief",
  },
  {
    id: "zoom",
    name: "Zoom",
    role: "Meeting capture",
    icon: "do",
    status: "sample",
    statusLabel: "Illustrative flow",
    provider: VENDOR_BRANDS.zoom,
    collects: "Meeting title, participants, transcript and decisions",
    lands: "Today close-out and Decision brief",
    access: "Requires meeting permission and transcript access",
    refresh: "After each meeting",
    next: "Connect a meeting source in a live build",
    view: "brief",
  },
  {
    id: "calendar",
    name: "Calendars",
    role: "Schedule context",
    icon: "date",
    status: "off",
    statusLabel: "Provider-ready",
    collects: "Event time, attendees, room and meeting type",
    lands: "Day spine and Room readiness",
    access: "Read-only event and room metadata",
    refresh: "On schedule change",
    next: "Choose a calendar provider in a live build",
    providers: CALENDAR_PROVIDERS,
    view: "rooms",
  },
  {
    id: "case-workspace",
    name: "Case workspace",
    role: "Handoff context",
    icon: "scope",
    status: "off",
    statusLabel: "Not connected",
    collects: "Decisions, owners and open questions",
    lands: "Case handoff and Evidence",
    access: "Only the selected case and approved fields",
    refresh: "When the case changes",
    next: "Authorize a case workspace for this view",
    view: "handoff",
  },
];

// Synthetic relationship context for the lifecycle-hub slice. It shows the
// provenance and handoff shape a live build would need without implying access
// to a client mailbox, meeting system, or case workspace.
export const RELATIONSHIP_CONTEXT = {
  account: "Project Meridian",
  accountDetail: "Consumer strategy case · illustrative client context",
  accountMark: "PM",
  status: "sample",
  statusLabel: "Illustrative relationship",
  facilitator: {
    name: "Amara Nwosu",
    portrait: "/assets/personas/amara-nwosu.webp",
    role: "BCG project leader · sample facilitator",
    initials: "AN",
  },
  lastContact: {
    date: "Yesterday · 16:30",
    channel: "Zoom steering sync",
    detail: "4 participants · transcript available",
    source: "Meeting transcript fixture",
    view: "handoff",
  },
  meeting: {
    title: "Options review · steering sync",
    date: "Yesterday · 16:30",
    duration: "42 min",
    participants: "4 participants",
    transcript: "Transcript available",
    excerpt: "The team aligned on two options and asked for one clearer downside case before Thursday.",
    decisions: "2 decisions captured",
    source: "Synthetic Zoom transcript",
  },
  takeaways: [
    "Confirm the options-page decision before Thursday.",
    "Carry two open questions into the next client report.",
  ],
  nextMeeting: {
    date: "Thursday · 13:00",
    title: "Options review",
    detail: "Boston 12A · Zoom link attached",
    readiness: "Room check pending",
    view: "rooms",
  },
  handoff: {
    detail: "2 decisions · 3 owners · Friday draft",
    report: "Decision brief",
    view: "brief",
  },
};

export const SERVED_BAR = 0.8; // a group counts as fully served at 80% of needs met
export const EFFORT_UNITS = { S: 1, M: 2, L: 3 };

// One illustrative day. Minutes are sample values, not measurements.
export const WORKDAY = [
  { t: "07:45", area: "personal", title: "Laptop refreshed overnight", cap: "refresh", outcome: 6, tool: null,
    today: "Two case tools ask for access again. A ticket goes in and the morning starts on a phone.",
    after: "The new laptop signs in with every case tool already granted.",
    lostToday: 35, lostAfter: 5, measure: "Working time lost to a device refresh" },
  { t: "08:40", area: "collab", title: "Looking for a market-sizing agent", cap: "finder", outcome: 1, tool: "finder",
    today: "Search returns dozens of similar agents with no sign of which one is trusted.",
    after: "The finder ranks reviewed agents by use and flags a match before anyone builds a new one.",
    lostToday: 15, lostAfter: 3, measure: "Time to find a trusted tool" },
  { t: "10:00", area: "collab", title: "A new consultant joins the case", cap: "handoff", outcome: 3, tool: "handoff",
    today: "Context comes from three people, two threads and last week’s deck.",
    after: "A briefing lists decisions made, open questions and who owns what, each linked to its source.",
    lostToday: 45, lostAfter: 10, measure: "Time to productive on a new case" },
  { t: "13:00", area: "workplace", title: "Client workshop in a hybrid room", cap: "rooms", outcome: 9, tool: "rooms",
    today: "The room microphone is dead and remote participants cannot hear. The start slips.",
    after: "A readiness check an hour earlier found the fault and moved the session to a healthy room.",
    lostToday: 12, lostAfter: 1, measure: "Meeting start delay" },
  { t: "15:20", area: "ops", title: "Connection drops on client Wi-Fi", cap: "support", outcome: 11, tool: "support",
    today: "The consultant leaves the model, finds the support portal and waits in a queue.",
    after: "Support in chat recognizes a known issue, applies the fix and confirms the work is back.",
    lostToday: 30, lostAfter: 4, measure: "Time back to task" },
  { t: "17:30", area: "events", title: "Workshop ends with eleven decisions", cap: "decide", outcome: 13, tool: null,
    today: "Decisions live in one person’s notes and reach the team the next morning.",
    after: "Decisions and owners are in the team workspace before people leave the room.",
    lostToday: 20, lostAfter: 3, measure: "Time from meeting to decisions and owners" },
];

// ─── Tool sample data (all invented) ────────────────────────────────────────────
export const TOOLS = {
  finder: {
    tasks: ["Market sizing", "Slide review", "Interview synthesis", "Cost benchmarking"],
    agents: [
      { id: "a1", name: "Market Sizer", does: "Top-down and bottom-up sizing from public filings", team: "Growth practice", runs: 1840, rating: 4.6, reviewed: true, data: "Public filings, licensed market data", tags: "market sizing tam growth" },
      { id: "a2", name: "Sizing Sheet Builder", does: "Builds a sizing model workbook from stated assumptions", team: "Knowledge team", runs: 620, rating: 4.2, reviewed: true, data: "User inputs only", tags: "market sizing model workbook" },
      { id: "a3", name: "TAM Quick Estimate", does: "Fast market-size estimate from a product description", team: "Individual", runs: 210, rating: 3.9, reviewed: false, data: "Not stated", tags: "market sizing tam quick" },
      { id: "a4", name: "Slide Reviewer", does: "Checks a deck for clarity, logic and formatting", team: "Design studio", runs: 5200, rating: 4.7, reviewed: true, data: "Uploaded deck only", tags: "slide review deck formatting" },
      { id: "a5", name: "Deck Critique", does: "Plays a skeptical client reading your deck", team: "Individual", runs: 330, rating: 3.8, reviewed: false, data: "Uploaded deck only", tags: "slide review deck critique" },
      { id: "a6", name: "Interview Synthesizer", does: "Themes and quotes from interview notes", team: "People practice", runs: 1410, rating: 4.5, reviewed: true, data: "Uploaded notes only", tags: "interview synthesis themes research" },
      { id: "a7", name: "Call Notes Summarizer", does: "Summary and actions from a call transcript", team: "Individual", runs: 480, rating: 4.0, reviewed: false, data: "Uploaded transcript", tags: "interview synthesis call notes summary" },
      { id: "a8", name: "Benchmark Finder", does: "Cost and productivity benchmarks by industry", team: "Operations practice", runs: 960, rating: 4.4, reviewed: true, data: "Licensed benchmark data", tags: "cost benchmarking benchmark industry" },
      { id: "a9", name: "Cost Baseline Builder", does: "Maps a P&L to a cost baseline", team: "Operations practice", runs: 740, rating: 4.3, reviewed: true, data: "Uploaded financials", tags: "cost benchmarking baseline p&l" },
    ],
    baseline: { findMin: 15, reuseRate: 38 },
  },
  rooms: {
    list: [
      { id: "bos", name: "Boston 12A", seats: 14, alt: "Boston 12C", image: "/assets/rooms/boston-12a.webp", setup: ["Video wall", "Digital whiteboard", "Ceiling mic"], checks: { Display: "ok", Camera: "ok", Microphone: "fail", Network: "ok", "Remote view": "warn" }, note: "Room microphone is not responding. Remote participants would not hear the room." },
      { id: "lon", name: "London 4C", seats: 10, alt: "London 4D", image: "/assets/rooms/london-4c.webp", setup: ["Dual displays", "Digital whiteboard", "Glass wall"], checks: { Display: "ok", Camera: "ok", Microphone: "ok", Network: "ok", "Remote view": "ok" }, note: "" },
      { id: "atl", name: "Atlanta 7B", seats: 20, alt: "Atlanta 7D", image: "/assets/rooms/atlanta-7b.webp", setup: ["Workshop display", "Wall whiteboard", "Ceiling audio"], checks: { Display: "fail", Camera: "ok", Microphone: "ok", Network: "warn", "Remote view": "ok" }, note: "Display will not pair, and the room network is running slow." },
      // Error state: the check returns no data for this room.
      { id: "chi", name: "Chicago 9A", seats: 12, alt: "Chicago 9C", image: "/assets/rooms/chicago-9a.webp", setup: ["Wall display", "Digital whiteboard", "Table mic"], error: true, checks: { Display: "ok", Camera: "ok", Microphone: "ok", Network: "ok", "Remote view": "ok" }, note: "" },
    ],
    baseline: { delayMin: 12 },
  },
  handoff: {
    caseName: "Project Meridian",
    caseLine: "Pricing strategy for a consumer goods client (fictional case)",
    roles: ["Consultant", "Project leader"],
    stands: [
      "Week 5 of 10. Diagnostic is complete and the steering group accepted the baseline.",
      "Pricing options are being modeled for three product lines.",
      "The next client moment is a workshop on Thursday.",
    ],
    decisions: [
      { text: "Scope covers three product lines; private label is out.", src: "Steering notes, 2 Dec" },
      { text: "Volume assumptions use the client’s forecast, with a downside case.", src: "Model log, 28 Nov" },
      { text: "Regional pricing is a phase-two question.", src: "Kickoff deck, 4 Nov" },
    ],
    open: [
      { text: "Which retailer contracts limit a price change in the first half?", owner: "Client finance lead" },
      { text: "How much promotional spend sits outside the model?", owner: "Case team" },
    ],
    tasks: {
      Consultant: ["Read the model log and run the baseline scenario", "Review the two open questions with the project leader", "Prepare the options page for Thursday’s workshop"],
      "Project leader": ["Confirm Thursday’s workshop agenda with the client lead", "Review scope decisions with the partner", "Assign owners for the two open questions"],
    },
    baseline: { daysToday: 2.5, daysAfter: 0.5 },
  },
  support: {
    issues: [
      { id: "vpn", label: "Connection drops on client Wi-Fi", say: "My connection keeps dropping on the client’s guest Wi-Fi.",
        checks: ["Checked your device and network", "Matched a known issue with guest networks", "Switched you to the backup gateway"],
        result: "resolved", reply: "You are back online. This was a known issue with guest networks, and I moved you to the backup gateway. Nothing for you to do.", minutes: 4 },
      { id: "access", label: "Access missing after laptop refresh", say: "I got a new laptop and two case tools say I don’t have access.",
        checks: ["Compared access on your old and new device", "Restored one grant automatically", "Found one grant that needs approval"],
        result: "handoff", reply: "One tool is restored. The other needs your project leader’s approval, so I sent the request with the case and tool details filled in. You will not need to explain it again.", minutes: 6 },
      { id: "display", label: "Room display will not connect", say: "The display in my meeting room won’t pair and the client arrives in 20 minutes.",
        checks: ["Ran the room health check", "Confirmed a display fault", "Found a free healthy room on the same floor"],
        result: "handoff", reply: "The display has a fault, so I moved your session to the room next door and updated the invite. A technician has the fault with the check results attached.", minutes: 5 },
    ],
    baseline: { backMin: 30 },
    incident: "Sample incident: guest-network gateway degraded 14:50–15:25. 37 people affected, 31 switched to the backup path automatically.",
  },
};

// Interoperability map. Synthetic fixture only: no OAuth, provider write, or
// customer data is connected. Links point to public vendor implementation docs.
export const INTEROPERABILITY = {
  vendors: [
    { id: "google-calendar", name: "Google Calendar", kind: "Calendar", icon: "date", brandIcon: "https://calendar.google.com/googlecalendar/images/favicons_2020q4/calendar_31.ico", brandLabel: "Google Calendar official mark", direction: "in + out", status: "Proof fixture", tone: "good", artifacts: ["Event", "attendees", "room", "conference link"], destination: "Joonta meeting record + day plan", auth: "Google OAuth + Calendar scopes", proof: "Calendar watch events can signal changes; an event readback supplies the invite, attendees, room, and conference link for the normalized record.", sourceUrl: "https://developers.google.com/workspace/calendar/api/v3/reference/events/watch" },
    { id: "outlook", name: "Outlook / Microsoft 365", kind: "Calendar", icon: "date", brandIcon: "https://outlook.office.com/mail/favicon.ico", brandLabel: "Outlook official mark", direction: "in + out", status: "Planned boundary", tone: "warn", artifacts: ["Event", "attendees", "room", "attachments"], destination: "Joonta meeting record + day plan", auth: "Microsoft Entra delegated or app permission", proof: "The adapter boundary preserves the client calendar as the system of record for invitations, while Joonta reads the event context needed for room and meeting readiness.", sourceUrl: "https://learn.microsoft.com/en-us/graph/api/resources/event?view=graph-rest-1.0" },
    { id: "zoom", name: "Zoom", kind: "Meeting", icon: "do", brandIcon: "https://zoom.us/favicon.ico", brandLabel: "Zoom official mark", direction: "in", status: "Proof fixture", tone: "good", artifacts: ["Meeting", "recording", "transcript", "summary"], destination: "Source-linked meeting artifact", auth: "Zoom OAuth + recording/transcript scopes", proof: "A completed transcript webhook can trigger retrieval of the meeting artifacts; the fixture shows how those artifacts become source-linked evidence without storing a live recording.", sourceUrl: "https://developers.zoom.us/docs/api/meetings/events/" },
    { id: "teams", name: "Microsoft Teams", kind: "Meeting", icon: "do", brandIcon: "https://teams.microsoft.com/favicon.ico", brandLabel: "Microsoft Teams official mark", direction: "in", status: "Planned boundary", tone: "warn", artifacts: ["Meeting", "transcript", "recording", "AI insights"], destination: "Source-linked meeting artifact", auth: "Microsoft Graph app permissions + admin access", proof: "Teams transcript notifications and retrieval are represented as a separate adapter because tenant policies and admin permissions can determine whether transcripts or recordings are available.", sourceUrl: "https://learn.microsoft.com/en-us/microsoftteams/platform/graph-api/meeting-transcripts/overview-transcripts" },
    { id: "transcription", name: "Read AI / Otter / Fireflies", kind: "Transcription", icon: "find", brandIcon: "https://cdn.prod.website-files.com/614e5e239ea0f25fe5b6a797/615f71de842b191ea061fda6_ReadLogomark_256x256.png", brandLabel: "Read AI official mark", direction: "in", status: "Evidence only", tone: "info", artifacts: ["Transcript", "summary", "action items"], destination: "Normalized meeting record", auth: "Provider OAuth, webhook, or reviewed export", proof: "The transcription adapter accepts a source transcript and preserves provider attribution, timestamps, and review status before actions are allowed to update the case plan.", sourceLinks: [
      { label: "Read AI API reference", url: "https://support.read.ai/hc/en-us/articles/49381161088659-API-Reference" },
      { label: "Fireflies API", url: "https://fireflies.ai/api" },
      { label: "Otter public API", url: "https://help.otter.ai/hc/en-us/articles/36130822688279-Otter-ai-Public-API" },
    ] },
  ],
  steps: [
    { id: "schedule", label: "Schedule", icon: "date", input: "Case plan + attendees", provider: "Google Calendar or Outlook", output: "Invite, room, conference link", next: "Room readiness", action: "Open room readiness", view: "rooms" },
    { id: "join", label: "Join", icon: "do", input: "Calendar event", provider: "Zoom or Teams", output: "Meeting ID + attendance context", next: "Meeting capture", action: "Open case handoff", view: "handoff" },
    { id: "capture", label: "Capture", icon: "find", input: "Meeting session", provider: "Zoom, Teams, or transcription service", output: "Transcript, recording, summary", next: "Normalize", action: "Open case handoff", view: "handoff" },
    { id: "normalize", label: "Normalize", icon: "sourced", input: "Transcript + notes", provider: "Joonta adapter boundary", output: "Source-linked meeting artifact", next: "Next action", action: "Open case handoff", view: "handoff" },
    { id: "act", label: "Act", icon: "next", input: "Reviewed action item", provider: "Joonta workflow", output: "Follow-up invite or report update", next: "Case plan", action: "Return to Today", view: "today" },
  ],
  checks: [
    { label: "Source stays visible", body: "Every transcript, invite, and summary keeps its originating vendor and timestamp.", icon: "sourced", tone: "good", status: "Shown" },
    { label: "Client tool remains authoritative", body: "Joonta stages a handoff; it does not replace the client’s calendar or meeting system.", icon: "scope", tone: "good", status: "Bounded" },
    { label: "Consent and admin access are explicit", body: "OAuth scopes, transcript policy, recording access, and retention are approval gates.", icon: "blocked", tone: "warn", status: "Gate" },
    { label: "Failure has a recovery path", body: "If a webhook or transcript is unavailable, the record stays pending with a manual export route.", icon: "waiting", tone: "info", status: "Pending path" },
  ],
  boundary: "This is interoperability proof at the product-contract level, not a claim that Joonta is connected to a client tenant. A production build would add provider-specific OAuth, webhook verification, tenant policy checks, consent, retention rules, retries, and audit logs before any calendar write, meeting artifact import, or case-plan update.",
};

export const RECOMMENDATIONS = [
  { n: 1, title: "Establish one continuous case thread", view: "outcomes",
    body: "Carry meeting context, decisions, owners and prior work into the next commitment. This makes reuse and ownership visible across tool handoffs." },
  { n: 2, title: "Standardize meeting readiness and handoff", view: "tools",
    body: "Make room and context preparation, meeting decisions and next actions explicit. Repeatable handoffs reduce avoidable recovery work." },
  { n: 3, title: "Pilot review-gated automation with baselines", view: "waves",
    body: "Set outcome and adoption baselines, then review staged steps before scaling. Expand only where quality, ownership and value are demonstrated." },
];

export const PLAN = [
  { phase: "Listen", days: "Days 1–30", deliverable: "Outcome list and journey map",
    items: [
      "Follow one working week end to end with case teams, conveners and enablers in at least three offices.",
      "Interview across cohorts to collect the outcomes people want, in their own words.",
      "Review support tickets, room telemetry, device data and tool usage with the teams who own them.",
      "Learn the device, connectivity and meeting-room estate from the people who run it.",
    ] },
  { phase: "Measure", days: "Days 31–60", deliverable: "Validated ranking and baseline scorecard",
    items: [
      "Survey importance and satisfaction for every outcome across the firm.",
      "Group employees by shared needs using the survey results.",
      "Map each group’s outcomes to what the portfolio delivers today.",
      "Publish the first scorecard with real baselines for experience, resilience and cost to serve.",
    ] },
  { phase: "Sequence", days: "Days 61–90", deliverable: "Funded wave plan",
    items: [
      "Name wave one and the investments that complete it.",
      "Bring investment trade-offs to leadership with cost to serve next to experience.",
      "Agree service, resilience and agent-review standards with the Centre of Excellence leads.",
      "Set the feedback rhythm that decides what each next wave needs.",
    ] },
];

// What this outside-in view cannot know, and how each gap closes.
export const UNKNOWNS = [
  { gap: "Which outcomes BCGers rank highest", close: "Interviews and the outcome survey" },
  { gap: "How satisfied each group is today", close: "Survey scores by group and office" },
  { gap: "Cost to serve by portfolio", close: "Finance and vendor data" },
  { gap: "The device, connectivity and room estate", close: "Time with the teams who run it" },
  { gap: "Incident history and recovery times", close: "Service management records" },
];

export const SCORECARD = [
  { measure: "Outcome satisfaction", tells: "Whether the workplace is getting better at the jobs people have", how: "Importance and satisfaction survey, by group", cadence: "Twice a year" },
  { measure: "Time back to task", tells: "How quickly a tech problem stops costing work", how: "Support data, from first contact to resumed work", cadence: "Monthly" },
  { measure: "Meetings that start on time", tells: "Whether rooms and connectivity hold up at client moments", how: "Room telemetry and readiness checks", cadence: "Monthly" },
  { measure: "Service restored within target", tells: "How resilient the platforms are when something fails", how: "Incident records by platform", cadence: "Monthly" },
  { measure: "Reuse of shared tools", tells: "Whether building is compounding or duplicating", how: "Share of agent runs that use a published, reviewed asset", cadence: "Monthly" },
  { measure: "Cost to serve per employee", tells: "Whether the economics improve as experience does", how: "Run cost by portfolio over active employees", cadence: "Quarterly" },
];

// Public inputs for the redirected-time illustration.
export const CALC_DEFAULTS = {
  employees: 33000,      // "33,000-plus employees", BCG client zero
  regularShare: 42,      // % of regular users reporting ~8 hrs saved, AI at Work 2026 (cross-company)
  hoursPerWeek: 8,       // AI at Work 2026 (cross-company)
  redirected: 40,        // assumption to test: share of saved time that reaches client value
  weeks: 46,             // assumption: working weeks per year
};

// ─── Decision brief ─────────────────────────────────────────────────────────────
// The executive surface. `signals` point at claim ids in evidence.js; `implications`
// point at the workspace that shows the consequence.
export const DECISION = {
  question: "Should the Digital Workplace fund one group at a time against a single outcome scorecard?",
  recommendation: "Yes. Approve a 90-day baseline and one funded first wave.",
  context: "Score the whole portfolio on what BCGers get done, bring one group to full adoption, and report experience, resilience and cost to serve together before funding the next wave.",
  ask: "Authorize one outcome survey, one baseline scorecard and one funded wave.",
  reasons: [
    { id: "r1", label: "One portfolio", sentence: "A BCGer’s day crosses every part of the portfolio.",
      body: "The posting assigns devices, rooms, collaboration, meetings, service quality and cost to one role. Friction is likely to sit where those meet, which a single outcome list can show.",
      signals: ["C-01", "C-02", "C-03", "C-04", "C-13"],
      implications: [
        { text: "Rank 20 outcomes across six areas in one list", view: "outcomes" },
        { text: "Follow one day to see where friction sits", view: "workday" },
      ] },
    { id: "r2", label: "One scorecard", sentence: "Investment decisions need experience and cost side by side.",
      body: "The posting describes investment decisions that balance experience, productivity, resilience and cost to serve. A scorecard that moves with the plan makes that trade-off visible.",
      signals: ["C-05", "C-06", "C-12", "C-18"],
      implications: [
        { text: "Read four lenses that respond to the plan", view: "scorecard" },
        { text: "Replace sample baselines with BCG’s own by day 60", view: "gates" },
      ] },
    { id: "r3", label: "One wave at a time", sentence: "A group that is close to fully served can be finished first.",
      body: "Sequencing by shared need gives a complete result, real feedback and a clear case for the next investment. AI adoption is one lever inside this, alongside devices, rooms and support.",
      signals: ["C-07", "C-08", "C-09", "C-20"],
      implications: [
        { text: "Pick a group and apply its investment sequence", view: "waves" },
        { text: "Try the tools behind the first moves", view: "finder" },
      ] },
  ],
};

// Decision gates, built on PLAN. Status is fixed at "Not started": this is a proposal.
export const GATES = [
  { id: "G1", day: "Day 30", phase: "Listen", decision: "Accept the outcome list and journey map as the basis for the survey.",
    criteria: ["One working week followed with three groups in three offices", "Outcome statements collected in BCGers’ own words", "Support, room, device and tool data reviewed with owners"], status: "Not started" },
  { id: "G2", day: "Day 60", phase: "Measure", decision: "Accept the validated ranking and the baseline scorecard.",
    criteria: ["Importance and satisfaction surveyed for every outcome", "Groups formed from survey results", "Baselines set for experience, resilience and cost to serve"], status: "Not started" },
  { id: "G3", day: "Day 90", phase: "Sequence", decision: "Fund wave one, or stop and re-scope.",
    criteria: ["Wave one named with the investments that complete it", "Trade-offs shown with cost to serve next to experience", "Service, resilience and agent-review standards agreed"], status: "Not started" },
];

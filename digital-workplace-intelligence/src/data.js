// Adoption to Value — discovery data for the Digital Workplace point of view.
//
// Shapes follow .claude/skills/value-stack-discovery/data-schema.md
// (MARKET_SIGNALS, CUSTOMER_PAINS, OUTCOMES, JOB_MAP, RECOMMENDATIONS, STRAT_STATS),
// plus two additions for the wave planner: GROUPS and CAPABILITIES.
//
// EVIDENCE RULES FOR THIS FILE
// - Every MARKET_SIGNALS row is a public, dated claim with a link and a stated scope.
// - CUSTOMER_PAINS are hypotheses. Nobody at BCG was interviewed.
// - OUTCOMES imp/sat values are directional estimates, not survey results.
// - GROUPS and CAPABILITIES are sample data that show how the planner works.
// - CAPABILITY_MATRIX and BUILD_BUY are intentionally omitted: rating BCG's current
//   stack would need internal data this outside-in view does not have.

export const AUTHOR = {
  name: "Vambah Sillah",
  date: "December 2026",
  disclaimer:
    "An outside-in perspective prepared for discussion. It uses public sources and clearly marked estimates, with no access to BCG internal data. It is not affiliated with or endorsed by BCG.",
};

export const SOURCES = {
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
  posting: {
    label: "BCG job posting, Global IT Executive Director, Digital Workplace Solutions",
    date: "viewed 4 Dec 2026",
    url: "https://www.linkedin.com/jobs/view/4479174683/",
    kind: "BCG job posting",
  },
};

const SCOPE_BCG = "BCG firmwide";
const SCOPE_SURVEY = "Survey of about 12,000 employees across companies, not BCG-specific";

// 6 external signals. Each stat is quoted from its source.
export const MARKET_SIGNALS = [
  {
    tag: "Usage is won",
    stat: "90%+",
    unit: "of BCGers use AI",
    body: "By early 2026 more than 90% of BCGers were using AI and roughly 60% used it habitually.",
    source: "clientZero",
    scope: SCOPE_BCG,
  },
  {
    tag: "Building outpaced reuse",
    stat: "45,000",
    unit: "custom GPTs",
    body: "More than 11,000 people built about 45,000 custom GPTs. BCG notes these were not 45,000 durable applications and names duplicate, hard-to-reuse solutions as a challenge.",
    source: "clientZero",
    scope: SCOPE_BCG,
  },
  {
    tag: "People are the constraint",
    stat: "70 / 30",
    unit: "people vs technology",
    body: "BCG’s CIO puts adoption and changing how people work at about 70% of a transformation, against 30% for technology and models.",
    source: "cio",
    scope: "Statement by BCG’s CIO",
  },
  {
    tag: "A platform exists",
    stat: "100+",
    unit: "use cases on Genie",
    body: "BCG Genie, the internal platform for building and governing agents, runs more than 100 use cases from HR to tech support.",
    source: "cio",
    scope: SCOPE_BCG,
  },
  {
    tag: "Saved time goes unguided",
    stat: "66%",
    unit: "get little or no guidance",
    body: "Two thirds of frontline employees get limited or no guidance on what to do with the time AI saves them.",
    source: "aiAtWork",
    scope: SCOPE_SURVEY,
  },
  {
    tag: "Measure value",
    stat: "8 hrs",
    unit: "saved per week",
    body: "42% of regular frontline AI users say AI saves them about eight hours a week. The study’s second imperative for CEOs is to measure value, not adoption.",
    source: "aiAtWork",
    scope: SCOPE_SURVEY,
  },
];

// The role's own framing, quoted from the public posting.
export const ROLE_ASK = {
  quote:
    "Deliver a step change in employee productivity while continuously improving the economics of the Digital Workplace through AI, automation, platform simplification and operating model transformation.",
  source: "posting",
};

// Hypotheses to test in the first 30 days. No BCG employee was interviewed for these.
export const CUSTOMER_PAINS = [
  { pain: "With thousands of AI tools published, finding the one a colleague already trusts takes longer than building a new one.", test: "Search logs and interviews with builders" },
  { pain: "Time saved by AI is absorbed by review and rework before anyone decides where it should go.", test: "Diary study with three case teams" },
  { pain: "Joining a case mid-stream means reconstructing context from threads, decks and people’s memory.", test: "Shadow two mid-case joiners" },
  { pain: "A tech problem during client work pulls a person out of the task and into a separate support channel.", test: "Ticket data and time-to-resume sampling" },
  { pain: "Leaders can see how many people use a tool, and have a harder time seeing which tools change outcomes.", test: "Review of current reporting with portfolio leads" },
];

export const PORTFOLIOS = {
  collab:    { name: "Digital Collaboration", short: "Collaboration", tone: "c1" },
  personal:  { name: "Personal Productivity", short: "Productivity",  tone: "c2" },
  workplace: { name: "Workplace Technology",  short: "Workplace",     tone: "c3" },
  events:    { name: "Meetings & Events",     short: "Events",        tone: "c4" },
};

// The eight steps of a working week on a case.
export const JOB_MAP = [
  { n: 1, step: "Plan",      goal: "Agree the week’s work and who does what" },
  { n: 2, step: "Find",      goal: "Locate people, prior work and trusted AI tools" },
  { n: 3, step: "Set up",    goal: "Get the device, access and room ready" },
  { n: 4, step: "Check",     goal: "Confirm everything works before a client moment" },
  { n: 5, step: "Do",        goal: "Meet, co-create and produce the deliverable" },
  { n: 6, step: "Track",     goal: "See what is slowing the team down" },
  { n: 7, step: "Fix",       goal: "Resolve a problem and get back to the task" },
  { n: 8, step: "Close out", goal: "Capture decisions, hand off and reuse what was learned" },
];

// imp / sat on a 0–10 scale. DIRECTIONAL ESTIMATES, to be replaced by a BCGer survey.
export const OUTCOMES = [
  { n: 1,  portfolio: "collab",    step: 2, imp: 8.9, sat: 3.3, text: "Minimize the time it takes to find a trusted AI tool or agent for the task at hand" },
  { n: 2,  portfolio: "collab",    step: 2, imp: 8.6, sat: 3.0, text: "Minimize the likelihood of rebuilding an AI tool a colleague has already built" },
  { n: 3,  portfolio: "collab",    step: 1, imp: 9.2, sat: 4.0, text: "Minimize the time it takes to bring a new team member up to speed on case context" },
  { n: 4,  portfolio: "collab",    step: 5, imp: 8.0, sat: 5.0, text: "Minimize the number of tools needed to co-create a client deliverable" },
  { n: 5,  portfolio: "collab",    step: 8, imp: 9.4, sat: 2.5, text: "Increase the share of AI-saved time that goes back into client value" },
  { n: 6,  portfolio: "personal",  step: 3, imp: 8.2, sat: 4.5, text: "Minimize the working time lost when a laptop is replaced or refreshed" },
  { n: 7,  portfolio: "personal",  step: 3, imp: 8.8, sat: 4.0, text: "Minimize the time it takes to get secure access to case tools on day one" },
  { n: 8,  portfolio: "personal",  step: 5, imp: 8.4, sat: 4.2, text: "Minimize the effort to do real work from a phone while traveling" },
  { n: 9,  portfolio: "workplace", step: 4, imp: 8.7, sat: 5.5, text: "Minimize the time it takes to start a hybrid meeting in any office room" },
  { n: 10, portfolio: "workplace", step: 5, imp: 9.3, sat: 6.5, text: "Minimize the likelihood that connectivity fails during a client session" },
  { n: 11, portfolio: "workplace", step: 7, imp: 9.0, sat: 3.8, text: "Minimize the time it takes to fix a tech problem without leaving the task" },
  { n: 12, portfolio: "events",    step: 1, imp: 8.5, sat: 4.4, text: "Minimize the effort to set up a client workshop across locations" },
  { n: 13, portfolio: "events",    step: 8, imp: 9.1, sat: 3.6, text: "Minimize the time it takes to turn a meeting into decisions and owners" },
  { n: 14, portfolio: "events",    step: 5, imp: 8.3, sat: 4.8, text: "Minimize the likelihood that remote participants are left out of a hybrid event" },
  { n: 15, portfolio: "collab",    step: 6, imp: 9.0, sat: 2.8, text: "Minimize the time it takes leaders to see which tools create value" },
  { n: 16, portfolio: "collab",    step: 4, imp: 9.3, sat: 4.3, text: "Increase confidence that an AI agent’s output can be trusted before it is used" },
];

// Canonical scoring helper from the toolkit. Never store a precomputed score.
export const oppScore = (o) => o.imp + Math.max(o.imp - o.sat, 0);

// Sample needs-based groups. Real groups come from the survey, by shared needs.
export const GROUPS = [
  { id: "conveners", name: "Conveners",  who: "Leaders who run client meetings, workshops and events, often on the road.", outcomes: [9, 10, 12, 14, 8, 13] },
  { id: "caseteams", name: "Case teams", who: "Consultants and associates producing client work against a deadline.",       outcomes: [3, 4, 5, 13, 11] },
  { id: "enablers",  name: "Enablers",   who: "Business services and knowledge teams who keep the firm running.",           outcomes: [11, 6, 7, 15] },
  { id: "builders",  name: "Builders",   who: "People who create and share AI tools for their teams.",                      outcomes: [1, 2, 16, 15] },
];

// Sample investments. `lifts` maps outcome number → estimated satisfaction gain.
export const CAPABILITIES = [
  { id: "finder",   name: "Trusted tool finder",            portfolio: "collab",    effort: "M", lifts: { 1: 3.5, 2: 2.0 }, body: "Search and ranking in the agent marketplace, with usage and rating signals." },
  { id: "reuse",    name: "Reuse-before-build check",       portfolio: "collab",    effort: "S", lifts: { 2: 3.5 },         body: "At creation time, show similar tools that are already published." },
  { id: "trust",    name: "Agent trust labels",             portfolio: "collab",    effort: "S", lifts: { 16: 3.5, 1: 1.0 }, body: "Review status, data sources and owner shown on every agent." },
  { id: "handoff",  name: "Case context handoff",           portfolio: "collab",    effort: "M", lifts: { 3: 3.5 },         body: "A briefing for a joining team member, drawn from the case knowledge base." },
  { id: "guidance", name: "Saved-time guidance",            portfolio: "collab",    effort: "S", lifts: { 5: 3.5 },         body: "Team norms and prompts for where returned hours should go." },
  { id: "score",    name: "Value scorecard",                portfolio: "collab",    effort: "M", lifts: { 15: 4.5, 5: 1.5 }, body: "Outcome-level measurement leaders can read in one view." },
  { id: "decide",   name: "Meeting to decisions",           portfolio: "events",    effort: "M", lifts: { 13: 4.0, 4: 1.5 }, body: "Decisions and owners captured from each meeting into the team’s workspace." },
  { id: "kit",      name: "Workshop setup kit",             portfolio: "events",    effort: "M", lifts: { 12: 3.5, 14: 2.5 }, body: "A repeatable setup for multi-location workshops, with checks for remote participants." },
  { id: "refresh",  name: "Zero-touch device refresh",      portfolio: "personal",  effort: "L", lifts: { 6: 3.0, 7: 2.5 }, body: "A replacement laptop arrives ready, with access restored on first sign-in." },
  { id: "mobile",   name: "Mobile case workspace",          portfolio: "personal",  effort: "L", lifts: { 8: 3.5 },         body: "Review, comment and approve from a phone." },
  { id: "rooms",    name: "One-tap rooms with health checks", portfolio: "workplace", effort: "L", lifts: { 9: 2.5, 10: 1.5 }, body: "Consistent room join in every office, with faults found before the meeting." },
  { id: "support",  name: "Support in the flow of work",    portfolio: "workplace", effort: "M", lifts: { 11: 4.0 },        body: "A support agent in chat that resolves common issues and hands off the rest." },
];

export const SERVED_BAR = 0.8; // a group counts as fully served at 80% of needs met

export const RECOMMENDATIONS = [
  { n: 1, title: "Score the portfolio on employee outcomes",
    view: "outcomes", outcomes: [5, 15],
    body: "Survey what BCGers are trying to get done and how well today’s tools serve each outcome, then fund the largest gaps first." },
  { n: 2, title: "Sequence adoption in waves by shared need",
    view: "waves", outcomes: [13, 9, 12],
    body: "Start with the group whose needs are closest to fully met, bring that wave to full adoption, and let its feedback set the next investment." },
  { n: 3, title: "Report value alongside usage",
    view: "scorecard", outcomes: [15, 5, 2],
    body: "Add outcome satisfaction, time returned, reuse and cost to serve to the leadership view so investment decisions rest on evidence." },
];

export const PLAN = [
  { phase: "Listen", days: "Days 1–30", deliverable: "Outcome list and journey map",
    items: [
      "Follow one working week end to end with case teams, conveners and enablers in at least three offices.",
      "Interview across cohorts to collect the outcomes people want, in their own words.",
      "Review support tickets, tool usage and marketplace data with the teams who own them.",
      "Learn the device, connectivity and meeting-room estate from the people who run it.",
    ] },
  { phase: "Measure", days: "Days 31–60", deliverable: "Validated ranking and baseline scorecard",
    items: [
      "Survey importance and satisfaction for every outcome across the firm.",
      "Group employees by shared needs using the survey results.",
      "Map each group’s outcomes to what the portfolio delivers today.",
      "Publish the first scorecard with real baselines.",
    ] },
  { phase: "Sequence", days: "Days 61–90", deliverable: "Funded wave plan",
    items: [
      "Name wave one and the investments that complete it.",
      "Bring investment trade-offs to leadership with cost to serve next to experience.",
      "Agree trust and review standards for agents with the Centre of Excellence leads.",
      "Set the feedback rhythm that decides what each next wave needs.",
    ] },
];

// What this outside-in view cannot know, and how each gap closes.
export const UNKNOWNS = [
  { gap: "Which outcomes BCGers rank highest", close: "Interviews and the outcome survey" },
  { gap: "How satisfied each group is today", close: "Survey scores by group and office" },
  { gap: "Cost to serve by portfolio", close: "Finance and vendor data" },
  { gap: "The device, connectivity and room estate", close: "Time with the teams who run it" },
];

export const SCORECARD = [
  { measure: "Outcome satisfaction", tells: "Whether the tools are getting better at the jobs people have", how: "Importance and satisfaction survey, by group", cadence: "Twice a year" },
  { measure: "Time returned and where it goes", tells: "Whether saved hours reach client value", how: "Pulse question plus case team sampling", cadence: "Quarterly" },
  { measure: "Reuse of shared AI assets", tells: "Whether building is compounding or duplicating", how: "Share of agent runs that use a published, reviewed asset", cadence: "Monthly" },
  { measure: "Time back to task", tells: "How quickly a tech problem stops costing work", how: "Support data, from first contact to resumed work", cadence: "Monthly" },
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

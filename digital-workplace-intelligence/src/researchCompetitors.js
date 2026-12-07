// Public vendor positioning checked 6 Dec 2026. A linked feature is evidence
// of vendor-described capability, not verified performance, availability for
// this client, integration permission, or BCG's current stack.
export const RESEARCH_DIMENSIONS = [
  { id: "capture", label: "Capture & transcripts", short: "Capture", icon: "transcript", route: "brief" },
  { id: "rooms", label: "Calendar & room readiness", short: "Rooms", icon: "setup", route: "rooms" },
  { id: "context", label: "Artifact & context continuity", short: "Context", icon: "handoff", route: "today" },
  { id: "actions", label: "Handoff & next actions", short: "Actions", icon: "plan", route: "caseplan" },
  { id: "governance", label: "Governance & analytics", short: "Governance", icon: "track", route: "scorecard" },
];

const source = (label, url) => ({ label, url, checked: "6 Dec 2026" });
const cell = (label, note, sourceRef, route) => ({ label, note, source: sourceRef, route, basis: "Public" });
const unknown = (route) => ({ label: "Not mapped", note: "No narrowly sourced claim in this pass. This cell is unassessed, not a missing feature.", source: null, route, basis: "Unassessed" });

export const RESEARCH_COMPETITORS = [
  {
    id: "zoom", name: "Zoom Workplace", focus: "Meeting and room capture",
    cells: {
      capture: cell("Summary + transcript", "Zoom documents meeting summaries and optional transcripts; availability depends on account settings and host action.", source("Zoom Support · Meeting Summary", "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058013"), "brief"),
      rooms: cell("Room capture", "Zoom documents AI recording from Zoom Rooms, including scheduled and ad hoc room meetings.", source("Zoom Support · Recording with AI in Zoom Rooms", "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0081296"), "rooms"),
      context: unknown("today"),
      actions: cell("Recording next steps", "Smart recording describes action items and next steps within the recording workflow. Case-plan handoff is a separate prototype hypothesis.", source("Zoom Support · Smart recording", "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0061101"), "caseplan"),
      governance: cell("AI usage dashboard", "Zoom describes an AI dashboard for adoption and usage. This does not establish case-level value measurement.", source("Zoom Support · AI dashboard", "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0074179"), "scorecard"),
    },
  },
  {
    id: "teams", name: "Microsoft Teams", focus: "Recap with room operations",
    cells: {
      capture: cell("Intelligent recap", "Microsoft documents recap for eligible recorded or transcribed meetings, subject to licensing and policy.", source("Microsoft Learn · Intelligent recap", "https://learn.microsoft.com/en-us/microsoftteams/intelligent-recap-calls-meetings"), "brief"),
      rooms: cell("Rooms health", "Teams Rooms management exposes device and peripheral health. This is an administrative signal, not proof of a client-ready room check.", source("Microsoft Learn · Managing Teams Rooms", "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-manage"), "rooms"),
      context: cell("Meeting recap", "The Meeting Recaps app centralizes recent eligible meeting recaps. Cross-case context continuity is not established here.", source("Microsoft Learn · Meeting Recaps app", "https://learn.microsoft.com/en-us/microsoftteams/manage-meeting-recaps-app"), "today"),
      actions: unknown("caseplan"),
      governance: cell("Policy controls", "Admins can control intelligent recap by meeting policy; this does not establish outcome-level analytics.", source("Microsoft Learn · Manage intelligent recap", "https://learn.microsoft.com/en-us/microsoftteams/manage-intelligent-recap-meetings"), "scorecard"),
    },
  },
  {
    id: "google", name: "Google Meet / Workspace", focus: "Notes connected to Calendar",
    cells: {
      capture: cell("Transcript + notes", "Meet documents transcripts and AI notes for eligible configurations, with host and consent controls.", source("Google Meet Help · Transcripts", "https://support.google.com/meet/answer/12849897"), "brief"),
      rooms: cell("Calendar attachment", "Meet transcripts attach to the Calendar event; this is meeting context, not room-health readiness.", source("Google Meet Help · Transcripts", "https://support.google.com/meet/answer/12849897"), "rooms"),
      context: cell("Notes in Docs", "Take notes for me creates a Docs recap linked from the Calendar event, subject to eligibility and sharing settings.", source("Google Meet Help · Take notes for me", "https://support.google.com/meet/answer/14754931"), "today"),
      actions: cell("Next steps in notes", "Google describes optional next-step sections in meeting notes. A case-plan decision brief remains a separate prototype response.", source("Google Meet Help · Take notes for me", "https://support.google.com/meet/answer/14754931"), "caseplan"),
      governance: cell("Host + consent controls", "Meet documents administrator consent settings and host controls. No case-level outcome analytics is asserted.", source("Google Meet Help · Take notes for me", "https://support.google.com/meet/answer/14754931"), "scorecard"),
    },
  },
  {
    id: "slack", name: "Slack Huddles", focus: "Conversation to shared canvas",
    cells: {
      capture: cell("AI huddle notes", "Slack documents AI notes and an embedded transcript where permitted, with participant notice and plan limits.", source("Slack Help · AI huddle notes", "https://slack.com/help/articles/31377193680019-Use-AI-to-take-huddle-notes-in-Slack"), "brief"),
      rooms: unknown("rooms"),
      context: cell("Canvas in thread", "Notes and action items appear in a canvas in the huddle thread. This is channel context, not a verified case record.", source("Slack Help · AI huddle notes", "https://slack.com/help/articles/31377193680019-Use-AI-to-take-huddle-notes-in-Slack"), "today"),
      actions: cell("Action items", "Slack describes action items in the shared notes canvas; assignment into this prototype's case plan is not live.", source("Slack Help · AI huddle notes", "https://slack.com/help/articles/31377193680019-Use-AI-to-take-huddle-notes-in-Slack"), "caseplan"),
      governance: cell("Admin access", "Slack documents plan and admin controls for AI features. This does not establish portfolio value analytics.", source("Slack Help · Manage AI access", "https://slack.com/help/articles/28244420881555-Manage-access-to-AI-features-in-Slack"), "scorecard"),
    },
  },
  {
    id: "asana", name: "Asana", focus: "Work-management comparator",
    cells: {
      capture: unknown("brief"),
      rooms: unknown("rooms"),
      context: cell("Agenda + notes", "Asana documents meeting projects with agenda items and notes; it is compared here for work coordination, not conferencing.", source("Asana Help · Team meetings", "https://help.asana.com/s/article/asana-for-team-meetings"), "today"),
      actions: cell("Tasks + owners", "Asana documents agenda and task updates during team meetings. This is a work-management comparator for follow-through.", source("Asana Help · Team meetings", "https://help.asana.com/s/article/asana-for-team-meetings"), "caseplan"),
      governance: unknown("scorecard"),
    },
  },
];

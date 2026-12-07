// Behavior modes describe how sample work progresses. The work-pattern selector
// uses these labels, which are an author's framework rather than job titles or
// measured traits.
export const BEHAVIOR_DIMENSIONS = [
  { id: "meetings", label: "Meeting density" },
  { id: "synthesis", label: "Evidence / synthesis load" },
  { id: "decisions", label: "Decision ownership" },
  { id: "handoff", label: "Handoff / continuity burden" },
  { id: "relationships", label: "Relationship continuity" },
  { id: "capacity", label: "Capacity sensitivity" },
  { id: "followThrough", label: "Follow-through burden" },
];

// Core and adjacent mean relevance to this proposed mode, not observed
// workload or a cross-profession average. Unmapped means unassessed.
export const BEHAVIOR_MODES = [
  { id: "conveners", name: "Conveners", description: "Prepare and close collaborative moments", core: ["meetings", "handoff", "followThrough"], adjacent: ["relationships", "decisions"] },
  { id: "enablers", name: "Enablers", description: "Remove blockers and restore flow", core: ["handoff", "followThrough"], adjacent: ["capacity", "relationships"] },
  { id: "builders", name: "Builders", description: "Create, reuse, and govern capabilities", core: ["synthesis", "handoff"], adjacent: ["decisions", "followThrough"] },
  { id: "deliverers", name: "Deliverers", description: "Synthesize evidence into case/client outputs", core: ["synthesis", "handoff", "followThrough"], adjacent: ["meetings", "capacity"] },
  { id: "stewards", name: "Stewards", description: "Allocate attention, value, risk, and investment", core: ["decisions", "capacity"], adjacent: ["synthesis", "relationships"] },
  { id: "orchestrators", name: "Orchestrators", description: "Balance capacity, staffing, milestones, and commitments", core: ["capacity", "decisions", "followThrough"], adjacent: ["meetings", "handoff"] },
];

export const GROUP_BEHAVIOR_MODES = {
  conveners: ["conveners"], caseteams: ["deliverers"], enablers: ["enablers"],
  builders: ["builders"], leaders: ["stewards"], teamleads: ["orchestrators"],
};
export const PERSONA_BEHAVIOR_MODES = {
  "Mina Park": ["conveners"],
  "Mateo Silva": ["deliverers"],
  "Aya Bello": ["enablers"],
  "Jonah Patel": ["builders"],
  "Claire Morgan": ["stewards"],
  "Wei Chen": ["orchestrators"],
};
export const behaviorRelevance = (mode, dimension) => mode.core.includes(dimension) ? "core" : mode.adjacent.includes(dimension) ? "adjacent" : "unmapped";

// Source populations provide provenance, never UI cohorts or persona scores.
// Different studies use different populations and units; no values are pooled.
export const RESEARCH_POPULATIONS = [
  { id: "consultants", label: "Consultants / project-based professionals", status: "Direct allocation evidence pending", note: "The sample case journey illustrates possible work; consultant-specific quantitative allocation remains unasserted." },
  { id: "legal", label: "Legal professionals", status: "Narrow public context", note: "An incubator subset and a secondary vendor-survey report cannot establish profession-wide averages." },
  { id: "executives", label: "C-level / senior executives", status: "Cross-industry public context", note: "Executive surveys inform decision and attention questions, not this firm's internal practice." },
  { id: "advisors", label: "Financial advisors / wealth professionals", status: "Role-guide context", note: "A career guide describes lead-advisor work; it is not a representative time-use survey." },
];

export const PROFESSIONAL_SOURCES = [
  { id: "mckinsey-time", title: "Making time management the organization's priority", url: "https://www.mckinsey.com/capabilities/people-and-organization/our-insights/making-time-management-the-organizations-priority", population: "executives", sample: "1,374 general-manager-and-above executives across industries and regions", period: "Survey: November 2011; published January 2013", metric: "Executive time allocation and satisfaction; survey proportions (not plotted)", type: "Public secondary survey context", confidence: "Scoped", limitation: "Cross-industry executive sample; no consultant-specific allocation or BCG denominator.", implication: "Attention allocation and capacity governance deserve direct validation.", unsupported: "A BCG executive workload rate or consultant time split." },
  { id: "mckinsey-decisions", title: "Decision making in the age of urgency", url: "https://www.mckinsey.com/capabilities/people-and-organization/our-insights/decision-making-in-the-age-of-urgency", population: "executives", sample: "1,259 cross-industry respondents; 1,228 familiar with organizational decisions", period: "Survey: February 2018; published April 2019", metric: "Decision effectiveness and time; survey responses (not plotted)", type: "Public secondary survey context", confidence: "Scoped", limitation: "Cross-industry decision survey; not an audit of this firm's decision rights.", implication: "Inspect ownership of cross-cutting decisions and follow-through.", unsupported: "A BCG decision-cycle benchmark or internal governance rating." },
  { id: "aba-automation", title: "There's room for improvement in legal industry automation", url: "https://www.americanbar.org/groups/journal/articles/2021/there-s-room-for-improvement-in-legal-industry-s-automation-adop/", population: "legal", sample: "Secondary report of a vendor survey of legal timekeepers; denominator not verified", period: "Published August 2021", metric: "Administrative automation experience; qualitative direction only", type: "Public secondary report", confidence: "Limited · direct page unavailable at review", limitation: "Vendor survey scope and denominator could not be independently verified from the live page.", implication: "Test whether administrative handoffs interrupt legal work.", unsupported: "A profession-wide automation rate or comparable workload percentage." },
  { id: "aba-incubator", title: "Results of the Legal Incubator Lawyers' Survey", url: "https://www.americanbar.org/content/dam/aba/publications/center-for-innovation/deliveryoflegalservices/delivery-legal-incubator-survey-2021.pdf", population: "legal", sample: "114 self-selected incubator-lawyer responses from a known pool of 843; selected questions use smaller subsets", period: "April 2021", metric: "Practice and training needs; question-specific response counts (not plotted)", type: "Public survey · narrow legal-incubator subset", confidence: "Limited · direct PDF intermittently unavailable", limitation: "Self-selected incubator sample across 18 states; not representative of all legal professionals or observed time allocation.", implication: "Client communication and time management are validation topics for this subset.", unsupported: "A legal-profession meeting-density or time-use average." },
  { id: "cfp-career", title: "Financial Planning Career Paths Guide", url: "https://www.cfp.net/-/media/files/cfp-board/center-for-financial-planning/financial-planning-career-paths-guide.pdf", population: "advisors", sample: "Lead advisor / managing director role guide with interviewed advisors; denominator not stated", period: "Publication date not verified in source", metric: "Role narrative about client meetings and preparation; no comparable time-use unit", type: "Public professional role guide", confidence: "Scoped qualitative", limitation: "Role illustration, not a representative or current advisor telemetry sample.", implication: "Test relationship continuity and meeting preparation in advisor workflows.", unsupported: "A comparable advisor meeting rate or firm-wide allocation percentage." },
];

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Brain, AlertTriangle, Compass, Users, Shield, Layers, Sparkles, ClipboardList, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const lenses = [
  {
    id: "sensemaking",
    label: "Sensemaking",
    icon: Brain,
    description: "How people are interpreting what is happening and filling in gaps.",
  },
  {
    id: "psych_safety",
    label: "Psychological Safety",
    icon: Shield,
    description: "Whether people feel safe naming risk, conflict, or uncertainty.",
  },
  {
    id: "role_clarity",
    label: "Role Clarity",
    icon: Layers,
    description: "How clear ownership, decision rights, and accountability actually are.",
  },
  {
    id: "team_dynamics",
    label: "Team Dynamics",
    icon: Users,
    description: "The relational patterns, trust, and tension shaping the work.",
  },
  {
    id: "leadership_signal",
    label: "Leadership Signal",
    icon: Compass,
    description: "What leaders are unintentionally reinforcing through behavior or silence.",
  },
];

const interventionLibrary = {
  burnout: [
    "Reset priorities for the next 30 days and explicitly pause nonessential work.",
    "Separate high performers from high sustainability. Explore where output is masking strain.",
    "Create a capacity conversation with visible tradeoffs, not just encouragement to self-manage better.",
  ],
  conflict: [
    "Facilitate a structured conversation focused on role expectations, not personality assumptions.",
    "Name the shared goal first, then surface where incentives or interpretations diverged.",
    "Clarify what decisions require collaboration versus consultation versus direct ownership.",
  ],
  ambiguity: [
    "Translate strategy into 3 to 5 concrete outcomes with owners and timelines.",
    "Document decision rights and escalation paths so uncertainty does not become drift.",
    "Run a short sensemaking loop: what do we know, what do we assume, what is still unclear.",
  ],
  trust: [
    "Address the smallest visible breach directly before it becomes culture.",
    "Create a feedback structure that is specific, time-bound, and tied to shared norms.",
    "Model leadership transparency by naming what is known, unknown, and in progress.",
  ],
  change: [
    "Narrate the change repeatedly across forums so people do not fill silence with fear.",
    "Anticipate identity loss during transition, not just process confusion.",
    "Pair structural changes with relational check-ins to reduce uncertainty and rumor.",
  ],
};

function getKeywords(text) {
  const lower = text.toLowerCase();
  return {
    burnout:
      /burnout|overload|overwhelmed|exhausted|capacity|too much|stretched|attrition|fatigue/.test(lower),
    conflict: /conflict|tension|friction|resentment|disagree|misaligned|clash|rupture/.test(lower),
    ambiguity: /unclear|ambiguity|confused|murky|undefined|ownership|decision|priorit/.test(lower),
    trust: /trust|psychological safety|afraid|hesitant|fear|silence|withholding|defensive/.test(lower),
    change: /change|transition|reorg|restructure|growth|new leader|new team|shift/.test(lower),
    remote: /remote|distributed|virtual|across time zones/.test(lower),
    manager: /manager|director|leader|executive|vp|chief/.test(lower),
  };
}

function buildAnalysis({ challenge, teamSize, orgStage, urgency, selectedLenses }) {
  const flags = getKeywords(challenge);

  const likelyDynamics = [];
  const risks = [];
  const interventions = [];
  const questions = [];

  if (flags.ambiguity) {
    likelyDynamics.push("The team may be compensating for unclear priorities or decision rights by relying on informal influence, urgency, or personality.");
    risks.push("Execution drift caused by unclear ownership and too many implicit assumptions.");
    interventions.push(...interventionLibrary.ambiguity);
    questions.push("Where does decision-making actually sit today, and where do people believe it sits?");
  }

  if (flags.burnout) {
    likelyDynamics.push("Strong performance may be masking structural strain. The system may be rewarding responsiveness more than sustainability.");
    risks.push("Burnout, avoidable turnover, and declining quality hidden beneath high output.");
    interventions.push(...interventionLibrary.burnout);
    questions.push("What work is currently being treated as urgent that is actually optional, legacy, or under-scoped?");
  }

  if (flags.conflict) {
    likelyDynamics.push("What looks interpersonal may actually be structural: competing incentives, fuzzy boundaries, or inconsistent leadership expectations.");
    risks.push("Conflict hardening into narrative, blame, or siloed behavior.");
    interventions.push(...interventionLibrary.conflict);
    questions.push("What are people protecting: status, clarity, trust, capacity, or control?");
  }

  if (flags.trust) {
    likelyDynamics.push("People may be editing themselves because the environment feels risky, consequences feel unclear, or candor has not been rewarded.");
    risks.push("Important information staying below the surface until it becomes crisis.");
    interventions.push(...interventionLibrary.trust);
    questions.push("What is currently hard to say out loud, and what does that tell you about the culture?");
  }

  if (flags.change) {
    likelyDynamics.push("The challenge may be less about process failure and more about people trying to reorient during transition.");
    risks.push("Rumor, identity threat, and change fatigue undermining trust and focus.");
    interventions.push(...interventionLibrary.change);
    questions.push("What story have people created to explain this change, and who shaped that story?");
  }

  if (orgStage === "scaling") {
    likelyDynamics.push("As the organization scales, informal coordination may no longer be enough. Legacy habits can start to strain under complexity.");
    risks.push("Leadership bottlenecks and inconsistent management practices during growth.");
  }

  if (teamSize === "large") {
    likelyDynamics.push("With a larger team, misalignment spreads faster unless decisions, norms, and communication channels are made explicit.");
  }

  if (urgency === "high") {
    risks.push("High urgency can create false clarity, where movement is mistaken for alignment.");
    questions.push("What needs a fast decision now, and what needs a better diagnosis first?");
  }

  if (flags.remote) {
    likelyDynamics.push("Distributed work may be amplifying ambiguity because informal repair and context sharing are harder to access.");
  }

  if (likelyDynamics.length === 0) {
    likelyDynamics.push("This challenge appears to involve a mix of role clarity, leadership signaling, and team interpretation. The presenting issue may not be the root issue.");
    risks.push("Treating the symptom instead of the system.");
    interventions.push("Map the challenge across structure, behavior, and meaning before choosing an intervention.");
    questions.push("What is the simplest explanation for the pattern, and what might you be missing if you stop there?");
  }

  const lensReadouts = selectedLenses.map((lensId) => {
    switch (lensId) {
      case "sensemaking":
        return {
          title: "Sensemaking",
          insight: "People are likely filling gaps with assumptions. The absence of clear narrative can become its own narrative.",
        };
      case "psych_safety":
        return {
          title: "Psychological Safety",
          insight: "Notice whether people are naming concerns directly or speaking in softened, coded ways. That is a signal about risk in the environment.",
        };
      case "role_clarity":
        return {
          title: "Role Clarity",
          insight: "Look for overlaps, ownership gaps, or decision ambiguity. Many leadership problems are really design problems.",
        };
      case "team_dynamics":
        return {
          title: "Team Dynamics",
          insight: "Patterns of trust, avoidance, coalition-building, or resentment may be shaping the work more than formal process suggests.",
        };
      case "leadership_signal":
        return {
          title: "Leadership Signal",
          insight: "People watch what leaders reward, tolerate, rush past, or leave unnamed. Silence is often interpreted as instruction.",
        };
      default:
        return null;
    }
  }).filter(Boolean);

  const dedupedInterventions = [...new Set(interventions)].slice(0, 5);
  const dedupedRisks = [...new Set(risks)].slice(0, 4);
  const dedupedDynamics = [...new Set(likelyDynamics)].slice(0, 4);
  const dedupedQuestions = [...new Set(questions)].slice(0, 4);

  const summary = `This situation appears to be shaped by ${selectedLenses.length > 1 ? "interlocking organizational dynamics" : "an organizational dynamic"}, not just an isolated performance issue. The most useful next move is to slow down long enough to diagnose what is structural, what is relational, and what meaning people are making of the situation before choosing a fix.`;

  return {
    summary,
    lensReadouts,
    likelyDynamics: dedupedDynamics,
    risks: dedupedRisks,
    interventions: dedupedInterventions,
    questions: dedupedQuestions,
  };
}

export default function AILeadershipSensemakingTool() {
  const [challenge, setChallenge] = useState("");
  const [teamSize, setTeamSize] = useState("mid");
  const [orgStage, setOrgStage] = useState("established");
  const [urgency, setUrgency] = useState("medium");
  const [leaderRole, setLeaderRole] = useState("");
  const [selectedLenses, setSelectedLenses] = useState([
    "sensemaking",
    "role_clarity",
    "leadership_signal",
  ]);
  const [hasRun, setHasRun] = useState(false);

  const analysis = useMemo(() => {
    if (!challenge.trim()) return null;
    return buildAnalysis({ challenge, teamSize, orgStage, urgency, selectedLenses, leaderRole });
  }, [challenge, teamSize, orgStage, urgency, selectedLenses, leaderRole]);

  const toggleLens = (id) => {
    setSelectedLenses((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="space-y-3">
            <Badge className="rounded-full px-3 py-1 text-xs">Prototype</Badge>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight md:text-5xl">
                AI Leadership Sensemaking Tool
              </h1>
              <p className="max-w-2xl text-base text-slate-600 md:text-lg">
                A prototype for leaders navigating ambiguity, conflict, burnout, and change.
                Describe the challenge, choose your lenses, and generate a structured diagnosis
                with practical interventions.
              </p>
            </div>
          </div>

          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl">Describe the leadership challenge</CardTitle>
              <CardDescription>
                This works best when you include what is happening, who is involved, and why it feels stuck.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <Textarea
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                placeholder="Example: Our highest-performing team is missing deadlines, people are visibly exhausted, and managers are escalating everything. Leadership says the issue is time management, but I think the team is structurally overloaded and unclear on priorities."
                className="min-h-[180px] rounded-2xl"
              />

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Your role</label>
                  <Input
                    value={leaderRole}
                    onChange={(e) => setLeaderRole(e.target.value)}
                    placeholder="Chief of Staff, Team Lead, People Manager..."
                    className="rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Team size</label>
                  <Select value={teamSize} onValueChange={setTeamSize}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">1 to 8 people</SelectItem>
                      <SelectItem value="mid">9 to 25 people</SelectItem>
                      <SelectItem value="large">26+ people</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Organization stage</label>
                  <Select value={orgStage} onValueChange={setOrgStage}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="early">Early / emerging</SelectItem>
                      <SelectItem value="scaling">Scaling / growing quickly</SelectItem>
                      <SelectItem value="established">Established</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Urgency</label>
                  <Select value={urgency} onValueChange={setUrgency}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Select urgency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-medium text-slate-700">Choose diagnostic lenses</h3>
                  <p className="text-sm text-slate-500">Select the frameworks you want the tool to prioritize.</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {lenses.map((lens) => {
                    const Icon = lens.icon;
                    const active = selectedLenses.includes(lens.id);
                    return (
                      <button
                        key={lens.id}
                        type="button"
                        onClick={() => toggleLens(lens.id)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-900 hover:border-slate-300"
                        }`}
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          <span className="font-medium">{lens.label}</span>
                        </div>
                        <p className={`text-sm ${active ? "text-slate-200" : "text-slate-600"}`}>
                          {lens.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button
                onClick={() => setHasRun(true)}
                className="rounded-2xl px-5"
                disabled={!challenge.trim() || selectedLenses.length === 0}
              >
                Generate sensemaking analysis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="space-y-6"
        >
          <Card className="rounded-2xl border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Sparkles className="h-5 w-5" />
                Analysis output
              </CardTitle>
              <CardDescription>
                Structured diagnosis designed to help a leader move from reaction to reflection.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!hasRun || !analysis ? (
                <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                  Add your challenge and click <span className="font-medium">Generate sensemaking analysis</span> to view the prototype output.
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-2xl bg-slate-900 p-5 text-slate-50">
                    <div className="mb-2 text-sm font-medium text-slate-300">Summary</div>
                    <p className="leading-7">{analysis.summary}</p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">What may be happening beneath the surface</h3>
                    <div className="space-y-3">
                      {analysis.likelyDynamics.map((item, idx) => (
                        <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <Card className="rounded-2xl border-slate-200 shadow-none">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <AlertTriangle className="h-4 w-4" />
                          Risks to watch
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm text-slate-700">
                        {analysis.risks.map((risk, idx) => (
                          <div key={idx} className="rounded-xl bg-slate-50 p-3">{risk}</div>
                        ))}
                      </CardContent>
                    </Card>

                    <Card className="rounded-2xl border-slate-200 shadow-none">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-base">
                          <ClipboardList className="h-4 w-4" />
                          Reflective questions
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm text-slate-700">
                        {analysis.questions.map((q, idx) => (
                          <div key={idx} className="rounded-xl bg-slate-50 p-3">{q}</div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Recommended interventions</h3>
                    <div className="space-y-3">
                      {analysis.interventions.map((item, idx) => (
                        <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Lens readout</h3>
                    <div className="grid gap-3">
                      {analysis.lensReadouts.map((lens, idx) => (
                        <div key={idx} className="rounded-2xl bg-slate-50 p-4">
                          <div className="mb-1 font-medium text-slate-900">{lens.title}</div>
                          <p className="text-sm leading-6 text-slate-700">{lens.insight}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

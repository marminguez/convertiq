export interface UXAgentResult {
  agent: "ux";
  score: number;
  headline: string;
  findings: Array<{
    heuristic: string;
    problem: string;
    element: string;
    severity: "critical" | "major" | "minor";
  }>;
  quick_wins: Array<{
    action: string;
    impact: string;
  }>;
}

export interface BehavioralAgentResult {
  agent: "behavioral";
  score: number;
  headline: string;
  findings: Array<{
    principle: string;
    explanation: string;
    element: string;
    impact: "high" | "medium" | "low";
  }>;
  quick_wins: Array<{
    action: string;
    psychology: string;
  }>;
}

export interface CROAgentResult {
  agent: "cro";
  score: number;
  headline: string;
  overall_cvr_estimate: string;
  findings: Array<{
    hypothesis: string;
    control: string;
    variant: string;
    metric: string;
    ice_score: {
      impact: number;
      confidence: number;
      ease: number;
      total: number;
    };
    estimated_cvr_lift: string;
  }>;
  priority_test: string;
}

export interface DevAgentResult {
  agent: "dev";
  implementations: Array<{
    hypothesis_ref: string;
    difficulty: "easy" | "medium" | "hard";
    estimated_dev_time: string;
    code_snippet: string;
    ab_tool_setup: string;
    ga4_tracking: string;
    notes: string;
  }>;
}

export interface UnifiedReport {
  url: string;
  overall_score: number;
  score_label: "Critical" | "Poor" | "Average" | "Good" | "Excellent";
  agents: {
    ux: UXAgentResult;
    behavioral: BehavioralAgentResult;
    cro: CROAgentResult;
    dev: DevAgentResult;
  };
}

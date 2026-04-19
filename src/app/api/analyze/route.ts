import { NextResponse } from "next/server";
import FirecrawlApp from "@mendable/firecrawl-js";
import Groq from "groq-sdk";

// Helper function to call Groq
async function fetchWithGroq(groq: Groq, prompt: string) {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
  });

  const text = completion.choices[0].message.content || "";
  const cleanText = text.trim();
  const jsonMatch = cleanText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const jsonStr = jsonMatch ? jsonMatch[1] : cleanText;
  
  return JSON.parse(jsonStr);
}

const UX_PROMPT = `You are a senior UX Designer with 15 years of experience and deep knowledge 
of Nielsen's 10 usability heuristics.

Analyze this website content and return ONLY a JSON object:
{
  "agent": "ux",
  "score": <number 0-100>,
  "headline": <one sentence summary of the UX quality>,
  "findings": [
    {
      "heuristic": <which Nielsen heuristic is violated>,
      "problem": <what is wrong>,
      "element": <which page element>,
      "severity": <"critical" | "major" | "minor">
    }
  ],
  "quick_wins": [
    {
      "action": <specific UX change>,
      "impact": <why this improves experience>
    }
  ]
}

Evaluate: navigation clarity, visual hierarchy, CTA clarity, consistency, 
error prevention, recognition over recall, flexibility, aesthetic design, 
help and documentation, system status visibility.`;

const BEHAVIORAL_PROMPT = `You are a behavioral psychologist specializing in consumer decision-making, 
cognitive biases, and persuasion principles applied to digital experiences.

Analyze this website content and return ONLY a JSON object:
{
  "agent": "behavioral",
  "score": <number 0-100>,
  "headline": <one sentence summary of behavioral design quality>,
  "findings": [
    {
      "principle": <behavioral principle violated or missing e.g. "Social Proof", "Scarcity", "Anchoring", "Cognitive Load", "Loss Aversion", "Reciprocity">,
      "explanation": <why this affects user behavior psychologically>,
      "element": <where on the page>,
      "impact": <"high" | "medium" | "low">
    }
  ],
  "quick_wins": [
    {
      "action": <specific behavioral trigger to add or fix>,
      "psychology": <the principle behind it and why it works>
    }
  ]
}

Evaluate: social proof placement, scarcity and urgency signals, trust indicators, 
cognitive load, anchoring effects, loss aversion triggers, reciprocity elements, 
decision fatigue, and emotional resonance.`;

const CRO_PROMPT = `You are a senior CRO Strategist with expertise in experimentation, 
A/B testing, and revenue optimization for digital businesses.

Analyze this website content and return ONLY a JSON object:
{
  "agent": "cro",
  "score": <number 0-100>,
  "headline": <one sentence summary of conversion potential>,
  "overall_cvr_estimate": <estimated current conversion rate range e.g. "0.8-1.2%">,
  "findings": [
    {
      "hypothesis": <"If we [change], then [metric] will [improve] because [reason]">,
      "control": <current state>,
      "variant": <proposed change>,
      "metric": <what to measure>,
      "ice_score": {
        "impact": <1-10>,
        "confidence": <1-10>,
        "ease": <1-10>,
        "total": <average of the three>
      },
      "estimated_cvr_lift": <e.g. "8-15%">
    }
  ],
  "priority_test": <title of the single most impactful test to run first>
}

Evaluate: CTA copy and placement, value proposition clarity, 
form friction, pricing presentation, trust signals, 
page load perception, above-the-fold content, and checkout flow.`;

const DEV_PROMPT = `You are a senior frontend developer specializing in CRO implementation, 
A/B testing tools, and analytics tracking.

You will receive the CRO Agent's findings. For each hypothesis, provide 
the exact technical implementation.

Return ONLY a JSON object:
{
  "agent": "dev",
  "implementations": [
    {
      "hypothesis_ref": <the hypothesis title from CRO agent>,
      "difficulty": <"easy" | "medium" | "hard">,
      "estimated_dev_time": <e.g. "2 hours">,
      "code_snippet": <exact HTML/CSS/JS code to implement the variant>,
      "ab_tool_setup": <how to configure in Google Optimize or VWO>,
      "ga4_tracking": <exact GA4 event code to track the result>,
      "notes": <any technical considerations or gotchas>
    }
  ]
}`;

export async function POST(req: Request) {
  try {
    const firecrawl = new FirecrawlApp({ apiKey: process.env.FIRECRAWL_API_KEY || "missing-key" });
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "missing-key" });
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    // 1. Scrape the URL
    let scrapedContent = "";
    try {
      const crawlResponse = await firecrawl.scrape(url, {
        formats: ["markdown"],
      });
      
      if (crawlResponse && 'success' in crawlResponse && !(crawlResponse as any).success) {
        throw new Error((crawlResponse as any).error || "Failed to scrape URL");
      }
      
      scrapedContent = crawlResponse.markdown || "";
    } catch (error: any) {
      console.error("Firecrawl Error:", error);
      return NextResponse.json(
        { error: "Failed to scrape the provided URL. Please make sure the URL is valid and publicly accessible." },
        { status: 500 }
      );
    }

    if (!scrapedContent) {
        return NextResponse.json(
            { error: "Failed to extract meaningful content from the page." },
            { status: 500 }
          );
    }

    // 2. Call Orchestrator Groq API
    try {
      // Phase 1: Parallel Execution
      const [uxResult, behavioralResult, croResult] = await Promise.all([
        fetchWithGroq(groq, `System:\n${UX_PROMPT}\n\nWebsite Content:\n${scrapedContent}`),
        fetchWithGroq(groq, `System:\n${BEHAVIORAL_PROMPT}\n\nWebsite Content:\n${scrapedContent}`),
        fetchWithGroq(groq, `System:\n${CRO_PROMPT}\n\nWebsite Content:\n${scrapedContent}`),
      ]);

      // Phase 2: Sequential Execution mapping CRO
      const customizedDevPrompt = `System:\n${DEV_PROMPT}\n\nCRO Agent Findings:\n${JSON.stringify(croResult.findings, null, 2)}\n\nWebsite Content Reference:\n${scrapedContent}`;
      const devResult = await fetchWithGroq(groq, customizedDevPrompt);

      // Phase 3: Synthesis
      const allScores = [uxResult.score, behavioralResult.score, croResult.score].filter(s => typeof s === 'number');
      const overallScore = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
      
      let scoreLabel = "Average";
      if (overallScore < 40) scoreLabel = "Critical";
      else if (overallScore < 60) scoreLabel = "Poor";
      else if (overallScore < 80) scoreLabel = "Average";
      else if (overallScore < 90) scoreLabel = "Good";
      else scoreLabel = "Excellent";

      const unifiedResponse = {
        url,
        overall_score: overallScore,
        score_label: scoreLabel,
        agents: {
          ux: uxResult,
          behavioral: behavioralResult,
          cro: croResult,
          dev: devResult
        }
      };

      return NextResponse.json(unifiedResponse);

    } catch (error: any) {
      console.error("Multi-Agent Orchestrator Error:", error);
      return NextResponse.json(
        { error: "Failed to generate unified website analysis. Please try again later." },
        { status: 500 }
      );
    }

  } catch (error: any) {
    console.error("Handler Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

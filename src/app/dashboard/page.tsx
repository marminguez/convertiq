"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, Loader2, ArrowRight, AlertTriangle, Lightbulb, Beaker, 
  CheckCircle2, Palette, Brain, LineChart, Code2, Lock, Copy, Check 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gauge } from "@/components/ui/gauge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { UnifiedReport } from "@/lib/types";
import { getSession, UserProfile, updateAnalysesUsed } from "@/lib/auth";
import { PricingSection } from "@/components/PricingSection";

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative rounded-lg bg-zinc-950 overflow-hidden border border-border group">
      <div className="flex justify-between items-center px-4 py-2 bg-zinc-900 border-b border-zinc-800 text-zinc-400 text-xs font-mono">
        <span>{language}</span>
        <button onClick={copy} className="hover:text-white transition-colors" title="Copy code">
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm text-zinc-100 font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UnifiedReport | null>(null);
  
  const [pricingOpen, setPricingOpen] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.push("/login");
    } else {
      setUser(session);
    }
  }, [router]);

  if (!user) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary w-8 h-8"/></div>;

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    if (user.analysesUsed >= user.analysesLimit) {
      setPricingOpen(true);
      return;
    }

    let validUrl = url;
    if (!validUrl.startsWith("http://") && !validUrl.startsWith("https://")) {
      validUrl = "https://" + validUrl;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: validUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze website");
      }

      setResult(data);
      
      const newCount = updateAnalysesUsed(user.id, user.analysesUsed);
      if (newCount !== undefined) {
        setUser({ ...user, analysesUsed: newCount });
      }

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const getImpactColor = (impact?: string) => {
    switch (impact?.toLowerCase()) {
      case "high":
      case "critical":
        return "bg-destructive text-destructive-foreground";
      case "medium":
      case "major":
        return "bg-amber-500 text-white";
      case "low":
      case "minor":
        return "bg-accent text-accent-foreground";
      default:
        return "bg-accent text-accent-foreground";
    }
  };

  const handleLockedTabClick = () => {
    setPricingOpen(true);
  };

  const isAgentLocked = (agentName: "behavioral" | "cro" | "dev") => {
    const tier = user.plan;
    if (tier === "pro" || tier === "agency") return false;
    if (tier === "starter" && agentName === "behavioral") return false;
    return true;
  };

  return (
    <main className="min-h-screen p-4 md:p-8 lg:p-12 mb-12 flex flex-col items-center">
      <Dialog open={pricingOpen} onOpenChange={setPricingOpen}>
        <DialogContent className="max-w-7xl lg:w-fit border-border bg-card overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-3xl font-extrabold text-center mb-4">Unlock the full audit</DialogTitle>
            <DialogDescription className="text-center text-lg mb-8">
              Upgrade your plan to unlock more monthly analyses and access all advanced AI agents.
            </DialogDescription>
          </DialogHeader>
          <PricingSection currentUser={user} isModal={true} />
        </DialogContent>
      </Dialog>

      <div className="w-full max-w-6xl flex justify-between items-center mb-12 pt-4">
        <div>
          <h2 className="text-3xl font-bold">Dashboard</h2>
          <p className="text-muted-foreground mt-1">Run new audits and view history.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!result && (
          <motion.div
            key="dashboard-input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-3xl flex flex-col items-center space-y-8"
          >
            <form
              onSubmit={handleAnalyze}
              className="w-full relative group bg-card border border-border focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all rounded-full p-2 flex items-center shadow-lg"
            >
              <div className="pl-4 pr-2 text-muted-foreground">
                <Search size={20} />
              </div>
              <input
                type="text"
                placeholder="https://yourwebsite.com"
                className="flex-1 bg-transparent border-none outline-none text-lg py-3 px-2 placeholder:text-muted-foreground/50 h-full text-foreground"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isLoading}
                required
              />
              <Button 
                type="submit" 
                size="lg" 
                className="rounded-full px-8 text-base font-semibold shadow-lg shadow-primary/20 h-12"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Run Audit <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </form>

            <div className="w-full bg-accent/5 border border-accent/20 rounded-xl p-6 text-sm text-center text-muted-foreground">
              You have <span className="font-bold text-foreground">{user.analysesLimit === 999999 ? 'Unlimited' : user.analysesLimit - user.analysesUsed}</span> analyses remaining this month.
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2 text-destructive bg-destructive/10 px-4 py-3 rounded-lg border border-destructive/20 w-full"
              >
                <AlertTriangle size={20} />
                <p>{error}</p>
              </motion.div>
            )}
            
            {isLoading && (
               <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               className="mt-12 text-center text-muted-foreground animate-pulse flex flex-col items-center space-y-4"
             >
                <div className="relative w-24 h-24">
                  <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin"></div>
                  <div className="absolute inset-2 rounded-full border-r-2 border-accent animate-spin-reverse delay-150"></div>
                  <div className="absolute inset-4 rounded-full border-b-2 border-primary/50 animate-spin delay-300"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Search className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <p>Scraping and analyzing with 4 concurrent AI protocols...</p>
             </motion.div>
            )}
          </motion.div>
        )}

        {result && (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full max-w-6xl space-y-8"
          >
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center bg-card border border-border p-4 rounded-2xl shadow-sm">
              <div className="text-sm text-muted-foreground truncate max-w-md w-full mb-4 sm:mb-0">
                Analyzed: <span className="text-foreground font-medium">{url}</span>
              </div>
              <Button variant="outline" onClick={() => setResult(null)}>
                Run another audit
              </Button>
            </div>

            {/* Top Overview Section */}
            <div className="flex flex-col lg:flex-row gap-6">
              <Card className="lg:w-1/3 flex flex-col items-center justify-center p-8 border-border bg-card shadow-sm">
                <Gauge 
                  value={result.overall_score} 
                  label="Overall Conversion Score" 
                  size={200}
                  strokeWidth={16}
                />
                <div className="mt-4 flex items-center gap-2">
                  <Badge variant={
                    result.score_label === "Critical" || result.score_label === "Poor" ? "destructive" :
                    result.score_label === "Average" ? "secondary" : "default"
                  } className={result.score_label === "Average" ? "bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 font-bold px-3 py-1 text-sm" : "font-bold px-3 py-1 text-sm"}>
                    {result.score_label}
                  </Badge>
                </div>
              </Card>
              
              <div className="lg:w-2/3">
                <Tabs defaultValue="ux" className="w-full">
                  <TabsList className="grid grid-cols-2 md:grid-cols-4 bg-muted/50 p-1 mb-4 h-auto md:h-12 border border-border rounded-xl">
                    <TabsTrigger value="ux" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg py-2">
                      <Palette className="w-4 h-4 mr-2" /> UX
                    </TabsTrigger>
                    <TabsTrigger value="behavioral" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg py-2">
                       <Brain className="w-4 h-4 mr-2" /> Behavioral
                    </TabsTrigger>
                    <TabsTrigger value="cro" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg py-2">
                      <LineChart className="w-4 h-4 mr-2" /> CRO Strat
                    </TabsTrigger>
                    <TabsTrigger value="dev" className="data-[state=active]:bg-card data-[state=active]:shadow-sm rounded-lg py-2">
                      <Code2 className="w-4 h-4 mr-2" /> Dev
                    </TabsTrigger>
                  </TabsList>

                  {/* UX AGENT TAB */}
                  <TabsContent value="ux" className="animate-in fade-in-50 duration-500">
                    <Card className="border-border">
                      <CardHeader className="bg-primary/5 pb-8 border-b border-border/50">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-2xl flex items-center gap-2 text-primary">
                              <Palette className="h-6 w-6" /> UX Specialist
                            </CardTitle>
                            <CardDescription className="text-base mt-2">{result.agents.ux.headline}</CardDescription>
                          </div>
                          <div className="text-center bg-card rounded-full h-16 w-16 flex items-center justify-center border-4 border-primary/20 shadow-inner">
                            <span className="text-xl font-bold text-primary">{result.agents.ux.score}</span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-6">
                        <h3 className="text-lg font-bold mb-4">Usability Findings</h3>
                        <div className="space-y-4">
                          {result.agents.ux.findings.map((finding, i) => (
                            <div key={i} className="p-4 rounded-xl bg-card border border-border shadow-sm">
                              <div className="flex justify-between items-center mb-2">
                                <Badge variant="outline" className={`${getImpactColor(finding.severity)}`}>
                                  {finding.severity.toUpperCase()} Priority
                                </Badge>
                                <span className="text-xs text-muted-foreground mr-1">{finding.element}</span>
                              </div>
                              <p className="font-semibold text-foreground mb-1">Violation: {finding.heuristic}</p>
                              <p className="text-sm text-muted-foreground">{finding.problem}</p>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-8 bg-accent/5 border border-accent/20 rounded-xl p-6">
                          <h4 className="font-bold text-accent mb-4 flex items-center gap-2"><Lightbulb className="h-5 w-5"/> Quick Wins</h4>
                          <ul className="space-y-3">
                            {result.agents.ux.quick_wins.map((win, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-medium text-foreground">{win.action}</span>
                                  <p className="text-xs text-muted-foreground">{win.impact}</p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  {/* BEHAVIORAL AGENT TAB */}
                  <TabsContent value="behavioral">
                     <Card className="border-border relative overflow-hidden">
                        {isAgentLocked("behavioral") && (
                          <div className="absolute inset-0 z-10 backdrop-blur-md bg-background/50 flex flex-col items-center justify-center">
                            <Lock className="w-12 h-12 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-bold">Agent Locked</h3>
                            <p className="text-muted-foreground max-w-sm text-center mt-2 mb-6">Upgrade to Starter or higher to unlock Cognitive Biases and Persuasion analysis.</p>
                            <Button size="lg" onClick={handleLockedTabClick}>Unlock Behavioral Agent</Button>
                          </div>
                        )}
                        <div className={isAgentLocked("behavioral") ? "opacity-30 pointer-events-none" : ""}>
                          <CardHeader className="bg-purple-500/5 pb-8 border-b border-border/50">
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle className="text-2xl flex items-center gap-2 text-purple-500">
                                  <Brain className="h-6 w-6" /> Behavioral Psychologist
                                </CardTitle>
                                <CardDescription className="text-base mt-2">{result.agents.behavioral.headline}</CardDescription>
                              </div>
                              <div className="text-center bg-card rounded-full h-16 w-16 flex items-center justify-center border-4 border-purple-500/20 shadow-inner">
                                <span className="text-xl font-bold text-purple-500">{result.agents.behavioral.score}</span>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-6">
                            <div className="space-y-4">
                                {result.agents.behavioral.findings.map((finding, i) => (
                                  <div key={i} className="p-4 rounded-xl bg-card border border-border shadow-sm">
                                    <div className="flex gap-2 items-center mb-2">
                                      <Badge variant="outline" className={`${getImpactColor(finding.impact)}`}>{finding.impact.toUpperCase()}</Badge>
                                      <span className="text-sm font-semibold">{finding.principle}</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">{finding.explanation}</p>
                                    <p className="text-xs text-muted-foreground mt-2 font-mono bg-muted inline-block px-1 rounded">{finding.element}</p>
                                  </div>
                                ))}
                            </div>
                          </CardContent>
                        </div>
                     </Card>
                  </TabsContent>

                  {/* CRO AGENT TAB */}
                  <TabsContent value="cro">
                    <Card className="border-border relative overflow-hidden">
                       {isAgentLocked("cro") && (
                          <div className="absolute inset-0 z-10 backdrop-blur-md bg-background/50 flex flex-col items-center justify-center">
                            <Lock className="w-12 h-12 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-bold">Agent Locked</h3>
                            <p className="text-muted-foreground max-w-sm text-center mt-2 mb-6">Upgrade to Pro to unlock A/B testing hypotheses and Conversion estimation.</p>
                            <Button size="lg" onClick={handleLockedTabClick}>Unlock CRO Agent</Button>
                          </div>
                        )}
                        <div className={isAgentLocked("cro") ? "opacity-30 pointer-events-none" : ""}>
                          <CardHeader className="bg-amber-500/5 pb-8 border-b border-border/50">
                            <div className="flex justify-between items-start">
                              <div>
                                <CardTitle className="text-2xl flex items-center gap-2 text-amber-500">
                                  <LineChart className="h-6 w-6" /> CRO Strategist
                                </CardTitle>
                                <CardDescription className="text-base mt-2">{result.agents.cro.headline}</CardDescription>
                              </div>
                              <div className="text-center bg-card rounded-full h-16 w-16 flex items-center justify-center border-4 border-amber-500/20 shadow-inner">
                                <span className="text-xl font-bold text-amber-500">{result.agents.cro.score}</span>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-6">
                            <div className="mb-6 p-4 border border-amber-500/30 rounded-lg bg-amber-500/5 flex items-center justify-between">
                              <div>
                                <h4 className="font-semibold">Priority Test Hypothesis</h4>
                                <p className="text-sm text-muted-foreground">{result.agents.cro.priority_test}</p>
                              </div>
                              <div className="text-right">
                                <span className="text-xs text-muted-foreground block uppercase">Est. Base CVR</span>
                                <span className="font-bold text-lg">{result.agents.cro.overall_cvr_estimate}</span>
                              </div>
                            </div>

                            <h3 className="font-bold text-lg mb-4">A/B Test Roadmap</h3>
                            <div className="space-y-6">
                              {result.agents.cro.findings.map((finding, i) => (
                                <div key={i} className="border border-border rounded-xl p-5 bg-card">
                                  <p className="font-medium text-foreground mb-3">{finding.hypothesis}</p>
                                  
                                  <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-sm"><span className="text-red-500 font-bold block text-xs">CONTROL</span>{finding.control}</div>
                                    <div className="p-3 bg-green-500/10 border border-green-500/20 rounded text-sm"><span className="text-green-500 font-bold block text-xs">VARIANT</span>{finding.variant}</div>
                                  </div>

                                  <div className="flex items-center justify-between bg-muted/50 p-2 rounded px-4 text-sm">
                                    <span>ICE Score: <strong className="text-foreground">{finding.ice_score.total.toFixed(1)}/10</strong></span>
                                    <span>Focus: <strong>{finding.metric}</strong></span>
                                    <span className="text-accent">Lift: <strong>+{finding.estimated_cvr_lift}</strong></span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                       </div>
                    </Card>
                  </TabsContent>

                  {/* DEV AGENT TAB */}
                  <TabsContent value="dev">
                     <Card className="border-border relative overflow-hidden">
                       {isAgentLocked("dev") && (
                          <div className="absolute inset-0 z-10 backdrop-blur-md bg-background/50 flex flex-col items-center justify-center p-6">
                            <Lock className="w-12 h-12 text-muted-foreground mb-4" />
                            <h3 className="text-xl font-bold">Agent Locked</h3>
                            <p className="text-muted-foreground max-w-sm text-center mt-2 mb-6">Upgrade to Pro to unlock frontend implementation code snippets and analytics tracking setup.</p>
                            <Button size="lg" onClick={handleLockedTabClick}>Unlock Dev Agent</Button>
                          </div>
                        )}
                        <div className={isAgentLocked("dev") ? "opacity-30 pointer-events-none" : ""}>
                          <CardHeader className="bg-blue-500/5 pb-8 border-b border-border/50">
                            <CardTitle className="text-2xl flex items-center gap-2 text-blue-500">
                              <Code2 className="h-6 w-6" /> Frontend Developer
                            </CardTitle>
                            <CardDescription className="text-base mt-2">Ready-to-deploy code snippets for your experiments.</CardDescription>
                          </CardHeader>
                          <CardContent className="pt-6 space-y-8">
                            {result.agents.dev.implementations.map((impl, i) => (
                              <div key={i} className="border border-border p-5 rounded-xl bg-card">
                                <div className="flex justify-between items-center mb-4">
                                  <h4 className="font-medium text-foreground">{impl.hypothesis_ref}</h4>
                                  <Badge variant="outline" className={impl.difficulty === "easy" ? "text-green-500" : impl.difficulty === "medium" ? "text-amber-500" : "text-red-500"}>
                                    {impl.difficulty.toUpperCase()} • {impl.estimated_dev_time}
                                  </Badge>
                                </div>
                                
                                <div className="space-y-4">
                                  <CodeBlock code={impl.code_snippet} language="html/js" />
                                  
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-muted p-3 rounded">
                                      <span className="text-xs uppercase font-bold text-muted-foreground block mb-1">A/B Testing Tool Setup</span>
                                      <p className="text-sm">{impl.ab_tool_setup}</p>
                                    </div>
                                    <div className="bg-muted p-3 rounded">
                                      <span className="text-xs uppercase font-bold text-muted-foreground block mb-1">Analytics</span>
                                      <code className="text-xs bg-black/20 p-1 rounded inline-block text-accent">{impl.ga4_tracking}</code>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </CardContent>
                       </div>
                     </Card>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

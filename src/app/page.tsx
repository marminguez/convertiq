"use client";

import { ArrowRight, Link as LinkIcon, Brain, BarChart, Code2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PricingSection } from "@/components/PricingSection";
import { getSession } from "@/lib/auth";

export default function LandingPage() {
  const [url, setUrl] = useState("");
  const router = useRouter();

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    const session = getSession();
    if (session) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  };

  return (
    <main className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative px-4 py-20 md:py-32 flex flex-col items-center justify-center text-center max-w-5xl mx-auto">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
          Your website is <span className="text-primary">losing money.</span>
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mb-12">
          We show you exactly where — in 60 seconds. Paste your URL and let 4 specialized AI agents audit your conversion rate.
        </p>
        
        <form onSubmit={handleAnalyze} className="w-full max-w-2xl relative group bg-card border border-border focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all rounded-full flex items-center shadow-2xl p-2 z-10">
          <Input 
            type="text" 
            placeholder="https://yourwebsite.com" 
            className="flex-1 bg-transparent border-none outline-none shadow-none focus-visible:ring-0 text-lg py-6 px-4"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
          <Button type="submit" size="lg" className="rounded-full px-8 h-12 text-base font-semibold shadow-lg shadow-primary/20">
            Analyze for free <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </form>
        
        <p className="mt-8 text-sm font-medium text-muted-foreground flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          Join 500+ businesses already optimizing their conversion
        </p>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-muted/30 border-y border-border">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">How it works</h2>
            <p className="text-muted-foreground text-lg">Three simple steps to a highly converting website.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <LinkIcon className="w-8 h-8 text-foreground" />
              </div>
              <h3 className="text-xl font-bold mb-3">1. Paste your URL</h3>
              <p className="text-muted-foreground">Any website, any industry. We instantly scrape and process the live rendered DOM.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <Brain className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3">2. 4 AI Agents analyze it</h3>
              <p className="text-muted-foreground">UX, Behavioral, CRO, and Developer specialists run concurrent analyses on your page.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 bg-card border border-border rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                <BarChart className="w-8 h-8 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3">3. Get your action plan</h3>
              <p className="text-muted-foreground">Review prioritized fixes, expected CVR lifts, and actual code snippets to deploy.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Agents */}
      <section id="features" className="py-24">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Meet your new CRO team</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We orchestrate 4 distinct AI agents to provide a holistic 360-degree audit of your digital experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center shadow-sm">
              <div className="text-4xl mb-4">🎨</div>
              <h4 className="font-bold text-lg mb-2 text-primary">UX Specialist</h4>
              <p className="text-sm text-muted-foreground">Identifies usability issues against Nielsen's 10 heuristics.</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center shadow-sm">
              <div className="text-4xl mb-4">🧠</div>
              <h4 className="font-bold text-lg mb-2 text-purple-500">Behavioral Psych</h4>
              <p className="text-sm text-muted-foreground">Reveals why users leave using cognitive bias principles.</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center shadow-sm">
              <div className="text-4xl mb-4">📈</div>
              <h4 className="font-bold text-lg mb-2 text-amber-500">CRO Strategist</h4>
              <p className="text-sm text-muted-foreground">Generates ICE-scored A/B hypotheses with CVR lift estimates.</p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-6 flex flex-col items-center text-center shadow-sm">
              <div className="text-4xl mb-4">💻</div>
              <h4 className="font-bold text-lg mb-2 text-blue-500">Frontend Dev</h4>
              <p className="text-sm text-muted-foreground">Delivers exact HTML/JS code snippets to implement every test.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="py-24 bg-muted/30 border-t border-border">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Simple, transparent pricing</h2>
          <p className="text-muted-foreground text-lg">Optimizing your site shouldn't cost a fortune before you see ROI.</p>
        </div>
        <PricingSection />
      </section>
    </main>
  );
}

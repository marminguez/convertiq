import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { UserProfile } from "@/lib/auth";

export const PRICING_TIERS = [
  {
    name: "Free",
    price: "€0",
    period: "/month",
    features: ["1 analysis total", "UX Agent only", "Basic CRO Score", "No account needed"],
    cta: "Start for free",
    href: "/login",
    popular: false,
    color: "text-muted-foreground"
  },
  {
    name: "Starter",
    price: "€19",
    period: "/month",
    features: ["10 analyses per month", "UX Agent ✓", "Behavioral Agent ✓", "CRO Agent ✗ (locked)", "Dev Agent ✗ (locked)", "PDF export"],
    cta: "Get Starter",
    href: "/login",
    popular: false,
    color: "text-primary"
  },
  {
    name: "Pro",
    price: "€49",
    period: "/month",
    features: ["Unlimited analyses", "UX Agent ✓", "Behavioral Agent ✓", "CRO Agent ✓", "Dev Agent ✓", "Historical tracking", "Competitor comparison", "Weekly monitoring alerts"],
    cta: "Get Pro",
    href: "/login",
    popular: true,
    color: "text-accent"
  },
  {
    name: "Agency",
    price: "€149",
    period: "/month",
    features: ["Everything in Pro", "White label reports", "Multi-client dashboard", "API access", "Priority support"],
    cta: "Contact us",
    href: "mailto:hello@convertiq.com",
    popular: false,
    color: "text-purple-500"
  }
];

export function PricingSection({ currentUser, isModal = false }: { currentUser?: UserProfile | null, isModal?: boolean }) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${isModal ? 'mt-4' : 'max-w-6xl mx-auto px-4 mt-12'}`}>
      {PRICING_TIERS.map(tier => (
        <Card 
          key={tier.name} 
          className={`flex flex-col relative ${
            tier.popular && !isModal ? 'border-primary ring-2 ring-primary/50 scale-105 shadow-xl shadow-primary/10 z-10' : 
            currentUser?.plan === tier.name.toLowerCase() ? 'border-primary ring-1 ring-primary/50' : 
            'border-border'
          }`}
        >
          {tier.popular && !isModal && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <Badge className="bg-primary hover:bg-primary text-white font-bold px-3 py-1">Most popular</Badge>
            </div>
          )}
          <CardHeader>
            <CardTitle className="flex justify-between items-center text-lg">
              {tier.name}
              {currentUser?.plan === tier.name.toLowerCase() && <Badge variant="secondary">Current</Badge>}
            </CardTitle>
            <div className="flex items-baseline mt-2">
              <span className="text-4xl font-extrabold">{tier.price}</span>
              <span className="text-muted-foreground ml-1 text-sm">{tier.period}</span>
            </div>
          </CardHeader>
          <CardContent className="flex-1">
            <ul className="space-y-3 text-sm text-muted-foreground">
              {tier.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${feat.includes('locked') ? 'text-muted/50' : 'text-green-500'}`}/> 
                  <span className={feat.includes('locked') ? 'opacity-50' : 'text-foreground'}>{feat}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            {currentUser?.plan === tier.name.toLowerCase() ? (
               <Button variant="outline" className="w-full" disabled>Active Plan</Button>
            ) : (
               <Link href={tier.href} className="w-full">
                <Button variant={tier.popular ? "default" : "outline"} className="w-full">
                  {tier.cta}
                </Button>
              </Link>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

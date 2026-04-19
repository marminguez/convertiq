import { PricingSection } from "@/components/PricingSection";

export default function PricingPage() {
  return (
    <main className="flex flex-col min-h-screen pt-20">
      <div className="text-center mb-10 px-4">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Simple, transparent pricing
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Optimizing your site shouldn't cost a fortune. Scale your conversion rate with plans perfectly tailored for independent hackers up to established agencies.
        </p>
      </div>
      
      <PricingSection />
    </main>
  );
}

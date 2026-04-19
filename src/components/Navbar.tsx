"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { getSession, clearSession, UserProfile } from "@/lib/auth";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

export function Navbar() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  
  // Quick poll mechanism since localstorage acts across components in Next without context
  useEffect(() => {
    setUser(getSession());
    
    const interval = setInterval(() => {
      setUser(getSession());
    }, 1000);
    
    return () => clearInterval(interval);
  }, [pathname]);

  const handleLogout = () => {
    clearSession();
    setUser(null);
    router.push("/login");
  };

  const remaining = user ? user.analysesLimit - user.analysesUsed : 0;
  const limitsLabel = user?.analysesLimit === 999999 ? "Unlimited analyses" : `${remaining} analyses left`;

  return (
    <header className="w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-tight text-foreground flex items-center gap-1">
          Convert<span className="text-primary">IQ</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-4 border-r border-border pr-4 mr-2">
              <Badge variant="outline" className="border-primary/50 text-primary uppercase font-bold">
                {user.plan} PLAN
              </Badge>
              <span className="text-sm text-muted-foreground hidden lg:inline">{limitsLabel}</span>
              <span className="text-sm font-medium text-foreground">{user.name}</span>
            </div>
            
            <Link href="/dashboard">
              <Button variant="ghost" className="hidden sm:inline-flex" size="sm">Dashboard</Button>
            </Link>
            <Button variant="outline" size="sm" onClick={handleLogout}>Log out</Button>
            <ThemeToggle />
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-6">
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground mr-4">
              <Link href="/#features" className="hover:text-foreground transition-colors">Features</Link>
              <Link href="/pricing" className="hover:text-foreground transition-colors">Pricing</Link>
              <Link href="/#how-it-works" className="hover:text-foreground transition-colors">How it works</Link>
            </nav>
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:inline-flex">Sign in</Button>
            </Link>
            <Link href="/login">
              <Button>Start for free</Button>
            </Link>
            <ThemeToggle />
          </div>
        )}
      </div>
    </header>
  );
}

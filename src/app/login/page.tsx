"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { USERS, saveSession } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showTestAccounts, setShowTestAccounts] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const foundUser = USERS.find(u => u.email === email && u.password === password);
    if (foundUser) {
      saveSession(foundUser);
      // Wait for localStorage commit then redirect
      setTimeout(() => router.push("/dashboard"), 100);
    } else {
      setError("Invalid email or password");
    }
  };

  return (
    <main className="flex flex-col min-h-screen items-center justify-center p-4 bg-muted/20">
      <Link href="/" className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-1 mb-8">
        Convert<span className="text-primary">IQ</span>
      </Link>

      <Card className="w-full max-w-md border-border shadow-xl">
        <form onSubmit={handleLogin}>
          <CardHeader>
            <CardTitle className="text-2xl">Access Dashboard</CardTitle>
            <CardDescription>
              Sign in to run audits and view your reports.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Email address</label>
              <Input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="hello@convertiq.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Password</label>
              <Input 
                type="password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
                <AlertTriangle className="w-4 h-4" /> {error}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full">Sign In</Button>
            
            <div className="w-full border-t border-border pt-4 mt-2">
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="w-full text-muted-foreground flex justify-between"
                onClick={() => setShowTestAccounts(!showTestAccounts)}
              >
                <span>Demo Test Accounts</span>
                {showTestAccounts ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
              </Button>
              
              {showTestAccounts && (
                <div className="mt-2 space-y-2">
                  {USERS.map(u => (
                    <div 
                      key={u.id} 
                      className="text-xs bg-muted p-2 rounded cursor-pointer hover:bg-accent/20 hover:text-accent-foreground border border-transparent hover:border-accent/30 transition-colors"
                      onClick={() => {
                        setEmail(u.email);
                        setPassword(u.password);
                      }}
                    >
                      <div className="font-bold">{u.name}</div>
                      <div className="text-muted-foreground">E: {u.email} | P: {u.password}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}

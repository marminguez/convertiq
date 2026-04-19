import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function Footer() {
  return (
    <footer className="w-full border-t border-border mt-20 bg-background">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-12 flex flex-col md:flex-row justify-between items-center md:items-start space-y-6 md:space-y-0">
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <Link href="/" className="text-xl font-bold tracking-tight text-foreground flex items-center gap-1 mb-2">
            Convert<span className="text-primary">IQ</span>
          </Link>
          <p className="text-sm text-muted-foreground w-64">
            Your website is losing money. We show you exactly where.
          </p>
        </div>

        <div className="flex flex-col items-center md:items-end space-y-4">
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            <Link href="#" className="hover:text-primary transition-colors">Contact</Link>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span>Made with 🤖 and ☕ in Lisbon</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

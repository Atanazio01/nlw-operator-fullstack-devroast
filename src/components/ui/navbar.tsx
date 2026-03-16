import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-border-primary bg-bg-page h-14">
      <div className="max-w-[1440px] mx-auto h-full px-10 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold text-accent-green font-mono">
            &gt;
          </span>
          <span className="text-[18px] font-medium text-text-primary font-mono">
            devroast
          </span>
        </Link>
        <nav>
          <Link
            href="/leaderboard"
            className="text-[13px] text-text-secondary font-mono hover:text-text-primary transition-colors"
          >
            leaderboard
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default function Loading() {
  return (
    <main className="max-w-[1440px] mx-auto px-20 py-10 flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <span className="text-[32px] font-bold font-mono text-accent-green">
            &gt;
          </span>
          <h1 className="text-[28px] font-bold font-mono text-text-primary">
            shame_leaderboard
          </h1>
        </div>
        <p className="text-[14px] font-mono text-text-secondary">
          {"// the most roasted code on the internet"}
        </p>
      </section>

      <section className="flex flex-col gap-5">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            // biome-ignore lint: index as key is safe for static skeleton
            key={i}
            className="border border-border-primary bg-bg-page animate-pulse"
          >
            <div className="flex items-center px-5 py-3 gap-3">
              <span className="w-12 text-[13px] font-mono text-text-tertiary">
                #{i + 1}
              </span>
              <span className="w-16 text-[13px] font-mono text-text-tertiary">
                0.0
              </span>
              <span className="flex-1 h-10 bg-neutral-800 rounded" />
              <span className="w-20 text-[12px] font-mono text-text-tertiary">
                javascript
              </span>
            </div>
            <div className="border-t border-border-primary bg-bg-page">
              <div className="h-20 bg-neutral-800" />
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

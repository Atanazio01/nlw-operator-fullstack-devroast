export default function Loading() {
  return (
    <main className="max-w-[1440px] mx-auto px-5 md:px-20 py-10 flex flex-col gap-10">
      <section className="flex items-center gap-12 animate-pulse">
        <div className="w-32 h-32 rounded-full bg-neutral-800" />
        <div className="flex flex-col gap-4 flex-1">
          <div className="h-4 w-48 bg-neutral-800 rounded" />
          <div className="h-8 w-3/4 bg-neutral-800 rounded" />
          <div className="h-4 w-32 bg-neutral-800 rounded" />
        </div>
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <div className="h-5 w-20 bg-neutral-800 rounded" />
        </div>
        <div className="h-48 bg-neutral-800 rounded" />
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <div className="h-5 w-32 bg-neutral-800 rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-32 bg-neutral-800 rounded border border-border-primary"
            />
          ))}
        </div>
      </section>

      <div className="h-px bg-border-primary" />

      <section className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <div className="h-5 w-28 bg-neutral-800 rounded" />
        </div>
        <div className="h-48 bg-neutral-800 rounded border border-border-primary" />
      </section>
    </main>
  );
}

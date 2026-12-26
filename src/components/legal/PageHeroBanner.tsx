export function PageHeroBanner({
  badge,
  title,
  subtitle,
  headingId = "page-hero-heading",
}: {
  badge: string;
  title: string;
  subtitle: string;
  headingId?: string;
}) {
  return (
    <section
      aria-labelledby={headingId}
      className="relative overflow-hidden rounded-2xl border border-[#222222] bg-[#0e0e0e] px-6 py-12 text-center text-white sm:px-12 sm:py-16"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/showcase/cta-ribbon.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0e0e0e]/85 via-[#0e0e0e]/80 to-[#0e0e0e]/90"
      />
      <div className="relative z-10 mx-auto max-w-2xl space-y-3">
        <span className="inline-block rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-white/90">
          {badge}
        </span>
        <h1
          id={headingId}
          className="text-3xl font-extrabold tracking-tight sm:text-5xl"
        >
          {title}
        </h1>
        <p className="text-sm sm:text-base text-white/75 leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
}

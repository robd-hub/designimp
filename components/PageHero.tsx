interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}

export default function PageHero({ eyebrow, title, subtitle }: PageHeroProps) {
  return (
    <section
      className="relative flex w-full flex-col items-center justify-center px-6 text-center"
      style={{
        minHeight: "calc(40svh - 5em)",
        paddingTop: "6em",
        paddingBottom: "4em",
        WebkitFontSmoothing: "antialiased",
        background: "var(--page-hero)",
      }}
    >
      <div className="mx-auto w-full max-w-4xl">
        {eyebrow && (
          <p className="mb-4 text-sm font-medium uppercase tracking-widest text-accent">
            {eyebrow}
          </p>
        )}
        <h1
          className="font-semibold leading-tight text-foreground"
          style={{ fontSize: "clamp(2rem, 4vw, 3.5rem)" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-6 mx-auto max-w-xl text-lg text-muted leading-loose">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}

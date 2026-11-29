"use client";

// Switches the site between dark (the default) and light, and remembers the choice. The saved choice is applied
// before the page draws by the script in app/layout.tsx, so there's no flash. Both icons are rendered and CSS shows
// the right one, so the server and the browser agree.
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = () => {
    const light = document.documentElement.dataset.theme !== "light";
    if (light) document.documentElement.dataset.theme = "light";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem("theme", light ? "light" : "dark");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark"
      title="Light or dark"
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:text-foreground ${className}`}
    >
      {/* a sun in dark mode (to switch to light), a moon in light mode */}
      <svg className="light:hidden" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      <svg className="hidden light:block" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
      </svg>
    </button>
  );
}

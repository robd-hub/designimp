import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import LabProject, { type Lab } from "@/components/LabProject";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Dead Link Séance",
  description: "Paste a dead web link and get the page back from the Internet Archive, with a short summary and a guess at the cause of death. Built for the Kiroween Hackathon.",
};

// From the project's README (github.com/robd-hub/Dead-Link-Seance).
const LAB: Lab = {
  name: "Dead Link Séance",
  track: "Labs · Kiroween Hackathon, Resurrection category",
  tagline: "Paste a dead link. Get the page back.",
  image: "/labs/dead-link-seance.jpg",
  intro: [
    "A dead web link is a page that used to be there. Dead Link Séance takes that link, finds the most recent saved copy in the Internet Archive Wayback Machine, and pulls out the readable text.",
    "An AI medium then brings the page back as a clean modern page, with a short summary spoken in a friendly ghost voice, and a guess at the page's cause of death.",
    "You can optionally pass a timestamp hint (YYYYMMDD) so the snapshot is chosen from a date when the site was alive, rather than always taking the newest copy.",
  ],
  steps: [
    { title: "Paste a dead link", body: "The visitor pastes a web link that no longer works." },
    { title: "Find the saved copy", body: "The app looks up the most recent saved copy in the Internet Archive Wayback Machine and extracts the readable text. A timestamp hint can bias the search toward a date when the site was alive." },
    { title: "Bring the page back", body: "An AI medium restores it as a clean modern page, with a short summary in a friendly ghost voice and a guess at the cause of death." },
  ],
  extra: {
    title: "Works without the medium too",
    body: "The app works without AI configuration. In that case it still restores the page, without the summary or the cause of death.",
  },
  stack: [
    { name: "Next.js and TypeScript", body: "The web app, deployed on Vercel." },
    { name: "Internet Archive Wayback Machine", body: "Finds the saved copy of the dead page." },
    { name: "OpenAI-compatible Chat Completions API", body: "Optional. Powers the AI medium's summary and cause of death." },
    { name: "Kiro", body: "Built with Kiro's spec-driven workflow (requirements, then design, then tasks) and steering rules in .kiro/steering/project.md." },
  ],
  links: [
    { label: "Visit the site", href: "https://dead-link-seance.vercel.app" },
    { label: "See the code", href: "https://github.com/robd-hub/Dead-Link-Seance" },
  ],
};

export default function DeadLinkSeancePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <LabProject lab={LAB} />
        <CTA />
      </main>
      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import LabProject, { type Lab } from "@/components/LabProject";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "MTDbadger",
  description: "An independent UK guide to Making Tax Digital for Income Tax software for sole traders and landlords: check your start date, filter 15 tools and compare them side by side.",
};

// From the project's README and handover (github.com/robd-hub/clearmtd: the repo keeps its old name). The site was
// called ClearMTD until it moved to its own domain. It was a Labs page until it moved here, to sit with the client work;
// /labs/clearmtd and /labs/mtdbadger redirect here (next.config.ts).
const LAB: Lab = {
  name: "MTDbadger",
  track: "My own project · Making Tax Digital",
  tagline: "Find Making Tax Digital software that fits, ranked by plain rules.",
  image: "/work/mtdbadger.jpg",
  intro: [
    "Making Tax Digital for Income Tax means UK sole traders and landlords keep digital records and send HMRC quarterly updates through recognised software. It started in April 2026 for people with qualifying income over £50,000, and reaches more people in April 2027 and April 2028.",
    "MTDbadger is an independent guide to that software. It tells you when MTD starts for you, then shows which tools fit the way you work, with the price and the catches on every card. It is not HMRC and not GOV.UK.",
  ],
  steps: [
    { title: "Check your start date", body: "Pick your income band and whether you're a sole trader, a landlord or both, and it tells you when MTD applies and what to do before then." },
    { title: "Filter the tools", body: "Narrow 15 tools down by year-end filing, free through a UK bank, spreadsheet bridging or under £15 a month." },
    { title: "Compare side by side", body: "Put tools next to each other, or read head-to-head comparisons and guides for landlords, sole traders and mixed income." },
  ],
  extra: {
    title: "Honest rankings",
    body: "The Recommended order is not a score. It puts tools that file the year-end return first, then a lower ongoing price, and the rules are written down on the site. The plan is to earn from affiliate links, but an affiliate deal never changes the order, the badges or which tools appear. Prices and HMRC status were checked in November 2026, and where a price can't be checked on the provider's own site, the card says so.",
  },
  stack: [
    { name: "Next.js and React", body: "Every page is built ahead of time, so the site is fast and the same for everyone." },
    { name: "Tailwind CSS and shadcn", body: "The cards, filters, start-date checker and compare tray." },
    { name: "Plain data files", body: "Every price, plan detail and HMRC note sits in one place with a link to the provider's own page it came from." },
    { name: "Vercel", body: "Hosting, with each change reviewed before it goes live." },
  ],
  links: [
    { label: "Visit the site", href: "https://www.mtdbadger.co.uk" },
    { label: "See the code", href: "https://github.com/robd-hub/clearmtd" },
  ],
  back: { label: "Home", href: "/#work" },
};

export default function MtdBadgerPage() {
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

import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import LabProject, { type Lab } from "@/components/LabProject";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Invoice Guard",
  description: "Checks a supplier invoice before you pay it: changed bank details, invoices paid twice, wrong VAT and prices above the quote. Plain rules decide; AI only reads messy invoices and words the note.",
};

// From the prototype's README and test results (github.com/robd-hub/agent-report-card, invoice-guard/).
const LAB: Lab = {
  name: "Invoice Guard",
  track: "Labs · Prototype, looking for pilot businesses",
  tagline: "Check a supplier invoice before you pay it.",
  image: "/labs/invoice-guard.jpg",
  intro: [
    "The most common invoice scam is simple: a supplier's bank details quietly change, and the next payment goes to someone else. Small firms also lose money to invoices paid twice, VAT added up wrong and prices that creep above the quote.",
    "Invoice Guard reads each supplier invoice before it's paid and answers pay, ask or hold, with a short note in plain English and, where it helps, a polite query email to the supplier. Plain rules make every decision, so the same invoice always gets the same answer.",
    "When bank details are the problem, it never emails the supplier, because whoever changed them may be reading that mailbox. It tells you to phone them on the number you already hold.",
  ],
  steps: [
    { title: "Read the invoice", body: "An e-invoice or an invoice in the usual layout is read by code. Only a messy one goes to a small AI model, and code then checks that every figure it read is really on the invoice." },
    { title: "Check every rule", body: "Bank details against the ones you paid before, the invoice number against past invoices, every line, the VAT and the total to the penny, HMRC's VAT number check, the quote, the dates, and any text trying to talk to an AI checker." },
    { title: "Pay, ask or hold", body: "The strictest rule wins. An AI model writes the note and the query, and can only make a verdict stricter, never softer. Code checks every £ figure it writes." },
  ],
  video: {
    src: "/labs/invoice-guard-demo.mp4",
    poster: "/labs/invoice-guard-poster.jpg",
    title: "Five real cases from the test set.",
    caption: "A clean invoice, changed bank details, VAT charged at 25%, a price above the quote and a trick aimed at the AI, each with the verdict the prototype gave. No sound.",
  },
  results: {
    title: "48 test invoices, with scams and trick cases planted.",
    rows: [
      ["Right verdict", "48 of 48"],
      ["Problem invoices paid", "0"],
      ["Genuine invoices held up", "0"],
      ["Cost of the whole 48-invoice test run", "about $0.04"],
      ["Clean invoice from a known supplier", "no AI call, free"],
    ],
    notes: [
      "The set has 12 genuine invoices (6 of them odd-looking on purpose, to catch false alarms), 19 that should be held, including changed bank details, duplicates, wrong VAT and 8 trick or attack cases, 11 that should be queried, and 6 that arrive as plain text.",
      "The first live run got 46 of 48 and found real faults: the reading model ignored the field names it was given, and a missing subtotal turned one VAT error into a query instead of a hold. Neither paid a problem invoice, and both are fixed.",
      "These are made-up invoices, written alongside the rules, so the score shows the design works rather than how it does on real post. The real test is a pilot business's own invoices.",
    ],
  },
  extra: {
    title: "Looking for three pilot businesses",
    body: "If you're a UK small business that pays supplier invoices every month, Invoice Guard is looking for three firms to try it on their real invoices. Get in touch using the button below.",
  },
  stack: [
    { name: "Plain JavaScript rules", body: "Every check, worked in whole pence so no sum is ever off by a rounding error, with 13 automated tests and the 48-invoice test set run on every change." },
    { name: "SERV Reasoning (OpenServ)", body: "A small model, GPT-6 Luna, reads messy invoices and words the note, held to a strict answer format." },
    { name: "SERV graphs", body: "Two small graphs, a reader and a checker, each with one job. The app re-checks every answer a graph gives and falls back to plain calls if a graph fails." },
    { name: "HMRC VAT rules", body: "The published check digits for UK VAT numbers, and the rule that VAT may be rounded per line or on the total." },
  ],
  links: [
    { label: "Ask about a pilot", href: "/get-started" },
    { label: "See the code", href: "https://github.com/robd-hub/agent-report-card/tree/main/invoice-guard" },
  ],
};

export default function InvoiceGuardPage() {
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

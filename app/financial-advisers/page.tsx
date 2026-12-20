import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import PageHero from "@/components/PageHero";
import FAQ from "@/components/FAQ";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "For Financial Advisers and Mortgage Brokers",
  description:
    "More first meetings for small advice firms: fast approved replies to every enquiry, a booking page, and marketing your compliance team signs off. Run by Rob Doughty, a former financial planner.",
  alternates: { canonical: "/financial-advisers" },
};

const h2 = "text-3xl font-semibold text-foreground md:text-4xl";
const body = "mt-4 text-lg leading-loose text-muted";

// The pilot, in the order a new client meets it. Wording matches the agreed pilot scope (wealth plan doc, 19/12/2026).
const PARTS = [
  {
    title: "Get found",
    text: "A clear “book a free first meeting” route on your website, a tidy Google Business Profile, and a simple way for happy clients to leave a review.",
  },
  {
    title: "Reply fast",
    text: "Every enquiry from your website gets an approved email reply with a booking link within minutes, even when you're in client meetings all day.",
  },
  {
    title: "Book the first meeting",
    text: "A booking page linked to your diary, with your approved answers on fees, what the first meeting covers and what to bring, plus reminders before it.",
  },
  {
    title: "Stay visible",
    text: "A monthly client newsletter and one or two posts a week in your voice, on topics such as tax year end, pensions and later life planning. Nothing goes out until your approver signs it off.",
  },
  {
    title: "Nurture referrals",
    text: "A short referral note your team sends after review meetings, and a regular update for introducers such as local accountants and solicitors.",
  },
  {
    title: "Show the result",
    text: "A short monthly note: how many enquiries came in, where from, how fast each got a reply, and how many first meetings were booked.",
  },
];

const FAQS = [
  {
    q: "Will anything you write count as advice?",
    a: "No. Replies give facts about your firm, offer a meeting and hand over to you. Nothing I set up gives a personal recommendation.",
  },
  {
    q: "Who approves what goes out?",
    a: "You do. The auto reply, the booking page answers, the newsletter and every post are financial promotions, so your firm signs each one off before it is used, and I keep a log of approvals for your records.",
  },
  {
    q: "We're an appointed representative of a network. Can you still help?",
    a: "Yes, but your network will usually need to approve website changes and promotions first, so it takes a little longer to get going. Directly authorised firms can start straight away.",
  },
  {
    q: "Do you connect to our back office system?",
    a: "No. Everything runs from your website forms, your email, your diary and a simple sheet, so there's nothing to integrate and nothing changes in Intelliflo, Xplan or whatever you use.",
  },
  {
    q: "What about client data?",
    a: "Your firm stays the data controller and I act as processor under a short data processing agreement. The booking page doesn't ask for pension values or health details.",
  },
  {
    q: "What does it cost?",
    a: "A fixed fee for a 60 day pilot, agreed before anything starts. Email me and I'll send the details.",
  },
];

export default function FinancialAdvisersPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <Navbar />
      <PageHero
        eyebrow="For financial advisers and mortgage brokers"
        title="More first meetings, without more admin."
        subtitle="Fast, approved replies to every enquiry, a booking page linked to your diary, and marketing your compliance team signs off. Set up and run for you over a 60 day pilot."
      />

      <section className="mx-auto max-w-5xl px-6 py-20">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:gap-14">
          <div className="relative aspect-square w-40 shrink-0 overflow-hidden rounded-2xl md:w-52">
            <Image src="/Rob Bio pic.jpeg" alt="Rob Doughty" fill sizes="208px" className="object-cover" />
          </div>
          <div>
            <h2 className={h2}>I&apos;ve sat on your side of the desk.</h2>
            <p className={body}>
              Before Design Imp I worked as a financial planner, so I know the journey from enquiry to fact find to
              signed fee agreement, and I know what your compliance team will strike out.
            </p>
            <p className={body}>
              In small firms the enquiry often waits until the evening because everyone is in client meetings, and by
              then the prospect may have called someone else. Marketing always loses to client work, because every post
              needs sign off. That&apos;s the part I take on.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card/40">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className={`mb-10 ${h2}`}>The 60 day new client pilot</h2>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {PARTS.map((p) => (
              <div key={p.title}>
                <h3 className="text-xl font-semibold text-foreground">{p.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-muted">{p.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-12 max-w-3xl text-base leading-relaxed text-muted">
            <span className="font-semibold text-foreground">Not included:</span>{" "}I don&apos;t answer your phone, connect
            to your back office system, give advice or approve promotions. Your firm approves everything that goes out.
          </p>
        </div>
      </section>

      <FAQ items={FAQS} heading="Questions advisers ask" />
      <CTA
        title="Want more first meetings in 2027?"
        body="Tell me a little about your firm and I'll send the pilot details. No call needed."
        label="Email me about the pilot"
        href="mailto:rob@designimp.com?subject=New%20client%20pilot"
      />
      <Footer />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Picture } from "@/components/Picture";
import styles from "./gatehub.module.css";

const appUrl = "https://samuel777822.github.io/GateHub/";

export const metadata: Metadata = {
  title: "GATE HUB — GATE CSE preparation by AgentDaemon",
  description:
    "A free, installable study platform for GATE Computer Science, with previous-year questions, worked answers, topic practice, timed tests, lectures, and local progress.",
  alternates: { canonical: "/gatehub" },
  openGraph: {
    title: "GATE HUB — Practise. Measure. Clear the gate.",
    description:
      "Explore GATE HUB's GATE CSE question bank, practice tools, timed tests, and offline study app.",
    url: "https://agentdaemon.xyz/gatehub",
    siteName: "AgentDaemon",
    images: [{ url: "/images/products/gatehub-home.webp", width: 1440, height: 900, alt: "GATE HUB study hall" }],
  },
};

const features = [
  {
    number: "01",
    title: "Past questions, explained",
    text: "Browse 3,692 GATE CSE previous-year questions from 1987–2026, with worked answers and explanations, organised by subject, chapter, and topic.",
  },
  {
    number: "02",
    title: "Practise and test",
    text: "Practise by topic or take a timed GATE-style test with a question palette, negative marking for MCQs, and a review of your results.",
  },
  {
    number: "03",
    title: "Learn beyond the question",
    text: "Follow guided, topic-based study with Claude, open question-specific assistance, and use lecture plans mapped to the GATE syllabus.",
  },
  {
    number: "04",
    title: "Keep your study tools together",
    text: "Use a searchable notebook, focus timer, examination countdown, study records, and exportable progress backup.",
  },
  {
    number: "05",
    title: "Study on your own device",
    text: "GATE HUB is an installable progressive web app. After its first load, the question bank and app shell can be used offline.",
  },
];

const steps = [
  ["01", "Learn", "Browse curriculum, searchable notes, and university lecture plans by subject."],
  ["02", "Practise", "Work through previous-year questions and explanations by topic."],
  ["03", "Test", "Take a timed GATE-style test and move between questions with the palette."],
  ["04", "Review", "Check your records, accuracy, and topics that need more practice."],
];

export default function GateHubPage() {
  return (
    <>
      <Header />
      <main className={styles.page}>
        <section className={`container ${styles.hero}`} aria-labelledby="gatehub-title">
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>03 // GATE CSE STUDY PLATFORM</span>
            <h1 id="gatehub-title">Practise. Measure. Clear the gate.</h1>
            <p className={styles.lead}>
              GATE HUB brings previous-year questions, worked answers, topic practice, timed tests,
              lectures, and study tools into one free app for GATE Computer Science.
            </p>
            <div className={styles.actions}>
              <a className="btn-primary" href={appUrl} target="_blank" rel="noopener noreferrer">
                <span>Open GATE HUB</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="btn-ghost" href="#inside">
                <span>Explore the study app</span>
                <ArrowDown size={15} aria-hidden="true" />
              </a>
            </div>
            <p className={styles.productNote}>
              A standalone, installable PWA by Tech Gates. Study progress stays in your browser.
            </p>
          </div>
          <figure className={styles.heroImage}>
            <Picture
              src="/images/products/gatehub-home"
              width={1440}
              height={900}
              alt="GATE HUB's parchment and mahogany study hall with the GATE countdown and subject list."
              sizes="(min-width: 62rem) 720px, 94vw"
              priority
            />
            <figcaption>GATE HUB Study Hall · Free for every aspirant</figcaption>
          </figure>
        </section>

        <section id="inside" className={`container ${styles.stats}`} aria-label="GATE HUB question bank">
          <div><strong>3,692</strong><span>questions</span></div>
          <div><strong>15</strong><span>subjects</span></div>
          <div><strong>67</strong><span>chapters</span></div>
          <div><strong>219</strong><span>topics</span></div>
          <p>GATE CSE previous-year questions · 1987–2026</p>
        </section>

        <section className={`container ${styles.features}`} aria-labelledby="features-title">
          <div className={styles.sectionIntro}>
            <span className={styles.eyebrow}>A STUDY SPACE THAT STAYS WITH YOU</span>
            <h2 id="features-title">Everything you need to keep moving.</h2>
            <p>One app for questions, practice, revision, and a clearer view of your preparation.</p>
          </div>
          <div className={styles.featureGrid}>
            {features.map((feature) => (
              <article className={styles.feature} key={feature.number}>
                <span>{feature.number}</span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={`container ${styles.steps}`} aria-labelledby="steps-title">
          <div className={styles.sectionIntro}>
            <span className={styles.eyebrow}>HOW IT WORKS</span>
            <h2 id="steps-title">Learn, practise, test, and review.</h2>
          </div>
          <ol className={styles.stepGrid}>
            {steps.map(([number, title, description]) => (
              <li key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
          <a className={styles.guideLink} href={`${appUrl}#/guide`} target="_blank" rel="noopener noreferrer">
            <span>Open GATE HUB's illustrated how-it-works guide</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </section>

        <section className={`container ${styles.privacy}`} aria-labelledby="privacy-title">
          <span className={styles.eyebrow}>YOUR STUDY DATA</span>
          <h2 id="privacy-title">Your progress stays on your device.</h2>
          <p>
            GATE HUB saves study progress locally in your browser; it does not create an account or
            sync your records to the cloud. Optional analytics in the app is off until you choose to
            allow it. If enabled, it records coarse app sections, a temporary random session ID,
            broad device and browser categories, an external referrer's origin, and a campaign source
            when present. It does not record student names, answers, question text, notes, exam
            results, or study progress. Support chat is voluntary and separate; if you use it, your
            messages go to AgentDaemon's support service.
          </p>
          <p>
            You can export your progress from Records. The support chat is separate from analytics.
          </p>
        </section>

        <section className={`container ${styles.closing}`} aria-label="Open GATE HUB">
          <div>
            <span className={styles.eyebrow}>READY WHEN YOU ARE</span>
            <h2>Make your next study session count.</h2>
          </div>
          <a className="btn-primary" href={appUrl} target="_blank" rel="noopener noreferrer">
            <span>Open GATE HUB</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <Link className={styles.backLink} href="/#products">Back to all products</Link>
        </section>
      </main>
      <Footer />
    </>
  );
}

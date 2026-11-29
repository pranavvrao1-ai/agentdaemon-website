/**
 * Seed script for AgentDaemon Chatbot knowledge base, FAQs, and default chat settings.
 *
 * Usage:
 *   npx tsx scripts/seed-knowledge.ts
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment (.env.local).
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.",
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEFAULT_CHAT_SETTINGS = {
  welcome_message:
    "Hi! Welcome to AgentDaemon.\n\nI'm the AgentDaemon assistant. I can help you understand our products, answer technical questions and connect you with our team.",
  suggested_questions: [
    "What is AgentDaemon?",
    "Tell me about Arbiter.",
    "How does AgentDaemon work?",
    "I need technical support.",
    "I want to speak to the team.",
  ],
  ai_enabled: true,
  ai_provider: process.env.AI_PROVIDER ?? "openai",
  ai_model: process.env.AI_MODEL || null,
};

const KNOWLEDGE_SOURCES = [
  {
    title: "Agent Daemon (Push Guard)",
    source_type: "product_docs",
    is_active: true,
    content:
      "Agent Daemon is an autonomous engineering agent and push guard that checks your code on every GitHub push, investigates failures, fixes bugs in a sandboxed environment, verifies the fix with proof, and opens a pull request back to your repository. Designed for vibe coders, students, solo developers, and hackathon teams. Supports Python, JavaScript, TypeScript, Java, and HTML/CSS. URL: https://incidentagent.agentdaemon.xyz",
  },
  {
    title: "Arbiter (Hackathon Judging Tool)",
    source_type: "product_docs",
    is_active: true,
    content:
      "Arbiter is an automated hackathon evaluation system. It reads every submission, tests every app, and gives judges evidence-backed reports. Scores come from the organizer's own weighted criteria—not arbitrary AI opinion. Every team gets a five-minute brief explaining what the project is, what works, what doesn't, and questions worth asking. Philosophy: 'Arbiter recommends. People decide.' URL: https://arbiter.agentdaemon.xyz",
  },
  {
    title: "Company & Founders",
    source_type: "company_info",
    is_active: true,
    content:
      "Agent Daemon is based in Bengaluru, India. Co-founded by Abhay Samuel H (CTO, CSE student at BMSCE Bangalore, built the core monitoring client, incident pipeline, automated fix PRs, and portals) and Pranav V Rao (Systems Architect, AI & ML Engineering student, designed system architecture, backend infrastructure, uptime monitoring, autonomous worker agent, and deployment workflows). Contact: contact@agentdaemon.xyz",
  },
];

const FAQ_ENTRIES = [
  {
    question: "What is Agent Daemon?",
    answer:
      "Agent Daemon is an autonomous engineering agent and push guard. It watches every push to your GitHub repository, runs your app in a sandbox to catch bugs, finds the root cause, and opens a verified fix pull request.",
    category: "Agent Daemon",
    is_published: true,
    sort_order: 1,
  },
  {
    question: "What languages does Agent Daemon support?",
    answer:
      "Agent Daemon supports Python, JavaScript, TypeScript, Java, and HTML/CSS.",
    category: "Agent Daemon",
    is_published: true,
    sort_order: 2,
  },
  {
    question: "What is Arbiter?",
    answer:
      "Arbiter is our automated hackathon judging tool. It reads every submission, tests every app, and gives judges evidence-backed reports scored using the organizer's own weighted criteria. Arbiter recommends; human judges decide.",
    category: "Arbiter",
    is_published: true,
    sort_order: 3,
  },
  {
    question: "How do I contact the Agent Daemon team?",
    answer:
      "You can reach us at contact@agentdaemon.xyz or ask right here in chat to be connected with a member of our team.",
    category: "General",
    is_published: true,
    sort_order: 4,
  },
];

async function seed() {
  console.log("Seeding AgentDaemon chatbot data...");

  // 1. Chat settings (insert only if empty)
  const { data: existingSettings } = await supabase
    .from("chat_settings")
    .select("id")
    .limit(1);

  if (!existingSettings || existingSettings.length === 0) {
    const { error } = await supabase.from("chat_settings").insert(DEFAULT_CHAT_SETTINGS);
    if (error) throw error;
    console.log("Inserted default chat_settings.");
  } else {
    console.log("chat_settings already exists, skipping.");
  }

  // 2. Knowledge sources (insert if empty)
  const { count: ksCount } = await supabase
    .from("knowledge_sources")
    .select("*", { count: "exact", head: true });

  if ((ksCount ?? 0) === 0) {
    const { error } = await supabase.from("knowledge_sources").insert(KNOWLEDGE_SOURCES);
    if (error) throw error;
    console.log(`Inserted ${KNOWLEDGE_SOURCES.length} knowledge_sources.`);
  } else {
    console.log("knowledge_sources already populated, skipping.");
  }

  // 3. FAQ entries (insert if empty)
  const { count: faqCount } = await supabase
    .from("faq_entries")
    .select("*", { count: "exact", head: true });

  if ((faqCount ?? 0) === 0) {
    const { error } = await supabase.from("faq_entries").insert(FAQ_ENTRIES);
    if (error) throw error;
    console.log(`Inserted ${FAQ_ENTRIES.length} faq_entries.`);
  } else {
    console.log("faq_entries already populated, skipping.");
  }

  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

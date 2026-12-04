import { createServerClient } from "@/lib/supabase/server";

/**
 * Compiles all active knowledge sources + published FAQs into a single
 * context string that the AI uses as its knowledge base.
 *
 * The result is cached in-memory for 5 minutes to avoid hitting the DB
 * on every chat message.
 */

let _cache: { text: string; expiresAt: number } | null = null;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Static product knowledge compiled from site content.
 * This is always included, even if the DB is empty.
 */
const STATIC_KNOWLEDGE = `
### Incident Agent (Agent Daemon — The Push Guard)
Incident Agent (also known as Agent Daemon) is an autonomous engineering agent that checks your code on every GitHub push, investigates failures, finds bugs, fixes them in a secure sandbox, and pushes verified fix pull requests back to your repository.

**Key features:**
- Watches every push to your GitHub repository
- Runs your code in an isolated sandboxed environment to detect failures
- Identifies root causes of bugs automatically
- Generates fixes and verifies them with proof before submitting
- Creates pull requests for human review (humans stay in control)
- Supports Python, JavaScript, TypeScript, Java, and HTML/CSS
- Security & privacy: isolated sandbox execution, https://incidentagent.agentdaemon.xyz/privacy and https://incidentagent.agentdaemon.xyz/terms

**Who it's for:** Vibe coders, students, solo developers, and teams who don't have dedicated on-call engineers.

**Tagline:** "Find. Fix. Verify."

**URL:** https://incidentagent.agentdaemon.xyz

### Arbiter — Hackathon Judging Tool
Arbiter is an automated hackathon evaluation system that reads every submission, tests every app, and gives judges evidence-backed reports with clear scores.

**Key features:**
- Reads and analyzes every hackathon submission automatically
- Tests every submitted app
- Generates detailed evaluation reports for each team
- Scores based on the organizer's own weighted criteria — not AI opinion
- Provides judges with evidence-backed insights and recommendations
- Gives each team a brief with what works, what doesn't, and questions worth asking
- Security & privacy: organizers can request full deletion of a hackathon (files and screenshots included) via contact@agentdaemon.xyz; human judges make final decisions (https://arbiter.agentdaemon.xyz/privacy and https://arbiter.agentdaemon.xyz/terms)

**Philosophy:** "Arbiter recommends. People decide." — The AI evaluates, but human judges make the final calls.

**Tagline:** "Every project. Properly judged."

**URL:** https://arbiter.agentdaemon.xyz

### About Agent Daemon (the company)
Agent Daemon is a technology company based in Bengaluru, India, building tools that help developers and event organisers do more.

**Founders:**
- **Abhay Samuel H** — Co-Founder & CTO. Computer Science Engineering student at BMSCE, Bangalore. Built the core Agent Daemon product: monitoring client, incident pipeline, automated fix PRs, and the portals.
- **Pranav V Rao** — Co-Founder & Systems Architect. AI & ML Engineering student. Designed system architecture, backend infrastructure, uptime monitoring, autonomous worker agent, and deployment workflows.

**Mission:** Eliminate the stress of production emergencies for fast-moving engineering teams by combining continuous telemetry analysis, intelligent diagnosis, and automated pull requests.

**Principles:**
1. **Automation** — Let systems handle repetitive engineering and evaluation work.
2. **Evidence** — Make every important result traceable and understandable.
3. **Human control** — Keep people in control of important decisions.

**Contact:** contact@agentdaemon.xyz
`.trim();

export async function buildKnowledgeContext(): Promise<string> {
  // Check cache
  if (_cache && Date.now() < _cache.expiresAt) {
    return _cache.text;
  }

  const parts: string[] = [STATIC_KNOWLEDGE];

  try {
    const supabase = createServerClient();

    // Load active knowledge sources
    const { data: sources } = await supabase
      .from("knowledge_sources")
      .select("title, content")
      .eq("is_active", true)
      .order("created_at", { ascending: true });

    if (sources && sources.length > 0) {
      parts.push("\n### Additional Knowledge");
      for (const src of sources) {
        parts.push(`\n**${src.title}:**\n${src.content}`);
      }
    }

    // Load published FAQs
    const { data: faqs } = await supabase
      .from("faq_entries")
      .select("question, answer, category")
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (faqs && faqs.length > 0) {
      parts.push("\n### Frequently Asked Questions");
      for (const faq of faqs) {
        parts.push(
          `\n**Q: ${faq.question}**${faq.category ? ` (${faq.category})` : ""}\nA: ${faq.answer}`,
        );
      }
    }
  } catch (error) {
    // If DB is unavailable, we still have static knowledge
    console.error("Failed to load dynamic knowledge:", error);
  }

  const text = parts.join("\n");
  _cache = { text, expiresAt: Date.now() + CACHE_TTL_MS };
  return text;
}

/**
 * Invalidate the knowledge cache (call after admin updates knowledge sources or FAQs).
 */
export function invalidateKnowledgeCache(): void {
  _cache = null;
}

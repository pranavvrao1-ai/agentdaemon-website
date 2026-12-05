import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildField, decodeBank, FORM_COUNT, GH, gatehubForm, SS, stratscopeForm, type GateBank } from "../src/components/field/forms.ts";
import { products, productLink, STRATSCOPE_URL, withReferral } from "../src/content/site.ts";
import { CHAPTERS, chapterById, formWeights } from "../src/components/field/chapters.ts";

const bank = JSON.parse(readFileSync(new URL("../src/content/gatehub-bank.json", import.meta.url), "utf8")) as GateBank;

describe("GATE HUB question bank file", () => {
  it("matches GATE HUB's published numbers", () => {
    assert.equal(bank.total, 3692);
    assert.equal(bank.subjects.length, 15);
    assert.equal(bank.subjects.reduce((n, s) => n + s.topicsPerChapter.length, 0), 67);
    assert.equal(bank.subjects.reduce((n, s) => n + s.topicsPerChapter.reduce((a, b) => a + b, 0), 0), 219);
  });

  it("holds only structure: subject, chapter, topic, year and difficulty for each question", () => {
    const q = decodeBank(bank);
    assert.equal(q.length, 3692 * 5);
    for (let i = 0; i < 3692; i++) {
      const [s, c, t, y, d] = q.subarray(i * 5, i * 5 + 5);
      assert.ok(s < 15 && c < bank.subjects[s].topicsPerChapter.length && t < bank.subjects[s].topicsPerChapter[c]);
      assert.ok(bank.year0 + y >= 1987 && bank.year0 + y <= 2026);
      assert.ok(d <= 2);
    }
  });
});

describe("field forms", () => {
  for (const count of [6000, 9000, 14000]) {
    it(`fills every form with ${count} finite points`, () => {
      const f = buildField(count, bank);
      assert.equal(f.forms.length, FORM_COUNT);
      for (const form of f.forms) {
        assert.equal(form.length, count * 3);
        assert.ok(form.every(Number.isFinite));
      }
      assert.equal(f.tags.length, count * 4);
      assert.ok(f.group.every((g) => g >= 0 && g <= 4));
    });
  }

  it("is deterministic", () => {
    const a = buildField(6000, bank);
    const b = buildField(6000, bank);
    for (let k = 0; k < FORM_COUNT; k++) assert.deepEqual(a.forms[k], b.forms[k]);
  });

  it("draws every GATE HUB subject even at phone density", () => {
    for (const count of [1680, 6000, 14000]) {
      const pos = new Float32Array(count * 3);
      const tags = new Float32Array(count * 4).fill(GH.ring);
      gatehubForm(count, pos, tags, bank);
      // question points carry a difficulty tag (0, 0.5 or 1); count them per angular subject sector
      const angles = new Set<number>();
      for (let i = 0; i < count; i++) if (tags[i * 4 + 2] >= 0) angles.add(Math.floor(((Math.atan2(pos[i * 3 + 2], pos[i * 3]) + Math.PI) / (2 * Math.PI)) * 15));
      assert.ok(angles.size >= 14, `${count} points cover ${angles.size} of 15 sectors`);
    }
  });

  it("puts every ecosystem product in its own group", () => {
    const f = buildField(6000, bank);
    for (const g of [0, 1, 2, 3, 4]) assert.ok(f.group.some((x) => x === g), `group ${g} present`);
  });
});

describe("chapters", () => {
  it("maps each homepage section to a chapter with a valid form", () => {
    for (const id of ["hero", "ecosystem", "incident", "arbiter", "gatehub", "stratscope", "quiet"]) {
      const c = CHAPTERS[chapterById(id)];
      assert.equal(c.id, id);
      assert.ok(c.form >= 0 && c.form < FORM_COUNT);
    }
    assert.equal(chapterById("unknown"), 0);
  });

  it("gives one-hot form weights", () => {
    CHAPTERS.forEach((c, i) => {
      const w = formWeights(i);
      assert.equal(w.reduce((a, b) => a + b, 0), 1);
      assert.equal(w[c.form], 1);
    });
  });

  it("is used by every chapter section on the homepage", () => {
    const sources = ["Hero", "EcosystemSection", "Products", "Demos", "Principles", "Contact"]
      .map((f) => readFileSync(new URL(`../src/components/${f}.tsx`, import.meta.url), "utf8"))
      .join("\n");
    const used = new Set([...sources.matchAll(/data-chapter="([a-z]+)"/g)].map((m) => m[1]));
    for (const c of CHAPTERS) assert.ok(used.has(c.id), `chapter ${c.id} has a section`);
  });
});

describe("StratScope", () => {
  it("draws its globe with every domain layer and the orbits", () => {
    for (const count of [600, 6000]) {
      const pos = new Float32Array(count * 3);
      const scope = new Float32Array(count * 2);
      stratscopeForm(count, pos, scope);
      assert.ok(pos.every(Number.isFinite));
      for (const role of Object.values(SS)) assert.ok(scope.some((v, i) => i % 2 === 0 && v === role), `role ${role} at ${count}`);
    }
  });

  it("is in the product registry with the supplied address and its own chapter", () => {
    const s = products.find((p) => p.id === "stratscope");
    assert.ok(s, "StratScope enabled by default");
    assert.equal(s.name, "StratScope");
    assert.equal(s.kind, "publication");
    assert.equal(STRATSCOPE_URL, "https://strat-scope-w5cz.vercel.app/");
    assert.equal(s.href, STRATSCOPE_URL);
    assert.match(s.description, /independent defence technology publication/);
    assert.equal(CHAPTERS[chapterById("stratscope")].form, 5);
  });

  it("tags outbound links for the destination's analytics without changing the address", () => {
    const s = products.find((p) => p.id === "stratscope")!;
    const u = new URL(productLink(s));
    assert.equal(u.origin + u.pathname, "https://strat-scope-w5cz.vercel.app/");
    assert.equal(u.searchParams.get("utm_source"), "agentdaemon");
    assert.equal(new URL(withReferral("https://example.com/a?x=1")).searchParams.get("x"), "1");
    // the other products keep their plain addresses
    for (const p of products.filter((p) => p.id !== "stratscope")) assert.equal(productLink(p), p.href);
  });
});

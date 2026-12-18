import { describe, expect, it } from "vitest";

import {
  clients,
  experiences,
  extraTech,
  frontendSkills,
  mernSkills,
  phpSkills,
  projects,
  stats,
} from "../constants";

// ARCHITECTURE.md §6: "Every number on the page must be checkable." The stats
// row sits directly above a project grid a visitor can count, so a mismatch is
// visible to anyone who bothers  which is exactly the sort of thing that gets
// noticed in an interview.
describe("content invariants", () => {
  it("keeps the Projects shipped stat equal to the number of projects", () => {
    const shipped = stats.find((stat) => stat.label === "Projects shipped");

    expect(shipped).toBeDefined();
    expect(Number(shipped.value)).toBe(projects.length);
  });

  it("gives every project a live link and an image", () => {
    for (const project of projects) {
      expect(project.source_code_link, project.name).toMatch(/^https?:\/\//);
      expect(project.image, project.name).toBeTruthy();
    }
  });

  it("carries no stock-photo or invented-name testimonials", () => {
    const serialised = JSON.stringify(clients);

    expect(serialised).not.toContain("randomuser.me");
    for (const invented of ["Sara Lee", "Chris Brown", "Lisa Wang"]) {
      expect(serialised).not.toContain(invented);
    }
  });

  it("points every client card at a live platform", () => {
    for (const client of clients) {
      expect(client.link, client.org).toMatch(/^https:\/\//);
      expect(client.work.length, client.org).toBeGreaterThan(40);
    }
  });

  it("spells the recurring tech tags correctly", () => {
    // "boostrap" shipped on eight project cards before anyone noticed.
    const tags = projects.flatMap((project) =>
      project.tags.map((tag) => tag.name),
    );

    expect(tags).not.toContain("boostrap");
    expect(tags).toContain("bootstrap");
  });

  it("keeps the MERN row at exactly four letters", () => {
    expect(mernSkills.map((skill) => skill.letter).join("")).toBe("MERN");
  });

  it("never shows a skill as both a card and a chip", () => {
    // ARCHITECTURE.md §5.4: a skill promoted to a card must leave extraTech,
    // or the Skills section renders it twice.
    const cards = [...mernSkills, ...phpSkills, ...frontendSkills].map(
      (skill) => skill.name.toLowerCase(),
    );
    const chips = extraTech.flatMap((group) =>
      group.items.map((item) => item.name.toLowerCase()),
    );

    expect(chips.filter((chip) => cards.includes(chip))).toEqual([]);
  });

  it("gives PHP and Laravel full skill cards", () => {
    expect(phpSkills.map((skill) => skill.name)).toEqual(["PHP", "Laravel"]);
    for (const skill of phpSkills) {
      expect(skill.description.length, skill.name).toBeGreaterThan(40);
      expect(skill.bullets.length, skill.name).toBe(4);
    }
  });

  it("keeps experience entries complete", () => {
    for (const role of experiences) {
      expect(role.title, role.company_name).toBeTruthy();
      expect(role.date, role.company_name).toBeTruthy();
      expect(role.points.length, role.company_name).toBeGreaterThan(0);
    }
  });
});

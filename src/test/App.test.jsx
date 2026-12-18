import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { act, render, screen } from "@testing-library/react";

import App from "../App";
import { MockIntersectionObserver } from "./mocks";

// The smoke test the codebase never had. Its job is to catch the class of crash
// that took the whole page down twice already: anything thrown out of the
// canvas tree used to unmount <App> rather than degrade. Here WebGL is
// unavailable (see test/setup.js), which is the same code path as a browser
// Chrome has blocked  the page must still render every section.
describe("App", () => {
  it("renders the whole page without WebGL", () => {
    const { container } = render(<App />);

    expect(container.textContent).toContain("Adnan");
    expect(container.textContent).toContain("Yousaf.");
    // ROLES[0], shown statically because matchMedia is stubbed to no
    // reduced-motion preference and the typewriter starts on the first word.
    expect(container.textContent).toContain("Full Stack Developer");
  });

  it("renders every nav link and its target section", () => {
    render(<App />);

    for (const title of [
      "About",
      "Skills",
      "Experience",
      "Projects",
      "Contact",
    ]) {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    }

    for (const id of ["about", "skills", "work", "project", "contact"]) {
      expect(document.getElementById(id)).not.toBeNull();
    }
  });

  it("shows the client section rather than testimonials", () => {
    const { container } = render(<App />);

    expect(container.textContent).toContain("Who I build for");
    expect(container.textContent).toContain("WOAH");
    // The invented names and stock photos are gone for good.
    expect(container.textContent).not.toContain("Sara Lee");
    expect(container.querySelector('img[src*="randomuser.me"]')).toBeNull();
  });

  it("ships the same code window in the index.html shell as Hero renders", () => {
    // The shell paints first and React replaces it on mount, so any difference,
    // a class as much as a character, shows up as a visible swap. The phone
    // line breaks in the `stack` array live in both copies.
    const html = readFileSync(resolve(__dirname, "../../index.html"), "utf8");
    const shell = new DOMParser()
      .parseFromString(html, "text/html")
      .querySelector("pre");
    const { container } = render(<App />);

    expect(container.querySelector("pre").outerHTML).toBe(shell.outerHTML);
  });

  it("reveals sections from their top edge, whatever their height", () => {
    // SectionWrapper's whileInView. With `amount: 0.1` the trigger needed a
    // tenth of the SECTION on screen, which a phone can't show once a section
    // is over ten screens tall: Skills stayed invisible at 320x640 / 360x640.
    //
    // Record observe() calls rather than reading `instances`: framer-motion
    // keeps one observer per option set for the life of the module, so after
    // the first test it reuses an observer the mock has already forgotten.
    const observed = [];
    const original = MockIntersectionObserver.prototype.observe;
    MockIntersectionObserver.prototype.observe = function (element) {
      observed.push({ observer: this, element });
      return original.call(this, element);
    };
    try {
      render(<App />);
    } finally {
      MockIntersectionObserver.prototype.observe = original;
    }

    // The Navbar's active-link band watches the same sections; framer-motion's
    // observer is the one that passes a threshold.
    const section = document.getElementById("skills").closest("section");
    const reveal = observed.find(
      ({ observer, element }) =>
        element === section && "threshold" in observer.options,
    );

    expect(reveal).toBeDefined();
    expect(reveal.observer.options).toEqual({
      threshold: 0,
      rootMargin: "0px 0px -10% 0px",
    });
  });

  it("survives every section scrolling into view", () => {
    render(<App />);

    // Fires LazyShow's gate, the canvas visibility observers, the Navbar's
    // active-link band and framer-motion's whileInView all at once. Nothing
    // here may throw, even though no canvas can be created.
    expect(() =>
      act(() => MockIntersectionObserver.triggerAll(true)),
    ).not.toThrow();
    expect(() =>
      act(() => MockIntersectionObserver.triggerAll(false)),
    ).not.toThrow();
  });
});

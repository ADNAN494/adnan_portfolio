import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import ContactCard from "../components/ContactCard";
import { contact, socials } from "../constants";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("About contact card", () => {
  it("opens the visitor's mail app at the real address", () => {
    render(<ContactCard />);
    const email = screen.getByRole("link", { name: /email me/i });

    expect(email).toHaveAttribute("href", `mailto:${contact.email}`);
    expect(email).toHaveTextContent(contact.email);
  });

  it("links WhatsApp and LinkedIn in a new tab, from the shared contact data", () => {
    render(<ContactCard />);

    const whatsapp = screen.getByRole("link", { name: /whatsapp/i });
    expect(whatsapp).toHaveAttribute("href", contact.whatsapp.href);
    expect(whatsapp).toHaveTextContent(contact.whatsapp.display);

    const linkedin = screen.getByRole("link", { name: /linkedin/i });
    expect(linkedin).toHaveAttribute("href", contact.linkedin.href);

    for (const link of [whatsapp, linkedin]) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
    }
  });

  // The rail, the navbar's "Hire me" and this card must never disagree on a
  // number again  three copies of the old one had to be hunted down.
  it("keeps the rail's links in step with the contact details", () => {
    const byId = Object.fromEntries(socials.map((s) => [s.id, s.href]));

    expect(byId.whatsapp).toBe(contact.whatsapp.href);
    expect(byId.linkedin).toBe(contact.linkedin.href);
  });

  it("copies the address and says so", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    vi.useFakeTimers();

    render(<ContactCard />);
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", { name: "Copy email address" }),
      );
    });

    expect(writeText).toHaveBeenCalledWith(contact.email);
    expect(screen.getByText("Email address copied")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(2500));
    expect(screen.queryByText("Email address copied")).not.toBeInTheDocument();
  });
});

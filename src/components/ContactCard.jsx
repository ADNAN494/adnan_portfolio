import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { contact } from "../constants";
import { fadeIn } from "../utils/motion";
import { SocialGlyph } from "./SocialIcons";

// The channels under the email button. On phones, where there is no left
// rail, this card is the only place they appear.
const CHANNELS = [
  {
    id: "whatsapp",
    name: "WhatsApp",
    value: contact.whatsapp.display,
    href: contact.whatsapp.href,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    value: "View my profile",
    href: contact.linkedin.href,
  },
];

// The Clipboard API needs a secure context, so it is missing on a plain-http
// preview opened over the LAN. The textarea route still works there.
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand?.("copy") ?? false;
    field.remove();
    return copied;
  }
};

const ArrowIcon = ({ className = "" }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    <path d="M7 17L17 7M8.5 7H17v8.5" />
  </svg>
);

const CopyIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

const COPY_MESSAGES = {
  copied: "Email address copied",
  failed: "Couldn't copy. The address is on the button.",
};

// The About section's closing call to action: the most useful thing a
// convinced reader could want next is a way to reach me without scrolling to
// the form. About.jsx decides where it sits (see the grid comment there); from
// xl it fills the space under the shorter left column. Between lg and xl it
// spans both columns, so it lays out side by side: heading left, actions right.
//
// Email is the primary action. A copy button rides beside it because a mailto
// link does nothing on a desktop with no mail app set up, which is most of them.
const ContactCard = ({ className = "" }) => {
  const [copyState, setCopyState] = useState("idle");
  const resetTimer = useRef();

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const handleCopy = async () => {
    const ok = await copyText(contact.email);
    setCopyState(ok ? "copied" : "failed");
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopyState("idle"), 2200);
  };

  return (
    <motion.div
      variants={fadeIn("up", "spring", 0.3, 0.75)}
      className={`relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card sm:p-7 p-5 ${className}`}
    >
      {/* A lit top edge and a warm corner, the same glow motif as the
          Experience panel and the social rail. */}
      <span
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-ember/60 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 100% 0%, rgb(var(--ember) / 0.12), transparent 55%)",
        }}
      />

      <div className="relative lg:max-xl:flex lg:max-xl:items-center lg:max-xl:gap-10">
        <div className="lg:max-xl:w-[36%] lg:max-xl:shrink-0">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-ember text-glow-ember">
            Let's talk
          </p>
          <p className="mt-2 font-heading text-ink font-extrabold sm:text-[22px] text-[20px] leading-snug tracking-[-0.02em]">
            Got a project in mind?
          </p>
          <p className="mt-1 text-ink-muted text-[15px] leading-6">
            Skip the form and reach me directly.
          </p>
        </div>

        <div className="lg:max-xl:flex-1 lg:max-xl:min-w-0">
          <div className="mt-6 lg:max-xl:mt-0 flex gap-2.5">
            <a
              href={`mailto:${contact.email}`}
              className="group flex-1 min-w-0 flex items-center gap-3 rounded-xl bg-ember text-canvas xs:pl-2.5 pl-4 pr-4 py-2.5 box-glow-ember hover:box-glow-ember-strong hover:bg-ember-dark hover:-translate-y-0.5 motion-reduce:transform-none transition-all duration-200"
            >
              <span
                aria-hidden="true"
                className="hidden xs:flex w-10 h-10 shrink-0 rounded-lg bg-canvas/15 items-center justify-center"
              >
                <SocialGlyph id="email" size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-[0.12em] opacity-80">
                  Email me
                </span>
                <span className="block truncate font-heading font-bold xs:text-[15px] text-[14px] leading-6">
                  {contact.email}
                </span>
              </span>
              <ArrowIcon className="hidden xs:block shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
            </a>

            {/* sm and up: on a phone, mailto opens the mail app reliably. */}
            <div className="relative hidden sm:flex">
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy email address"
                className={`w-[52px] flex items-center justify-center rounded-xl border bg-surface transition-colors duration-200 ${
                  copyState === "copied"
                    ? "border-pine text-pine"
                    : "border-line-strong text-ink-muted hover:border-ember hover:text-ember"
                }`}
              >
                {copyState === "copied" ? <CheckIcon /> : <CopyIcon />}
              </button>
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-0 bottom-full mb-2 whitespace-nowrap rounded-md bg-ink text-canvas text-[12px] font-bold px-2.5 py-1 transition-all duration-200 ${
                  copyState === "idle"
                    ? "opacity-0 translate-y-1"
                    : "opacity-100 translate-y-0"
                }`}
              >
                {copyState === "failed" ? "Couldn't copy" : "Copied!"}
              </span>
            </div>
          </div>
          <p aria-live="polite" className="sr-only">
            {COPY_MESSAGES[copyState] ?? ""}
          </p>

          <ul className="mt-3 grid sm:grid-cols-2 gap-3">
            {CHANNELS.map((channel) => (
              <li key={channel.id}>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group h-full flex items-center gap-3 rounded-xl border border-line bg-surface-muted p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-ember/50 hover:bg-surface hover:shadow-lift motion-reduce:transform-none"
                >
                  <span
                    aria-hidden="true"
                    className="w-10 h-10 shrink-0 rounded-lg border border-ember/40 bg-surface text-ember box-glow-ember group-hover:border-ember/70 group-hover:box-glow-ember-strong flex items-center justify-center transition-all duration-200"
                  >
                    <SocialGlyph
                      id={channel.id}
                      size={24}
                      className="glow-ember group-hover:glow-ember-strong"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                      {channel.name}
                    </span>
                    <span className="block whitespace-nowrap text-[14px] font-semibold leading-6 text-ink group-hover:text-ember transition-colors">
                      {channel.value}
                    </span>
                  </span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  );
};

export default ContactCard;

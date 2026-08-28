// Picks the palette from the route.
//
// The personal tab layout wraps itself in <PersonaTheme persona="personal">,
// but the ~33 personal detail screens (wishlist, my-photos, group-chat…) are
// declared as SIBLINGS of that layout in app/(app)/_layout.tsx — they are
// pushed onto the parent Stack, so they render outside that provider and
// useTheme() hands them the business palette instead of Fieldnotes.
//
// Rather than wrap every screen, this sits just inside ThemeProvider and
// re-provides the persona whenever the active route belongs to the personal
// account. One place, and any new personal screen is covered automatically.

import { Persona, PersonaTheme } from "@/theme";
import { useSegments } from "expo-router";
import React from "react";

/** Route segments that mean "this screen belongs to the personal account". */
const PERSONAL_SEGMENTS = new Set(["(personal-tabs)", "personal", "personal-signup"]);

export function PersonaGate({ children }: { children: React.ReactNode }) {
  const segments = useSegments();
  const persona: Persona = segments.some((s) => PERSONAL_SEGMENTS.has(s))
    ? "personal"
    : "business";

  // Always render the SAME element type and vary only the prop. Returning a
  // bare fragment on one branch and <PersonaTheme> on the other changes the
  // element type at this position, so React unmounts everything below it —
  // including <Slot/> — and the navigator resets to its initial route. That
  // made any navigation which crossed the personal boundary (Get started →
  // personal-signup) bounce straight back to where it came from.
  return <PersonaTheme persona={persona}>{children}</PersonaTheme>;
}

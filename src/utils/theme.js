/*
  Theme helpers.

  The chosen theme is saved in the profile (through the mock API). It is
  also copied into its own localStorage key, so the page can apply it before
  the first paint on the next visit and avoid a bright flash in dark mode.
*/

import { THEME_OPTIONS } from "../constants/themeOptions.js";

const THEME_KEY = "campus-flow-theme";

export function isKnownTheme(theme) {
  return THEME_OPTIONS.some((option) => option.value === theme);
}

// Sets data-theme on <html>; CSS variables in index.css do the rest.
export function applyTheme(theme) {
  const nextTheme = isKnownTheme(theme) ? theme : "light";
  document.documentElement.dataset.theme = nextTheme;
  return nextTheme;
}

// Called once at start-up (main.jsx), before React renders.
export function applyStoredTheme() {
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch {
    savedTheme = null;
  }

  applyTheme(savedTheme);
}

// Called after the profile is saved: apply now and remember for next visit.
export function rememberTheme(theme) {
  const appliedTheme = applyTheme(theme);

  try {
    localStorage.setItem(THEME_KEY, appliedTheme);
  } catch {
    // If storage is unavailable the theme still applies for this visit.
  }
}

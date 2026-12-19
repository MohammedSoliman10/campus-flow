/*
  The themes the student can choose from on the Profile & Settings page.
  The actual colours live in src/index.css under :root and
  :root[data-theme="dark"].
*/
export const THEME_OPTIONS = [
  {
    value: "light",
    label: "Light",
    description: "Bright background for daytime study.",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Dim background that is easier on the eyes at night.",
  },
];

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = Exclude<ThemePreference, "system">;

export const THEME_STORAGE_KEY = "caresync-theme";

export const THEME_INITIALIZER_SCRIPT = `(function(){var p=null;try{p=localStorage.getItem("${THEME_STORAGE_KEY}")}catch{}var d=p==="dark"||(p!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)})()`;

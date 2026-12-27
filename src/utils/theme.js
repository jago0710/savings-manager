import lightThemeUrl from 'primereact/resources/themes/lara-light-blue/theme.css?url'
import darkThemeUrl from 'primereact/resources/themes/lara-dark-blue/theme.css?url'

const STORAGE_KEY = "theme";
const THEME_LINK_ID = "primereact-theme";

export const getStoredTheme = () => (localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light");

export const applyTheme = (theme) => {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem(STORAGE_KEY, theme);

  let link = document.getElementById(THEME_LINK_ID);
  if (!link) {
    link = document.createElement("link");
    link.id = THEME_LINK_ID;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  link.href = theme === "dark" ? darkThemeUrl : lightThemeUrl;
};

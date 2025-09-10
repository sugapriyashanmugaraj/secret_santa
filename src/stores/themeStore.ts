import { makeAutoObservable } from "mobx";

class ThemeStore {
  theme: "light" | "dark" = "light";

  constructor() {
    makeAutoObservable(this);
    const saved = localStorage.getItem("theme");
    if (saved === "dark") this.theme = "dark";
    this.applyTheme();
  }

  toggleTheme() {
    this.theme = this.theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", this.theme);
    this.applyTheme();
  }

  applyTheme() {
    const root = document.documentElement;
    if (this.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }
}

export const themeStore = new ThemeStore();

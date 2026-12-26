import { useEffect, useState, useSyncExternalStore } from "react";

export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState("");
  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive(atEnd && passed.length ? ids[ids.length - 1] : (passed[passed.length - 1] ?? ""));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ids]);
  return active;
}

const subscribe = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

/** The inline script in index.html sets the first theme, before the page paints. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme ?? "light", () => "light");
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch { /* storage is blocked, so the choice lasts for this visit */ }
  };
  return { theme, toggle };
}

/** Follows a media query. Only for parts that never render on the server. */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (notify) => { const media = matchMedia(query); media.addEventListener("change", notify); return () => media.removeEventListener("change", notify); },
    () => matchMedia(query).matches,
    () => false,
  );
}

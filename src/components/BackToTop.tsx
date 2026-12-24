import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    // Appears only while scrolling up, so it never covers text someone is reading.
    const update = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setShow(y > 900 && y < last);
      last = y;
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <a href="#home" aria-label="Back to top" className={`btn btn-line fixed bottom-5 right-5 z-30 size-12 !p-0 shadow-lg shadow-black/10 ${show ? "opacity-100" : "invisible opacity-0"}`}>
      <ArrowUp className="size-5" aria-hidden="true" />
    </a>
  );
}

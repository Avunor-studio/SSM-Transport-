"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const isAdminRoute =
      pathname?.startsWith("/owner") || pathname?.startsWith("/portal");
    if (isAdminRoute) return;

    // Prevent iOS/Android address-bar resize from causing ScrollTrigger jumps on mobile
    ScrollTrigger.config({ ignoreMobileResize: true });

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    // On touch/phone devices, native hardware momentum scroll + GPU ScrollTrigger scrub
    // is significantly smoother than JS wheel smoothing.
    const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
    if (isTouchDevice) {
      const handleMobileAnchor = (event: MouseEvent) => {
        const target = event.target as HTMLElement | null;
        const link = target?.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link) return;
        const hash = link.getAttribute("href");
        if (!hash || hash === "#") return;
        const dest = document.querySelector<HTMLElement>(hash);
        if (!dest) return;
        event.preventDefault();
        const top = dest.getBoundingClientRect().top + window.scrollY - 68;
        window.scrollTo({ top, behavior: "smooth" });
        window.history.replaceState(null, "", hash);
      };
      document.addEventListener("click", handleMobileAnchor);
      const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 140);
      return () => {
        window.clearTimeout(refreshId);
        document.removeEventListener("click", handleMobileAnchor);
      };
    }

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      const dest = document.querySelector<HTMLElement>(hash);
      if (!dest) return;
      event.preventDefault();
      lenis.scrollTo(dest, { offset: -76, duration: 1.05 });
      window.history.replaceState(null, "", hash);
    };

    document.addEventListener("click", handleAnchorClick);

    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);

    return () => {
      window.clearTimeout(refreshId);
      document.removeEventListener("click", handleAnchorClick);
      lenis.off("scroll", handleScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [pathname]);

  return <>{children}</>;
}

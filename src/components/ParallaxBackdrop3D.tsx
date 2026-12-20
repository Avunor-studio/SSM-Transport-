"use client";

import { useEffect, useRef, useState } from "react";

interface ParallaxBackdrop3DProps {
  src: string;
  alt: string;
  overlayClassName?: string;
}

export function ParallaxBackdrop3D({
  src,
  alt,
  overlayClassName = "bg-gradient-to-r from-[#E3D5CA]/95 via-[#F7F2EE]/85 to-white/40",
}: ParallaxBackdrop3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
    scrollYOffset: 0,
    scrollScale: 1.07,
  });

  useEffect(() => {
    const parent = containerRef.current?.parentElement;
    if (!parent) return;

    const handleMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;

      setTransform((prev) => ({
        ...prev,
        rx: -py * 4.5,
        ry: px * 5.5,
        tx: -px * 22,
        ty: -py * 16,
      }));
    };

    const handleLeave = () => {
      setTransform((prev) => ({
        ...prev,
        rx: 0,
        ry: 0,
        tx: 0,
        ty: 0,
      }));
    };

    const handleScroll = () => {
      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(-1, Math.min(1, rect.top / vh));
      setTransform((prev) => ({
        ...prev,
        scrollYOffset: progress * -32,
        scrollScale: 1.07 + Math.abs(progress) * 0.04,
      }));
    };

    handleScroll();
    parent.addEventListener("mousemove", handleMove);
    parent.addEventListener("mouseleave", handleLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      parent.removeEventListener("mousemove", handleMove);
      parent.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden [perspective:1200px]"
    >
      {/* 3D Scroll + Pointer Animated Real Image Layer */}
      <div
        className="absolute -inset-8 transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `rotateX(${transform.rx}deg) rotateY(${transform.ry}deg) translate3d(${transform.tx}px, ${transform.ty + transform.scrollYOffset}px, 0) scale(${transform.scrollScale})`,
        }}
      >
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover object-center animate-[ssmKenBurns_22s_ease-in-out_infinite_alternate]"
        />
      </div>

      {/* Light Grey / White / Gold Architectural Scrim */}
      <div className={`absolute inset-0 ${overlayClassName}`} />

      {/* Subtle Terracotta & Sand Depth Accent */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(203, 153, 126, 0.35), transparent 45%), radial-gradient(circle at 15% 85%, rgba(227, 213, 202, 0.70), transparent 50%)",
        }}
      />
    </div>
  );
}

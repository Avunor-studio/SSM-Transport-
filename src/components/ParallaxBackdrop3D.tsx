"use client";

import { useEffect, useRef } from "react";

interface ParallaxBackdrop3DProps {
  src: string;
  alt: string;
  overlayClassName?: string;
}

interface TransformState {
  rx: number;
  ry: number;
  tx: number;
  ty: number;
  scrollYOffset: number;
  scrollScale: number;
}

const INITIAL_STATE: TransformState = {
  rx: 0,
  ry: 0,
  tx: 0,
  ty: 0,
  scrollYOffset: 0,
  scrollScale: 1.07,
};

const LERP_FACTOR = 0.09;
const EPSILON = 0.005;

export function ParallaxBackdrop3D({
  src,
  alt,
  overlayClassName = "bg-gradient-to-r from-[#E3D5CA]/95 via-[#F7F2EE]/85 to-white/40",
}: ParallaxBackdrop3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parent = containerRef.current?.parentElement;
    const layer = layerRef.current;
    if (!parent || !layer) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

    if (reducedMotionQuery.matches) {
      layer.style.transform = "translate3d(0px, 0px, 0px) scale(1.04)";
      return;
    }

    const current: TransformState = { ...INITIAL_STATE };
    const target: TransformState = { ...INITIAL_STATE };
    let rafId: number | null = null;

    const applyTransform = () => {
      layer.style.transform = `rotateX(${current.rx.toFixed(3)}deg) rotateY(${current.ry.toFixed(3)}deg) translate3d(${current.tx.toFixed(2)}px, ${(current.ty + current.scrollYOffset).toFixed(2)}px, 0) scale(${current.scrollScale.toFixed(4)})`;
    };

    const tick = () => {
      let moving = false;
      (Object.keys(current) as Array<keyof TransformState>).forEach((key) => {
        const diff = target[key] - current[key];
        if (Math.abs(diff) > EPSILON) {
          current[key] += diff * LERP_FACTOR;
          moving = true;
        } else {
          current[key] = target[key];
        }
      });

      applyTransform();

      if (moving) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;

      target.rx = -py * 4.5;
      target.ry = px * 5.5;
      target.tx = -px * 22;
      target.ty = -py * 16;
      scheduleTick();
    };

    const handleLeave = () => {
      target.rx = 0;
      target.ry = 0;
      target.tx = 0;
      target.ty = 0;
      scheduleTick();
    };

    const handleScroll = () => {
      const rect = parent.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const progress = Math.max(-1, Math.min(1, rect.top / vh));
      target.scrollYOffset = progress * -32;
      target.scrollScale = 1.07 + Math.abs(progress) * 0.04;
      scheduleTick();
    };

    handleScroll();
    applyTransform();

    const enablePointerTilt = !coarsePointerQuery.matches;
    if (enablePointerTilt) {
      parent.addEventListener("mousemove", handleMove, { passive: true });
      parent.addEventListener("mouseleave", handleLeave, { passive: true });
    }
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (enablePointerTilt) {
        parent.removeEventListener("mousemove", handleMove);
        parent.removeEventListener("mouseleave", handleLeave);
      }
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
        ref={layerRef}
        className="absolute -inset-8 will-change-transform"
        style={{
          transform: "rotateX(0deg) rotateY(0deg) translate3d(0px, 0px, 0) scale(1.07)",
        }}
      >
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover object-center motion-safe:animate-[ssmKenBurns_22s_ease-in-out_infinite_alternate]"
        />
      </div>

      {/* Light Grey / White / Gold Architectural Scrim */}
      <div className={`absolute inset-0 ${overlayClassName}`} />

      {/* Subtle Espresso & Sand Depth Accent */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(119, 73, 54, 0.25), transparent 45%), radial-gradient(circle at 15% 85%, rgba(227, 213, 202, 0.70), transparent 50%)",
        }}
      />
    </div>
  );
}

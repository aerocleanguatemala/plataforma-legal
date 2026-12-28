"use client";

import { useEffect } from "react";

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => 1 - (1 - t) ** 3;

/**
 * Movimiento de la portada: cada `.escena` se queda fija mientras su foto se abre y el texto sube.
 * Solo cambia variables CSS; sin JavaScript o con "reducir movimiento" las escenas se ven completas y quietas.
 */
export function ScrollScenes() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scenes = [...document.querySelectorAll<HTMLElement>(".escena")];
    let frame = 0;
    const draw = () => {
      frame = 0;
      const h = innerHeight, w = innerWidth;
      for (const el of scenes) {
        const r = el.getBoundingClientRect();
        if (r.top > h || r.bottom < 0) continue;
        const set = (k: string, v: string | number) => el.style.setProperty(k, String(v));
        const pinned = clamp(-r.top / (r.height - h));
        if (el.dataset.escena === "portada") {
          set("--z", 1.15 + pinned * 0.1);
          set("--o", 1 - clamp(-r.top / (h * 0.7)));
          set("--y", `${-pinned * h * 0.12}px`);
          continue;
        }
        const open = ease(clamp((h - r.top) / (h * 1.12)));
        const text = ease(clamp((h * 0.3 - r.top) / (h * 0.42)));
        set("--c", `${(1 - open) * h * 0.12}px`);
        set("--cx", `${(1 - open) * w * 0.12}px`);
        set("--ra", `${(1 - open) * 44}px`);
        set("--z", 1.2 - open * 0.17 + pinned * 0.05);
        set("--o", text);
        set("--y", `${(1 - text) * 56}px`);
      }
    };
    const queue = () => {
      frame ||= requestAnimationFrame(draw);
    };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    draw();
    return () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}

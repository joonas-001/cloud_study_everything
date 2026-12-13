"use client";

import { useEffect, useRef } from "react";

export function StudyFlow() {
  const trail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dots = trail.current!.children;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let index = 0;
    let last = -Infinity;
    function follow(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== "mouse" || event.timeStamp - last < 14) return;
      last = event.timeStamp;
      const dot = dots[index++ % dots.length];
      const at = "translate(" + event.clientX + "px," + event.clientY + "px)";
      dot.animate([
        { transform: at + " scale(1)", opacity: .56 },
        { transform: at + " translateY(8px) scale(.08)", opacity: 0 },
      ], { duration: 380, easing: "ease-out" });
    }
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, []);

  return (
    <>
      <svg className="study-flow" aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="tide">
            <stop stopColor="#69a4ff" stopOpacity=".32" />
            <stop offset=".48" stopColor="#899bff" stopOpacity=".07" />
            <stop offset="1" stopColor="#509eff" stopOpacity=".4" />
          </linearGradient>
        </defs>
        <g fill="none" stroke="url(#tide)" strokeWidth=".9">
          {Array.from({ length: 28 }, (_, i) => (
            <path key={i} d={`M-200 ${465 + i*15} C290 ${970 - i*12} 550 ${510 + i*19} 920 ${710 + i*4} S1400 ${480 - i*17} 1660 440`} />
          ))}
        </g>
        <g fill="none" stroke="url(#tide)" opacity=".55">
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M-150 ${210 + i*12} Q180 ${-90 + i*21} 690 180 T1640 ${55 + i*18}`} />
          ))}
        </g>
      </svg>
      <div className="study-trail" ref={trail} aria-hidden="true">
        {Array.from({ length: 30 }, (_, i) => <i key={i} />)}
      </div>
    </>
  );
}

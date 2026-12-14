"use client";
import { useEffect, useRef } from "react";
export default function Art() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current.getContext("2d"),
      { sin, cos, PI } = Math;
    c.clearRect(0, 0, 1200, 1200);
    c.globalCompositeOperation = "lighter";
    for (let j = 0; j < 125; j++) {
      const v = (j * PI) / 62.5;
      c.beginPath();
      for (let i = 0; i <= 720; i++) {
        const t = (i * PI) / 360,
          r = 320 + 138 * cos(3 * t + v) + 63 * sin(3 * t);
        const x = r * cos(2 * t),
          y = r * sin(2 * t),
          z = 160 * cos(3 * t) + 135 * sin(3 * t + v);
        c.lineTo(
          600 + x * 0.92 - y * 0.39,
          590 + x * 0.32 + y * 0.76 + z * 0.58,
        );
      }
      c.strokeStyle =
        "rgba(" +
        [18, 55 + 45 * cos(v), 160 + 90 * sin(v), 0.32 + 0.2 * cos(v)].join(
          ",",
        ) +
        ")";
      c.lineWidth = 1.45;
      c.stroke();
    }
  }, []);
  return <canvas aria-hidden="true" width="1200" height="1200" ref={ref} />;
}

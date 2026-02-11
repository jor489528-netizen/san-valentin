"use client";

import { useRef, useEffect, useState } from "react";
import { timeline } from "../data/timeline";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import Image from "next/image";

const POLAROID_WIDTH = 220;
const GAP = 24;
const BASE_WIDTH = 360;

export default function Timeline() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [lineWidth, setLineWidth] = useState(4000);

  // ─── Cálculo aproximado de línea ─────────────────
  useEffect(() => {
    let total = 0;

    timeline.forEach((item) => {
      const imagesWidth =
        item.images.length * (POLAROID_WIDTH + GAP);

      const block = Math.max(BASE_WIDTH, imagesWidth);

      total += block + 160;
    });

    setLineWidth(total);
  }, []);

  // ─── Scroll tipo película ────────────────────────
  const { scrollXProgress } = useScroll({
    container: containerRef,
  });

  const smooth = useSpring(scrollXProgress, {
    stiffness: 40,
    damping: 30,
  });

  const cameraY = useTransform(smooth, [0, 1], [25, -25]);
  const cameraScale = useTransform(smooth, [0, 1], [1.03, 0.98]);

  // Scroll vertical → horizontal
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      container.scrollLeft += e.deltaY * 1.1;
    };

    container.addEventListener("wheel", onWheel, {
      passive: false,
    });

    return () =>
      container.removeEventListener("wheel", onWheel);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-screen overflow-x-scroll overflow-y-hidden bg-[#faf6f2]"
    >
      {/* Grano y viñeta */}
      <div className="pointer-events-none fixed inset-0 bg-[url('/grain.png')] opacity-20 mix-blend-multiply" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/10" />

      <motion.div
        style={{ y: cameraY, scale: cameraScale }}
        className="relative flex items-center px-40 gap-40 min-h-full"
      >
        {/* ─── LÍNEA ───────────────── */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-rose-300"
          style={{
            width: lineWidth,
            scaleX: smooth,
            transformOrigin: "left",
          }}
        />

        {timeline.map((item, index) => {
          const isTop = index % 2 === 0;

          const itemWidth = Math.max(
            BASE_WIDTH,
            item.images.length * (POLAROID_WIDTH + GAP)
          );

          return (
            <div
              key={index}
              className="relative flex flex-col items-center"
              style={{ width: itemWidth }}
            >
              {/* ─── POLAROIDS ───────────────── */}
              <motion.div
                initial={{
                  opacity: 0,
                  y: isTop ? -80 : 80,
                  filter: "blur(12px)",
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  filter: "blur(0px)",
                }}
                transition={{
                  duration: 1.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={isTop ? "mb-36" : "mt-36"}
              >
                <div className="flex gap-6 justify-center">
                  {item.images.map((img, i) => (
                    <motion.div
                      key={i}
                      className="bg-white p-3 shadow-2xl flex-shrink-0 w-[220px]"
                      initial={{
                        opacity: 0,
                        y: isTop ? -60 : 60,
                        rotate: -10 + i * 6,
                        scale: 0.92,
                      }}
                      whileInView={{
                        opacity: 1,
                        y: 0,
                        scale: 1,
                      }}
                      whileHover={{
                        y: -12,
                        rotate: 0,
                        scale: 1.06,
                      }}
                    >
                      <Image
                        src={img}
                        alt={`${item.title} ${i + 1}`}
                        width={200}
                        height={200}
                        className="object-cover"
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* PUNTO */}
              <motion.div
                className="w-4 h-4 rounded-full bg-rose-400 z-10 shadow-xl"
                whileInView={{ scale: [0, 1.6, 1] }}
              />

              <span className="mt-4 text-[11px] tracking-widest text-rose-400">
                {item.date}
              </span>

              {/* TEXTO */}
              <motion.div
                className={`text-center max-w-xs ${
                  isTop ? "mt-8" : "mb-36"
                }`}
              >
                <h3 className="font-semibold text-rose-800 text-lg">
                  {item.title}
                </h3>

                <p className="text-sm text-rose-700 italic">
                  {item.text}
                </p>
              </motion.div>
            </div>
          );
        })}

        {/* ─── FINAL CINEMÁTICO ───────────────── */}
        <motion.div
          className="min-w-[520px] flex flex-col items-center justify-center text-center"
          initial={{ opacity: 1, y: 40 }}
          whileInView={{ opacity: 34, y: 58 }}
          transition={{ duration: 1.6 }}
        >
          <p className="text-rose-400 tracking-[0.3em] text-xs mb-4">
            14 • FEBRERO • 2026
          </p>

          <h2 className="text-3xl font-serif text-rose-700 italic mb-6">
            Esta historia continuará…
          </h2>

          <p className="max-w-md text-rose-600 text-sm leading-relaxed">
            Porque todo lo que vivimos hasta hoy  
            no es un final,  
            es apenas el comienzo de algo mucho más grande.
          </p>

          <motion.div
            className="mt-8 text-4xl"
            animate={{ y: [0, -8, 0] }}
            transition={{
              repeat: Infinity,
              duration: 3,
            }}
          >
            💘
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

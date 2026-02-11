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

/* ───────────────────────────────────────────
   CONFIG
─────────────────────────────────────────── */
const POLAROID_WIDTH = 220;
const GAP = 24;
const BASE_WIDTH = 360;

// 💘 FECHA INICIO RELACIÓN
const START_DATE = new Date("2023-07-18T00:00:00");

/* ───────────────────────────────────────────
   CONTADOR
─────────────────────────────────────────── */
function useLoveCounter() {
  const [time, setTime] = useState({
    years: 0,
    months: 0,
    days: 0,
    hours: 0,
    minutes: 0,
  });

  useEffect(() => {
    const calc = () => {
      const now = new Date();

      let diff = now.getTime() - START_DATE.getTime();

      const minutes = Math.floor(diff / 60000) % 60;
      const hours = Math.floor(diff / 3600000) % 24;
      const days = Math.floor(diff / 86400000) % 30;
      const months = Math.floor(diff / (86400000 * 30)) % 12;
      const years = Math.floor(diff / (86400000 * 365));

      setTime({ years, months, days, hours, minutes });
    };

    calc();
    const i = setInterval(calc, 60000);
    return () => clearInterval(i);
  }, []);

  return time;
}

/* ───────────────────────────────────────────
   COMPONENTE
─────────────────────────────────────────── */
export default function Timeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const counter = useLoveCounter();

  const [lineWidth, setLineWidth] = useState(4000);

  // Cálculo ancho línea
  useEffect(() => {
    let total = 0;

    timeline.forEach((item) => {
      const imagesWidth =
        item.images.length * (POLAROID_WIDTH + GAP);

      const block = Math.max(BASE_WIDTH, imagesWidth);
      total += block + 160;
    });

    // espacio extra para el final y seguir scroll
    total += 900;

    setLineWidth(total);
  }, []);

  // Scroll tipo película
  const { scrollXProgress } = useScroll({
    container: containerRef,
  });

  const smooth = useSpring(scrollXProgress, {
    stiffness: 40,
    damping: 30,
  });

  const cameraY = useTransform(smooth, [0, 1], [20, -20]);
  const cameraScale = useTransform(smooth, [0, 1], [1.02, 0.98]);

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
      className="relative w-screen h-screen overflow-x-scroll overflow-y-hidden bg-[#fbf7f4]"
    >
      {/* ───── AMBIENTE ───── */}
      <div className="pointer-events-none fixed inset-0 bg-[url('/grain.png')] opacity-20 mix-blend-multiply" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-r from-rose-100/20 via-transparent to-rose-100/20" />

      {/* CONTADOR MINI FIJO */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-white/70 backdrop-blur px-4 py-2 rounded-full shadow text-xs text-rose-700 tracking-wide">
        💘 {counter.years}a • {counter.months}m • {counter.days}d
      </div>

      <motion.div
        style={{ y: cameraY, scale: cameraScale }}
        className="relative flex items-center px-40 gap-40 min-h-full"
      >
        {/* ───── LÍNEA ───── */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 h-[2px] bg-rose-300"
          style={{
            width: lineWidth,
            scaleX: smooth,
            transformOrigin: "left",
          }}
        />

        {/* ───── ITEMS ───── */}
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
              {/* POLAROIDS */}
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

        {/* ───── FINAL REAL ───── */}
        <motion.div
          className="min-w-[720px] flex flex-col items-center justify-center text-center px-20"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.6 }}
        >
          <p className="text-rose-400 tracking-[0.3em] text-xs mb-4">
            NUESTRO TIEMPO JUNTOS
          </p>

          {/* CONTADOR GRANDE */}
          <div className="grid grid-cols-3 gap-6 text-rose-700 mb-8">
            <div>
              <p className="text-4xl font-serif">{counter.years}</p>
              <p className="text-xs">años</p>
            </div>

            <div>
              <p className="text-4xl font-serif">{counter.months}</p>
              <p className="text-xs">meses</p>
            </div>

            <div>
              <p className="text-4xl font-serif">{counter.days}</p>
              <p className="text-xs">días</p>
            </div>

            <div>
              <p className="text-2xl">{counter.hours}</p>
              <p className="text-[10px]">horas</p>
            </div>

            <div>
              <p className="text-2xl">{counter.minutes}</p>
              <p className="text-[10px]">minutos</p>
            </div>

            <div>
              <p className="text-2xl">∞</p>
              <p className="text-[10px]">futuro</p>
            </div>
          </div>

          <h2 className="text-3xl font-serif text-rose-700 italic mb-6">
            Y lo mejor todavía no lo vivimos
          </h2>

          <p className="max-w-md text-rose-600 text-sm leading-relaxed">
            Todo esto fue solo el prólogo  
            de la historia más linda de mi vida.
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

        {/* ESPACIO PARA SEGUIR SCROLL */}
        <div className="min-w-[400px]" />
      </motion.div>
    </div>
  );
}

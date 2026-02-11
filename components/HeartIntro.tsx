"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";

type Sticker = {
  src: string;
  r: number;
  s: number;
};

const stickers: Sticker[] = [
  { src: "/stickers/theBeatles.jpg", r: -6, s: 1.05 },
  { src: "/stickers/luke.jpeg", r: 8, s: 0.95 },
  { src: "/stickers/oasis.jpg", r: -4, s: 1.1 },
  { src: "/stickers/brat.png", r: 6, s: 1 },
  { src: "/stickers/bts.png", r: -7, s: 1.15 },
  { src: "/stickers/hot.jpg", r: 5, s: 1 },
  { src: "/stickers/oyp.jpg", r: -6, s: 0.9 },
  { src: "/stickers/taylor.png", r: 7, s: 1.05 },
  { src: "/stickers/pfl.png", r: -5, s: 1 },
  { src: "/stickers/melon.png", r: 6, s: 1.08 },
  { src: "/stickers/kenn.png", r: -8, s: 0.92 },
  { src: "/stickers/syd.jpg", r: 4, s: 1.1 },
  { src: "/stickers/boca.png", r: -3, s: 1.1 },
  { src: "/stickers/trum.webp", r: 4, s: 1.1 },
  { src: "/stickers/lego.jpg", r: -2, s: 1.1 },
];

export default function HeartIntro({ onOpen }: { onOpen: () => void }) {
  const [clicked, setClicked] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 🎧 INICIAR AUDIO CUANDO EL USUARIO ACTIVA
  useEffect(() => {
    if (!audioReady) return;

    const audio = new Audio("/sounds/heartbeat.mp3");
    audio.loop = true;
    audio.volume = 0.32;

    audio.play().catch(() => {});
    audioRef.current = audio;

    return () => {
      audio.pause();
    };
  }, [audioReady]);

  // 💓 sincronizar latido con animación
  const beat = () => {
    if (!audioRef.current) return;

    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };

  const handleClick = () => {
    setClicked(true);
    beat();

    setTimeout(() => {
      audioRef.current?.pause();
      onOpen();
    }, 900);
  };

  const clamp = (val: number) => Math.min(Math.max(val, 5), 95);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-pink-100 via-pink-200 to-rose-200">

      {/* ───── CARTELITO ACTIVAR SONIDO ───── */}
      {!audioReady && (
        <div
          className="absolute inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm cursor-pointer"
          onClick={() => setAudioReady(true)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-white text-center"
          >
            <p className="text-lg mb-2">Tocá para activar sonido</p>
            <p className="text-sm opacity-70">experiencia con latidos 💓</p>
          </motion.div>
        </div>
      )}

      {/* ───── STICKERS ANIMADOS ───── */}
      {stickers.map((s, i) => {
        const angle = (i / stickers.length) * Math.PI * 2;

        const radiusX = 28 + (i % 3) * 3;
        const radiusY = 24 + (i % 4) * 4;

        let x = 50 + Math.cos(angle) * radiusX;
        let y = 50 + Math.sin(angle) * radiusY;

        const offsetX = Math.sin(i * 3.7) * 12;
        const offsetY = Math.cos(i * 2.9) * 12;
        const offsetZ = Math.sin(i * 1.5) * 10;

        const rotate = s.r + Math.sin(i * 1.8) * 4;
        const scale = s.s + Math.sin(i * 1.3) * 0.06;

        const depth = i % 5;

        x = clamp(x + offsetX / 10);
        y = clamp(y + (offsetY + offsetZ) / 10);

        return (
          <motion.div
            key={i}
            className={`absolute ${depth === 0 ? "blur-[1px]" : ""} ${
              depth === 3 ? "opacity-80" : "opacity-100"
            }`}
            style={{ left: `${x}%`, top: `${y}%`, zIndex: 10 + depth }}

            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, -4, 0],
            }}
            transition={{
              delay: i * 0.05,
              duration: 2.5,
              repeat: Infinity,
              repeatType: "mirror",
            }}
          >
            <div
              className="relative -translate-x-1/2 -translate-y-1/2"
              style={{
                transform: `rotate(${rotate}deg) scale(${scale})`,
              }}
            >
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-3 bg-white/40 backdrop-blur-sm rounded-sm shadow-sm z-20 rotate-[-2deg]" />

              <img
                src={s.src}
                alt="sticker"
                className="w-[90px] md:w-[120px] drop-shadow-xl select-none pointer-events-none rounded-sm"
              />

              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-12 h-3 bg-white/30 backdrop-blur-sm rounded-sm shadow-sm z-20 rotate-[1deg]" />
            </div>
          </motion.div>
        );
      })}

      {/* ───── CORAZÓN PRINCIPAL ───── */}
      <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
        <AnimatePresence>
          {!clicked && (
            <motion.div
              onClick={handleClick}
              className="pointer-events-auto cursor-pointer flex flex-col items-center select-none"

              animate={{ scale: [1, 1.1, 1] }}
              transition={{
                duration: 1.8,
                ease: "easeInOut",
                repeat: Infinity,
                onRepeat: beat,
              }}

              whileTap={{ scale: 0.95 }}
            >
              <motion.svg
                width="220"
                height="220"
                viewBox="0 0 24 24"
                fill="#e11d48"
                className="drop-shadow-2xl"
                animate={{ rotate: [0, -1, 1, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <path d="M12 21s-6.716-4.688-9.33-7.293C.66 11.697.11 8.887 2.343 6.657c2.232-2.232 5.042-1.683 7.07.346L12 9.586l2.586-2.583c2.028-2.029 4.838-2.578 7.07-.346 2.233 2.23 1.683 5.04-.327 7.05C18.716 16.312 12 21 12 21z" />
              </motion.svg>

              <p className="mt-4 text-rose-700 font-medium tracking-wide">
                Tocá el corazón
              </p>
            </motion.div>
          )}

          {clicked && (
            <motion.div
              className="absolute flex flex-col items-center"
              initial={{ scale: 1, opacity: 1, rotate: 0 }}
              animate={{ scale: 3, opacity: 0, rotate: 720 }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
            >
              <motion.svg
                width="220"
                height="220"
                viewBox="0 0 24 24"
                fill="#e11d48"
                className="drop-shadow-2xl"
              >
                <path d="M12 21s-6.716-4.688-9.33-7.293C.66 11.697.11 8.887 2.343 6.657c2.232-2.232 5.042-1.683 7.07.346L12 9.586l2.586-2.583c2.028-2.029 4.838-2.578 7.07-.346 2.233 2.23 1.683 5.04-.327 7.05C18.716 16.312 12 21 12 21z" />
              </motion.svg>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

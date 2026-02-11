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
  const [showText, setShowText] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioReady) return;

    const audio = new Audio("/sounds/heartbeat.mp3");
    audio.loop = true;
    audio.volume = 0.28;

    audio.play().catch(() => {});
    audioRef.current = audio;

    return () => {
      audio.pause();
    };
  }, [audioReady]);

  const beat = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };

  const handleClick = () => {
    setClicked(true);
    beat();

    // 1. Aparece el texto
    setTimeout(() => {
      setShowText(true);
    }, 700);

    // 2. Transición final a timeline
    setTimeout(() => {
      audioRef.current?.pause();
      onOpen();
    }, 3600);
  };

  const clamp = (val: number) => Math.min(Math.max(val, 10), 90);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-pink-100 via-pink-200 to-rose-200">

      {!audioReady && (
        <div
          className="absolute inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm cursor-pointer"
          onClick={() => setAudioReady(true)}
        >
          <div className="text-white text-center">
            <p className="text-lg mb-2">Tocá para activar sonido</p>
            <p className="text-sm opacity-70">experiencia con latidos 💓</p>
          </div>
        </div>
      )}

      {/* STICKERS */}
      {stickers.map((s, i) => {
        const angle = (i / stickers.length) * Math.PI * 2;

        let x = 50 + Math.cos(angle) * 32;
        let y = 50 + Math.sin(angle) * 26;

        x = clamp(x);
        y = clamp(y);

        const depth = i % 4;

        return (
          <motion.div
            key={i}
            className="absolute will-change-transform"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              zIndex: 10 + depth,
            }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{
              opacity: clicked ? 0 : 1,
              scale: clicked ? 0.8 : 1,
            }}
            transition={{
              delay: 0.15 + i * 0.04,
              duration: 0.8,
            }}
          >
            <div
              className="
                relative -translate-x-1/2 -translate-y-1/2
                transition-all duration-200
                shadow-lg hover:shadow-2xl
                hover:-translate-y-1
              "
              style={{
                transform: `rotate(${s.r}deg) scale(${s.s})`,
              }}
            >
              <img
                src={s.src}
                alt="sticker"
                className="w-[90px] md:w-[120px] select-none pointer-events-none rounded-sm"
              />
            </div>
          </motion.div>
        );
      })}

      {/* CORAZÓN */}
      <div className="absolute inset-0 z-50 flex items-center justify-center">
        <AnimatePresence>
          {!clicked && (
            <motion.div
              onClick={handleClick}
              className="cursor-pointer flex flex-col items-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{
                duration: 1.9,
                ease: "easeInOut",
                repeat: Infinity,
                onRepeat: beat,
              }}
            >
              <svg
                width="220"
                height="220"
                viewBox="0 0 24 24"
                fill="#e11d48"
                className="drop-shadow-2xl"
              >
                <path d="M12 21s-6.716-4.688-9.33-7.293C.66 11.697.11 8.887 2.343 6.657c2.232-2.232 5.042-1.683 7.07.346L12 9.586l2.586-2.583c2.028-2.029 4.838-2.578 7.07-.346 2.233 2.23 1.683 5.04-.327 7.05C18.716 16.312 12 21 12 21z" />
              </svg>

              <p className="mt-4 text-rose-700 font-medium">
                Tocá el corazón
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TEXTO CINEMÁTICO */}
        <AnimatePresence>
          {showText && (
            <motion.div
              initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              className="absolute text-center px-6"
            >
              <h2 className="text-3xl md:text-4xl font-semibold text-rose-700 drop-shadow-lg">
                Esta linda historia de amor comenzará...
              </h2>

              <motion.p
                className="mt-4 text-rose-600"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
              >
                14 de febrero 💌
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

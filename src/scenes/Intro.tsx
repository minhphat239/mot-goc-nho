import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GlowHeart, Starfield } from "../components/Decor";
import { NICKNAME } from "../config";

const GREETING = `Chào ${NICKNAME}...`;
const BODY = " Có một góc nhỏ anh đã dành riêng cho em ở đây. Hãy đeo tai nghe (hoặc bật nhỏ loa) và đi cùng anh một đoạn nhé.";
const FULL = GREETING + BODY;

export default function Intro({ onStart }: { onStart: () => void }) {
  const [count, setCount] = useState(0);
  const done = count >= FULL.length;

  // Hiệu ứng gõ chữ
  useEffect(() => {
    if (done) return;
    const ch = FULL[count];
    const delay = ch === "." || ch === "," ? 260 : 50;
    const t = window.setTimeout(() => setCount((c) => c + 1), delay);
    return () => clearTimeout(t);
  }, [count, done]);

  const shown = FULL.slice(0, count);
  const greet = shown.slice(0, GREETING.length);
  const body = shown.slice(GREETING.length);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between px-6 pb-10 pt-16 text-white">
      <Starfield count={90} />

      <div className="relative flex flex-1 flex-col items-center justify-center">
        <div className="absolute h-72 w-72 rounded-full bg-pink-400/20 blur-3xl" />
        <div className="absolute h-44 w-44 rounded-full border border-pink-200/30 animate-ping [animation-duration:3.5s]" />
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <GlowHeart size={150} id="intro-heart" />
        </motion.div>
      </div>

      <div className="relative z-10 w-full max-w-sm text-center">
        <p className="min-h-[11rem] text-lg leading-relaxed text-white/95">
          <span className="mb-2 block font-hand text-4xl text-honey">
            {greet}
          </span>
          <span>{body}</span>
          {!done && (
            <span className="animate-cursor ml-0.5 inline-block h-5 w-[2px] align-middle bg-white" />
          )}
        </p>

        <AnimatePresence>
          {done && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 180, damping: 14 }}
              whileTap={{ scale: 0.94 }}
              onClick={onStart}
              className="animate-glow mt-4 rounded-full bg-gradient-to-r from-[#ffd6e0] to-[#ff8fab] px-8 py-4 font-body text-lg font-bold text-[#4a1d3a]"
            >
              Mở lòng anh ra ✨
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

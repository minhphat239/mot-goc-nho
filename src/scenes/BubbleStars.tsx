import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Starfield } from "../components/Decor";

const STARS = [
  { x: 20, y: 22, emoji: "⭐", text: "Là ngày đầu tiên mình bắt đầu nói chuyện..." },
  { x: 72, y: 20, emoji: "🌙", text: "Là những tin nhắn thức khuya kể chuyện vu vơ..." },
  { x: 26, y: 40, emoji: "✨", text: "Là cách em cười, làm cả ngày mệt mỏi của anh tan biến." },
  { x: 70, y: 42, emoji: "💫", text: "Là lúc anh nhận ra: Hình như anh thích em mất rồi." },
];

// Vị trí các ngôi sao khi bay tụ lại thành đường dẫn ở giữa màn hình
const PATH_Y = [20, 33, 46, 59];

export default function BubbleStars({ onNext }: { onNext: () => void }) {
  const [opened, setOpened] = useState<boolean[]>(STARS.map(() => false));
  const [last, setLast] = useState<number | null>(null);
  const [converge, setConverge] = useState(false);
  const [showNext, setShowNext] = useState(false);

  const openedCount = opened.filter(Boolean).length;

  const tap = (i: number) => {
    if (opened[i]) return;
    const next = [...opened];
    next[i] = true;
    setOpened(next);
    setLast(i);
    if (next.every(Boolean)) {
      window.setTimeout(() => setConverge(true), 1000);
    }
  };

  useEffect(() => {
    if (!converge) return;
    const t = window.setTimeout(() => setShowNext(true), 1900);
    return () => clearTimeout(t);
  }, [converge]);

  return (
    <div className="relative h-full w-full overflow-hidden text-white">
      <Starfield count={60} />

      <div className="absolute inset-x-0 top-14 z-10 px-6 text-center">
        <h2 className="font-hand text-4xl text-honey">Gom nhặt những mảnh ghép 🌌</h2>
        <p className="mt-2 text-sm text-white/70">
          {converge
            ? "Những kỷ niệm đã kết thành một con đường cho hai đứa mình ✨"
            : "Chạm vào các ngôi sao để mở kỷ niệm nhé"}
        </p>
      </div>

      {/* Đường dẫn ánh sáng xuất hiện khi các ngôi sao tụ lại */}
      <motion.div
        className="absolute left-1/2 z-0 w-[3px] -translate-x-1/2 rounded-full bg-gradient-to-b from-honey via-softpink to-blush"
        style={{ top: "20%", height: "39%", originY: 0 }}
        initial={{ scaleY: 0, opacity: 0 }}
        animate={converge ? { scaleY: 1, opacity: 0.9 } : { scaleY: 0, opacity: 0 }}
        transition={{ duration: 1.2, ease: "easeInOut", delay: 0.4 }}
      />

      {STARS.map((s, i) => (
        <motion.button
          key={i}
          type="button"
          onPointerDown={() => tap(i)}
          className="absolute z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 touch-manipulation items-center justify-center outline-none"
          initial={{ left: `${s.x}%`, top: `${s.y}%`, opacity: 0, scale: 0 }}
          animate={{
            left: converge ? "50%" : `${s.x}%`,
            top: converge ? `${PATH_Y[i]}%` : `${s.y}%`,
            opacity: 1,
            scale: converge ? 0.85 : 1,
          }}
          transition={{
            duration: 1.4,
            ease: "easeInOut",
            delay: converge ? i * 0.15 : 0.2 + i * 0.15,
          }}
        >
          <AnimatePresence mode="wait">
            {!opened[i] ? (
              <motion.div
                key="bubble"
                exit={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="flex h-20 w-20 items-center justify-center"
              >
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
                  className="flex h-full w-full items-center justify-center rounded-full border border-white/50 bg-white/15 text-3xl shadow-[0_0_25px_rgba(255,210,127,0.55)] backdrop-blur-sm"
                >
                  {s.emoji}
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                key="star"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 12 }}
                className="text-3xl drop-shadow-[0_0_10px_rgba(255,210,127,0.95)]"
              >
                ⭐
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      ))}

      {/* Thẻ kỷ niệm */}
      <div className="absolute inset-x-6 bottom-28 z-20 min-h-[150px]">
        <AnimatePresence mode="wait">
          {last !== null && !converge && (
            <motion.div
              key={last}
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.4 }}
              className="rounded-3xl border border-white/20 bg-white/10 p-5 text-center shadow-xl backdrop-blur-md"
            >
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-honey">
                Mảnh ghép {last + 1}/{STARS.length}
              </p>
              <p className="text-lg leading-relaxed">{STARS[last].text}</p>
            </motion.div>
          )}
        </AnimatePresence>
        {!converge && last === null && (
          <p className="pt-16 text-center text-sm text-white/50">Đã mở {openedCount}/{STARS.length}</p>
        )}
      </div>

      <AnimatePresence>
        {showNext && (
          <motion.div
            className="absolute inset-x-0 bottom-8 z-30 flex justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onNext}
              className="animate-glow rounded-full bg-gradient-to-r from-[#ffd6e0] to-[#ff8fab] px-7 py-3.5 font-body text-lg font-bold text-[#4a1d3a]"
            >
              Đi theo con đường sao 🌟
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

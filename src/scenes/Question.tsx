import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChibiBear } from "../components/Decor";
import { NICKNAME } from "../config";

const NO_MESSAGES = [
  "Nút này bị hỏng rồi!",
  "Đừng bấm nút này mà, anh buồn đó 🥺",
  "Chọn nút bên kia đi công chúa ơi!",
  "Em nhấn nhầm rồi đúng không? 🥹",
  "Thôi mà, bấm nút to kia đi nè 💖",
  "Anh sắp khóc rồi đó... 😭",
  "Nút này đang trốn rồi kìa 🙈",
];

export default function Question({ onYes }: { onYes: () => void }) {
  const [dodges, setDodges] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [msg, setMsg] = useState<string | null>(null);

  // Nút "Để em suy nghĩ..." nhảy sang vị trí khác mỗi khi bị chạm / rê chuột vào
  const dodge = () => {
    const idx = dodges;
    setDodges((d) => d + 1);
    setMsg(NO_MESSAGES[idx % NO_MESSAGES.length]);
    setPos({
      x: (Math.random() * 2 - 1) * 115,
      y: Math.random() * 66 - 6,
    });
  };

  const yesScale = 1 + Math.min(dodges, 8) * 0.07;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 text-center text-[#8a1f55]">
      {/* Trái tim bay nhẹ phía sau */}
      {[...Array(6)].map((_, i) => (
        <span
          key={i}
          className="pointer-events-none absolute text-2xl opacity-60 animate-float-soft"
          style={{
            left: `${10 + i * 15}%`,
            top: `${12 + ((i * 37) % 70)}%`,
            ["--dur" as string]: `${4 + i * 0.6}s`,
            ["--delay" as string]: `${i * 0.4}s`,
          }}
        >
          {i % 2 ? "💗" : "🌷"}
        </span>
      ))}

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <ChibiBear size={190} />
      </motion.div>

      <h2 className="mt-4 font-hand text-5xl leading-tight text-[#8a1f55] drop-shadow-sm">
        Làm người yêu anh nhé? 💕
      </h2>
      <p className="mt-2 text-sm text-[#8a1f55]/70">{NICKNAME} trả lời anh nha ~</p>

      <motion.button
        type="button"
        onClick={onYes}
        animate={{ scale: yesScale }}
        whileTap={{ scale: yesScale * 0.95 }}
        className="animate-glow mt-8 rounded-full bg-gradient-to-r from-[#ff8fab] to-[#ff5c8a] px-10 py-4 text-xl font-extrabold text-white"
      >
        Em đồng ý ❤️
      </motion.button>

      {/* Hàng chứa nút "Để em suy nghĩ..." (cố định chiều cao để không bị nhảy bố cục) */}
      <div className="relative mt-5 flex h-14 w-full items-center justify-center">
        <motion.button
          type="button"
          onPointerEnter={dodge}
          onClick={dodge}
          animate={{ x: pos.x, y: pos.y }}
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
          className="rounded-full bg-white/70 px-5 py-2 text-sm text-[#7a5a6a] shadow-md"
        >
          Để em suy nghĩ...
        </motion.button>
      </div>

      <div className="flex h-14 items-center justify-center">
        <AnimatePresence mode="wait">
          {msg && (
            <motion.p
              key={dodges}
              initial={{ opacity: 0, scale: 0.7, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl bg-white/80 px-4 py-2 text-sm font-bold text-[#b0356a] shadow"
            >
              {msg}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

import { motion } from "framer-motion";
import { Confetti, GlowHeart } from "../components/Decor";
import { NICKNAME } from "../config";

const BURST = Array.from({ length: 16 }, (_, i) => ({
  angle: (i / 16) * Math.PI * 2,
  dist: 150 + (i % 3) * 45,
  emoji: ["💖", "🌸", "✨", "💛"][i % 4],
}));

export default function Finale() {
  const today = new Date().toLocaleDateString("vi-VN");

  return (
    <div className="absolute inset-0 overflow-y-auto no-scrollbar text-[#5b2344]">
      <Confetti count={60} />

      <div className="relative flex min-h-full flex-col items-center justify-center px-6 py-12 text-center">
        {/* Pháo hoa trái tim bắn ra từ giữa */}
        <div className="pointer-events-none absolute left-1/2 top-[28%] z-10">
          {BURST.map((b, i) => (
            <motion.span
              key={i}
              className="absolute text-2xl"
              initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
              animate={{
                x: Math.cos(b.angle) * b.dist,
                y: Math.sin(b.angle) * b.dist,
                opacity: 0,
                scale: 1.2,
              }}
              transition={{ duration: 1.8, ease: "easeOut", delay: 0.1 }}
            >
              {b.emoji}
            </motion.span>
          ))}
        </div>

        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="relative z-20 flex flex-col items-center"
        >
          <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.6, repeat: Infinity }}>
            <GlowHeart size={110} id="finale-heart" />
          </motion.div>

          <h2 className="mt-4 font-hand text-5xl leading-tight text-[#b0356a]">
            Yeee! Em đồng ý rồi 🎉
          </h2>

          <div className="mt-6 max-w-sm rounded-3xl bg-white/65 p-6 shadow-xl ring-1 ring-white/80 backdrop-blur">
            <p className="font-body text-lg leading-relaxed">
              Cảm ơn em đã đến bên anh. Từ hôm nay, anh chính thức có đặc quyền được quan tâm và bảo vệ em rồi!
            </p>
            <p className="mt-4 text-sm font-bold text-[#b0356a]">
              {today} · {NICKNAME} 💞 Anh
            </p>
          </div>

        </motion.div>
      </div>
    </div>
  );
}

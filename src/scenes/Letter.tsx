import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PanInfo } from "framer-motion";
import { Petals } from "../components/Decor";
import { NICKNAME } from "../config";

const PAGES = [
  {
    title: `${NICKNAME} ơi,`,
    text:
      "Sau một thời gian trò chuyện, anh nhận ra tình cảm này không còn là sự quý mến bình thường nữa. Anh thích em rất nhiều. Thích đến mức mỗi ngày đều mong được nghe tin nhắn của em trước tiên.",
  },
  {
    title: "Điều anh mong",
    text:
      "Anh muốn được ở cạnh em, được quan tâm em nhiều hơn mỗi ngày. Và anh cũng mong nhận lại sự quan tâm dịu dàng từ em, để cả hai hiểu nhau hơn, gần nhau hơn một chút mỗi ngày.",
  },
  {
    title: "Lời hứa nhỏ của anh",
    text:
      "Anh chỉ mong em lúc nào cũng vui vẻ, vô tư như thế. Thế giới ngoài kia có mệt mỏi thế nào, cứ quay lại đây với anh. Và... đừng bao giờ rời bỏ anh nhé, vì với anh, em thực sự rất quan trọng.",
  },
];

export default function Letter({ onNext }: { onNext: () => void }) {
  const [page, setPage] = useState(0);
  const isLast = page === PAGES.length - 1;

  const go = (d: number) => setPage((p) => Math.min(PAGES.length - 1, Math.max(0, p + d)));

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  const current = PAGES[page];
  const sentences = current.text.split(/(?<=[.!?])\s+/);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 py-10 text-[#5b2344]">
      <Petals count={18} />

      <div className="relative z-10 w-full">
        <p className="mb-3 text-center text-sm font-bold tracking-[0.3em] text-[#b0557a]">
          💌 THƯ TÂM TÌNH
        </p>

        <div className="paper-texture relative rounded-[28px] bg-[#fffaf2] px-7 py-9 shadow-2xl ring-1 ring-[#e8c9a8]">
          <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-[#e8c9a8]/80" />

          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.25}
              onDragEnd={onDragEnd}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.45 }}
              className="relative min-h-[300px] cursor-grab active:cursor-grabbing"
            >
              <h2 className="mb-4 font-hand text-4xl text-[#b0356a]">{current.title}</h2>

              <p className="font-body text-[1.05rem] leading-loose">
                {sentences.map((s, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.35 + i * 0.7, duration: 0.6 }}
                  >
                    {s}{" "}
                  </motion.span>
                ))}
              </p>

              {isLast && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 + sentences.length * 0.7, duration: 0.8 }}
                  className="mt-6 text-right font-hand text-2xl text-[#b0356a]"
                >
                  — Người luôn nhớ em 💗
                </motion.p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => go(-1)}
            className="rounded-full bg-white/70 px-4 py-2 text-sm font-bold text-[#8a3b64] shadow disabled:opacity-30"
          >
            ‹ Trước
          </button>

          <div className="flex gap-2">
            {PAGES.map((_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === page ? "w-6 bg-[#e0568a]" : "w-2 bg-[#e0568a]/30"
                }`}
              />
            ))}
          </div>

          {isLast ? (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onNext}
              className="rounded-full bg-gradient-to-r from-[#ffb3c6] to-[#ff8fab] px-4 py-2 text-sm font-bold text-white shadow-lg"
            >
              Đọc xong rồi 💗
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={() => go(1)}
              className="rounded-full bg-gradient-to-r from-[#ffb3c6] to-[#ff8fab] px-4 py-2 text-sm font-bold text-white shadow-lg"
            >
              Tiếp ›
            </button>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-[#7a4a62]/80">← vuốt nhẹ để đọc tiếp →</p>
      </div>
    </div>
  );
}

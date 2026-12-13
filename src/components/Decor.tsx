import { useMemo } from "react";
import { motion } from "framer-motion";

export const HEART_PATH =
  "M50 88 C20 65 5 47 5 30 C5 14 17 4 31 4 C40 4 47 9 50 17 C53 9 60 4 69 4 C83 4 95 14 95 30 C95 47 80 65 50 88 Z";

/** Bầu trời đêm đầy sao lấp lánh */
export function Starfield({ count = 70 }: { count?: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: Math.random() * 2.2 + 1,
        delay: Math.random() * 4,
        dur: Math.random() * 2.5 + 2,
      })),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((s, i) => (
        <span
          key={i}
          className="animate-twinkle absolute rounded-full bg-white"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            boxShadow: s.size > 2.4 ? "0 0 6px 2px rgba(255,255,255,0.7)" : "none",
            ["--delay" as string]: `${s.delay}s`,
            ["--dur" as string]: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Cánh hoa anh đào rơi nhẹ */
export function Petals({ count = 16 }: { count?: number }) {
  const petals = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: Math.random() * 14 + 12,
        delay: Math.random() * 9,
        dur: Math.random() * 6 + 8,
        emoji: Math.random() > 0.5 ? "🌸" : "🌷",
      })),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className="animate-petal absolute top-0 opacity-80"
          style={{
            left: `${p.left}%`,
            fontSize: p.size,
            ["--delay" as string]: `-${p.delay}s`,
            ["--dur" as string]: `${p.dur}s`,
          }}
        >
          <span className="animate-petal-sway inline-block">{p.emoji}</span>
        </span>
      ))}
    </div>
  );
}

const CONFETTI_COLORS = ["#ff8fab", "#ffd166", "#ffffff", "#ffb3c6", "#ffe066", "#ff6b9a"];
const CONFETTI_EMOJI = ["💖", "✨", "🌸", "💛", "🎉"];

/** Pháo giấy & trái tim rơi liên tục */
export function Confetti({ count = 70 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const isEmoji = i % 3 === 0;
        return {
          left: Math.random() * 100,
          delay: Math.random() * 3,
          dur: Math.random() * 3 + 3.5,
          rot: Math.random() * 720 - 360,
          drift: Math.random() * 60 - 30,
          isEmoji,
          content: isEmoji
            ? CONFETTI_EMOJI[Math.floor(Math.random() * CONFETTI_EMOJI.length)]
            : null,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          w: Math.random() * 6 + 6,
          h: Math.random() * 10 + 8,
        };
      }),
    [count]
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <motion.div
          key={i}
          className="absolute top-0"
          style={{ left: `${p.left}%` }}
          initial={{ y: "-10vh", rotate: 0, opacity: 1 }}
          animate={{
            y: "110vh",
            rotate: p.rot,
            x: [0, p.drift, -p.drift, 0],
          }}
          transition={{
            duration: p.dur,
            delay: p.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          {p.isEmoji ? (
            <span style={{ fontSize: 20 }}>{p.content}</span>
          ) : (
            <span
              className="block rounded-sm"
              style={{ width: p.w, height: p.h, background: p.color }}
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}

/** Trái tim phát sáng */
export function GlowHeart({
  size = 160,
  className = "",
  id = "hg",
}: {
  size?: number;
  className?: string;
  id?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-grad`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe3ea" />
          <stop offset="0.45" stopColor="#ff8fab" />
          <stop offset="1" stopColor="#e35d8a" />
        </linearGradient>
        <filter id={`${id}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d={HEART_PATH} fill={`url(#${id}-grad)`} filter={`url(#${id}-glow)`} />
      <ellipse cx="30" cy="28" rx="7" ry="4" fill="white" opacity="0.6" transform="rotate(-30 30 28)" />
    </svg>
  );
}

/** Chú gấu chibi đang cầm bó hoa */
export function ChibiBear({ size = 180 }: { size?: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" width={size} height={size} aria-hidden="true">
        {/* Tai */}
        <circle cx="48" cy="54" r="24" fill="#c98b5b" />
        <circle cx="152" cy="54" r="24" fill="#c98b5b" />
        <circle cx="48" cy="56" r="12" fill="#ffc2d1" />
        <circle cx="152" cy="56" r="12" fill="#ffc2d1" />
        {/* Thân */}
        <ellipse cx="100" cy="172" rx="54" ry="28" fill="#d99a66" />
        <ellipse cx="100" cy="176" rx="30" ry="18" fill="#fbe3c8" />
        {/* Đầu */}
        <ellipse cx="100" cy="102" rx="74" ry="66" fill="#d99a66" />
        {/* Mõm */}
        <ellipse cx="100" cy="124" rx="28" ry="20" fill="#fbe3c8" />
        <ellipse cx="100" cy="112" rx="8" ry="6" fill="#5a3a2a" />
        <path d="M100 118 L100 126" stroke="#5a3a2a" strokeWidth="3" strokeLinecap="round" />
        <path d="M90 127 Q100 136 110 127" stroke="#5a3a2a" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* Mắt */}
        <ellipse cx="72" cy="98" rx="8" ry="10" fill="#3a2418" />
        <ellipse cx="128" cy="98" rx="8" ry="10" fill="#3a2418" />
        <circle cx="75" cy="94" r="3" fill="white" />
        <circle cx="131" cy="94" r="3" fill="white" />
        {/* Má hồng */}
        <ellipse cx="54" cy="120" rx="11" ry="7" fill="#ff8fab" opacity="0.75" />
        <ellipse cx="146" cy="120" rx="11" ry="7" fill="#ff8fab" opacity="0.75" />
        {/* Tay */}
        <ellipse cx="58" cy="160" rx="13" ry="22" fill="#c98b5b" transform="rotate(25 58 160)" />
        <ellipse cx="142" cy="160" rx="13" ry="22" fill="#c98b5b" transform="rotate(-25 142 160)" />
      </svg>
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-5xl drop-shadow-md" aria-hidden="true">
        💐
      </span>
    </div>
  );
}

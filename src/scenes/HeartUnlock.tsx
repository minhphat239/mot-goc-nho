import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { motion } from "framer-motion";
import { GlowHeart, Starfield } from "../components/Decor";
import { heartbeatVibrate, vibrate } from "../music";

const HOLD_MS = 3000;

export default function HeartUnlock({ onDone }: { onDone: () => void }) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);

  const holdRef = useRef(false);
  const finishedRef = useRef(false);
  const beatTimer = useRef<number | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const stopBeat = () => {
    if (beatTimer.current !== null) {
      clearInterval(beatTimer.current);
      beatTimer.current = null;
    }
  };

  // Vòng lặp cập nhật tiến trình: giữ thì tăng, thả ra thì giảm dần
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      const dt = last ? t - last : 16;
      last = t;
      if (!finishedRef.current) {
        setProgress((p) => {
          const next = holdRef.current ? p + dt / HOLD_MS : p - dt / 1200;
          return Math.min(1, Math.max(0, next));
        });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      if (beatTimer.current !== null) clearInterval(beatTimer.current);
    };
  }, []);

  // Khi đầy 100% => mở bức thư
  useEffect(() => {
    if (progress >= 1 && !finishedRef.current) {
      finishedRef.current = true;
      holdRef.current = false;
      setHolding(false);
      if (beatTimer.current !== null) {
        clearInterval(beatTimer.current);
        beatTimer.current = null;
      }
      vibrate([150, 80, 300]);
      window.setTimeout(() => onDoneRef.current(), 900);
    }
  }, [progress]);

  const startHold = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (finishedRef.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    holdRef.current = true;
    setHolding(true);
    heartbeatVibrate();
    stopBeat();
    beatTimer.current = window.setInterval(heartbeatVibrate, 900);
  };

  const endHold = () => {
    if (finishedRef.current) return;
    holdRef.current = false;
    setHolding(false);
    stopBeat();
    vibrate(0);
  };

  const pct = Math.round(progress * 100);

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-white">
      <Starfield count={40} />

      <div className="relative z-10 text-center">
        <motion.h2
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-hand text-4xl text-honey"
        >
          Mở khóa trái tim
        </motion.h2>
        <p className="mx-auto mt-3 max-w-xs text-base leading-relaxed text-white/90">
          Giữ ngón tay vào trái tim này 3 giây để nghe điều anh giấu kín bấy lâu... 🔒
        </p>
      </div>

      <div
        className="relative z-10 mt-8 flex h-[300px] w-[300px] touch-none select-none items-center justify-center"
        style={{ WebkitTouchCallout: "none" }}
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerLeave={endHold}
        onPointerCancel={endHold}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Quầng sáng lan tỏa theo tiến trình */}
        <div
          className="absolute rounded-full"
          style={{
            width: 280,
            height: 280,
            background: `radial-gradient(circle, rgba(255,143,171,${0.12 + progress * 0.55}) 0%, rgba(255,143,171,0) 70%)`,
          }}
        />

        {/* Sóng lan tỏa khi đang giữ */}
        {holding &&
          [0, 1].map((i) => (
            <span
              key={i}
              className="absolute h-[220px] w-[220px] rounded-full border-2 border-pink-300"
              style={{ animation: `ripple 1.6s ease-out ${i * 0.8}s infinite` }}
            />
          ))}

        <svg viewBox="0 0 200 200" className="absolute h-[280px] w-[280px] -rotate-90">
          <defs>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffd27f" />
              <stop offset="1" stopColor="#ff8fab" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="8" />
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - progress}
          />
        </svg>

        <motion.div
          animate={{ scale: holding ? [1, 1.14, 1] : 1 }}
          transition={{ duration: 0.9, repeat: holding ? Infinity : 0, ease: "easeInOut" }}
        >
          <GlowHeart size={170} id="unlock-heart" />
        </motion.div>
      </div>

      <p className="relative z-10 mt-6 text-center text-lg font-bold text-white/90">
        {progress >= 1
          ? "🔓 Đã mở khóa!"
          : holding
          ? `Đang mở khóa... ${pct}% 💗`
          : `Giữ yên nhé ✋ ${pct}%`}
      </p>
    </div>
  );
}

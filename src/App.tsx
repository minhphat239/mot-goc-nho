import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { music } from "./music";
import Intro from "./scenes/Intro";
import BubbleStars from "./scenes/BubbleStars";
import HeartUnlock from "./scenes/HeartUnlock";
import Letter from "./scenes/Letter";
import Question from "./scenes/Question";
import Finale from "./scenes/Finale";

type Scene = "intro" | "stars" | "heart" | "letter" | "question" | "finale";

// Nền chuyển dần từ đêm tối (xanh đêm, tím ngân hà) sang ấm (hồng phấn, kem, vàng)
const BACKGROUNDS: Record<Scene, string> = {
  intro: "linear-gradient(180deg, #0b1026 0%, #141c48 55%, #2a1a55 100%)",
  stars: "linear-gradient(180deg, #141c48 0%, #2e1f63 50%, #5a2a6e 100%)",
  heart: "linear-gradient(180deg, #2a1450 0%, #5e2a6a 45%, #b8577f 100%)",
  letter: "linear-gradient(180deg, #fbeedb 0%, #f7dcc2 100%)",
  question: "linear-gradient(180deg, #ffd6e3 0%, #ffc2d4 55%, #ffe2c2 100%)",
  finale: "linear-gradient(180deg, #ffe9b0 0%, #ffd27f 45%, #ffb9a0 100%)",
};

const PROGRESS_SCENES: Scene[] = ["stars", "heart", "letter", "question", "finale"];
const LIGHT_SCENES: Scene[] = ["letter", "question", "finale"];

export default function App() {
  const [scene, setScene] = useState<Scene>("intro");
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);

  // Đoạn kết chuyển sang điệp khúc vui tươi
  useEffect(() => {
    if (scene === "finale") music.setMood("happy");
  }, [scene]);

  const handleStart = () => {
    music.start("calm");
    setStarted(true);
    setScene("stars");
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    music.setMuted(next);
  };

  const renderScene = () => {
    switch (scene) {
      case "intro":
        return <Intro onStart={handleStart} />;
      case "stars":
        return <BubbleStars onNext={() => setScene("heart")} />;
      case "heart":
        return <HeartUnlock onDone={() => setScene("letter")} />;
      case "letter":
        return <Letter onNext={() => setScene("question")} />;
      case "question":
        return <Question onYes={() => setScene("finale")} />;
      case "finale":
        return <Finale />;
    }
  };

  const progressIndex = PROGRESS_SCENES.indexOf(scene);
  const isLight = LIGHT_SCENES.includes(scene);

  return (
    <div className="app-shell">
      {/* Lớp nền gradient chuyển cảnh */}
      <AnimatePresence initial={false}>
        <motion.div
          key={scene}
          className="absolute inset-0"
          style={{ background: BACKGROUNDS[scene] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4 }}
        />
      </AnimatePresence>

      {/* Nội dung từng màn hình */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          key={scene}
          className="absolute inset-0 z-10"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.6 }}
        >
          {renderScene()}
        </motion.main>
      </AnimatePresence>

      {/* Chỉ báo tiến trình */}
      {progressIndex >= 0 && (
        <div className="absolute left-1/2 top-5 z-30 flex -translate-x-1/2 gap-2">
          {PROGRESS_SCENES.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === progressIndex
                  ? "w-6 bg-honey"
                  : i < progressIndex
                  ? "w-1.5 bg-honey/80"
                  : isLight
                  ? "w-1.5 bg-[#8a1f55]/25"
                  : "w-1.5 bg-white/30"
              }`}
            />
          ))}
        </div>
      )}

      {/* Nút bật/tắt nhạc */}
      {started && (
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? "Bật nhạc" : "Tắt nhạc"}
          className="absolute right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-lg backdrop-blur-md transition hover:bg-white/30"
        >
          {muted ? "🔇" : "🎵"}
        </button>
      )}
    </div>
  );
}

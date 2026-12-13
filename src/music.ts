// Bộ phát nhạc piano tổng hợp bằng Web Audio API (không cần file mp3 bên ngoài).
// Có 2 tâm trạng: "calm" (êm dịu, lãng mạn) và "happy" (rộn ràng ở đoạn kết).

export type Mood = "calm" | "happy";

interface NoteEvent {
  midi: number;
  beat: number; // vị trí (theo nhịp) trong vòng lặp
  dur: number; // độ dài (theo nhịp)
  vol: number;
}

interface Score {
  bpm: number;
  beats: number; // tổng số nhịp của một vòng lặp
  events: NoteEvent[];
}

const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface Chord {
  bass: number;
  tones: number[]; // 3 nốt hợp âm (octave 4-5) dùng để rải arpeggio
}

function buildScore(
  bpm: number,
  chords: Chord[],
  melody: [number, number, number][] // [midi, beat, dur]
): Score {
  const events: NoteEvent[] = [];
  const arpPattern = [0, 1, 2, 1, 0, 2, 1, 2];

  chords.forEach((c, bar) => {
    const start = bar * 4;
    // Bass: nốt gốc ở phách 1 và 3
    events.push({ midi: c.bass, beat: start, dur: 1.9, vol: 0.45 });
    events.push({ midi: c.bass, beat: start + 2, dur: 1.9, vol: 0.35 });
    // Arpeggio: 8 nốt móc đơn trong mỗi ô nhịp
    arpPattern.forEach((idx, i) => {
      events.push({ midi: c.tones[idx], beat: start + i * 0.5, dur: 0.9, vol: 0.2 });
    });
  });

  melody.forEach(([midi, beat, dur]) => {
    events.push({ midi, beat, dur, vol: 0.5 });
  });

  return { bpm, beats: chords.length * 4, events };
}

// Calm: Am – F – C – G (giai điệu dịu dàng, kiểu "River Flows in You")
const calmScore = buildScore(
  68,
  [
    { bass: 45, tones: [69, 72, 76] }, // Am
    { bass: 41, tones: [65, 69, 72] }, // F
    { bass: 48, tones: [64, 67, 72] }, // C
    { bass: 43, tones: [67, 71, 74] }, // G
  ],
  [
    [76, 0, 1], [74, 1, 0.5], [72, 1.5, 1.5], [71, 3, 1],
    [72, 4, 1], [77, 5, 2], [76, 7, 1],
    [72, 8, 1], [76, 9, 0.5], [79, 9.5, 1.5], [76, 11, 1],
    [74, 12, 1], [71, 13, 1], [67, 14, 2],
  ]
);

// Happy: C – G – Am – F (rộn ràng cho đoạn điệp khúc)
const happyScore = buildScore(
  108,
  [
    { bass: 48, tones: [64, 67, 72] }, // C
    { bass: 43, tones: [67, 71, 74] }, // G
    { bass: 45, tones: [69, 72, 76] }, // Am
    { bass: 41, tones: [65, 69, 72] }, // F
  ],
  [
    [76, 0, 1], [79, 1, 1], [84, 2, 1], [79, 3, 1],
    [83, 4, 1], [81, 5, 1], [79, 6, 2],
    [81, 8, 1], [84, 9, 1], [86, 10, 1], [84, 11, 1],
    [84, 12, 1], [81, 13, 1], [77, 14, 1], [76, 15, 1],
  ]
);

const SCORES: Record<Mood, Score> = { calm: calmScore, happy: happyScore };
const MASTER_LEVEL = 0.55;

class MusicPlayer {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private bus: GainNode | null = null;
  private timer: number | null = null;
  private nextLoopTime = 0;
  private mood: Mood = "calm";
  private score: Score = SCORES.calm;
  private muted = false;
  private switching = false;

  private init() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx: AudioContext = new Ctx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // Bus: âm khô + âm vang (reverb) + tiếng vọng (delay) cho cảm giác mơ mộng
    const bus = ctx.createGain();
    bus.gain.value = 0.9;
    this.bus = bus;

    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    bus.connect(dry);
    dry.connect(master);

    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeImpulse(ctx, 3, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    bus.connect(convolver);
    convolver.connect(wet);
    wet.connect(master);

    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.38;
    const fb = ctx.createGain();
    fb.gain.value = 0.28;
    const delayOut = ctx.createGain();
    delayOut.gain.value = 0.18;
    bus.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(delayOut);
    delayOut.connect(master);
  }

  private makeImpulse(ctx: AudioContext, seconds: number, decay: number) {
    const rate = ctx.sampleRate;
    const length = rate * seconds;
    const buffer = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return buffer;
  }

  private playNote(ev: NoteEvent, time: number, beatSec: number) {
    const ctx = this.ctx!;
    const bus = this.bus!;
    const freq = midiToFreq(ev.midi);
    const dur = ev.dur * beatSec;
    const peak = ev.vol;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.exponentialRampToValueAtTime(peak, time + 0.008);
    env.gain.exponentialRampToValueAtTime(peak * 0.35, time + 0.3);
    env.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(dur, 0.25) + 0.9);

    // Triangle + sine bội 2 => âm thanh giống piano mềm
    const osc1 = ctx.createOscillator();
    osc1.type = "triangle";
    osc1.frequency.value = freq;

    const osc2 = ctx.createOscillator();
    osc2.type = "sine";
    osc2.frequency.value = freq * 2;
    const g2 = ctx.createGain();
    g2.gain.value = 0.18;

    osc1.connect(env);
    osc2.connect(g2);
    g2.connect(env);
    env.connect(bus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 1.2);
    osc2.stop(time + dur + 1.2);
  }

  private scheduleLoop(startTime: number) {
    const beatSec = 60 / this.score.bpm;
    for (const ev of this.score.events) {
      this.playNote(ev, startTime + ev.beat * beatSec, beatSec);
    }
  }

  private tick() {
    if (!this.ctx) return;
    const beatSec = 60 / this.score.bpm;
    const loopLen = this.score.beats * beatSec;
    const horizon = this.ctx.currentTime + 1.5;
    while (this.nextLoopTime < horizon) {
      this.scheduleLoop(this.nextLoopTime);
      this.nextLoopTime += loopLen;
    }
  }

  /** Bắt đầu phát nhạc. Phải được gọi trong sự kiện click (yêu cầu của trình duyệt). */
  start(mood: Mood = "calm") {
    this.init();
    const ctx = this.ctx!;
    if (ctx.state === "suspended") ctx.resume();

    this.mood = mood;
    this.score = SCORES[mood];
    this.nextLoopTime = ctx.currentTime + 0.1;

    if (this.timer === null) {
      this.timer = window.setInterval(() => this.tick(), 250);
    }
    this.tick();

    // Fade-in nhẹ nhàng
    const now = ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(0, now);
    this.master!.gain.linearRampToValueAtTime(this.muted ? 0 : MASTER_LEVEL, now + 2.5);
  }

  /** Chuyển sang tâm trạng khác (ví dụ: đoạn điệp khúc vui tươi) với hiệu ứng chuyển mượt. */
  setMood(mood: Mood) {
    if (!this.ctx || mood === this.mood || this.switching) return;
    this.switching = true;
    const ctx = this.ctx;
    const master = this.master!;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);

    window.setTimeout(() => {
      this.mood = mood;
      this.score = SCORES[mood];
      this.nextLoopTime = ctx.currentTime + 0.05;
      this.tick();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(this.muted ? 0 : MASTER_LEVEL, ctx.currentTime, 0.4);
      this.switching = false;
    }, 900);
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setTargetAtTime(muted ? 0 : MASTER_LEVEL, ctx.currentTime, 0.2);
  }

  isMuted() {
    return this.muted;
  }

  isStarted() {
    return this.ctx !== null;
  }
}

export const music = new MusicPlayer();

/** Rung nhẹ theo nhịp tim (chỉ hoạt động trên trình duyệt mobile hỗ trợ). */
export function heartbeatVibrate() {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate([70, 90, 120]);
  }
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(pattern);
  }
}

let audioContext: AudioContext | null = null;
let stopTimer: number | null = null;
let oscillators: OscillatorNode[] = [];

function context() {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

export async function unlockSirenAudio() {
  const ctx = context();
  if (ctx.state === "suspended") {
    await ctx.resume();
  }
}

export function stopSiren() {
  oscillators.forEach((oscillator) => {
    try {
      oscillator.stop();
    } catch {
      // Already stopped.
    }
  });
  oscillators = [];
  if (stopTimer !== null) {
    window.clearTimeout(stopTimer);
    stopTimer = null;
  }
}

export async function playSiren(durationMs = 10_000) {
  await unlockSirenAudio();
  stopSiren();
  const ctx = context();
  const gain = ctx.createGain();
  gain.gain.value = 0.18;
  gain.connect(ctx.destination);

  const low = ctx.createOscillator();
  const high = ctx.createOscillator();
  low.type = "sawtooth";
  high.type = "square";
  low.frequency.value = 680;
  high.frequency.value = 920;
  low.connect(gain);
  high.connect(gain);

  const started = ctx.currentTime;
  for (let t = 0; t < durationMs / 1000; t += 0.5) {
    const up = t % 1 < 0.5;
    low.frequency.setValueAtTime(up ? 640 : 880, started + t);
    high.frequency.setValueAtTime(up ? 900 : 1180, started + t);
  }

  low.start();
  high.start();
  oscillators = [low, high];
  stopTimer = window.setTimeout(() => {
    stopSiren();
  }, durationMs);
}

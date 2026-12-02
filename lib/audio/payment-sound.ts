let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
  }
  if (sharedAudioContext.state === "suspended") {
    sharedAudioContext.resume().catch(() => {});
  }
  return sharedAudioContext;
}

export function unlockPaymentAudioContext(): void {
  getAudioContext();
}

export function playPaymentSuccessSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Nada arpeggio mayor ceria (C5 -> E5 -> G5 -> B5 -> C6)
  const notes = [
    { freq: 523.25, start: 0, duration: 0.22, gain: 0.16 },
    { freq: 659.25, start: 0.08, duration: 0.22, gain: 0.16 },
    { freq: 783.99, start: 0.16, duration: 0.25, gain: 0.18 },
    { freq: 987.77, start: 0.24, duration: 0.28, gain: 0.14 },
    { freq: 1046.5, start: 0.32, duration: 0.55, gain: 0.22 },
  ];

  notes.forEach(({ freq, start, duration, gain }) => {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + start);

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(freq * 2, now + start);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.setValueAtTime(0.03, now + start);

    gainNode.gain.setValueAtTime(0.0001, now + start);
    gainNode.gain.exponentialRampToValueAtTime(gain, now + start + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    osc.connect(gainNode);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now + start);
    harmonic.start(now + start);
    osc.stop(now + start + duration + 0.03);
    harmonic.stop(now + start + duration + 0.03);
  });
}

export function playPaymentFailureSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Dua nada menurun lembut (E4 -> C4)
  const notes = [
    { freq: 329.63, start: 0, duration: 0.26, gain: 0.16 },
    { freq: 261.63, start: 0.2, duration: 0.42, gain: 0.18 },
  ];

  notes.forEach(({ freq, start, duration, gain }) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + start + duration);

    gainNode.gain.setValueAtTime(0.0001, now + start);
    gainNode.gain.exponentialRampToValueAtTime(gain, now + start + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now + start);
    osc.stop(now + start + duration + 0.03);
  });
}
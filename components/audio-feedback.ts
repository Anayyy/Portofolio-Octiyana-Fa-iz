let audioContext: AudioContext | null = null;
let soundEnabled = false;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) return null;
    try {
      audioContext = new AudioContextConstructor();
    } catch {
      return null;
    }
  }
  return audioContext;
}

export function isSoundEnabled() {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (enabled) {
    try {
      void getAudioContext()?.resume().catch(() => undefined);
    } catch {
      // Audio is optional; keep interactions silent when the browser blocks it.
    }
  }
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("octiyana-sound-change", { detail: enabled }));
}

export function playCardSnap() {
  if (!soundEnabled) return;
  const context = getAudioContext();
  if (!context) return;
  if (context.state === "suspended") {
    try {
      void context.resume().catch(() => undefined);
    } catch {
      return;
    }
  }

  const now = context.currentTime;
  const output = context.createGain();
  output.gain.setValueAtTime(0.0001, now);
  output.gain.exponentialRampToValueAtTime(0.07, now + 0.006);
  output.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
  output.connect(context.destination);

  const snap = context.createOscillator();
  snap.type = "triangle";
  snap.frequency.setValueAtTime(170, now);
  snap.frequency.exponentialRampToValueAtTime(72, now + 0.075);
  snap.connect(output);
  snap.start(now);
  snap.stop(now + 0.1);

  const click = context.createOscillator();
  const clickGain = context.createGain();
  click.type = "square";
  click.frequency.setValueAtTime(1150, now);
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.exponentialRampToValueAtTime(0.025, now + 0.003);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.026);
  click.connect(clickGain);
  clickGain.connect(context.destination);
  click.start(now);
  click.stop(now + 0.03);
}

export function playCardTap() {
  playCardSnap();
}


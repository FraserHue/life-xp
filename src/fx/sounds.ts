import { useLayout } from "../store/layoutStore";

// Sounds are made in the browser, so there are no audio files to load.
const tunes = {
  xp: [660, 880],
  level: [523, 659, 784, 1047],
  coin: [988, 1319],
};

let context: AudioContext | undefined;

export function playSound(name: keyof typeof tunes) {
  // Browsers block audio until the page has been clicked or tapped.
  if (!useLayout.getState().sound || !navigator.userActivation?.hasBeenActive) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    const start = context.currentTime + 0.02;
    tunes[name].forEach((frequency, i) => playNote(context!, frequency, start + i * 0.09));
  } catch {
    // Sound is a bonus. Never let it break logging.
  }
}

function playNote(audio: AudioContext, frequency: number, at: number) {
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0.0001, at);
  volume.gain.exponentialRampToValueAtTime(0.12, at + 0.015);
  volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(at);
  oscillator.stop(at + 0.25);
}

import { Howl, Howler } from 'howler';

const wavUrl = (samples: Float32Array, sampleRate = 22050): string => {
  const bytes = samples.length * 2;
  const buffer = new ArrayBuffer(44 + bytes);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, 'RIFF');
  view.setUint32(4, 36 + bytes, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, bytes, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(offset, sample * 0x7fff, true);
    offset += 2;
  }
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
};

const tone = (freq: number, seconds: number, decay: number): Float32Array => {
  const rate = 22050;
  const count = Math.floor(seconds * rate);
  const data = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const time = i / rate;
    data[i] = Math.sin(Math.PI * 2 * freq * time) * Math.exp(-time * decay) * 0.55;
  }
  return data;
};

const noise = (seconds: number): Float32Array => {
  const rate = 22050;
  const count = Math.floor(seconds * rate);
  const data = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const time = i / rate;
    data[i] = (Math.random() * 2 - 1) * Math.exp(-time * 16) * 0.45;
  }
  return data;
};

const winTune = (): Float32Array => {
  const rate = 22050;
  const notes = [523, 659, 784];
  const count = Math.floor(0.62 * rate);
  const data = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const time = i / rate;
    const index = Math.min(notes.length - 1, Math.floor(time / 0.18));
    const local = time - index * 0.18;
    const freq = notes[index] ?? 523;
    data[i] = Math.sin(Math.PI * 2 * freq * time) * Math.exp(-local * 7) * 0.4;
  }
  return data;
};

const flip = new Howl({ src: [wavUrl(tone(780, 0.09, 30))], volume: 0.45 });
const hit = new Howl({ src: [wavUrl(noise(0.14))], volume: 0.4 });
const win = new Howl({ src: [wavUrl(winTune())], volume: 0.55 });

export const playFlip = () => {
  flip.play();
};

export const playHit = () => {
  hit.play();
};

export const playWin = () => {
  win.play();
};

export const setXmasMuted = (muted: boolean) => {
  Howler.mute(muted);
};

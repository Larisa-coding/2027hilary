import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { SfxName } from '../types';
import { TRACKS, openingTrackIndex } from '../audio/playlist';

const MUTE_KEY = 'mark-new-year-muted';

type SoundApi = {
  muted: boolean;
  toggleMute: () => void;
  play: (name: SfxName) => void;
  musicMuted: boolean;
  musicOn: boolean;
  tuneName: string;
  nextTune: () => void;
  prevTune: () => void;
  toggleMusicMute: () => void;
};

const SoundContext = createContext<SoundApi | null>(null);

const readMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
};

type Stoppable = { stop: () => void };

const tone = (
  ctx: AudioContext,
  master: GainNode,
  freq: number,
  when: number,
  duration: number,
  type: OscillatorType,
  peak: number,
) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, when);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(peak, when + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(when);
  osc.stop(when + duration + 0.03);
};

const noise = (
  ctx: AudioContext,
  master: GainNode,
  when: number,
  duration: number,
  peak: number,
  frequency: number,
) => {
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) {
    channel[index] = (Math.random() * 2 - 1) * (1 - index / length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.value = peak;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start(when);
  source.stop(when + duration);
};

export const SoundProvider = ({ children }: { children: ReactNode }) => {
  const initialMuted = readMuted();
  const mutedRef = useRef(initialMuted);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const musicRef = useRef<Stoppable | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tuneIndexRef = useRef(openingTrackIndex);
  const musicMutedRef = useRef(false);
  const [muted, setMuted] = useState(initialMuted);
  const [musicMuted, setMusicMuted] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [tuneIndex, setTuneIndex] = useState(openingTrackIndex);

  const ensure = useCallback((): AudioContext | null => {
    try {
      if (!ctxRef.current) {
        const ctx = new AudioContext();
        const master = ctx.createGain();
        master.gain.value = mutedRef.current ? 0 : 0.85;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        masterRef.current = master;
      }
      if (ctxRef.current.state === 'suspended') {
        void ctxRef.current.resume();
      }
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  const stopMusic = useCallback(() => {
    audioRef.current?.pause();
    musicRef.current = null;
    setMusicOn(false);
  }, []);

  const startMusic = useCallback(() => {
    if (mutedRef.current || musicMutedRef.current) return;
    const audio = audioRef.current;
    if (musicRef.current && audio && !audio.paused) return;
    const track = TRACKS[tuneIndexRef.current] ?? TRACKS[0];
    if (!track) return;
    const player = audio ?? new Audio();
    audioRef.current = player;
    player.loop = true;
    player.volume = 0.55;
    player.preload = 'auto';
    if (!player.src.endsWith(track.src)) player.src = track.src;
    const handle: Stoppable = { stop: () => player.pause() };
    musicRef.current = handle;
    void player.play().then(() => {
      if (musicRef.current !== handle) return;
      setMusicOn(true);
    }).catch(() => {
      if (musicRef.current !== handle) return;
      musicRef.current = null;
      setMusicOn(false);
    });
  }, []);

  const switchTune = useCallback(
    (direction: 1 | -1) => {
      const count = TRACKS.length;
      tuneIndexRef.current = (tuneIndexRef.current + direction + count) % count;
      setTuneIndex(tuneIndexRef.current);
      stopMusic();
      ensure();
      startMusic();
    },
    [ensure, startMusic, stopMusic],
  );

  const nextTune = useCallback(() => switchTune(1), [switchTune]);
  const prevTune = useCallback(() => switchTune(-1), [switchTune]);

  const toggleMusicMute = useCallback(() => {
    const next = !musicMutedRef.current;
    musicMutedRef.current = next;
    setMusicMuted(next);
    try {
      ensure();
      if (next || mutedRef.current) {
        stopMusic();
        return;
      }
      startMusic();
    } catch {
      /* audio unavailable */
    }
  }, [ensure, startMusic, stopMusic]);

  const play = useCallback(
    (name: SfxName) => {
      try {
      const ctx = ensure();
      const master = masterRef.current;
      if (!ctx || !master || mutedRef.current) return;
      if (!musicRef.current && !musicMutedRef.current) startMusic();
      const now = ctx.currentTime;

      if (name === 'bells') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          tone(ctx, master, freq, now + index * 0.12, 0.85, 'sine', 0.07);
        });
      }

      if (name === 'chest') {
        tone(ctx, master, 110, now, 0.28, 'sine', 0.1);
        tone(ctx, master, 164.81, now + 0.08, 0.32, 'triangle', 0.07);
        noise(ctx, master, now, 0.18, 0.12, 700);
      }

      if (name === 'correct') {
        tone(ctx, master, 523.25, now, 0.16, 'triangle', 0.08);
        tone(ctx, master, 659.25, now + 0.08, 0.16, 'triangle', 0.08);
        tone(ctx, master, 783.99, now + 0.16, 0.28, 'sine', 0.09);
      }

      if (name === 'reward') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          tone(ctx, master, freq, now + index * 0.09, 0.4, 'triangle', 0.08);
        });
        tone(ctx, master, 1318.5, now + 0.4, 0.35, 'sine', 0.04);
      }

      if (name === 'gift') {
        [392, 493.88, 587.33, 783.99, 987.77].forEach((freq, index) => {
          tone(ctx, master, freq, now + index * 0.13, 0.7, 'sine', 0.07);
        });
        noise(ctx, master, now + 0.05, 0.35, 0.04, 1800);
      }
      } catch {
        /* audio unavailable */
      }
    },
    [ensure, startMusic],
  );

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      /* ignore */
    }
    try {
      const ctx = ensure();
      const master = masterRef.current;
      if (ctx && master) master.gain.setValueAtTime(next ? 0 : 0.85, ctx.currentTime);
      if (next) {
        stopMusic();
        return;
      }
      if (!musicMutedRef.current) startMusic();
    } catch {
      /* audio unavailable */
    }
  }, [ensure, startMusic, stopMusic]);

  useEffect(() => {
    const handleGesture = (event: Event) => {
      try {
        const target = event.target;
        if (target instanceof Element && target.closest('[data-sound-toggle], [data-music-control]')) return;
        ensure();
        if (!mutedRef.current && !musicMutedRef.current) startMusic();
      } catch {
        /* audio unavailable */
      }
    };
    window.addEventListener('pointerdown', handleGesture);
    window.addEventListener('keydown', handleGesture);
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, [ensure, startMusic]);

  useEffect(() => {
    startMusic();
  }, [startMusic]);

  useEffect(
    () => () => {
      stopMusic();
      void ctxRef.current?.close();
    },
    [stopMusic],
  );

  const tuneName = TRACKS[tuneIndex]?.name ?? TRACKS[0]?.name ?? '';
  const api = useMemo<SoundApi>(
    () => ({
      muted,
      toggleMute,
      play,
      musicMuted,
      musicOn,
      tuneName,
      nextTune,
      prevTune,
      toggleMusicMute,
    }),
    [muted, toggleMute, play, musicMuted, musicOn, tuneName, nextTune, prevTune, toggleMusicMute],
  );

  return <SoundContext.Provider value={api}>{children}</SoundContext.Provider>;
};

export const useSound = (): SoundApi => {
  const value = useContext(SoundContext);
  if (!value) throw new Error('SoundProvider is missing');
  return value;
};

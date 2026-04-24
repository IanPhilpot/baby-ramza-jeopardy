import { useCallback, useRef, useState } from 'react';
import { gameConfig } from '../config';

type SoundName = 'ding' | 'timeUp' | 'whoosh' | 'answer' | 'collapse';

const getAudioContext = () => {
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  return new AudioContextCtor();
};

export function useSoundEffects() {
  const contextRef = useRef<AudioContext | null>(null);
  const [soundsEnabled, setSoundsEnabled] = useState(gameConfig.soundsEnabledDefault);

  const unlock = useCallback(async () => {
    if (!contextRef.current) {
      contextRef.current = getAudioContext();
    }

    if (contextRef.current.state === 'suspended') {
      await contextRef.current.resume();
    }
  }, []);

  const playTone = useCallback(
    (frequency: number, start: number, duration: number, gain = 0.06, type: OscillatorType = 'sine') => {
      const context = contextRef.current;
      if (!context || !soundsEnabled) return;

      const oscillator = context.createOscillator();
      const envelope = context.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(gain, start + 0.015);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    },
    [soundsEnabled],
  );

  const playSound = useCallback(
    async (sound: SoundName) => {
      await unlock();
      const context = contextRef.current;
      if (!context || !soundsEnabled) return;

      const now = context.currentTime;

      if (sound === 'ding') {
        playTone(880, now, 0.16, 0.055);
        playTone(1320, now + 0.035, 0.18, 0.035);
      }

      if (sound === 'timeUp') {
        [0, 0.13, 0.26].forEach((offset) => {
          playTone(660, now + offset, 0.09, 0.04, 'triangle');
          playTone(495, now + offset + 0.035, 0.08, 0.03, 'triangle');
        });
      }

      if (sound === 'whoosh') {
        playTone(180, now, 0.22, 0.035, 'sine');
        playTone(320, now + 0.04, 0.18, 0.025, 'triangle');
      }

      if (sound === 'answer') {
        playTone(740, now, 0.12, 0.04);
        playTone(988, now + 0.08, 0.16, 0.035);
      }

      if (sound === 'collapse') {
        playTone(420, now, 0.12, 0.035, 'triangle');
        playTone(260, now + 0.06, 0.12, 0.025, 'triangle');
      }
    },
    [playTone, soundsEnabled, unlock],
  );

  return {
    soundsEnabled,
    setSoundsEnabled,
    playSound,
    unlock,
  };
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}

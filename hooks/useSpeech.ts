import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Speech from 'expo-speech';

type SpeakOptions = {
  language?: string;
  pitch?: number;
  rate?: number;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: (err: any) => void;
};

export function useSpeech() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem('audioEnabled');
        if (stored !== null) setEnabled(JSON.parse(stored));
      } catch {}
    };
    load();

    return () => {
      Speech.stop();
    };
  }, []);

  const speak = useCallback((text: string, options?: SpeakOptions) => {
    if (!enabled || !text) return;
    try {
      Speech.stop();
      Speech.speak(text, {
        language: options?.language ?? 'en',
        pitch: options?.pitch ?? 1.0,
        rate: options?.rate ?? 0.95,
        onDone: options?.onDone,
        onStopped: options?.onStopped,
        onError: options?.onError,
      } as any);
    } catch (err) {
      options?.onError?.(err);
    }
  }, [enabled]);

  const stop = useCallback(() => {
    try { Speech.stop(); } catch {}
  }, []);

  return { speak, stop, enabled };
}



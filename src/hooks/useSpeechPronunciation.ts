import { useCallback, useEffect, useState } from 'react';

export type SpeechAccent = 'en-US' | 'en-GB';
export type SpeechRate = 0.8 | 1;

export function useSpeechPronunciation() {
  const [accent, setAccent] = useState<SpeechAccent>('en-US');
  const [rate, setRate] = useState<SpeechRate>(1);
  const [activeId, setActiveId] = useState<string | null>(null);
  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setActiveId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, itemId?: string) => {
      if (!isSupported) return;
      if (itemId && activeId === itemId && window.speechSynthesis.speaking) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = accent;
      utterance.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      const matchedVoice =
        voices.find((v) => v.lang === accent) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      if (itemId) {
        setActiveId(itemId);
      }

      utterance.onend = () => setActiveId(null);
      utterance.onerror = () => setActiveId(null);

      window.speechSynthesis.speak(utterance);
    },
    [accent, activeId, isSupported, rate, stop]
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    accent,
    setAccent,
    rate,
    setRate,
    activeId,
    isSupported,
    speak,
    stop,
  };
}

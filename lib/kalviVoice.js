
'use client';

const VOICE_KEY = 'kalvi-voice-pref';
const LANGUAGE_KEY = 'kalvi-voice-lang';

export function getVoicePreference() {
  try {
    return localStorage.getItem(VOICE_KEY) || 'neutral';
  } catch {
    return 'neutral';
  }
}

export function setVoicePreference(pref) {
  try {
    localStorage.setItem(VOICE_KEY, pref);
  } catch {}
}

export function getLanguagePreference() {
  try {
    return localStorage.getItem(LANGUAGE_KEY) || 'tl';
  } catch {
    return 'tl';
  }
}

export function setLanguagePreference(lang) {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {}
}

export function pickBestVoice(voices, targetLang = 'en', style = 'neutral') {
  if (!voices?.length) {
    return {
      voice: null,
      fallbackNotice: 'No speech voices found on this device.',
    };
  }

  const prefix = targetLang === 'ta' ? 'ta' : 'en';

  const matches = voices.filter((voice) =>
    voice.lang?.toLowerCase().startsWith(prefix)
  );

  const fallbackNotice = matches.length
    ? ''
    : `${targetLang === 'ta' ? 'Tamil' : 'English'} voice unavailable. Using available voice.`;

  const pool = matches.length ? matches : voices;

  const patterns = {
    female: /female|woman|zira|samantha|victoria|karen|veena|lekha|heera|pallavi/i,
    male: /male|man|david|mark|alex|daniel|rishi|prabhat|valluvar/i,
  };

  const preferred = patterns[style]
    ? pool.find((voice) => patterns[style].test(voice.name))
    : null;

  return {
    voice: preferred || pool[0],
    fallbackNotice,
  };
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

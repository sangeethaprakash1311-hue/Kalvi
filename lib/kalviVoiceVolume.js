'use client';

export function getVolumePreference() {
  if (typeof window === 'undefined') return 1;
  try {
    const v = Number(localStorage.getItem('kalvi-voice-volume'));
    return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 1;
  } catch {
    return 1;
  }
}

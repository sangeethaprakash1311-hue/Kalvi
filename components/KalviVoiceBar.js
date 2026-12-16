
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Volume2, Pause, Play, Square, RotateCcw } from 'lucide-react';
import {
  getVoicePreference,
  setVoicePreference,
  getLanguagePreference,
  setLanguagePreference,
  pickBestVoice,
  stopSpeaking,
} from '../lib/kalviVoice';

export default function KalviVoiceBar({
  questionText,
  options = [],
  answerText = '',
  canReadAnswer = false,
  resetKey,
}) {
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState([]);
  const [voiceStyle, setVoiceStyle] = useState('neutral');
  const [langPref, setLangPref] = useState('auto');
  const [speed, setSpeed] = useState(1);
  const [status, setStatus] = useState('idle');
  const [lastPayload, setLastPayload] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    setSupported(true);
    setVoiceStyle(getVoicePreference());
    setLangPref(getLanguagePreference());

    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices() || []);
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => stopSpeaking();
  }, []);

  useEffect(() => {
    stopSpeaking();
    setStatus('idle');
  }, [resetKey]);

  const speak = useCallback((text) => {
    if (!supported || !text) return;

    stopSpeaking();

    const hasTamil = /[\u0B80-\u0BFF]/.test(text);

    const targetLang =
      langPref === 'auto'
        ? (hasTamil ? 'ta' : 'en')
        : langPref === 'ta'
          ? 'ta'
          : 'en';

    const { voice, fallbackNotice } =
      pickBestVoice(voices, targetLang, voiceStyle);

    setNotice(
      langPref === 'tl'
        ? 'Tanglish mode uses an English voice. Pronunciation depends on your device.'
        : fallbackNotice
    );

    const utter = new SpeechSynthesisUtterance(text);

    if (voice) utter.voice = voice;

    utter.lang = targetLang === 'ta' ? 'ta-IN' : 'en-IN';
    utter.rate = speed;

    utter.onend = () => setStatus('idle');
    utter.onerror = () => setStatus('idle');

    setLastPayload(text);
    setStatus('speaking');

    window.speechSynthesis.speak(utter);
  }, [supported, voices, voiceStyle, langPref, speed]);

  function handlePauseResume() {
    if (!supported) return;

    if (status === 'speaking') {
      window.speechSynthesis.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('speaking');
    }
  }

  function handleStop() {
    stopSpeaking();
    setStatus('idle');
  }

  function handleVoiceChange(value) {
    setVoiceStyle(value);
    setVoicePreference(value);
  }

  function handleLangChange(value) {
    setLangPref(value);
    setLanguagePreference(value);
    setNotice('');
    handleStop();
  }

  function handlePreview() {
    const samples = {
      ta: 'வணக்கம்! இது கல்வி குரல் முன்னோட்டம்.',
      en: 'Hello! This is your KALVI learning voice preview.',
      tl: 'Vanakkam! Idhu namma KALVI learning voice preview.',
      auto: 'Hello! Welcome to KALVI.',
    };

    speak(samples[langPref] || samples.auto);
  }

  if (!supported) return null;

  const optionsText = options.length
    ? options.map((option, index) =>
        `Option ${String.fromCharCode(65 + index)}: ${option}`
      ).join('. ')
    : '';

  return (
    <div
      aria-label="KALVI Voice controls"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: 14,
        marginBottom: 14,
        borderRadius: 12,
        background: 'rgba(54, 91, 67, 0.07)',
        border: '1px solid rgba(54, 91, 67, 0.2)',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
      }}>
        <strong style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 14,
        }}>
          <Volume2 size={17} /> KALVI Voice Lab
        </strong>

        <select
          aria-label="Language mode"
          value={langPref}
          onChange={(e) => handleLangChange(e.target.value)}
          className="chip"
        >
          <option value="auto">Auto</option>
          <option value="ta">தமிழ்</option>
          <option value="en">English</option>
          <option value="tl">Tanglish</option>
        </select>

        <select
          aria-label="Voice preference"
          value={voiceStyle}
          onChange={(e) => handleVoiceChange(e.target.value)}
          className="chip"
        >
          <option value="neutral">Neutral Voice</option>
          <option value="female">Female Voice</option>
          <option value="male">Male Voice</option>
        </select>

        <select
          aria-label="Playback speed"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="chip"
        >
          <option value={0.75}>0.75x</option>
          <option value={1}>1x</option>
          <option value={1.25}>1.25x</option>
          <option value={1.5}>1.5x</option>
        </select>
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 8,
      }}>
        <button type="button" className="chip" onClick={() => speak(questionText)}>
          Listen Question
        </button>

        {optionsText && (
          <button type="button" className="chip" onClick={() => speak(optionsText)}>
            Listen Options
          </button>
        )}

        {canReadAnswer && answerText && (
          <button type="button" className="chip" onClick={() => speak(answerText)}>
            Listen Answer
          </button>
        )}

        {status !== 'idle' && (
          <>
            <button type="button" className="chip" onClick={handlePauseResume}>
              {status === 'speaking' ? <Pause size={14} /> : <Play size={14} />}
              {status === 'speaking' ? 'Pause' : 'Resume'}
            </button>

            <button type="button" className="chip" onClick={handleStop}>
              <Square size={13} /> Stop
            </button>
          </>
        )}

        {lastPayload && status === 'idle' && (
          <button type="button" className="chip" onClick={() => speak(lastPayload)}>
            <RotateCcw size={13} /> Replay
          </button>
        )}

        <button type="button" className="chip" onClick={handlePreview}>
          Preview Voice
        </button>
      </div>

      {notice && (
        <small role="status" style={{
          color: '#80622d',
          fontSize: 12,
          lineHeight: 1.5,
        }}>
          {notice}
        </small>
      )}
    </div>
  );
}

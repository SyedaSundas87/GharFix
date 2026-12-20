import { useRef, useState, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { getApiUrl } from './api';
import type { AppLanguage } from '../App';
import { authHeaders } from './session';

interface UseVoiceInputOptions {
  language?: AppLanguage;
  onTranscript: (text: string) => void;
  onError?: (message: string) => void;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read audio recording'));
    reader.readAsDataURL(blob);
  });
}

function pickRecorderMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return '';
}

export function useVoiceInput({ language = 'english', onTranscript, onError }: UseVoiceInputOptions) {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [micMode, setMicMode] = useState<'speech' | 'recorder'>('speech');

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speechNetworkBlockedRef = useRef(false);
  const transcribeUnavailableRef = useRef(false);

  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);
  const languageRef = useRef(language);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onErrorRef.current = onError;
    languageRef.current = language;
  }, [onTranscript, onError, language]);

  const stopStream = useCallback(() => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      stopStream();
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore cleanup errors
      }
    };
  }, [stopStream]);

  const startMediaRecorder = useCallback(async () => {
    if (transcribeUnavailableRef.current) {
      setIsListening(false);
      onErrorRef.current?.(
        'Voice input is unavailable in this browser. Open in Chrome or Edge, or type your request.'
      );
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setIsListening(false);
      onErrorRef.current?.('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      chunksRef.current = [];

      const mimeType = pickRecorderMimeType();
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      setMicMode('recorder');
      setIsListening(true);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: actualMime });
        chunksRef.current = [];
        stopStream();
        setIsListening(false);

        if (blob.size < 250) {
          onErrorRef.current?.('No audio recorded. Tap the mic, speak clearly, and tap again to stop.');
          return;
        }

        setIsTranscribing(true);
        try {
          const base64 = await blobToBase64(blob);
          const cleanMime = actualMime.split(';')[0];
          const res = await fetch(getApiUrl('/api/proxy'), {
            method: 'POST',
            headers: await authHeaders(),
            body: JSON.stringify({
              endpoint: 'khadmat-transcribe',
              audio_base64: base64,
              mime_type: cleanMime,
              language: languageRef.current,
            }),
          });
          const data = await res.json();
          if (data?.status === 'ok' && data.transcript) {
            onTranscriptRef.current(data.transcript);
          } else {
            if (data?.status === 'unavailable') {
              transcribeUnavailableRef.current = true;
            }
            onErrorRef.current?.(data?.message || 'Could not transcribe audio. Please type your request.');
          }
        } catch {
          onErrorRef.current?.('Network error during voice transcription. Please try again.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      // Auto-stop after 15 seconds to keep recordings concise
      autoStopTimerRef.current = setTimeout(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 15000);
    } catch (err: any) {
      stopStream();
      setIsListening(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        onErrorRef.current?.('Microphone permission denied. Please allow mic access in your browser.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        onErrorRef.current?.('No microphone found on this device.');
      } else {
        onErrorRef.current?.('Unable to access microphone. Please check device permissions.');
      }
    }
  }, [stopStream]);

  const startWebSpeechSync = useCallback(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition || speechNetworkBlockedRef.current) {
      void startMediaRecorder();
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.lang = languageRef.current === 'urdu' ? 'ur-PK' : 'en-US';

      let handled = false;
      setMicMode('speech');
      setIsListening(true);

      recognition.onresult = (event: any) => {
        handled = true;
        const transcript = Array.from(event.results || [])
          .map((r: any) => r[0]?.transcript || '')
          .join(' ')
          .trim();
        setIsListening(false);
        if (transcript) {
          onTranscriptRef.current(transcript);
        } else {
          onErrorRef.current?.('Could not catch that. Please speak clearly and try again.');
        }
      };

      recognition.onerror = (event: any) => {
        handled = true;
        const errCode = event?.error;
        setIsListening(false);

        if (
          errCode === 'network' ||
          errCode === 'service-not-allowed' ||
          errCode === 'language-not-supported'
        ) {
          speechNetworkBlockedRef.current = true;
          void startMediaRecorder();
          return;
        }
        if (errCode === 'not-allowed') {
          onErrorRef.current?.('Microphone permission denied. Please allow mic access in your browser.');
        } else if (errCode === 'audio-capture') {
          onErrorRef.current?.('No working microphone was detected.');
        } else if (errCode === 'no-speech') {
          onErrorRef.current?.('No speech heard. Please tap the mic and speak closer.');
        } else if (errCode !== 'aborted') {
          onErrorRef.current?.('Voice input failed. Please try again or type your request.');
        }
      };

      recognition.onend = () => {
        if (!handled) {
          setIsListening(false);
        }
      };

      // Must be called synchronously inside user click event so browser gesture token stays valid
      recognition.start();
    } catch {
      setIsListening(false);
      void startMediaRecorder();
    }
  }, [startMediaRecorder]);

  const toggleListening = useCallback(async () => {
    if (isTranscribing) return;

    if (isListening) {
      if (Capacitor.isNativePlatform()) {
        try {
          const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');
          await SpeechRecognition.stop();
        } catch {
          // ignore
        }
        setIsListening(false);
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      } else {
        try {
          recognitionRef.current?.stop();
        } catch {
          // ignore
        }
        setIsListening(false);
      }
      return;
    }

    if (Capacitor.isNativePlatform()) {
      setIsListening(true);
      try {
        const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');
        const perm = await SpeechRecognition.checkPermissions();
        if (perm.speechRecognition !== 'granted') {
          const req = await SpeechRecognition.requestPermissions();
          if (req.speechRecognition !== 'granted') {
            onErrorRef.current?.('Microphone permission denied.');
            setIsListening(false);
            return;
          }
        }
        const langCode = languageRef.current === 'urdu' ? 'ur-PK' : 'en-US';
        const result = await SpeechRecognition.start({
          language: langCode,
          maxResults: 1,
          prompt: 'Listening...',
          partialResults: false,
          popup: false,
        });
        if (result?.matches && result.matches.length > 0) {
          onTranscriptRef.current(result.matches[0]);
        } else {
          onErrorRef.current?.('No speech detected. Please try again.');
        }
      } catch (err) {
        console.error('Native speech error:', err);
        onErrorRef.current?.('Could not recognize speech. Please try again.');
      } finally {
        setIsListening(false);
      }
      return;
    }

    startWebSpeechSync();
  }, [isListening, isTranscribing, startWebSpeechSync]);

  return {
    isListening,
    isTranscribing,
    micMode,
    toggleListening,
  };
}

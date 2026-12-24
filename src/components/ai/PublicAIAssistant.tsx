import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  Send,
  Mic,
  Volume2,
  VolumeX,
  BookOpen,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
  Cpu,
  Copy,
  Check,
  Square,
  RefreshCw,
  History,
  MessageSquare,
  PanelLeft,
  Plus,
  Trash2
} from 'lucide-react';
import type { RagResponse, ConversationMessage } from '../../types';
import { BrandLogo } from '../common/BrandLogo';
import { SafeMarkdownRenderer } from './SafeMarkdownRenderer';
import { aiProvider } from '../../services/aiProvider';
import { sanitizeHttpUrl } from '../../services/runtimeConfig';
import { useDraggableAssistant } from '../../hooks/useDraggableAssistant';
import { isAssistantProgressiveRevealEnabled } from '../../services/assistantReveal';

const DEFAULT_INACTIVITY_TIMEOUT_MS = 20_000;
const HISTORY_STORAGE_KEY = 'uptoskills_assistant_history_public_v1';
const MAX_STORED_SESSIONS = 25;

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  fullText?: string;
  revealedText?: string;
  isRevealing?: boolean;
  responseMeta?: RagResponse;
  timestamp: string;
  failedPrompt?: string;
}

interface ChatSession {
  id: string;
  title: string;
  preview: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
}

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: {
    resultIndex: number;
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const PUBLIC_WELCOME_MESSAGE: Message = {
  id: 'welcome-pub',
  sender: 'assistant',
  text: "Hello! Welcome to UpToSkills.\n\nI am strictly dedicated to assisting with professional work-related activities and official platform operations, including:\n- **Virtual Internships & JobFlow opportunities**\n- **AI Mock Interviews, Assessments & ATS Resume Builder**\n- **Skill Leagues, Arena, Hackathons & Startupthon**\n- **Platform navigation, Help Center & Interns OS access**\n\nHow can I assist you with the UpToSkills platform today?",
  timestamp: 'Just now'
};

function createSessionId(): string {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function hasUserMessages(messages: Message[]): boolean {
  return messages.some(m => m.sender === 'user');
}

function stripMarkdownPreview(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, '[code]')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

function deriveSessionTitle(messages: Message[], fallbackTitle = 'New conversation'): string {
  const firstUser = messages.find(m => m.sender === 'user' && m.text.trim().length > 0);
  if (!firstUser) return fallbackTitle;
  return truncateText(stripMarkdownPreview(firstUser.text), 48) || fallbackTitle;
}

function deriveSessionPreview(messages: Message[]): string {
  const reversed = [...messages].reverse();
  const latestMeaningful =
    reversed.find(m => m.sender === 'assistant' && !m.id.startsWith('welcome-') && m.text.trim().length > 0) ||
    reversed.find(m => m.sender === 'user' && m.text.trim().length > 0) ||
    reversed[0];
  if (!latestMeaningful) return '';
  return truncateText(stripMarkdownPreview(latestMeaningful.text), 78);
}

function formatSessionTimestamp(timestampMs: number, nowMs = Date.now()): string {
  const diffMs = Math.max(0, nowMs - timestampMs);
  if (diffMs < 60_000) return 'Just now';
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const date = new Date(timestampMs);
  const now = new Date(nowMs);
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString([], sameYear
    ? { month: 'short', day: 'numeric' }
    : { month: 'short', day: 'numeric', year: 'numeric' });
}

function sanitizePersistedMessages(messages: Message[]): Message[] {
  return messages.map(msg => ({
    ...msg,
    isRevealing: false,
    revealedText: msg.fullText ?? msg.text
  }));
}

function upsertChatSession(
  sessions: ChatSession[],
  sessionId: string,
  messages: Message[],
  nowMs = Date.now()
): ChatSession[] {
  if (!hasUserMessages(messages)) return sessions;
  const existing = sessions.find(s => s.id === sessionId);
  const updated: ChatSession = {
    id: sessionId,
    title: deriveSessionTitle(messages),
    preview: deriveSessionPreview(messages),
    createdAt: existing?.createdAt ?? nowMs,
    updatedAt: nowMs,
    messages
  };
  const next = [updated, ...sessions.filter(s => s.id !== sessionId)];
  next.sort((a, b) => b.updatedAt - a.updatedAt);
  return next.slice(0, MAX_STORED_SESSIONS);
}

function readStoredHistory(): ChatSession[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const valid: ChatSession[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as ChatSession).id === 'string' &&
        typeof (item as ChatSession).title === 'string' &&
        Array.isArray((item as ChatSession).messages)
      ) {
        const s = item as ChatSession;
        valid.push({
          id: s.id,
          title: s.title,
          preview: typeof s.preview === 'string' ? s.preview : deriveSessionPreview(s.messages),
          createdAt: typeof s.createdAt === 'number' && Number.isFinite(s.createdAt) ? s.createdAt : Date.now(),
          updatedAt: typeof s.updatedAt === 'number' && Number.isFinite(s.updatedAt) ? s.updatedAt : Date.now(),
          messages: sanitizePersistedMessages(s.messages)
        });
      }
    }
    valid.sort((a, b) => b.updatedAt - a.updatedAt);
    return valid.slice(0, MAX_STORED_SESSIONS);
  } catch {
    return [];
  }
}

function storeHistory(sessions: ChatSession[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const sanitized = sessions.slice(0, MAX_STORED_SESSIONS).map(s => ({
      ...s,
      messages: sanitizePersistedMessages(s.messages)
    }));
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export interface PublicAIAssistantProps {
  initiallyOpen?: boolean;
  inactivityTimeoutMs?: number;
}

export const PublicAIAssistant: React.FC<PublicAIAssistantProps> = ({
  initiallyOpen = false,
  inactivityTimeoutMs = DEFAULT_INACTIVITY_TIMEOUT_MS
}) => {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [isActive, setIsActive] = useState(false);
  const [isButtonPressed, setIsButtonPressed] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>(() => readStoredHistory());
  const [activeSessionId, setActiveSessionId] = useState<string>(() => createSessionId());
  const [draftWelcome, setDraftWelcome] = useState<Message>(PUBLIC_WELCOME_MESSAGE);
  const [typingSessionId, setTypingSessionId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [providerStatus, setProviderStatus] = useState(() => aiProvider.getStatus());

  const messages = useMemo<Message[]>(() => {
    const active = sessions.find(s => s.id === activeSessionId);
    return active ? active.messages : [draftWelcome];
  }, [sessions, activeSessionId, draftWelcome]);

  const isTyping = typingSessionId !== null;
  const isTypingCurrent = typingSessionId === activeSessionId;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const conversationRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const userInitiatedSpeechRef = useRef(false);
  const inactivityTimerRef = useRef<number | null>(null);
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800
  });
  const isMobile = viewport.width < 640;
  const drag = useDraggableAssistant({ scope: 'public', margin: 20, disabled: isMobile, layoutKey: isOpen, freeDrag: isOpen });
  const shouldAutoScrollRef = useRef(true);
  const revealTimers = useRef(new Map<string, number>());
  const sessionsRef = useRef(sessions);
  const activeSessionIdRef = useRef(activeSessionId);
  const progressiveRevealEnabled = isAssistantProgressiveRevealEnabled();

  sessionsRef.current = sessions;
  activeSessionIdRef.current = activeSessionId;

  useEffect(() => {
    storeHistory(sessions);
  }, [sessions]);

  const clearInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current !== null) {
      window.clearTimeout(inactivityTimerRef.current);
      inactivityTimerRef.current = null;
    }
  }, []);

  const scheduleInactivityTimer = useCallback(() => {
    clearInactivityTimer();
    if (!isOpen || isTyping || isListening) return;

    inactivityTimerRef.current = window.setTimeout(() => {
      setIsActive(false);
      setIsOpen(false);
    }, inactivityTimeoutMs);
  }, [clearInactivityTimer, inactivityTimeoutMs, isOpen, isTyping, isListening]);

  const recordInteraction = useCallback(() => {
    scheduleInactivityTimer();
  }, [scheduleInactivityTimer]);

  const activateTheme = useCallback(() => {
    setIsActive(true);
    scheduleInactivityTimer();
  }, [scheduleInactivityTimer]);

  const stopSpeechPlayback = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speakMessage = useCallback((id: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechError('Voice playback is not supported in this browser.');
      return;
    }

    if (speakingId === id) {
      stopSpeechPlayback();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 1;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  }, [speakingId, stopSpeechPlayback]);

  const minimizePanel = useCallback(() => {
    setIsActive(false);
    setIsOpen(false);
  }, []);

  useEffect(() => {
    userInitiatedSpeechRef.current = false;
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setIsListening(false);
    setSpeechError('');
    stopSpeechPlayback();

    if (!isOpen) {
      setIsActive(false);
      clearInactivityTimer();
      return;
    }

    let active = true;
    void aiProvider.refreshStatus()
      .then(status => { if (active) setProviderStatus(status); })
      .catch(() => { /* Optional live status check */ });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        minimizePanel();
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, stopSpeechPlayback, clearInactivityTimer, minimizePanel]);

  useEffect(() => {
    if (!isOpen) {
      clearInactivityTimer();
      return;
    }
    scheduleInactivityTimer();
    return () => clearInactivityTimer();
  }, [isOpen, isTyping, isListening, drag.isDragging, scheduleInactivityTimer, clearInactivityTimer]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (event.isPrimary === false) return;
      if (drag.isDragging) return;

      const container = drag.containerRef.current;
      if (!container) return;

      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      if (path.includes(container)) return;

      const target = event.target as Node | null;
      if (target && container.contains(target)) return;

      if (
        target instanceof Element &&
        target.closest('[role="dialog"], [role="menu"], [role="listbox"], [data-ai-assistant-keep-open="true"]')
      ) {
        return;
      }

      minimizePanel();
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [isOpen, drag.isDragging, drag.containerRef, minimizePanel]);

  useEffect(() => {
    return () => {
      clearInactivityTimer();
      revealTimers.current.forEach(timer => window.clearTimeout(timer));
      revealTimers.current.clear();
      userInitiatedSpeechRef.current = false;
      recognitionRef.current?.abort();
      stopSpeechPlayback();
    };
  }, [clearInactivityTimer, stopSpeechPlayback]);

  useEffect(() => {
    if (!isOpen) return;
    const conversation = conversationRef.current;
    if (!conversation) return;
    if (hasUserMessages(messages)) {
      conversation.scrollTop = conversation.scrollHeight;
    } else {
      conversation.scrollTop = 0;
    }
  }, [isOpen, activeSessionId]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const conversation = conversationRef.current;
    if (!conversation) return;
    const handleScroll = () => {
      const nearBottom = conversation.scrollHeight - conversation.scrollTop - conversation.clientHeight < 100;
      shouldAutoScrollRef.current = nearBottom;
      scheduleInactivityTimer();
    };
    conversation.addEventListener('scroll', handleScroll, { passive: true });
    return () => conversation.removeEventListener('scroll', handleScroll);
  }, [isOpen, scheduleInactivityTimer]);

  useEffect(() => {
    if (!isOpen) return;
    if (!shouldAutoScrollRef.current) return;
    const conversation = conversationRef.current;
    if (conversation) {
      conversation.scrollTo({ top: conversation.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isTypingCurrent, isOpen]);

  const cancelReveal = useCallback((messageId?: string) => {
    if (messageId) {
      const timer = revealTimers.current.get(messageId);
      if (timer) window.clearTimeout(timer);
      revealTimers.current.delete(messageId);
    } else {
      revealTimers.current.forEach(timer => window.clearTimeout(timer));
      revealTimers.current.clear();
    }
  }, []);

  const updateSessionMessages = useCallback((
    targetSessionId: string,
    updater: (prev: Message[]) => Message[]
  ) => {
    setSessions(prev => {
      const existing = prev.find(s => s.id === targetSessionId);
      const baseMessages = existing ? existing.messages : [draftWelcome];
      const nextMessages = updater(baseMessages);
      return upsertChatSession(prev, targetSessionId, nextMessages);
    });
  }, [draftWelcome]);

  const handleReset = () => {
    recordInteraction();
    userInitiatedSpeechRef.current = false;
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setIsListening(false);
    setSpeechError('');
    stopSpeechPlayback();
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    cancelReveal();
    setTypingSessionId(null);

    setActiveSessionId(createSessionId());
    setDraftWelcome({
      id: `welcome-${Date.now()}`,
      sender: 'assistant',
      text: 'New chat started! Ask me anything about UpToSkills programs, internships, or career tools.',
      timestamp: 'Just now'
    });
    setInput('');
  };

  const handleSelectSession = (sessionId: string) => {
    recordInteraction();
    setSpeechError('');
    stopSpeechPlayback();
    shouldAutoScrollRef.current = true;
    setActiveSessionId(sessionId);
  };

  const handleDeleteSession = (sessionId: string) => {
    recordInteraction();
    setSessions(prev => {
      const remaining = prev.filter(s => s.id !== sessionId);
      if (activeSessionIdRef.current === sessionId) {
        if (remaining.length > 0) {
          setActiveSessionId(remaining[0].id);
        } else {
          setActiveSessionId(createSessionId());
          setDraftWelcome(PUBLIC_WELCOME_MESSAGE);
        }
      }
      return remaining;
    });
  };

  const handleStop = () => {
    recordInteraction();
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    cancelReveal();
    setSessions(prev => prev.map(session => ({
      ...session,
      messages: session.messages.map(message =>
        message.isRevealing
          ? { ...message, revealedText: message.fullText ?? message.text, isRevealing: false }
          : message
      )
    })));
    setTypingSessionId(null);
  };

  const handleCopyMessage = (id: string, text: string) => {
    recordInteraction();
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const revealMessage = useCallback((targetSessionId: string, messageId: string, fullText: string) => {
    if (!progressiveRevealEnabled) {
      updateSessionMessages(targetSessionId, prev => prev.map(message =>
        message.id === messageId
          ? { ...message, revealedText: fullText, isRevealing: false }
          : message
      ));
      if (autoSpeak) {
        speakMessage(messageId, fullText);
      }
      return;
    }

    const chunkSize = fullText.length > 1200 ? 14 : 7;
    const delay = 18;
    let index = 0;

    const step = () => {
      index = Math.min(fullText.length, index + chunkSize);
      const done = index >= fullText.length;
      updateSessionMessages(targetSessionId, prev => prev.map(message =>
        message.id === messageId
          ? { ...message, revealedText: fullText.slice(0, index), isRevealing: !done }
          : message
      ));

      if (!done) {
        const timer = window.setTimeout(step, delay);
        revealTimers.current.set(messageId, timer);
      } else {
        revealTimers.current.delete(messageId);
        if (autoSpeak) {
          speakMessage(messageId, fullText);
        }
      }
    };

    step();
  }, [progressiveRevealEnabled, autoSpeak, speakMessage, updateSessionMessages]);

  const submitQuery = async (queryText: string) => {
    const query = queryText.trim();
    if (!query || isTyping) return;

    activateTheme();

    if (isListening) {
      userInitiatedSpeechRef.current = false;
      recognitionRef.current?.abort();
      recognitionRef.current = null;
      setIsListening(false);
    }

    const targetSessionId = activeSessionIdRef.current;
    const currentMessages = sessionsRef.current.find(s => s.id === targetSessionId)?.messages ?? [draftWelcome];

    const userMsg: Message = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const currentHistory: ConversationMessage[] = currentMessages.map(m => ({
      role: m.sender,
      content: m.text
    }));

    updateSessionMessages(targetSessionId, prev => [...prev, userMsg]);
    setInput('');
    shouldAutoScrollRef.current = true;
    setTypingSessionId(targetSessionId);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const { publicRagService } = await import('../../services/publicRagService');
      let ragResult;
      try {
        ragResult = await publicRagService.queryAsync(query, currentHistory, { signal: controller.signal });
      } catch (err) {
        if (controller.signal.aborted) throw err;
        ragResult = publicRagService.query(query, currentHistory);
      }
      const assistantId = String(Date.now() + 1);
      updateSessionMessages(targetSessionId, prev => [...prev, {
        id: assistantId,
        sender: 'assistant',
        text: ragResult.answer,
        fullText: ragResult.answer,
        revealedText: progressiveRevealEnabled ? '' : ragResult.answer,
        isRevealing: progressiveRevealEnabled,
        responseMeta: ragResult,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
      if (progressiveRevealEnabled) {
        revealMessage(targetSessionId, assistantId, ragResult.answer);
      } else if (autoSpeak) {
        speakMessage(assistantId, ragResult.answer);
      }
    } catch {
      updateSessionMessages(targetSessionId, prev => [...prev, {
        id: String(Date.now() + 1),
        sender: 'assistant',
        text: controller.signal.aborted ? 'Generation stopped.' : 'The knowledge service could not be loaded right now. Please try again in a moment.',
        failedPrompt: query,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      abortControllerRef.current = null;
      setTypingSessionId(null);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuery(input);
  };

  const startListening = () => {
    activateTheme();

    const SpeechRecognitionCtor =
      (window as SpeechRecognitionWindow).SpeechRecognition ||
      (window as SpeechRecognitionWindow).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setSpeechError('Speech recognition is not supported in this browser.');
      return;
    }

    stopSpeechPlayback();
    recognitionRef.current?.abort();
    userInitiatedSpeechRef.current = true;
    setSpeechError('');

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      if (!userInitiatedSpeechRef.current) {
        recognition.abort();
        return;
      }
      setIsListening(true);
      setSpeechError('');
    };

    recognition.onresult = (event) => {
      if (!userInitiatedSpeechRef.current) return;
      let transcript = '';
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
      activateTheme();
    };

    recognition.onerror = (event) => {
      userInitiatedSpeechRef.current = false;
      setIsListening(false);
      if (event.error !== 'aborted') {
        setSpeechError(`Microphone error: ${event.error || 'Unknown error'}`);
      }
    };

    recognition.onend = () => {
      userInitiatedSpeechRef.current = false;
      setIsListening(false);
      recognitionRef.current = null;
      inputRef.current?.focus();
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      userInitiatedSpeechRef.current = false;
      setIsListening(false);
      setSpeechError(
        error instanceof Error ? error.message : 'Unable to start microphone.'
      );
    }
  };

  const stopListening = () => {
    activateTheme();
    userInitiatedSpeechRef.current = false;
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsListening(false);
    inputRef.current?.focus();
  };

  const handleDialogBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    const nextTarget = e.relatedTarget as Node | null;
    if (nextTarget && !e.currentTarget.contains(nextTarget) && !isTyping && !isListening) {
      setIsActive(false);
    }
  };

  return (
    <div
      ref={drag.containerRef}
      data-open={isOpen ? 'true' : 'false'}
      data-active={isActive ? 'true' : 'false'}
      data-corner={drag.corner}
      style={isMobile ? undefined : drag.style}
      className={`fixed z-50 ai-assistant-container ${
        !isMobile && !drag.isDragging ? 'transition-[left,top] duration-200 ease-out' : ''
      } ${isOpen ? 'bottom-2 right-2' : 'bottom-4 right-4'} sm:bottom-auto sm:right-auto`}
    >
      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          data-button-active={isButtonPressed || drag.isDragging ? 'true' : 'false'}
          data-dragging={drag.isDragging ? 'true' : 'false'}
          onPointerDown={(event) => {
            setIsButtonPressed(true);
            if (!isMobile) drag.startDrag(event);
          }}
          onPointerUp={() => setIsButtonPressed(false)}
          onPointerCancel={() => setIsButtonPressed(false)}
          onBlur={() => setIsButtonPressed(false)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              setIsButtonPressed(true);
            }
            if (!isMobile) drag.handleKeyDown(event);
          }}
          onClick={() => {
            setIsButtonPressed(false);
            if (!isMobile && drag.consumeDrag()) return;
            setIsActive(false);
            setIsOpen(true);
          }}
          aria-expanded={false}
          aria-label={isMobile ? 'Open UpToSkills AI' : 'Open UpToSkills AI (drag to snap to any corner)'}
          className="group relative ai-launcher-btn ai-launcher-public bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-xl shadow-indigo-500/35 ring-1 ring-white/25 flex items-center justify-center w-14 h-14 rounded-2xl text-white hover:scale-105 hover:-translate-y-0.5 hover:-rotate-2 active:scale-95 transition-all duration-200 touch-none select-none"
          style={{
            userSelect: 'none',
            WebkitUserSelect: 'none',
            WebkitTouchCallout: 'none',
            touchAction: isMobile ? 'manipulation' : 'none'
          }}
        >
          <svg
            viewBox="0 0 32 32"
            className="w-9 h-9 drop-shadow-sm transition-transform duration-200 group-hover:scale-105"
            fill="none"
            aria-hidden="true"
          >
            {/* Tiny AI sparkle top-left */}
            <path
              d="M6.2 4.2l.75 2.05 2.05.75-2.05.75-.75 2.05-.75-2.05-2.05-.75 2.05-.75z"
              fill="#a5f3fc"
            />
            {/* Antenna stem & glowing tip */}
            <path
              d="M16 7.5v3.2"
              stroke="#ffffff"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <circle cx="16" cy="6" r="2" fill="#a5f3fc" />
            <circle cx="16" cy="6" r="1" fill="#ffffff" />
            {/* Side ear pods */}
            <rect x="4.5" y="15.2" width="2.4" height="5.6" rx="1.2" fill="#e0f2fe" />
            <rect x="25.1" y="15.2" width="2.4" height="5.6" rx="1.2" fill="#e0f2fe" />
            {/* Smooth rounded robot head */}
            <rect x="7" y="10.6" width="18" height="14.6" rx="6.2" fill="#ffffff" />
            {/* Futuristic dark visor */}
            <rect x="9.6" y="13.8" width="12.8" height="7.4" rx="3.7" fill="#1e1b4b" />
            {/* Glowing cyan eyes */}
            <circle cx="13.2" cy="17.3" r="2.1" fill="#22d3ee" fillOpacity="0.35" />
            <circle cx="18.8" cy="17.3" r="2.1" fill="#22d3ee" fillOpacity="0.35" />
            <rect x="12.1" y="16" width="2.2" height="2.6" rx="1.1" fill="#67e8f9" />
            <rect x="17.7" y="16" width="2.2" height="2.6" rx="1.1" fill="#67e8f9" />
            <circle cx="13.6" cy="16.7" r="0.6" fill="#ffffff" />
            <circle cx="19.2" cy="16.7" r="0.6" fill="#ffffff" />
            {/* Subtle friendly smile */}
            <path
              d="M14.2 19.6c.5.45 1.15.68 1.8.68s1.3-.23 1.8-.68"
              stroke="#a5f3fc"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="ai-launcher-status-dot absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 animate-pulse"
            aria-hidden="true"
          />
          {!drag.isDragging && (
            <span
              className={`ai-launcher-tooltip hidden sm:inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap pointer-events-none absolute top-1/2 -translate-y-1/2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 ${
                drag.corner === 'top-left' || drag.corner === 'bottom-left'
                  ? 'left-full ml-3 -translate-x-1 group-hover:translate-x-0 group-focus-visible:translate-x-0'
                  : 'right-full mr-3 translate-x-1 group-hover:translate-x-0 group-focus-visible:translate-x-0'
              }`}
              aria-hidden="true"
            >
              UpToSkills AI
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-label="UpToSkills AI Assistant"
          onPointerDown={recordInteraction}
          onClick={recordInteraction}
          onKeyDown={recordInteraction}
          onWheel={recordInteraction}
          onTouchMove={recordInteraction}
          onFocusCapture={recordInteraction}
          onBlur={handleDialogBlur}
          className={`ai-assistant-dialog w-[min(92vw,calc(100vw-1rem))] sm:w-[min(82vw,64rem)] max-w-[calc(100vw-1rem)] h-[min(76dvh,calc(100dvh-1rem))] sm:h-[min(82dvh,calc(100dvh-1rem))] rounded-2xl flex flex-col overflow-hidden transition-[background-color,border-color,box-shadow] duration-200 ${
            isActive
              ? 'bg-[#111827] border border-gray-800 shadow-2xl'
              : 'ai-assistant-glass border'
          }`}
        >
          <div
            onPointerDown={(event) => {
              if (event.target instanceof Element && event.target.closest('button')) return;
              drag.startDrag(event);
            }}
            onKeyDown={(event) => {
              if (event.target instanceof Element && event.target.closest('button')) return;
              drag.handleKeyDown(event);
            }}
            onDragStart={(event) => event.preventDefault()}
            className={`ai-assistant-header p-3.5 sm:p-4 flex items-center justify-between gap-2 border-b select-none ${
              isMobile
                ? ''
                : drag.isDragging
                  ? 'cursor-grabbing active:cursor-grabbing touch-none'
                  : 'cursor-grab active:cursor-grabbing touch-none'
            } ${
              isActive
                ? 'bg-gradient-to-r from-[#1e1b4b] via-[#172554] to-[#0f172a] border-gray-800'
                : 'ai-assistant-glass-header'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => {
                  recordInteraction();
                  setShowHistory(prev => !prev);
                }}
                aria-expanded={showHistory}
                aria-label={showHistory ? 'Collapse chat sidebar' : 'Expand chat sidebar'}
                title={showHistory ? 'Collapse sidebar' : 'Expand sidebar'}
                className={`p-2 rounded-lg transition-colors shrink-0 ${
                  showHistory
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/70'
                }`}
              >
                {showHistory ? (
                  <svg
                    viewBox="0 0 24 24"
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect width="18" height="18" x="3" y="3" rx="2" />
                    <path
                      d="M5 3h4v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
                      fill="currentColor"
                      stroke="none"
                    />
                    <path d="M9 3v18" />
                  </svg>
                ) : (
                  <PanelLeft className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <BrandLogo className="w-[92px] shrink-0 rounded" />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                  <span className="truncate">UpToSkills AI</span>
                  <span title="Grounded Platform Knowledge" className="shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  </span>
                </div>
                <div className="text-[10px] sm:text-[11px] text-gray-300 flex items-center gap-1 truncate">
                  <Cpu className="w-3 h-3 text-blue-400 shrink-0" aria-hidden="true" />
                  <span className="truncate">{providerStatus.providerName} · {providerStatus.model}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  recordInteraction();
                  setShowHistory(prev => !prev);
                }}
                aria-expanded={showHistory}
                aria-label="Toggle chat history"
                title="Recent chats"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  showHistory
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/70'
                }`}
              >
                <History className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">History</span>
                {sessions.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/15">
                    {sessions.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  recordInteraction();
                  if (autoSpeak) stopSpeechPlayback();
                  setAutoSpeak(prev => !prev);
                }}
                title={autoSpeak ? 'Voice replies ON (click for written only)' : 'Written replies only (click to enable voice replies)'}
                aria-label={autoSpeak ? 'Disable automatic voice replies' : 'Enable automatic voice replies'}
                className={`p-2 rounded-lg transition-colors ${
                  autoSpeak
                    ? 'text-emerald-400 bg-emerald-500/15 hover:bg-emerald-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-gray-800/70'
                }`}
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={minimizePanel}
                className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-gray-800/70 transition-colors"
                aria-label="Close AI Assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex overflow-hidden">
            <aside
              aria-label="Chat history"
              aria-hidden={!showHistory}
              className={`ai-chat-sidebar flex flex-col h-full shrink-0 overflow-hidden transition-[width,opacity] duration-200 ease-out ${
                showHistory
                  ? 'w-full md:w-64 lg:w-72 opacity-100 border-r'
                  : 'w-0 opacity-0 border-r-0 pointer-events-none invisible'
              } ${
                isActive
                  ? 'bg-[#0c1220] border-gray-800'
                  : 'ai-assistant-glass-sidebar border-white/15'
              }`}
            >
              <div className="flex flex-col h-full w-full md:w-64 lg:w-72 min-w-0">
                <div
                  className={`px-3 pt-3 pb-2.5 border-b space-y-2.5 ${
                    isActive ? 'border-gray-800' : 'border-white/15'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      tabIndex={showHistory ? 0 : -1}
                      onClick={() => {
                        handleReset();
                        if (viewport.width < 768) setShowHistory(false);
                      }}
                      className="ai-new-chat-pill flex-1 flex items-center gap-2.5 px-2.5 py-2 rounded-full text-xs font-semibold transition-colors shadow-sm bg-gray-900/70 hover:bg-gray-800/80 border border-gray-700/80 text-white"
                    >
                      <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span className="truncate">New chat</span>
                    </button>
                    <button
                      type="button"
                      tabIndex={showHistory ? 0 : -1}
                      onClick={() => setShowHistory(false)}
                      aria-label="Close chat history"
                      className="md:hidden p-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold tracking-wide text-gray-400 uppercase">Recent Chats</span>
                    <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white/10 text-gray-300">
                      {sessions.length}
                    </span>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2.5 space-y-2 overscroll-contain">
                  {sessions.length === 0 ? (
                    <div className="ai-chat-empty-state h-full min-h-[180px] flex flex-col items-center justify-center text-center px-4 py-6 rounded-xl border border-dashed border-white/15 bg-white/[0.03]">
                      <MessageSquare className="w-6 h-6 text-gray-400 mb-2" aria-hidden="true" />
                      <p className="text-xs font-semibold text-gray-200">No saved chats yet</p>
                      <p className="text-[11px] text-gray-400 mt-1">
                        Send a message to start a session. Past conversations will appear stacked here.
                      </p>
                    </div>
                  ) : (
                    <div role="list" className="flex flex-col gap-2">
                      {sessions.map(s => {
                        const selected = s.id === activeSessionId;
                        const msgCount = s.messages.filter(m => !m.id.startsWith('welcome-')).length;
                        return (
                          <div
                            key={s.id}
                            role="listitem"
                            className={`group relative flex items-stretch rounded-xl border transition-all duration-150 ${
                              selected
                                ? 'ai-history-card--active-blue border-indigo-400/50'
                                : isActive
                                  ? 'bg-gray-900/70 hover:bg-gray-800/80 border-gray-800 hover:border-gray-700'
                                  : 'ai-assistant-glass-card border-white/15 hover:border-white/30'
                            }`}
                          >
                            <button
                              type="button"
                              tabIndex={showHistory ? 0 : -1}
                              onClick={() => {
                                handleSelectSession(s.id);
                                if (viewport.width < 768) setShowHistory(false);
                              }}
                              aria-current={selected ? 'true' : undefined}
                              className="flex-1 min-w-0 text-left px-3 py-2.5 pr-9 focus:outline-none rounded-xl"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <MessageSquare
                                    className={`w-3.5 h-3.5 shrink-0 ${selected ? 'text-indigo-400' : 'text-gray-400'}`}
                                    aria-hidden="true"
                                  />
                                  <span className="text-xs font-semibold text-white truncate">{s.title}</span>
                                </div>
                                <span className="text-[10px] text-gray-400 shrink-0">
                                  {formatSessionTimestamp(s.updatedAt)}
                                </span>
                              </div>
                              {s.preview && (
                                <p className="mt-1 text-[11px] text-gray-300 line-clamp-2 leading-snug">{s.preview}</p>
                              )}
                              <div className="mt-1.5 flex items-center gap-2 text-[10px] text-gray-400">
                                <span>{msgCount} {msgCount === 1 ? 'msg' : 'msgs'}</span>
                                {selected && (
                                  <span className="px-1.5 py-0.5 rounded-full border font-semibold text-indigo-300 bg-indigo-500/20 border-indigo-400/30">
                                    Active
                                  </span>
                                )}
                              </div>
                            </button>
                            <button
                              type="button"
                              tabIndex={showHistory ? 0 : -1}
                              onClick={e => {
                                e.stopPropagation();
                                handleDeleteSession(s.id);
                              }}
                              aria-label={`Delete conversation ${s.title}`}
                              title="Delete conversation"
                              className="absolute right-2 top-2.5 p-1 rounded-md text-gray-400 opacity-75 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 hover:text-red-400 hover:bg-red-500/10 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </aside>

            <div className={`flex-1 min-w-0 flex flex-col min-h-0 ${showHistory ? 'hidden md:flex' : 'flex'}`}>
              <div
                ref={conversationRef}
                role="log"
                aria-live="polite"
                aria-label="Conversation messages"
                className={`flex-1 overflow-y-auto p-4 space-y-3.5 overscroll-contain ${
                  isActive ? 'bg-[#090d16]' : 'bg-transparent'
                }`}
              >
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} ai-message-in`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-3.5 sm:px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? isActive
                            ? 'bg-blue-600 text-white rounded-br-none shadow-md'
                            : 'bg-blue-600 text-white border border-blue-300/35 rounded-br-none shadow-md'
                          : isActive
                            ? 'bg-[#161f33] text-gray-100 border border-gray-800 rounded-bl-none shadow-md'
                            : 'ai-assistant-glass-card text-gray-100 border border-white/20 rounded-bl-none shadow-sm'
                      }`}
                    >
                      <SafeMarkdownRenderer
                        content={msg.revealedText ?? msg.text}
                        transparent={!isActive && msg.sender !== 'user'}
                      />

                      {msg.sender === 'assistant' && !msg.id.startsWith('welcome-') && (
                        <div
                          className={`mt-2 pt-1.5 border-t flex flex-wrap items-center justify-between gap-2 text-[10px] ${
                            isActive ? 'border-gray-800/80 text-gray-400' : 'border-white/15 text-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {msg.responseMeta?.model && <span>{msg.responseMeta.provider?.name || 'Local'} · {msg.responseMeta.model}</span>}
                            {msg.responseMeta?.usage?.totalTokens && <span>· {msg.responseMeta.usage.totalTokens} tokens</span>}
                          </div>
                          <div className="flex items-center gap-2">
                            {msg.failedPrompt && (
                              <button
                                type="button"
                                onClick={() => void submitQuery(msg.failedPrompt!)}
                                className="inline-flex items-center gap-1 text-blue-300 hover:text-blue-200"
                              >
                                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                                <span>Retry</span>
                              </button>
                            )}
                            {msg.isRevealing && (
                              <button
                                type="button"
                                onClick={() => {
                                  recordInteraction();
                                  cancelReveal(msg.id);
                                  updateSessionMessages(activeSessionIdRef.current, prev => prev.map(message =>
                                    message.id === msg.id
                                      ? { ...message, revealedText: message.fullText ?? message.text, isRevealing: false }
                                      : message
                                  ));
                                }}
                                aria-label="Show full response"
                                className="inline-flex items-center gap-1 text-blue-300 hover:text-blue-200"
                              >
                                <span>Skip</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              aria-label="Copy response text"
                              className="inline-flex items-center gap-1 text-gray-300 hover:text-white"
                            >
                              {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
                              <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                recordInteraction();
                                speakMessage(msg.id, msg.revealedText ?? msg.text);
                              }}
                              aria-label={speakingId === msg.id ? 'Stop reading aloud' : 'Read response aloud'}
                              title={speakingId === msg.id ? 'Stop reading aloud' : 'Read response aloud'}
                              className="inline-flex items-center gap-1 text-gray-300 hover:text-white"
                            >
                              <Volume2 className="w-3 h-3" aria-hidden="true" />
                              <span>{speakingId === msg.id ? 'Stop' : 'Listen'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {msg.responseMeta && msg.responseMeta.citations.length > 0 && (
                        <div
                          className={`mt-2.5 pt-2 border-t space-y-1.5 ${
                            isActive ? 'border-gray-800' : 'border-white/15'
                          }`}
                        >
                          <div className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 uppercase tracking-wider">
                            <BookOpen className="w-3 h-3" aria-hidden="true" />
                            <span>Sources:</span>
                          </div>
                          {msg.responseMeta.citations.map((c, i) => {
                            const safeHref = sanitizeHttpUrl(c.sourceUrl);
                            return (
                              <div
                                key={i}
                                className={`text-[11px] text-gray-300 p-2 rounded-lg border space-y-0.5 ${
                                  isActive
                                    ? 'bg-gray-900 border-gray-800'
                                    : 'ai-assistant-glass-card border-white/15'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-gray-100">
                                    {c.title}{c.section ? ` · ${c.section}` : ''}
                                  </span>
                                  {safeHref && (
                                    <a
                                      href={safeHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-blue-400 hover:underline flex items-center gap-0.5 shrink-0"
                                    >
                                      <span>Verify</span>
                                      <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
                                    </a>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-400 line-clamp-2">{c.excerpt}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {msg.responseMeta?.blocked && (
                        <div className="mt-1.5 text-[11px] text-amber-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Scope guardrail active</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 px-1">{msg.timestamp}</span>
                  </div>
                ))}

                {isTypingCurrent && (
                  <div
                    role="status"
                    aria-live="polite"
                    aria-label="Assistant is thinking"
                    className={`flex items-center gap-3 text-xs text-gray-200 p-3 rounded-xl w-52 border ${
                      isActive ? 'bg-gray-900 border-gray-800' : 'ai-assistant-glass-card border-white/20'
                    }`}
                  >
                    <span className="flex items-center gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 ai-thinking-dot"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400 ai-thinking-dot"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ai-thinking-dot"></span>
                    </span>
                    <span className="ai-status-shimmer rounded">Thinking…</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <div
                className={`px-3 py-2 flex items-center gap-1.5 overflow-x-auto text-[11px] border-t ${
                  isActive
                    ? 'bg-[#0d121f] border-gray-800'
                    : 'ai-assistant-glass-bar'
                }`}
              >
                {[
                  { label: 'What is UpToSkills?', prompt: 'What is UpToSkills?' },
                  { label: 'Internships', prompt: 'How do I apply for internships?' },
                  { label: 'Learning Resources', prompt: 'What learning resources and courses are available?' },
                  { label: 'Dashboard', prompt: 'How do I open the Interns OS dashboard?' }
                ].map(item => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isTypingCurrent}
                    onClick={() => void submitQuery(item.prompt)}
                    className={`px-2.5 py-1 rounded-full whitespace-nowrap transition-colors disabled:opacity-50 disabled:cursor-not-allowed border ${
                      isActive
                        ? 'bg-gray-900 text-gray-200 hover:text-white border-gray-700'
                        : 'ai-assistant-glass-card text-gray-100 border-white/20'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSend}
                className={`p-3 flex items-center gap-2 border-t ${
                  isActive
                    ? 'bg-[#111827] border-gray-800'
                    : 'ai-assistant-glass-bar'
                }`}
              >
                <label htmlFor="public-ai-input" className="sr-only">Ask the UpToSkills AI Assistant</label>
                <input
                  id="public-ai-input"
                  ref={inputRef}
                  type="text"
                  maxLength={4000}
                  value={input}
                  onFocus={activateTheme}
                  onPointerDown={activateTheme}
                  onClick={activateTheme}
                  onChange={e => {
                    activateTheme();
                    setInput(e.target.value);
                  }}
                  disabled={isTypingCurrent}
                  placeholder={isListening ? 'Listening... speak now' : 'Ask about UpToSkills internships, tools, or platform operations...'}
                  className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-xs sm:text-sm text-white focus:outline-none disabled:opacity-50 ${
                    isListening
                      ? 'bg-gray-900 border-red-500/80 ring-1 ring-red-500/40 placeholder-gray-400'
                      : isActive
                        ? 'bg-gray-900 border-gray-700 focus:border-blue-500 placeholder-gray-400'
                        : 'ai-assistant-glass-input placeholder-gray-300/80 focus:border-blue-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={isListening ? stopListening : startListening}
                  disabled={isTypingCurrent}
                  className={`p-2 rounded-full transition-colors shrink-0 ${
                    isListening
                      ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 animate-pulse'
                      : 'text-gray-300 hover:text-white hover:bg-gray-800/70'
                  }`}
                  title={isListening ? 'Turn off microphone' : 'Turn on microphone'}
                  aria-label={isListening ? 'Turn off microphone' : 'Turn on microphone'}
                >
                  {isListening ? <X className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>
                {isTypingCurrent ? (
                  <button
                    type="button"
                    onClick={handleStop}
                    className="p-2 sm:p-2.5 rounded-xl bg-red-600 text-white hover:bg-red-500 transition-colors shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
                    aria-label="Stop response generation"
                  >
                    <Square className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="p-2 sm:p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center disabled:opacity-40 disabled:hover:bg-blue-600"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </form>

              {speechError && (
                <p className={`text-xs text-red-400 px-3 pb-2 ${isActive ? 'bg-[#111827]' : 'ai-assistant-glass-bar'}`}>
                  {speechError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
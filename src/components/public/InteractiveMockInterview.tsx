import React, { useRef, useState } from 'react';
import { Mic, MicOff, Volume2, ArrowRight, RotateCcw, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '../common/Button';
import { aiProvider } from '../../services/aiProvider';

const QUESTIONS = [
  { id: 1, text: 'Tell me about yourself and your technical background.', tips: 'Focus on key projects, technologies you enjoy, and why you are excited about this role.' },
  { id: 2, text: 'What is the difference between an Array and a Linked List in memory?', tips: 'Discuss contiguous memory allocation, cache locality, and insertion time complexities.' },
  { id: 3, text: 'Describe a challenging bug you encountered and how you debugged it.', tips: 'Use the STAR method: Situation, Task, Action, and Resolution.' },
  { id: 4, text: 'How do database indexes improve query performance, and what are their trade-offs?', tips: 'Mention B-trees, read vs write performance trade-offs, and storage overhead.' },
  { id: 5, text: 'Why do you want to work in data engineering and cloud architectures?', tips: 'Highlight scalability, data-driven decision making, and real-time streaming.' }
];

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const InteractiveMockInterview: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const q = QUESTIONS[currentIdx];
  const progressPct = Math.round(((currentIdx + 1) / QUESTIONS.length) * 100);

  const stopSpeechRecognition = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already-stopped recognition errors.
    }
    recognitionRef.current = null;
    setIsRecording(false);
  };

  const toggleRecording = () => {
    setVoiceError('');
    if (isRecording) {
      stopSpeechRecognition();
      return;
    }

    const win = typeof window !== 'undefined' ? (window as any) : null;
    const SpeechRec = win?.SpeechRecognition || win?.webkitSpeechRecognition;
    if (!SpeechRec) {
      setVoiceError('Browser Speech Recognition is unavailable in this browser. Type your interview answer below to practice and evaluate it.');
      return;
    }

    try {
      const recognition = new SpeechRec() as SpeechRecognitionLike;
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.onresult = (event: any) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0].transcript + ' ';
        }
        setTranscript(combined.trim());
      };
      recognition.onerror = () => {
        setVoiceError('Microphone capture was interrupted or denied. You can edit your response directly in the text area.');
        setIsRecording(false);
      };
      recognition.onend = () => {
        setIsRecording(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
    } catch {
      setVoiceError('Could not start microphone transcription. Please type your response below.');
      setIsRecording(false);
    }
  };

  const evaluateAnswer = async () => {
    const cleanAnswer = transcript.trim();
    if (!cleanAnswer || evaluating) return;
    stopSpeechRecognition();
    setEvaluating(true);
    setFeedback(null);

    const aiReply = await aiProvider.chat({
      assistant: 'public',
      messages: [
        {
          role: 'user',
          content: `Evaluate this practice interview answer concisely with strengths, one improvement tip, and a 0-100 clarity note.\nQuestion: ${q.text}\nCandidate Answer: ${cleanAnswer}`
        }
      ],
      evidence: [
        {
          title: 'UpToSkills AI Mock Interview Rubric',
          excerpt: `Interview prompt: "${q.text}". Key guidance: ${q.tips}`,
          sourceUrl: 'https://uptoskills.com'
        }
      ]
    });

    setEvaluating(false);
    if (aiReply?.text) {
      setFeedback(`${aiReply.text}\n\n— Evaluated by ${aiReply.provider.name} (${aiReply.model})`);
      return;
    }

    const wordCount = cleanAnswer.split(/\s+/).filter(Boolean).length;
    setFeedback(
      `Offline self-review checklist (AI gateway unavailable): Your response contains ${wordCount} words. Compare it against the prompt hint: "${q.tips}". When the backend AI gateway is configured, live LLM scoring is provided automatically.`
    );
  };

  const nextQuestion = () => {
    stopSpeechRecognition();
    if (currentIdx < QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setTranscript('');
      setFeedback(null);
      setVoiceError('');
    } else {
      setFeedback('Practice session complete across all 5 prompts. Review your answers or restart to practice another round.');
    }
  };

  const resetInterview = () => {
    stopSpeechRecognition();
    setCurrentIdx(0);
    setTranscript('');
    setFeedback(null);
    setVoiceError('');
  };

  return (
    <div className="rounded-2xl bg-[#1f2937] border border-gray-700 p-6 md:p-8 shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-400'}`}></span>
            <span className={`text-xs uppercase font-extrabold tracking-wider ${isRecording ? 'text-red-400' : 'text-blue-400'}`}>
              {isRecording ? 'REC · Capturing Voice' : 'Practice Session'}
            </span>
          </div>
          <span className="text-xs text-gray-400">|</span>
          <span className="text-xs font-semibold text-gray-300">
            Question {currentIdx + 1} of {QUESTIONS.length}
          </span>
        </div>
        <div className="text-xs font-bold text-orange-400">{progressPct}% Complete</div>
      </div>

      <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden my-4" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 h-full transition-all duration-300" style={{ width: `${progressPct}%` }}></div>
      </div>

      <div className="space-y-4 my-6">
        <div className="flex items-start gap-3 bg-gray-900/60 p-4 rounded-xl border border-gray-800">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-md">
            <Volume2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-blue-400">AI Interviewer</div>
            <p className="text-base md:text-lg font-semibold text-white mt-1">
              &ldquo;{q.text}&rdquo;
            </p>
            <p className="text-xs text-gray-400 mt-2">
              Hint: {q.tips}
            </p>
          </div>
        </div>

        <div className="bg-gray-900/40 p-4 rounded-xl border border-gray-800 space-y-3">
          <div className="text-xs font-semibold text-gray-300 flex items-center justify-between">
            <label htmlFor="mock-interview-response">Your Response (voice dictation or typed)</label>
            {isRecording && <span className="text-red-400 animate-pulse text-[11px] font-bold">Microphone Active</span>}
          </div>

          <textarea
            id="mock-interview-response"
            rows={4}
            value={transcript}
            onChange={e => setTranscript(e.target.value)}
            placeholder="Type your structured answer here or use Record Voice if your browser supports speech dictation..."
            className="w-full px-3 py-2.5 rounded-lg bg-gray-950 border border-gray-700 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-y"
          />

          {voiceError && (
            <div role="status" className="p-2.5 bg-amber-950/50 border border-amber-700/60 rounded-lg text-xs text-amber-200 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{voiceError}</span>
            </div>
          )}

          {feedback && (
            <div role="status" className="p-3 bg-emerald-950/50 border border-emerald-700/60 rounded-lg text-xs text-emerald-200 flex items-start gap-2 whitespace-pre-line">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>{feedback}</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-700">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={isRecording ? 'primary-orange' : 'outline-teal'}
            size="sm"
            onClick={toggleRecording}
            leftIcon={isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          >
            {isRecording ? 'Stop Voice Capture' : 'Record Voice'}
          </Button>

          <Button
            type="button"
            variant="dark"
            size="sm"
            disabled={!transcript.trim() || evaluating}
            onClick={() => void evaluateAnswer()}
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-orange-400" />}
          >
            {evaluating ? 'Evaluating...' : 'Evaluate Answer'}
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {currentIdx === QUESTIONS.length - 1 && feedback ? (
            <Button type="button" variant="dark" size="sm" onClick={resetInterview} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
              Restart Practice
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary-blue"
              size="sm"
              onClick={nextQuestion}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {currentIdx === QUESTIONS.length - 1 ? 'Finish Practice' : 'Next Question'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

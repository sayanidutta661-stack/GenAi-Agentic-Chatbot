import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react';
import { Button } from '../common/Button';

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "What is 2 + 2?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 1,
    explanation: "Basic arithmetic: 2 + 2 = 4."
  },
  {
    id: 2,
    question: "Which of the following data structures operates on a First-In, First-Out (FIFO) basis?",
    options: ["Stack", "Queue", "Binary Tree", "Hash Map"],
    correctAnswer: 1,
    explanation: "A Queue processes elements in the order they arrive (FIFO)."
  },
  {
    id: 3,
    question: "What is the primary SQL command used to combine rows from two or more tables based on a related column?",
    options: ["GROUP BY", "ORDER BY", "JOIN", "HAVING"],
    correctAnswer: 2,
    explanation: "SQL JOIN (INNER, LEFT, RIGHT, FULL) merges related data rows."
  },
  {
    id: 4,
    question: "In Python, which built-in function returns the length of a list, string, or dictionary?",
    options: ["size()", "count()", "length()", "len()"],
    correctAnswer: 3,
    explanation: "The len() function returns item count for all standard sequence types."
  },
  {
    id: 5,
    question: "What HTTP status code indicates a successful resource creation in a REST API?",
    options: ["200 OK", "201 Created", "204 No Content", "301 Moved Permanently"],
    correctAnswer: 1,
    explanation: "201 Created signals that a new record was successfully committed."
  }
];

export const InteractiveAssessment: React.FC = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const q = QUIZ_QUESTIONS[currentIdx];
  const progressPct = Math.round(((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100);

  const handleSelectOption = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === q.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setQuizFinished(true);
    }
  };

  const handleReset = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuizFinished(false);
  };

  return (
    <div className="rounded-2xl bg-[#1f2937] border border-gray-700 p-6 md:p-8 shadow-xl">
      {/* Quiz Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs uppercase font-extrabold text-emerald-400 tracking-wider">Active Assessment</span>
          </div>
          <span className="text-xs text-gray-400">|</span>
          <span className="text-xs font-semibold text-gray-300">
            Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}
          </span>
        </div>
        <div className="text-xs font-bold text-blue-400">{progressPct}% Completed</div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-800 h-1.5 rounded-full overflow-hidden my-4">
        <div className="bg-gradient-to-r from-blue-500 to-teal-400 h-full transition-all duration-300" style={{ width: `${progressPct}%` }}></div>
      </div>

      {quizFinished ? (
        <div className="text-center py-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-blue-600/30 border border-blue-500 flex items-center justify-center text-blue-400 mx-auto text-2xl font-bold">
            {score}/{QUIZ_QUESTIONS.length}
          </div>
          <h3 className="text-2xl font-extrabold text-white">Assessment Completed!</h3>
          <p className="text-sm text-gray-300 max-w-md mx-auto">
            You scored {score} out of {QUIZ_QUESTIONS.length} ({Math.round((score / QUIZ_QUESTIONS.length) * 100)}%). This score qualifies you for verified interview shortlists.
          </p>
          <Button variant="primary-blue" size="sm" onClick={handleReset} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Try Assessment Again
          </Button>
        </div>
      ) : (
        <div className="my-6 space-y-4">
          <div className="text-xs font-bold uppercase text-gray-400">Multiple Choice · Select one answer</div>
          <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
            {q.question}
          </h3>

          <div className="space-y-2.5 pt-2">
            {q.options.map((opt, idx) => {
              let optStyle = 'bg-gray-800/80 border-gray-700 text-gray-200 hover:bg-gray-700/80 hover:border-gray-600';
              if (isAnswered) {
                if (idx === q.correctAnswer) {
                  optStyle = 'bg-emerald-950/80 border-emerald-600 text-emerald-300';
                } else if (idx === selectedOption) {
                  optStyle = 'bg-red-950/80 border-red-600 text-red-300';
                } else {
                  optStyle = 'opacity-40 bg-gray-900 border-gray-800 text-gray-400';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  disabled={isAnswered}
                  className={`w-full text-left p-3.5 rounded-xl border font-medium text-sm transition-all flex items-center justify-between ${optStyle}`}
                >
                  <span>{opt}</span>
                  {isAnswered && idx === q.correctAnswer && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  {isAnswered && idx === selectedOption && idx !== q.correctAnswer && <XCircle className="w-4 h-4 text-red-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-3 bg-gray-900/80 border border-gray-700/80 rounded-xl text-xs text-gray-300 mt-3">
              <span className="font-bold text-blue-400">Explanation:</span> {q.explanation}
            </div>
          )}
        </div>
      )}

      {/* Footer controls */}
      {!quizFinished && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <div className="text-xs text-gray-400">
            Current Score: <span className="font-bold text-white">{score}</span>
          </div>

          <Button
            variant="primary-blue"
            size="sm"
            onClick={handleNext}
            disabled={!isAnswered}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            {currentIdx === QUIZ_QUESTIONS.length - 1 ? 'View Results' : 'Next Question'}
          </Button>
        </div>
      )}
    </div>
  );
};

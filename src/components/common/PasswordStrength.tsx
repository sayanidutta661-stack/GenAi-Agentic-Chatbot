import React from 'react';

export interface PasswordStrengthResult {
  score: number; // 0-4
  label: string;
  color: string;
  requirements: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
}

export const evaluatePasswordStrength = (password: string): PasswordStrengthResult => {
  const requirements = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password)
  };

  let score = 0;
  if (password.length >= 6) score += 1;
  if (requirements.minLength) score += 1;
  if (requirements.hasUpper && requirements.hasLower) score += 1;
  if (requirements.hasNumber) score += 1;
  if (requirements.hasSpecial) score += 1;
  score = Math.min(4, score);

  const labels = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];

  return {
    score,
    label: password ? labels[score] : 'Enter a password',
    color: password ? colors[score] : 'bg-gray-700',
    requirements
  };
};

interface PasswordStrengthProps {
  password: string;
  showRequirements?: boolean;
  className?: string;
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password, showRequirements = true, className = '' }) => {
  const result = evaluatePasswordStrength(password);
  const percent = (result.score / 4) * 100;

  return (
    <div className={`space-y-2 ${className}`} aria-live="polite">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-gray-400">Password strength</span>
        <span className={`font-semibold ${
          result.score >= 4 ? 'text-emerald-400' :
          result.score >= 3 ? 'text-blue-400' :
          result.score >= 2 ? 'text-amber-400' :
          'text-red-400'
        }`}>{result.label}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-gray-800 overflow-hidden" role="progressbar" aria-valuenow={result.score} aria-valuemin={0} aria-valuemax={4} aria-label="Password strength">
        <div className={`h-full ${result.color} transition-all duration-300`} style={{ width: `${percent}%` }} />
      </div>
      {showRequirements && (
        <ul className="grid grid-cols-2 gap-1 text-[10px] text-gray-400">
          <li className={result.requirements.minLength ? 'text-emerald-400' : ''}>• At least 8 characters</li>
          <li className={result.requirements.hasUpper ? 'text-emerald-400' : ''}>• Uppercase letter</li>
          <li className={result.requirements.hasLower ? 'text-emerald-400' : ''}>• Lowercase letter</li>
          <li className={result.requirements.hasNumber ? 'text-emerald-400' : ''}>• Number</li>
          <li className={result.requirements.hasSpecial ? 'text-emerald-400' : ''}>• Special character</li>
        </ul>
      )}
    </div>
  );
};

export default PasswordStrength;
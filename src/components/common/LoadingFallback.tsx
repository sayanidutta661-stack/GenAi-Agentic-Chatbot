import React from 'react';

/**
 * Centered, accessible loading fallback for React.lazy code splitting
 */
export const LoadingFallback: React.FC<{ label?: string }> = ({ label = 'Loading page...' }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-full border-4 border-gray-700/60 border-t-orange-500 animate-spin" />
        <div className="absolute w-6 h-6 rounded-full border-2 border-transparent border-b-blue-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
      </div>
      <p className="text-sm font-semibold text-gray-300 tracking-wide">{label}</p>
      <span className="sr-only">Please wait while the page loads</span>
    </div>
  );
};

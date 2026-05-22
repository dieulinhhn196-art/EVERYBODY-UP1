/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Volume2, Sparkles, Smile, ArrowRight } from 'lucide-react';

interface SplashProps {
  onStart: () => void;
}

export default function Splash({ onStart }: SplashProps) {
  const playWelcomeSound = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Welcome to Everybody Up English!");
      utterance.rate = 0.85; // Slow down slightly for children's ears
      utterance.pitch = 1.3;  // Cheerful higher pitch
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  React.useEffect(() => {
    // Play a friendly greeting after mount
    const timer = setTimeout(() => {
      playWelcomeSound();
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-between min-h-[85vh] p-6 text-center">
      {/* Decorative kids elements */}
      <div className="w-full flex justify-between px-4 pt-2">
        <span className="text-3xl animate-bounce">🎈</span>
        <span className="text-3xl animate-pulse">⭐</span>
        <span className="text-3xl animate-bounce delay-100">🌈</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-sm">
        {/* Playful Circle Logo */}
        <div className="relative mb-6">
          <div className="w-32 h-32 rounded-full bg-yellow-100 border-4 border-yellow-300 flex items-center justify-center shadow-md animate-pulse">
            <span className="text-6xl select-none">🎉</span>
          </div>
          <button
            onClick={playWelcomeSound}
            id="btn_splash_volume"
            className="absolute bottom-0 right-0 p-3 rounded-full bg-sky-400 text-white shadow-lg border-2 border-white hover:bg-sky-500 scale-110 active:scale-95 transition-transform"
            title="Hear Welcome"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {/* Playful Title with Fredoka Display */}
        <h1 className="text-4xl md:text-5xl font-display font-bold text-sky-600 tracking-wide leading-tight mb-2">
          Everybody Up!
        </h1>
        <p className="text-xl font-display font-medium text-amber-500 bg-amber-50 px-4 py-1.5 rounded-full border border-amber-100 inline-block mb-4">
          Level 1 Vocabulary
        </p>

        <p className="text-sm font-medium text-slate-500 px-6 leading-relaxed mb-6">
          Learn English words naturally through cards, listening games, matching puzzles, and stars!
        </p>
        
        {/* Child level indicator flag */}
        <div className="flex items-center gap-1.5 bg-rose-50 text-rose-500 border border-rose-100 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
          <Smile className="w-4 h-4" />
          For Ages 6 - 7
        </div>
      </div>

      {/* Primary Fun Button */}
      <div className="w-full max-w-xs pb-4">
        <button
          onClick={() => {
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
            onStart();
          }}
          id="btn_splash_start"
          className="w-full py-4 px-6 font-display font-bold text-xl text-white bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl shadow-xl hover:from-emerald-500 hover:to-teal-600 transition-all transform hover:-translate-y-1 active:translate-y-0 active:scale-95 flex items-center justify-center gap-2 border-b-4 border-teal-700"
        >
          Let's Play! <span className="text-2xl font-normal">🚀</span>
        </button>
        <span className="text-xs text-slate-400 font-medium block mt-2">
          Nhấn để bắt đầu cùng bé học tiếng Anh
        </span>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BADGES } from '../vocabularyData';
import { UserProgress, Badge } from '../types';
import { Award, Lock, Sparkles, Smile, Volume2 } from 'lucide-react';

interface RewardSectionProps {
  progress: UserProgress;
}

export default function RewardSection({ progress }: RewardSectionProps) {
  const currentStars = progress.totalStars;

  const playBadgeSound = (badge: Badge) => {
    const isUnlocked = currentStars >= badge.unlockedAtStars;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      let phrase = '';
      if (isUnlocked) {
        phrase = `Great! You unlocked the "${badge.title}" badge by collecting ${badge.unlockedAtStars} stars!`;
      } else {
        phrase = `Keep practicing to collect ${badge.unlockedAtStars - currentStars} more stars to open the "${badge.title}" badge!`;
      }
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.rate = 0.85;
      utterance.pitch = 1.3;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="pb-24 pt-4 px-4">
      {/* Top Stars Chest Display */}
      <div className="bg-gradient-to-br from-amber-400 via-yellow-300 to-orange-400 rounded-3xl p-5 mb-6 text-white text-center shadow-xl border-b-4 border-amber-600 relative overflow-hidden">
        {/* Animated bubbles background */}
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-white/10 rounded-full select-none" />
        <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full select-none" />

        <span className="text-6x select-none text-7xl inline-block mb-2 animate-bounce">
          🏆
        </span>
        <h2 className="text-3xl font-display font-black leading-tight text-amber-950">
          My rewards chest
        </h2>
        <p className="text-xs font-semibold text-yellow-950 uppercase tracking-widest -mt-0.5 mb-4">
          Hộp quà ngôi sao của bé
        </p>

        {/* Stars count */}
        <div className="bg-white/30 backdrop-blur-md rounded-full py-2.5 px-6 inline-flex items-center gap-2.5 shadow-md border border-white/20 select-none">
          <span className="text-2xl">⭐</span>
          <span className="text-2xl font-display font-black tracking-wide text-amber-950">
            {progress.totalStars} Stars collected
          </span>
        </div>
      </div>

      {/* Badges shelves */}
      <div className="mb-4">
        <h3 className="text-xl font-display font-bold text-slate-800 flex items-center gap-1.5 leading-none">
          🏅 Special Badges <span className="text-sm font-normal text-slate-400 font-sans tracking-wide">(Huy chương học tập)</span>
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Tap each ribbon to hear how you can collect it!
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {BADGES.map((badge) => {
          const isUnlocked = currentStars >= badge.unlockedAtStars;

          return (
            <div
              key={badge.id}
              onClick={() => playBadgeSound(badge)}
              id={`badge_card_${badge.id}`}
              className={`rounded-3xl border-2 p-4.5 text-center flex flex-col justify-between transition-all cursor-pointer relative shadow-sm ${
                isUnlocked
                  ? 'bg-white border-yellow-200 hover:scale-103 hover:shadow-md'
                  : 'bg-slate-50 border-slate-200/60 grayscale opacity-75'
              }`}
            >
              {isUnlocked && (
                <span className="absolute top-2 right-2 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
                </span>
              )}

              {/* Graphic Representation */}
              <div className="flex flex-col items-center mb-2">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-4xl shadow-sm mb-3 select-none ${
                    isUnlocked ? 'bg-yellow-105 border border-yellow-100 animate-pulse' : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-slate-400" />}
                </div>

                <h4 className={`text-sm font-display font-bold leading-snug ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>
                  {badge.title}
                </h4>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-none">
                  {badge.description}
                </p>
              </div>

              {/* Status flag */}
              <div className="mt-3.5">
                {isUnlocked ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-600 border border-emerald-100 py-1 px-2.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                    🎉 Opened!
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-slate-200 text-slate-600 py-1 px-2.5 rounded-full text-[8.5px] font-bold uppercase tracking-wider">
                    ★ Goal: {badge.unlockedAtStars} stars
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

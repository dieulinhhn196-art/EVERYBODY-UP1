/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen, Star, Trophy, ArrowRight, PlayCircle } from 'lucide-react';
import { Topic, TopicId, UserProgress } from '../types';
import { TOPICS } from '../vocabularyData';

interface TopicSelectionProps {
  progress: UserProgress;
  onSelectTopic: (topicId: TopicId, mode: 'learn' | 'practice' | 'quiz') => void;
}

export default function TopicSelection({ progress, onSelectTopic }: TopicSelectionProps) {
  // Let the user know they are doing amazing!
  const getMotivationalMessage = () => {
    const stars = progress.totalStars;
    if (stars === 0) return "Choose a topic to begin your adventure! 🌟";
    if (stars < 10) return "You are doing great! Keep collecting stars! 🚀";
    if (stars < 25) return "Fantastic learning! You are becoming a wizard! 🧙‍♂️";
    return "Wow! You are an English vocabulary master! 🏆";
  };

  return (
    <div className="pb-24 pt-4 px-4">
      {/* Top Welcome Panel */}
      <div className="bg-gradient-to-br from-indigo-50 via-sky-50 to-emerald-50 rounded-3xl p-5 mb-6 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute right-2 top-2 text-5xl opacity-25 select-none pointer-events-none animate-pulse">
          🎯
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-800 leading-tight">
          Hi Kiddo! 👋
        </h2>
        <p className="text-xs font-semibold text-sky-500 uppercase tracking-widest mt-0.5">
          Level 1 Adventure
        </p>
        
        {/* Sparkly Progress Board */}
        <div className="flex items-center justify-between mt-4 bg-white/80 backdrop-blur-sm p-3 rounded-2xl border border-white shadow-sm">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600 animate-spin-slow">
              ⭐
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">My Stars</p>
              <p className="text-xl font-display font-black text-slate-800 leading-none">{progress.totalStars}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              🦁
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Streak</p>
              <p className="text-xl font-display font-black text-slate-800 leading-none">{progress.streakDays} Day</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
              🏅
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Badges</p>
              <p className="text-xl font-display font-black text-slate-800 leading-none">{progress.unlockedBadges.length}</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 italic mt-3 font-medium">
          {getMotivationalMessage()}
        </p>
      </div>

      {/* Screen Title */}
      <div className="mb-4">
        <h3 className="text-xl font-display font-bold text-slate-800 leading-tight flex items-center gap-2">
          📖 Choose a Topic <span className="text-sm font-normal text-slate-400">(Chọn chủ đề)</span>
        </h3>
        <p className="text-xs text-slate-400">Tap below to read, listen, and play games!</p>
      </div>

      {/* Topic Cards Shelf */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {TOPICS.map((topic) => {
          const topicProg = progress.topicProgress[topic.id];
          const hasStars = topicProg?.starsEarned > 0;
          const starsEarned = topicProg?.starsEarned || 0;
          const completed = topicProg?.completed || false;

          return (
            <div
              key={topic.id}
              id={`topic_card_${topic.id}`}
              className={`rounded-3xl border-2 p-4 transition-all hover:shadow-md ${topic.color} flex flex-col justify-between`}
            >
              {/* Header inside topic */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {/* Topic Bubble Icon */}
                  <span className="text-4xl bg-white p-2.5 rounded-2xl shadow-sm border border-black/5 select-none">
                    {topic.icon}
                  </span>
                  <div>
                    <h4 className="text-lg font-display font-bold text-slate-800 leading-snug">
                      {topic.name}
                    </h4>
                    <p className="text-xs text-slate-500 font-medium -mt-0.5">
                      {topic.nameVietnamese}
                    </p>
                  </div>
                </div>

                {/* Stars earned badges */}
                <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm py-1 px-2.5 rounded-full shadow-sm text-xs border border-white/50 text-amber-500 font-display font-bold">
                  ★ <span className="text-slate-800 font-sans font-black">{starsEarned}</span>
                </div>
              </div>

              {/* Progress summary bar */}
              <div className="mt-3 flex items-center justify-between gap-2.5">
                <div className="flex-1 bg-white/55 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (starsEarned / 10) * 100)}%` }}
                  />
                </div>
                <span className="text-[10px] text-slate-500 font-bold whitespace-nowrap">
                  {starsEarned >= 10 ? '⭐ Completed!' : `${starsEarned}/10 Stars`}
                </span>
              </div>

              {/* Action grid (Learn & Play) */}
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {/* Learn button */}
                <button
                  onClick={() => onSelectTopic(topic.id, 'learn')}
                  id={`btn_learn_${topic.id}`}
                  className="py-3 px-4 rounded-xl font-display font-bold text-[13px] bg-white border border-slate-200 text-slate-700 shadow-sm hover:bg-slate-50 active:scale-95 transition-all flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-4 h-4 text-sky-400" />
                  Learn Words
                </button>

                {/* Play button */}
                <button
                  onClick={() => onSelectTopic(topic.id, 'practice')}
                  id={`btn_play_${topic.id}`}
                  className={`py-3 px-4 rounded-xl font-display font-bold text-[13px] ${topic.accentColor} shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1.5`}
                >
                  <PlayCircle className="w-4 h-4" />
                  Play Games
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

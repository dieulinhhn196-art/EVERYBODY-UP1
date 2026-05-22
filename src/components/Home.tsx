/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Gamepad2, 
  Volume2, 
  Award, 
  Zap, 
  Trophy, 
  X, 
  ChevronRight, 
  CheckCircle2, 
  Sparkles, 
  Star, 
  GraduationCap, 
  Smile, 
  Heart 
} from 'lucide-react';
import { Topic, TopicId, UserProgress } from '../types';
import { TOPICS } from '../vocabularyData';

interface HomeProps {
  progress: UserProgress;
  onSelectCategory: (
    category: 'learn' | 'games' | 'listening' | 'quiz' | 'rewards',
    topicId?: TopicId
  ) => void;
}

const BUDDIES = [
  { emoji: '🦊', name: 'Felix', color: 'hover:bg-orange-100 ring-orange-200' },
  { emoji: '🦁', name: 'Leo', color: 'hover:bg-amber-100 ring-amber-200' },
  { emoji: '🐼', name: 'Pip', color: 'hover:bg-slate-100 ring-slate-300' },
  { emoji: '🦄', name: 'Luna', color: 'hover:bg-purple-100 ring-purple-200' },
  { emoji: '🐯', name: 'Tiggy', color: 'hover:bg-yellow-100 ring-yellow-200' },
  { emoji: '🐰', name: 'Robby', color: 'hover:bg-pink-100 ring-pink-200' },
];

export default function Home({ progress, onSelectCategory }: HomeProps) {
  // Read and write the kid's chosen mascot buddy to localStorage
  const [buddiesOpen, setBuddiesOpen] = useState(false);
  const [buddy, setBuddy] = useState(() => {
    return localStorage.getItem('everybody_up_kid_buddy') || '🦊';
  });

  // Modal selector for direct-unit quick actions
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId | null>(null);

  // Motivational greetings depending on time 
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Chèo buổi sáng, người bạn nhỏ! ☀️';
    if (hours < 18) return 'Chúc buổi chiều vui vẻ, nhà thám hiểm! 🌤️';
    return 'Chào buổi tối tốt lành, ngôi sao nhỏ! 🌙';
  };

  const getGreetingEnglish = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning, Little Buddy!';
    if (hours < 18) return 'Good Afternoon, Explorer!';
    return 'Good Evening, Star Cadet!';
  };

  const handleBuddySelect = (chosenBuddy: string, buddyName: string) => {
    setBuddy(chosenBuddy);
    localStorage.setItem('everybody_up_kid_buddy', chosenBuddy);
    setBuddiesOpen(false);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const sentence = `Hello! I am ${buddyName}. Let's study English words together!`;
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.rate = 0.9;
      utterance.pitch = 1.3;
      utterance.lang = 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  // Helper info about different interactive rooms 
  const categories = [
    {
      id: 'learn' as const,
      title: 'Learn Words',
      titleVN: 'Học Từ Mới',
      subtitle: 'Read, listen & record speech',
      icon: '📖',
      color: 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 text-amber-900',
      iconBg: 'bg-amber-200 shadow-amber-300/40',
      tagline: 'Get 5 ★ Stars',
    },
    {
      id: 'games' as const,
      title: 'Fun Playroom',
      titleVN: 'Trò Chơi Vui',
      subtitle: 'Matching, Bingo & Swift Race',
      icon: '🎮',
      color: 'bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-900',
      iconBg: 'bg-indigo-200 shadow-indigo-300/40',
      tagline: 'Fun puzzles',
    },
    {
      id: 'listening' as const,
      title: 'Listen Lab',
      titleVN: 'Luyện Nghe',
      subtitle: 'Listen and choose correctly',
      icon: '👂',
      color: 'bg-gradient-to-br from-sky-50 to-sky-100 border-sky-200 text-sky-900',
      iconBg: 'bg-sky-200 shadow-sky-300/40',
      tagline: 'Sound Quiz',
    },
    {
      id: 'quiz' as const,
      title: 'Star Quest',
      titleVN: 'Kiểm Tra',
      subtitle: 'Challenge your amazing skills',
      icon: '✍️',
      color: 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-900',
      iconBg: 'bg-emerald-200 shadow-emerald-300/40',
      tagline: 'Big Challenge',
    },
  ];

  // Map of unit backgrounds & text accents for beautiful visuals
  const unitVisualMap: Record<TopicId, { bgGradient: string; badgeColor: string; accentColor: string; bgDotted: string }> = {
    unit1: {
      bgGradient: 'from-sky-100 to-sky-50 border-sky-200 hover:shadow-sky-100',
      badgeColor: 'bg-sky-500 text-white',
      accentColor: 'text-sky-600',
      bgDotted: 'bg-[radial-gradient(#0ea5e9_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit2: {
      bgGradient: 'from-rose-100 to-rose-50 border-rose-200 hover:shadow-rose-100',
      badgeColor: 'bg-rose-500 text-white',
      accentColor: 'text-rose-600',
      bgDotted: 'bg-[radial-gradient(#f43f5e_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit3: {
      bgGradient: 'from-yellow-100 to-yellow-50 border-yellow-200 hover:shadow-yellow-100',
      badgeColor: 'bg-amber-500 text-slate-900',
      accentColor: 'text-amber-600',
      bgDotted: 'bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit4: {
      bgGradient: 'from-pink-100 to-pink-50 border-pink-200 hover:shadow-pink-100',
      badgeColor: 'bg-pink-500 text-white',
      accentColor: 'text-pink-600',
      bgDotted: 'bg-[radial-gradient(#ec4899_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit5: {
      bgGradient: 'from-teal-100 to-teal-50 border-teal-200 hover:shadow-teal-100',
      badgeColor: 'bg-teal-500 text-white',
      accentColor: 'text-teal-600',
      bgDotted: 'bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit6: {
      bgGradient: 'from-orange-100 to-orange-50 border-orange-200 hover:shadow-orange-100',
      badgeColor: 'bg-orange-500 text-white',
      accentColor: 'text-orange-600',
      bgDotted: 'bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit7: {
      bgGradient: 'from-indigo-100 to-indigo-50 border-indigo-200 hover:shadow-indigo-100',
      badgeColor: 'bg-indigo-500 text-white',
      accentColor: 'text-indigo-600',
      bgDotted: 'bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:16px_16px]',
    },
    unit8: {
      bgGradient: 'from-purple-100 to-purple-50 border-purple-200 hover:shadow-purple-100',
      badgeColor: 'bg-purple-500 text-white',
      accentColor: 'text-purple-600',
      bgDotted: 'bg-[radial-gradient(#a855f7_1px,transparent_1px)] [background-size:16px_16px]',
    },
  };

  const handleUnitPlayroomChoice = (category: 'learn' | 'games' | 'listening' | 'quiz') => {
    if (selectedTopicId) {
      onSelectCategory(category, selectedTopicId);
      setSelectedTopicId(null);
    }
  };

  return (
    <div className="pb-24 pt-4 px-4 min-h-[80vh] flex flex-col justify-between animate-fade-in relative select-none">
      
      {/* 1. TOP KID HERO BANNER & BUDDY HUB */}
      <div className="relative bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-[32px] p-5 mb-6 shadow-lg overflow-hidden border-2 border-white/20">
        {/* Playful abstract vector shapes */}
        <div className="absolute right-0 top-0 w-36 h-36 bg-gradient-to-br from-pink-400 to-amber-300 opacity-20 rounded-full blur-xl pointer-events-none" />
        <div className="absolute left-[-20px] bottom-[-20px] w-24 h-24 bg-sky-300 opacity-15 rounded-full blur-lg pointer-events-none" />

        <div className="flex items-center justify-between relative z-10">
          <div>
            {/* Friendly Greeting Bubble */}
            <span className="bg-white/15 text-yellow-300 border border-white/10 px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
              {getGreetingEnglish()}
            </span>
            <h2 className="text-xl font-display font-black tracking-wide text-white mt-2 leading-none">
              Hi Little Explorer! 👋
            </h2>
            <p className="text-[11px] text-indigo-100 mt-1 font-medium italic opacity-95">
              "{getGreeting()}"
            </p>
          </div>

          {/* Interactive Mascot Mascot Trigger */}
          <div className="relative flex flex-col items-center">
            <button
              onClick={() => setBuddiesOpen(!buddiesOpen)}
              className="w-16 h-16 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 duration-150 border-2 border-white/30 flex items-center justify-center text-4.5xl shadow-md cursor-pointer group"
              title="Change your learning buddy!"
            >
              <span className="group-hover:scale-110 group-hover:rotate-6 duration-200 select-none">
                {buddy}
              </span>
              <span className="absolute bottom-[-2px] right-[-2px] bg-sky-400 rounded-full p-0.5 border border-white text-[8px] animate-pulse">
                🔄
              </span>
            </button>
            <span className="text-[9px] font-bold text-indigo-200 mt-1 uppercase tracking-tight">Active Buddy</span>
          </div>
        </div>

        {/* 1B. BUDDIES SELECTION DROP DRAWER */}
        {buddiesOpen && (
          <div className="mt-4 p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/25 animate-scale-up">
            <p className="text-[10px] font-black text-yellow-300 uppercase tracking-widest text-center mb-2">
              🐾 Choose your study companion buddy!
            </p>
            <div className="grid grid-cols-6 gap-2">
              {BUDDIES.map((b) => (
                <button
                  key={b.name}
                  onClick={() => handleBuddySelect(b.emoji, b.name)}
                  className={`aspect-square rounded-xl bg-white/5 border border-white/10 flex flex-col items-center justify-center p-1 transition-all active:scale-90 hover:bg-white/20 hover:border-yellow-200 ${
                    buddy === b.emoji ? 'bg-yellow-400/20 shadow-inner border-yellow-300' : ''
                  }`}
                >
                  <span className="text-2xl select-none">{b.emoji}</span>
                  <span className="text-[7.5px] font-black mt-0.5 text-white/80">{b.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 1C. STATS PANEL PILLS */}
        <div className="grid grid-cols-3 gap-2.5 mt-5 pt-4.5 border-t border-white/10 relative z-10 text-center">
          <div className="bg-white/10 rounded-2xl py-1.5 px-2 border border-white/5">
            <span className="text-xl block animate-bounce" style={{ animationDuration: '4.5s' }}>🔥</span>
            <p className="text-[8px] text-indigo-200 uppercase font-black tracking-wider">Streak</p>
            <p className="text-[13px] font-display font-black text-yellow-300 leading-none mt-0.5">{progress.streakDays} Days</p>
          </div>
          <div className="bg-white/10 rounded-2xl py-1.5 px-2 border border-white/5">
            <span className="text-xl block animate-pulse text-amber-300">★</span>
            <p className="text-[8px] text-indigo-200 uppercase font-black tracking-wider">Total Stars</p>
            <p className="text-[13px] font-display font-black text-yellow-300 leading-none mt-0.5">{progress.totalStars} Stars</p>
          </div>
          <div className="bg-white/10 rounded-2xl py-1.5 px-2 border border-white/5">
            <span className="text-xl block">👑</span>
            <p className="text-[8px] text-indigo-200 uppercase font-black tracking-wider">Badges</p>
            <p className="text-[13px] font-display font-black text-yellow-300 leading-none mt-0.5">{progress.unlockedBadges.length} Earned</p>
          </div>
        </div>
      </div>

      {/* 2. BENTO-GRID STYLE CATEGORY QUICK EXPLORER */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3.5 px-1">
          <div>
            <h3 className="text-lg font-display font-black text-slate-800 leading-tight">
              ⚡ Action Game Rooms <span className="text-xs text-slate-400 font-medium font-sans">(Phòng học và chơi)</span>
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Choose a practice room to begin your challenge!</p>
          </div>
          <button 
            onClick={() => onSelectCategory('rewards')}
            className="flex items-center gap-1.5 py-1 px-3.5 bg-yellow-100 hover:bg-yellow-250 border border-yellow-200 rounded-full text-amber-800 text-[10px] font-black uppercase tracking-wider shadow-xs transition-transform active:scale-95"
          >
            <span>🏆 Rewards</span>
          </button>
        </div>

        {/* Bento Board: Columns & grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
          {/* Box 1 (LEARN: Giant leading bento block) */}
          <button
            onClick={() => onSelectCategory('learn', 'unit1')}
            id="home_bento_learn"
            className="col-span-2 md:col-span-1 relative overflow-hidden rounded-[28px] border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100/60 p-4 text-left transition-all hover:scale-[1.01] active:scale-[0.98] hover:shadow-md cursor-pointer group flex flex-col justify-between min-h-[145px] md:min-h-[180px]"
          >
            <div className="flex flex-row md:flex-col items-center md:items-start gap-4 w-full">
              <span className="text-4xl md:text-5xl bg-amber-200 py-2 px-3 md:py-3 md:px-4 rounded-xl md:rounded-2xl border border-amber-300 flex items-center justify-center w-12 h-12 md:w-16 md:h-16 shadow-md shadow-amber-300/20 group-hover:scale-105 duration-200 select-none">
                📖
              </span>
              <div>
                <span className="inline-block bg-amber-200/60 text-amber-900 text-[8px] md:text-[8.5px] px-2 py-0.5 rounded-full font-black uppercase tracking-wide border border-amber-300 transform md:-translate-y-1">
                  Step 1! 🚀
                </span>
                <h4 className="text-base md:text-lg font-display font-black text-amber-900 leading-snug mt-0.5">
                  Học Từ Mới <span className="text-xs text-amber-600 font-medium font-sans block md:inline">/ Learn Words</span>
                </h4>
              </div>
            </div>

            <p className="text-[10.5px] md:text-xs text-amber-700/80 mt-2 md:mt-3 leading-snug">Read spelling, listen & recording speech</p>
            <ChevronRight className="w-5 h-5 text-amber-500 opacity-60 md:hidden absolute right-4 top-1/2 -ml-6" />

            <span className="absolute right-[-15px] bottom-[15px] text-7xl select-none opacity-[0.03] pointer-events-none font-black font-mono hidden md:block">
              READ
            </span>
          </button>

          {/* Box 2 (GAMES: Standard box) */}
          <button
            onClick={() => onSelectCategory('games', 'unit1')}
            id="home_bento_games"
            className="rounded-[28px] border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-indigo-100/60 p-4 text-left transition-all hover:scale-[1.01] active:scale-[0.98] hover:shadow-md cursor-pointer group relative overflow-hidden flex flex-col justify-between min-h-[145px] md:min-h-[180px]"
          >
            <div className="flex flex-col h-full justify-between gap-6">
              <span className="text-4xl bg-indigo-200 p-2 rounded-xl border border-indigo-300 w-12 h-12 flex items-center justify-center shadow-lg shadow-indigo-300/15 group-hover:scale-110 duration-150 select-none">
                🎮
              </span>
              <div>
                <h4 className="text-sm md:text-base font-display font-black text-indigo-900 leading-none">
                  Trò Chơi <span className="text-[10px] md:text-xs text-indigo-500 font-sans block md:mt-1">Play Puzzles</span>
                </h4>
                <p className="text-[10px] md:text-xs text-indigo-700/80 mt-1 leading-snug">Memory card match, Bingo tiles & Swift Race!</p>
              </div>
            </div>
          </button>

          {/* Box 3 (LISTENING: Standard box) */}
          <button
            onClick={() => onSelectCategory('listening', 'unit1')}
            id="home_bento_listen"
            className="rounded-[28px] border-2 border-sky-100 bg-gradient-to-br from-sky-50 to-sky-100/60 p-4 text-left transition-all hover:scale-[1.01] active:scale-[0.98] hover:shadow-md cursor-pointer group relative overflow-hidden flex flex-col justify-between min-h-[145px] md:min-h-[180px]"
          >
            <div className="flex flex-col h-full justify-between gap-6">
              <span className="text-4xl bg-sky-200 p-2 rounded-xl border border-sky-300 w-12 h-12 flex items-center justify-center shadow-lg shadow-sky-300/15 group-hover:scale-110 duration-150 select-none">
                👂
              </span>
              <div>
                <h4 className="text-sm md:text-base font-display font-black text-sky-900 leading-none">
                  Luyện Nghe <span className="text-[10px] md:text-xs text-sky-500 font-sans block md:mt-1">Listening Lab</span>
                </h4>
                <p className="text-[10px] md:text-xs text-sky-700/80 mt-1 leading-snug">Hear audio details & tap matching graphics!</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* 3. HERO ADVENTURE LESSON TRAIL (UNIT 1 - UNIT 8!) */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 px-1 mb-3">
          <span className="text-2xl animate-bounce-short">🎈</span>
          <div>
            <h3 className="text-lg font-display font-black text-slate-800 leading-none">
              Explore Units 1 - 8 <span className="text-xs text-slate-400 font-medium font-sans">(Bản đồ bài học)</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Click any station to unlock 4 fun ways to play!</p>
          </div>
        </div>

        {/* Vertical/Horizontal Adventure Railroad List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TOPICS.map((topic, index) => {
            const topicProg = progress.topicProgress[topic.id];
            const starsEarned = topicProg?.starsEarned || 0;
            const completed = topicProg?.completed || false;
            const styleConfigs = unitVisualMap[topic.id] || {
              bgGradient: 'from-slate-100 to-slate-50 border-slate-200',
              badgeColor: 'bg-slate-500 text-white',
              accentColor: 'text-slate-600',
              bgDotted: '',
            };

            return (
              <button
                key={topic.id}
                onClick={() => setSelectedTopicId(topic.id)}
                className={`w-full text-left rounded-3xl border-2 p-4 transition-all duration-300 hover:scale-[1.01] active:scale-[0.98] hover:shadow-md cursor-pointer relative overflow-hidden bg-gradient-to-r ${styleConfigs.bgGradient}`}
              >
                {/* Decorative dots in the background */}
                <div className={`absolute inset-y-0 right-0 w-24 opacity-35 pointer-events-none ${styleConfigs.bgDotted}`} />

                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4">
                    {/* Animated Cartoon Emblem */}
                    <span className="text-4xl bg-white p-3 rounded-2xl flex items-center justify-center shadow-md border border-neutral-200/60 select-none">
                      {topic.icon}
                    </span>
                    <div>
                      {/* Badge Unit label */}
                      <span className={`inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${styleConfigs.badgeColor}`}>
                        Unit {index + 1}
                      </span>
                      <h4 className="text-base font-display font-black text-slate-800 leading-tight mt-1">
                        {topic.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-tight">
                        {topic.nameVietnamese} • <span className="font-medium text-slate-400 lowercase">{topic.vocab.length} words</span>
                      </p>
                    </div>
                  </div>

                  {/* Right hand side star score meters */}
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1 bg-white/95 py-1 px-2.5 rounded-full shadow-xs border border-white/50 text-[10.5px] font-display font-black text-slate-800 select-none">
                      <span className="text-amber-500 animate-pulse">★</span>
                      <span>{starsEarned}/10 Stars</span>
                    </div>

                    {/* Fun progress star graphics row */}
                    <div className="flex gap-0.5">
                      {[1, 2, 3].map((sIndex) => {
                        const earnedThreshold = sIndex * 3;
                        const isSilverStar = starsEarned >= earnedThreshold - 1;
                        const isGoldStar = starsEarned >= earnedThreshold;
                        return (
                          <span
                            key={sIndex}
                            className={`text-sm select-none ${
                              isGoldStar
                                ? 'text-amber-400 drop-shadow-xs animate-pulse'
                                : isSilverStar
                                ? 'text-amber-300 opacity-70'
                                : 'text-slate-200'
                            }`}
                          >
                            ★
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Direct clean visual bar detailing level completion */}
                <div className="mt-3.5 bg-neutral-200/50 rounded-full h-2 w-full overflow-hidden">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500 duration-500 transition-all shadow-xs"
                    style={{ width: `${(starsEarned / 10) * 100}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. FOOTER MOTIVATIONAL ENCOURAGEMENT CARD */}
      <div className="bg-sky-50 rounded-[32px] p-5 border border-sky-100 flex items-center justify-between gap-4 mt-8">
        <div className="flex items-center gap-3">
          <span className="text-4xl animate-bounce-short select-none">🦉</span>
          <div>
            <h4 className="text-xs font-display font-black text-sky-900 uppercase">Wise Owl Says</h4>
            <p className="text-xs font-medium text-sky-850">
              Speak English daily to gain cute custom reward medals!
            </p>
          </div>
        </div>
        <div className="text-3xl select-none animate-pulse">🎉</div>
      </div>

      {/* 5. GORGEOUS INTERACTIVE ACTION HUB MODAL OVERLAY */}
      {selectedTopicId && (() => {
        const topicObj = TOPICS.find((t) => t.id === selectedTopicId);
        if (!topicObj) return null;
        const config = unitVisualMap[selectedTopicId] || {
          bgGradient: 'from-sky-50 to-sky-100',
          badgeColor: 'bg-sky-500 text-white',
          accentColor: 'text-sky-600',
          bgDotted: '',
        };

        const topicProg = progress.topicProgress[selectedTopicId];
        const stars = topicProg?.starsEarned || 0;

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 transition-all duration-300">
            <div className="bg-white rounded-[40px] w-full max-w-sm max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border-4 border-white animate-scale-up">
              
              {/* Overlay Header */}
              <div className={`p-5 text-slate-800 border-b border-slate-100 flex items-center justify-between bg-gradient-to-br ${config.bgGradient}`}>
                <div className="flex items-center gap-3">
                  <span className="text-4xl bg-white p-2 rounded-2xl shadow-sm select-none">
                    {topicObj.icon}
                  </span>
                  <div>
                    <span className={`inline-block text-[8.5px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${config.badgeColor}`}>
                      Playroom Station
                    </span>
                    <h3 className="text-xl font-display font-black text-slate-800">
                      {topicObj.name}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                      {topicObj.nameVietnamese}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTopicId(null)}
                  className="p-1.5 rounded-full bg-white/70 hover:bg-white text-slate-500 hover:text-slate-800 transition-all active:scale-90"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Action Buttons Hub inside Modal */}
              <div className="p-5 space-y-3.5 bg-slate-50 overflow-y-auto">
                <p className="text-center text-[10px] uppercase tracking-widest font-black text-neutral-400">
                  Choose a Room to Play:
                </p>

                {/* Route 1: Learn Words */}
                <button
                  onClick={() => handleUnitPlayroomChoice('learn')}
                  className="w-full text-left p-4 rounded-3xl bg-white border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-50 active:scale-98 transition-all flex items-center justify-between gap-3 shadow-xs group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-amber-100 p-2 rounded-xl group-hover:scale-110 duration-200 select-none">📖</span>
                    <div>
                      <h4 className="text-sm font-display font-black text-amber-950">
                        Học Từ Vựng <span className="text-[10px] text-amber-600 block leading-tight">Vocabulary Read & Pronounce</span>
                      </h4>
                      <p className="text-[10px] text-amber-700 font-medium">See spelling cards, click sound and speak out loud.</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-amber-400" />
                </button>

                {/* Route 2: Fun Games */}
                <button
                  onClick={() => handleUnitPlayroomChoice('games')}
                  className="w-full text-left p-4 rounded-3xl bg-white border-2 border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 active:scale-98 transition-all flex items-center justify-between gap-3 shadow-xs group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-indigo-100 p-2 rounded-xl group-hover:scale-110 duration-200 select-none">🎮</span>
                    <div>
                      <h4 className="text-sm font-display font-black text-indigo-950">
                        Chơi Trò Chơi <span className="text-[10px] text-indigo-600 block leading-tight">Word Games Room</span>
                      </h4>
                      <p className="text-[10px] text-indigo-700 font-medium">Enjoy Memory cards, hear-stamp Bingo & Swift Racing.</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-indigo-400" />
                </button>

                {/* Route 3: Listening test */}
                <button
                  onClick={() => handleUnitPlayroomChoice('listening')}
                  className="w-full text-left p-4 rounded-3xl bg-white border-2 border-sky-200 hover:border-sky-400 hover:bg-sky-50 active:scale-98 transition-all flex items-center justify-between gap-3 shadow-xs group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-sky-100 p-2 rounded-xl group-hover:scale-110 duration-200 select-none">👂</span>
                    <div>
                      <h4 className="text-sm font-display font-black text-sky-950">
                        Luyện Nghe <span className="text-[10px] text-sky-600 block leading-tight">Audio Listening Lab</span>
                      </h4>
                      <p className="text-[10px] text-sky-700 font-medium">Listen and identify matching graphics.</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-sky-400" />
                </button>

                {/* Route 4: Star Quiz challenge */}
                <button
                  onClick={() => handleUnitPlayroomChoice('quiz')}
                  className="w-full text-left p-4 rounded-3xl bg-white border-2 border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50 active:scale-98 transition-all flex items-center justify-between gap-3 shadow-xs group"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-emerald-100 p-2 rounded-xl group-hover:scale-110 duration-200 select-none">✍️</span>
                    <div>
                      <h4 className="text-sm font-display font-black text-emerald-950">
                        Làm Bài Kiểm Tra <span className="text-[10px] text-emerald-600 block leading-tight">Mini Academy Exam</span>
                      </h4>
                      <p className="text-[10px] text-emerald-700 font-medium">Combine all rooms to lock-in your 10 stars!</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-emerald-400" />
                </button>
              </div>

              {/* Progress Summary Footer inside modal overlay */}
              <div className="bg-slate-100 border-t border-slate-200 p-4 font-display font-bold flex justify-between items-center text-xs">
                <span className="text-slate-500 uppercase tracking-wide">My Star Progress</span>
                <span className="text-amber-500 mr-2">★ {stars}/10 Stars</span>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

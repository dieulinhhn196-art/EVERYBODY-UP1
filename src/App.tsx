/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AppScreen, TopicId, UserProgress } from './types';
import { TOPICS, BADGES } from './vocabularyData';
import Splash from './components/Splash';
import Home from './components/Home';
import Navbar from './components/Navbar';
import TopicSelection from './components/TopicSelection';
import VocabularyLearn from './components/VocabularyLearn';
import Practice from './components/Practice';
import RewardSection from './components/RewardSection';
import { Star, Sparkles, Smile, Trophy, Info } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'everybody_up_vocabulary_progress_g1_v2';

export default function App() {
  // 1. Initial State Definition with Local Storage Restoration
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.topicProgress) {
          TOPICS.forEach((t) => {
            if (!parsed.topicProgress[t.id]) {
              parsed.topicProgress[t.id] = {
                completed: false,
                starsEarned: 0,
                highestScore: 0,
                wordsMastered: [],
              };
            }
          });
        }
        return parsed;
      }
    } catch {
      // Fail-safe
    }

    // Default pristine state
    const initialTopicProgress: Record<TopicId, {
      completed: boolean;
      starsEarned: number;
      highestScore: number;
      wordsMastered: string[];
    }> = {} as any;

    TOPICS.forEach((t) => {
      initialTopicProgress[t.id] = {
        completed: false,
        starsEarned: 0,
        highestScore: 0,
        wordsMastered: [],
      };
    });

    return {
      topicProgress: initialTopicProgress,
      totalStars: 0,
      unlockedBadges: [],
      lastStudyDate: new Date().toISOString().split('T')[0],
      streakDays: 1,
      timeSpentMinutes: 1,
      correctAnswersCount: 0,
      incorrectAnswersCount: 0,
    };
  });

  const [currentScreen, setCurrentScreen] = useState<AppScreen>('splash');
  const [activeTopicId, setActiveTopicId] = useState<TopicId | null>(null);
  const [practiceMode, setPracticeMode] = useState<'practice' | 'quiz'>('practice');
  const [initialExercise, setInitialExercise] = useState<any>(null);
  const [sessionMinutes, setSessionMinutes] = useState(0);

  // Synchronize state changes to local storage safely
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.warn('LocalStorage unavailable:', e);
    }
  }, [progress]);

  // Session duration timer: updates stats every 1 minute to satisfy the Parent engagement metric
  useEffect(() => {
    const timer = setInterval(() => {
      setSessionMinutes((prev) => prev + 1);
      setProgress((prev) => ({
        ...prev,
        timeSpentMinutes: prev.timeSpentMinutes + 1,
      }));
    }, 60000); // 1 minute
    return () => clearInterval(timer);
  }, []);

  // Check and update streak calculation on mount
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    if (progress.lastStudyDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      setProgress((prev) => {
        let newStreak = prev.streakDays;
        if (prev.lastStudyDate === yesterdayStr) {
          newStreak += 1; // Increment streak
        } else {
          newStreak = 1; // Reset streak
        }
        return {
          ...prev,
          lastStudyDate: today,
          streakDays: newStreak,
        };
      });
    }
  }, []);

  // 2. Action Handler Callbacks
  const handleSelectTopic = (topicId: TopicId, mode: 'learn' | 'practice' | 'quiz') => {
    setActiveTopicId(topicId);
    if (mode === 'learn') {
      setCurrentScreen('learn');
    } else {
      setPracticeMode(mode === 'quiz' ? 'quiz' : 'practice');
      setCurrentScreen('practice');
    }

    // Automatically check for unlocking the first Welcome Badge on starting any lesson
    if (!progress.unlockedBadges.includes('badge_welcome')) {
      setProgress((prev) => ({
        ...prev,
        unlockedBadges: [...prev.unlockedBadges, 'badge_welcome'],
        totalStars: prev.totalStars + 1, // Reward a small star on start
      }));
    }
  };

  const handleSelectCategory = (
    category: 'learn' | 'games' | 'listening' | 'quiz' | 'rewards',
    topicId?: TopicId
  ) => {
    // Automatically check for unlocking the first Welcome Badge on starting any activity
    if (!progress.unlockedBadges.includes('badge_welcome')) {
      setProgress((prev) => ({
        ...prev,
        unlockedBadges: [...prev.unlockedBadges, 'badge_welcome'],
        totalStars: prev.totalStars + 1, // Reward a small star on start
      }));
    }

    if (category === 'rewards') {
      setCurrentScreen('achievements');
      setActiveTopicId(null);
      return;
    }

    if (!topicId) return;

    setActiveTopicId(topicId);

    if (category === 'learn') {
      setCurrentScreen('learn');
      setInitialExercise(null);
    } else if (category === 'games') {
      setPracticeMode('practice');
      setInitialExercise(null);
      setCurrentScreen('practice');
    } else if (category === 'listening') {
      setPracticeMode('practice');
      setInitialExercise('listen-choose');
      setCurrentScreen('practice');
    } else if (category === 'quiz') {
      setPracticeMode('quiz');
      setInitialExercise('choose-picture');
      setCurrentScreen('practice');
    }
  };

  const handleFinishLearn = (starsEarned: number, masteredWordIds: string[]) => {
    if (!activeTopicId) return;

    setProgress((prev) => {
      const topicProg = prev.topicProgress[activeTopicId];
      const newStarsInTopic = Math.min(10, (topicProg?.starsEarned || 0) + starsEarned);
      
      const updatedWordsMastered = Array.from(
        new Set([...(topicProg?.wordsMastered || []), ...masteredWordIds])
      );

      const updatedTopicProgress = {
        ...prev.topicProgress,
        [activeTopicId]: {
          ...topicProg,
          completed: newStarsInTopic >= 10,
          starsEarned: newStarsInTopic,
          wordsMastered: updatedWordsMastered,
        },
      };

      // Recalculate global tally
      const totalStars = Object.values(updatedTopicProgress as any).reduce((acc: number, curr: any) => acc + (curr?.starsEarned || 0), 0) as number;

      // Check badges unlocks
      const newlyUnlockedBadges = [...prev.unlockedBadges];
      BADGES.forEach((badge) => {
        if (totalStars >= badge.unlockedAtStars && !newlyUnlockedBadges.includes(badge.id)) {
          newlyUnlockedBadges.push(badge.id);
        }
      });

      return {
        ...prev,
        topicProgress: updatedTopicProgress,
        totalStars,
        unlockedBadges: newlyUnlockedBadges,
      };
    });

    setCurrentScreen('home');
    setActiveTopicId(null);
  };

  const handleFinishPractice = (starsEarned: number, correctAnswers: number, incorrectAnswers: number) => {
    if (!activeTopicId) return;

    setProgress((prev) => {
      const topicProg = prev.topicProgress[activeTopicId];
      const newStarsInTopic = Math.min(10, (topicProg?.starsEarned || 0) + starsEarned);
      const newHighest = Math.max(topicProg?.highestScore || 0, correctAnswers);

      const updatedTopicProgress = {
        ...prev.topicProgress,
        [activeTopicId]: {
          ...topicProg,
          starsEarned: newStarsInTopic,
          highestScore: newHighest,
        },
      };

      // Recalculate global stars count
      const totalStars = Object.values(updatedTopicProgress as any).reduce((acc: number, curr: any) => acc + (curr?.starsEarned || 0), 0) as number;

      // Check badges unlocks
      const newlyUnlockedBadges = [...prev.unlockedBadges];
      BADGES.forEach((badge) => {
        if (totalStars >= badge.unlockedAtStars && !newlyUnlockedBadges.includes(badge.id)) {
          newlyUnlockedBadges.push(badge.id);
        }
      });

      return {
        ...prev,
        topicProgress: updatedTopicProgress,
        totalStars,
        unlockedBadges: newlyUnlockedBadges,
        correctAnswersCount: prev.correctAnswersCount + correctAnswers,
        incorrectAnswersCount: prev.incorrectAnswersCount + incorrectAnswers,
      };
    });

    setCurrentScreen('home');
    setActiveTopicId(null);
  };

  const handleResetProgress = () => {
    const initialTopicProgress: Record<TopicId, any> = {} as any;
    TOPICS.forEach((t) => {
      initialTopicProgress[t.id] = {
        completed: false,
        starsEarned: 0,
        highestScore: 0,
        wordsMastered: [],
      };
    });

    setProgress({
      topicProgress: initialTopicProgress,
      totalStars: 0,
      unlockedBadges: [],
      lastStudyDate: new Date().toISOString().split('T')[0],
      streakDays: 1,
      timeSpentMinutes: 1,
      correctAnswersCount: 0,
      incorrectAnswersCount: 0,
    });
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setCurrentScreen('splash');
  };

  // Safe navigation screen resolver
  const activeTopicObj = activeTopicId ? TOPICS.find((t) => t.id === activeTopicId) : null;

  return (
    <div className="min-h-screen bg-gradient-to-tr from-sky-100 via-indigo-50 to-pink-100 flex items-center justify-center p-0 sm:p-6 font-sans relative overflow-hidden">
      
      {/* Whimsical background clouds for decorative depth in desktop/tablet viewports */}
      <div className="absolute top-10 left-10 text-8xl opacity-20 select-none pointer-events-none animate-bounce" style={{ animationDuration: '6s' }}>☁️</div>
      <div className="absolute bottom-16 right-10 text-8xl opacity-20 select-none pointer-events-none animate-bounce delay-1000" style={{ animationDuration: '8s' }}>☁️</div>
      <div className="absolute top-1/3 right-16 text-6xl opacity-15 select-none pointer-events-none animate-pulse">🎈</div>
      <div className="absolute bottom-1/3 left-16 text-6xl opacity-15 select-none pointer-events-none animate-pulse delay-500">🌈</div>

      {/* Modern Child-Friendly Tablet Workspace Container */}
      <div className="w-full sm:max-w-2xl md:max-w-4xl lg:max-w-6xl xl:max-w-7xl bg-white sm:rounded-[36px] min-h-screen sm:min-h-[94vh] sm:max-h-[96vh] flex flex-col justify-between shadow-2xl relative border-0 sm:border-8 border-slate-800/90 overflow-hidden">
        
        {/* Playful Soft Status bar */}
        <div className="bg-indigo-900 text-indigo-100 px-6 py-2.5 flex items-center justify-between text-[11px] font-semibold tracking-wider relative select-none shadow-sm">
          <div className="flex items-center gap-1.5 font-display text-xs text-yellow-300">
            <span>⭐⭐⭐</span> Level 1 English Academy
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[9px] bg-white/10 px-2 py-0.5 rounded-full">
            <span>🎉 Let's Study!</span>
          </div>
        </div>

        {/* Dynamic header row for children */}
        {currentScreen !== 'splash' && (
          <div className="bg-gradient-to-b from-slate-50 to-white px-5 py-4 border-b border-slate-100 flex items-center justify-between z-10 select-none">
            {/* Quick home trigger */}
            <div className="flex items-center gap-2">
              <span className="text-3xl animate-bounce-short">🎈</span>
              <div>
                <span className="font-display font-black text-base text-slate-800 tracking-wide uppercase">
                  Everybody Up! 
                </span>
                <span className="text-[10px] text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100 ml-2 font-bold uppercase tracking-wider">
                  Grade 1
                </span>
              </div>
            </div>

            {/* Glowing star chest meter */}
            <div className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-400 to-amber-400 text-amber-950 font-display font-black text-xs py-1.5 px-4 rounded-full shadow-md hover:scale-105 active:scale-95 duration-100 transition-transform">
              <span>★</span>
              <span>{progress.totalStars} Stars</span>
            </div>
          </div>
        )}

        {/* 4. MAIN CENTRAL VIEWPORTS CONTAINER */}
        <main className="flex-1 overflow-y-auto bg-slate-50 relative pb-20">
          
          {/* Transition-Aided Screen Dispatches */}
          {currentScreen === 'splash' && (
            <Splash onStart={() => setCurrentScreen('home')} />
          )}

          {currentScreen === 'home' && (
            <Home
              progress={progress}
              onSelectCategory={handleSelectCategory}
            />
          )}

          {currentScreen === 'topic-selection' && (
            <TopicSelection
              progress={progress}
              onSelectTopic={handleSelectTopic}
            />
          )}

          {currentScreen === 'learn' && activeTopicObj && (
            <VocabularyLearn
              topic={activeTopicObj}
              onFinishLearn={handleFinishLearn}
              onGoBack={() => {
                setCurrentScreen('home');
                setActiveTopicId(null);
              }}
            />
          )}

          {(currentScreen === 'practice' || currentScreen === 'practice-menu') && (
            activeTopicObj ? (
              <Practice
                topic={activeTopicObj}
                mode={practiceMode}
                initialExercise={initialExercise || undefined}
                onFinishPractice={handleFinishPractice}
                onGoBack={() => {
                  setCurrentScreen('home');
                  setActiveTopicId(null);
                }}
              />
            ) : (
              /* Fallback if clicking Games prior to topic study */
              <div className="p-6 text-center pt-16">
                <div className="text-6xl mb-4 select-none">🎮</div>
                <h3 className="text-xl font-display font-bold text-slate-800">Play Games!</h3>
                <p className="text-xs text-slate-400 mt-2 px-6">
                  Please pick a topic lesson card from the Home dashboard first to unlock corresponding interactive puzzles!
                </p>
                <button
                  onClick={() => setCurrentScreen('topic-selection')}
                  id="btn_fallback_home"
                  className="mt-6 py-3 px-6 bg-sky-400 text-white font-display font-bold text-xs rounded-xl shadow-md"
                >
                  Go to Topics (Chuyển đến trang chủ)
                </button>
              </div>
            )
          )}

          {currentScreen === 'achievements' && (
            <RewardSection progress={progress} />
          )}
        </main>

        {/* Bottom responsive navigation drawer bar */}
        {currentScreen !== 'splash' && (
          <Navbar
            currentScreen={currentScreen}
            onSetScreen={(screen) => {
              // Reset temporary active topic state if they direct-switch tabs
              if (screen !== 'learn' && screen !== 'practice') {
                setActiveTopicId(null);
              }
              setCurrentScreen(screen);
            }}
            totalStars={progress.totalStars}
          />
        )}
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Volume2, ChevronLeft, ChevronRight, Sparkles, Check, Play, BookOpen, VolumeX } from 'lucide-react';
import { VocabularyItem, Topic } from '../types';

interface VocabularyLearnProps {
  topic: Topic;
  onFinishLearn: (starsEarned: number, masteredWordIds: string[]) => void;
  onGoBack: () => void;
}

export default function VocabularyLearn({ topic, onFinishLearn, onGoBack }: VocabularyLearnProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [isSpeakingWord, setIsSpeakingWord] = useState(false);
  const [isSpeakingSentence, setIsSpeakingSentence] = useState(false);
  const [showPhoneticBreakdown, setShowPhoneticBreakdown] = useState(false);

  const words = topic.vocab;
  const currentItem = words[currentIndex];

  // Helper colors based on unit / topic id
  const getThemePalette = () => {
    switch (topic.id) {
      case 'unit1':
        return {
          bg: 'bg-gradient-to-b from-sky-50 via-white to-sky-100/40',
          accent: 'sky',
          border: 'border-sky-200',
          text: 'text-sky-600',
          buttonBg: 'bg-sky-400 hover:bg-sky-500 border-sky-600',
          progressBg: 'bg-sky-400',
          pills: 'bg-sky-50 text-sky-700 border-sky-100',
          portalBg: 'from-sky-100/70 to-blue-50',
        };
      case 'unit2':
        return {
          bg: 'bg-gradient-to-b from-rose-50 via-white to-rose-100/40',
          accent: 'rose',
          border: 'border-rose-200',
          text: 'text-rose-600',
          buttonBg: 'bg-rose-400 hover:bg-rose-500 border-rose-600',
          progressBg: 'bg-rose-400',
          pills: 'bg-rose-50 text-rose-700 border-rose-100',
          portalBg: 'from-rose-100/70 to-pink-50',
        };
      case 'unit3':
        return {
          bg: 'bg-gradient-to-b from-amber-50 via-white to-amber-100/40',
          accent: 'amber',
          border: 'border-amber-200',
          text: 'text-amber-600',
          buttonBg: 'bg-amber-400 hover:bg-amber-500 border-amber-600',
          progressBg: 'bg-amber-400',
          pills: 'bg-amber-50 text-amber-700 border-amber-100',
          portalBg: 'from-amber-100/70 to-yellow-50',
        };
      case 'unit4':
        return {
          bg: 'bg-gradient-to-b from-emerald-50 via-white to-emerald-100/40',
          accent: 'emerald',
          border: 'border-emerald-200',
          text: 'text-emerald-600',
          buttonBg: 'bg-emerald-400 hover:bg-emerald-500 border-emerald-600',
          progressBg: 'bg-emerald-400',
          pills: 'bg-emerald-50 text-emerald-700 border-emerald-100',
          portalBg: 'from-emerald-100/70 to-teal-55',
        };
      case 'unit5':
        return {
          bg: 'bg-gradient-to-b from-teal-50 via-white to-teal-100/40',
          accent: 'teal',
          border: 'border-teal-200',
          text: 'text-teal-600',
          buttonBg: 'bg-teal-400 hover:bg-teal-500 border-teal-600',
          progressBg: 'bg-teal-400',
          pills: 'bg-teal-50 text-teal-700 border-teal-100',
          portalBg: 'from-teal-100/70 to-emerald-50',
        };
      case 'unit6':
        return {
          bg: 'bg-gradient-to-b from-orange-50 via-white to-orange-100/40',
          accent: 'orange',
          border: 'border-orange-200',
          text: 'text-orange-600',
          buttonBg: 'bg-orange-400 hover:bg-orange-500 border-orange-600',
          progressBg: 'bg-orange-400',
          pills: 'bg-orange-50 text-orange-700 border-orange-100',
          portalBg: 'from-orange-100/70 to-amber-50',
        };
      case 'unit7':
        return {
          bg: 'bg-gradient-to-b from-indigo-50 via-white to-indigo-100/40',
          accent: 'indigo',
          border: 'border-indigo-200',
          text: 'text-indigo-600',
          buttonBg: 'bg-indigo-400 hover:bg-indigo-500 border-indigo-600',
          progressBg: 'bg-indigo-400',
          pills: 'bg-indigo-50 text-indigo-700 border-indigo-100',
          portalBg: 'from-indigo-100/70 to-violet-50',
        };
      case 'unit8':
        return {
          bg: 'bg-gradient-to-b from-purple-50 via-white to-purple-100/40',
          accent: 'purple',
          border: 'border-purple-200',
          text: 'text-purple-600',
          buttonBg: 'bg-purple-400 hover:bg-purple-500 border-purple-600',
          progressBg: 'bg-purple-400',
          pills: 'bg-purple-50 text-purple-700 border-purple-100',
          portalBg: 'from-purple-100/70 to-fuchsia-50',
        };
      default:
        return {
          bg: 'bg-gradient-to-b from-indigo-50 via-white to-indigo-100/40',
          accent: 'indigo',
          border: 'border-indigo-200',
          text: 'text-indigo-600',
          buttonBg: 'bg-indigo-400 hover:bg-indigo-500 border-indigo-600',
          progressBg: 'bg-indigo-400',
          pills: 'bg-indigo-50 text-indigo-700 border-indigo-100',
          portalBg: 'from-indigo-100/70 to-blue-50',
        };
    }
  };

  const palette = getThemePalette();

  const playPronunciation = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.72; // Perfect child-paced vocabulary speed
      utterance.pitch = 1.35; // Bright engaging kid frequencies
      utterance.lang = 'en-US';

      utterance.onstart = () => setIsSpeakingWord(true);
      utterance.onend = () => setIsSpeakingWord(false);
      utterance.onerror = () => setIsSpeakingWord(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  const playSentence = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8; // Slow pacing for whole sentences
      utterance.pitch = 1.25;
      utterance.lang = 'en-US';

      utterance.onstart = () => setIsSpeakingSentence(true);
      utterance.onend = () => setIsSpeakingSentence(false);
      utterance.onerror = () => setIsSpeakingSentence(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  // Auto-play the English word whenever the card changes to keep children engaged!
  useEffect(() => {
    const timer = setTimeout(() => {
      if (currentItem && !hasCompleted) {
        playPronunciation(currentItem.word);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  const handleNext = () => {
    setShowPhoneticBreakdown(false);
    if (currentIndex < words.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setHasCompleted(true);
      if ('speechSynthesis' in window) {
        const cheerLabel = `Amazing! You learned all ${words.length} words in this unit!`;
        const speech = new SpeechSynthesisUtterance(cheerLabel);
        speech.rate = 0.85;
        speech.pitch = 1.3;
        window.speechSynthesis.speak(speech);
      }
    }
  };

  const handlePrev = () => {
    setShowPhoneticBreakdown(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleComplete = () => {
    const masteredIds = words.map((w) => w.id);
    onFinishLearn(3, masteredIds);
  };

  if (hasCompleted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[75vh] p-6 text-center select-none animate-scale-up">
        {/* Celebration Portal */}
        <div className="relative mb-6">
          <div className="w-44 h-44 rounded-[40px] bg-gradient-to-br from-yellow-100 to-amber-200/60 flex items-center justify-center text-8xl shadow-lg border-4 border-white animate-bounce relative">
            🎁
            {/* Absolute decorative star items */}
            <span className="absolute -top-3 -right-3 text-4xl animate-pulse">⭐</span>
            <span className="absolute top-1/2 -left-5 text-3xl animate-bounce" style={{ animationDelay: '0.5s' }}>💫</span>
            <span className="absolute -bottom-2 right-12 text-4xl animate-pulse" style={{ animationDelay: '0.8s' }}>⭐</span>
          </div>
        </div>

        <h2 className="text-3xl font-display font-black text-amber-500 mb-1 leading-tight tracking-tight">
          Super Reader! 🎉
        </h2>
        <p className="text-sm font-semibold text-teal-500 uppercase tracking-widest mb-4">
          Unit Quest Completed!
        </p>

        <p className="text-sm text-slate-500 leading-relaxed max-w-xs mb-8">
          You conquered all <strong className="text-slate-800">{topic.name}</strong> vocabulary words! Let's collect your sparkles and celebrate!
        </p>

        {/* Tactile Star Gold Bar */}
        <div className="flex items-center gap-3 bg-gradient-to-r from-yellow-300 to-amber-400 border-2 border-white py-4 px-8 rounded-[32px] mb-8 shadow-xl scale-110 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/20 pointer-events-none" />
          <span className="text-3xl animate-bounce">⭐</span>
          <span className="text-3xl animate-ping absolute opacity-40">⭐</span>
          <span className="text-3xl">⭐</span>
          <span className="text-3xl">⭐</span>
          <span className="text-2xl font-display font-black text-slate-900">+3 Stars!</span>
        </div>

        <button
          onClick={handleComplete}
          id="btn_complete_celebrate"
          className="w-full max-w-xs py-4 px-6 font-display font-black text-lg text-white bg-emerald-400 hover:bg-emerald-500 rounded-[24px] shadow-lg border-b-6 border-emerald-600 active:scale-[0.97] transition-all"
        >
          CLAIM MY REWARDS! 🌟
        </button>
      </div>
    );
  }

  const completionPercent = ((currentIndex + 1) / words.length) * 100;

  // Let's create an adventurous interactive route path array of 5 steps around the current step
  const renderDottedPath = () => {
    return (
      <div className="flex items-center justify-between px-2 mb-6">
        {words.map((item, index) => {
          const isActive = index === currentIndex;
          const isPassed = index < currentIndex;
          
          return (
            <React.Fragment key={item.id}>
              {/* Node index dot */}
              <button
                onClick={() => setCurrentIndex(index)}
                id={`btn_dot_path_${index}`}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-display font-black transition-all ${
                  isActive
                    ? `${palette.buttonBg.split(' ')[0]} text-white ring-4 ring-white shadow-md scale-120`
                    : isPassed
                    ? 'bg-emerald-400 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                }`}
              >
                {isPassed ? <Check className="w-3.5 h-3.5 stroke-[4.5]" /> : index + 1}
              </button>

              {/* Connecting line (not for the very last child) */}
              {index < words.length - 1 && (
                <div
                  className={`flex-1 h-1.5 rounded-full mx-1 transition-all ${
                    isPassed ? 'bg-emerald-300' : 'bg-slate-100'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const getCardPhoneticWord = () => {
    return currentItem.word.split('').join('-');
  };

  return (
    <div className={`pb-24 pt-3 px-4 min-h-[80vh] ${palette.bg} transition-all duration-500 select-none`}>
      {/* Upper Navigation Header bar */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onGoBack}
          id="btn_vocab_back"
          className="py-2.5 px-4 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-600 transition-all font-display font-bold text-xs flex items-center gap-1.5 shadow-xs active:scale-95"
        >
          <ChevronLeft className="w-4 h-4" /> Home Room
        </button>
        <span className="text-[10px] font-display font-black py-2 px-3.5 rounded-full bg-white shadow-xs border border-slate-100 text-slate-500 tracking-wide">
          🎈 WORD {currentIndex + 1} OF {words.length}
        </span>
      </div>

      {/* Slide ProgressBar */}
      <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden mb-5 border border-slate-200/40 p-[2px]">
        <div
          className={`${palette.progressBg} h-full rounded-full transition-all duration-300`}
          style={{ width: `${completionPercent}%` }}
        />
      </div>

      {/* Dotted Adventure Node Route Path */}
      {renderDottedPath()}

      {/* Main Flashcard Master Container */}
      <div className="bg-white rounded-[40px] border-3 border-dashed border-slate-200 p-6 flex flex-col items-center relative shadow-lg overflow-hidden animate-scale-up">
        
        {/* Dynamic Theme Corner Ribbon */}
        <div className="absolute left-0 top-0 overflow-hidden w-28 h-28 pointer-events-none">
          <div className={`absolute top-4 -left-10 rotate-[-45deg] text-[8px] font-display font-black text-center py-1.5 w-32 tracking-wider ${palette.buttonBg.split(' ')[0]} text-white shadow-sm flex items-center justify-center gap-1`}>
            {topic.icon} UNIT {topic.id.replace('unit', '')}
          </div>
        </div>

        {/* Micro Interaction: Tap Sound Overlay Ring */}
        <div className="absolute right-4 top-4">
          <button
            onClick={() => setShowPhoneticBreakdown((prev) => !prev)}
            id="btn_phonetics_hint"
            className={`p-2 rounded-full border text-xs font-display font-bold flex items-center gap-1 transition-all active:scale-90 ${
              showPhoneticBreakdown
                ? `${palette.buttonBg.split(' ')[0]} border-transparent text-white shadow-xs`
                : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
            }`}
          >
            Syllables 🔍
          </button>
        </div>

        {/* Magic Glass Illustration Portal */}
        <div className="mt-4 mb-5 relative group">
          {/* Decorative rotating back sparkles */}
          <div className="absolute inset-0 bg-gradient-to-tr from-yellow-300 to-amber-400 rounded-full blur-xl opacity-20 group-hover:scale-110 transition-all duration-300" />
          
          <button
            onClick={() => playPronunciation(currentItem.word)}
            id="btn_portal_illustration"
            className={`w-48 h-48 rounded-[48px] bg-gradient-to-br ${palette.portalBg} border-4 border-white shadow-xl flex items-center justify-center relative overflow-hidden transition-all duration-300 transform group-hover:scale-105 active:scale-95 group-hover:rotate-1`}
          >
            {/* Absolute Floating Sparkle indicators */}
            <Sparkles className="absolute top-4 left-4 w-5 h-5 text-yellow-400 animate-pulse" />
            <Sparkles className="absolute bottom-4 right-4 w-4 h-4 text-sky-400 animate-pulse delay-200" />
            
            <span className="text-9xl text-center leading-none transform select-none drop-shadow-md group-hover:scale-110 transition-transform duration-200 animate-wiggle">
              {currentItem.emoji}
            </span>

            {/* Tap helper button inside card */}
            <div className="absolute bottom-2 bg-white/90 backdrop-blur-xs text-[9px] font-display font-black text-slate-600 px-3 py-1 rounded-full shadow-xs border border-slate-100 tracking-wider">
              TAP IMAGE TO HEAR 🔊
            </div>
          </button>

          {/* Sound wave equalizer bar animations - Play when speaking */}
          {isSpeakingWord && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white rounded-full px-3 py-1 text-xs font-bold shadow-md flex items-center gap-1 animate-scale-up">
              <span className="flex items-center gap-0.5 h-3 px-1">
                <span className="w-1 bg-sky-400 rounded-full h-full animate-bar-pulse-1" />
                <span className="w-1 bg-emerald-400 rounded-full h-full animate-bar-pulse-2" />
                <span className="w-1 bg-amber-400 rounded-full h-full animate-bar-pulse-3" />
              </span>
              Talking...
            </div>
          )}
        </div>

        {/* English word - Extra bold gorgeous typography */}
        <h3 className="text-4xl md:text-5xl font-display font-black text-slate-800 tracking-wide text-center uppercase drop-shadow-xs">
          {currentItem.word}
        </h3>

        {/* Phonetics & Spelled indicator breakdown */}
        <div className="flex flex-col items-center mt-1 mb-5">
          {currentItem.phonetic && (
            <p className="text-xl font-mono text-indigo-400/90 font-black tracking-normal flex items-center gap-1 bg-indigo-50/50 px-3 py-1 rounded-full border border-indigo-100/50">
              🎵 {currentItem.phonetic}
            </p>
          )}

          {showPhoneticBreakdown && (
            <p className="text-xs font-display font-black uppercase text-slate-400 tracking-widest mt-2 animate-fade-in bg-slate-100 px-3 py-1 rounded-lg">
              Sound it out: <span className="text-slate-700">{getCardPhoneticWord()}</span>
            </p>
          )}
        </div>

        {/* Meaning Translation subtitler bubble */}
        <div className="bg-emerald-50 text-emerald-800 font-display font-black text-base px-6 py-2 rounded-full border-2 border-emerald-100 shadow-xs flex items-center gap-1.5 mb-6">
          <span>✨</span>
          <span>{currentItem.vietnamese}</span>
        </div>

        {/* Large Touch audio controller button */}
        <div className="flex gap-4 w-full max-w-xs mb-6">
          <button
            onClick={() => playPronunciation(currentItem.word)}
            id="btn_play_word_sound_tactile"
            className={`w-full py-4 px-6 rounded-[24px] font-display font-black text-md text-white ${palette.buttonBg} active:scale-95 transition-all flex items-center justify-center gap-3 border-b-6 shadow-md relative overflow-hidden`}
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/15" />
            <Volume2 className="w-6 h-6 animate-bounce" /> HEAR WORD SOUND
          </button>
        </div>

        {/* Example bubble sandbox */}
        <div className="bg-gradient-to-br from-slate-50 via-slate-100/40 to-slate-50 rounded-[28px] p-5 w-full border border-slate-100 shadow-inner relative flex flex-col items-center">
          <span className="absolute -top-3.5 bg-yellow-100 border border-yellow-250 text-amber-800 font-display text-[10.5px] font-black px-3.5 py-1 rounded-full shadow-xs">
            ✨ Friendly Sentence (Mẫu câu)
          </span>

          <button
            onClick={() => playSentence(currentItem.sentence)}
            id="btn_play_sentence_trigger"
            className="text-slate-800 font-display font-black text-center text-md leading-relaxed mt-2.5 flex items-center justify-center gap-2 cursor-pointer hover:opacity-80 active:scale-98 text-indigo-600 border border-transparent hover:border-indigo-100 rounded-xl p-1 px-3 transition-all"
            title="Listen to the sentence sentence"
          >
            "{currentItem.sentence}"
            <span className={`p-1.5 rounded-full bg-indigo-50 text-indigo-500 shadow-xs ${isSpeakingSentence ? 'animate-ping' : ''}`}>
              <Volume2 className="w-4 h-4" />
            </span>
          </button>

          <p className="text-slate-400 font-sans font-bold text-center text-xs mt-1.5">
            {currentItem.sentenceVietnamese}
          </p>
        </div>

      </div>

      {/* Navigation Touch Controls */}
      <div className="flex gap-4 mt-6">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          id="btn_learn_prev"
          className={`flex-1 py-4 px-5 rounded-[22px] font-display font-black text-sm bg-white border-2 border-slate-200 text-slate-600 shadow-md transition-all flex items-center justify-center gap-2 ${
            currentIndex === 0
              ? 'opacity-40 cursor-not-allowed shadow-none border-slate-100'
              : 'active:scale-95 border-b-4 border-slate-300'
          }`}
        >
          <ChevronLeft className="w-5 h-5 stroke-[3]" /> BACK
        </button>

        <button
          onClick={handleNext}
          id="btn_learn_next"
          className="flex-1 py-4 px-5 rounded-[22px] font-display font-black text-sm text-white bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600 shadow-lg border-b-6 border-emerald-600 active:scale-[0.97] transition-all flex items-center justify-center gap-2"
        >
          {currentIndex === words.length - 1 ? 'FINISH! 🏁' : 'NEXT STEP'}
          <ChevronRight className="w-5 h-5 stroke-[3]" />
        </button>
      </div>
    </div>
  );
}

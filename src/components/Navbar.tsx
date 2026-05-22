/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Home, Trophy, BookOpen, Settings, Smile } from 'lucide-react';
import { AppScreen } from '../types';

interface NavbarProps {
  currentScreen: AppScreen;
  onSetScreen: (screen: AppScreen) => void;
  totalStars: number;
}

export default function Navbar({ currentScreen, onSetScreen, totalStars }: NavbarProps) {
  const navItems = [
    {
      id: 'home' as AppScreen,
      label: 'Home',
      labelVN: 'Trang chủ',
      icon: '🏠',
      color: 'text-sky-500 bg-sky-50',
    },
    {
      id: 'practice-menu' as AppScreen,
      label: 'Games',
      labelVN: 'Trò chơi',
      icon: '🎮',
      color: 'text-amber-500 bg-amber-50',
    },
    {
      id: 'achievements' as AppScreen,
      label: 'Rewards',
      labelVN: 'Thưởng',
      icon: '⭐',
      color: 'text-rose-500 bg-rose-50',
    },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 w-full bg-white/90 backdrop-blur-md border-t border-slate-100 px-4 py-2.5 flex items-center justify-around shadow-2xl z-40 rounded-t-3xl">
      {navItems.map((item) => {
        const isActive =
          currentScreen === item.id ||
          (item.id === 'home' &&
            (currentScreen === 'topic-selection' || currentScreen === 'learn' || currentScreen === 'practice'));

        return (
          <button
            key={item.id}
            id={`nav_btn_${item.id}`}
            onClick={() => onSetScreen(item.id)}
            className={`flex flex-col items-center justify-center py-1 px-3.5 rounded-2xl transition-all relative ${
              isActive ? `${item.color} font-bold scale-110` : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className="text-2xl mb-0.5 select-none">{item.icon}</span>
            <span className="text-[10px] uppercase font-display tracking-wider block">
              {item.label}
            </span>
            <span className="text-[8px] font-sans text-slate-400 block -mt-0.5">
              {item.labelVN}
            </span>

            {/* Custom star indicator on the rewards tab */}
            {item.id === 'achievements' && totalStars > 0 && (
              <span className="absolute -top-1 -right-1 bg-yellow-400 text-white font-display text-[9px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm ring-1 ring-yellow-300 animate-bounce">
                ★
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

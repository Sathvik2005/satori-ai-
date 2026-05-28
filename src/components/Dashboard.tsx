/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Flame, 
  Award, 
  Sparkles, 
  Zap, 
  Calendar, 
  Store, 
  Coins, 
  ClipboardList, 
  Play, 
  TrendingUp, 
  Gem, 
  CheckCircle2, 
  Lock, 
  AlertCircle 
} from 'lucide-react';
import { UserStats, RewardItem } from '../types';

interface DashboardProps {
  stats: UserStats;
  onNavigate: (view: string) => void;
  onSetPremium: (status: boolean) => void;
  rewards: RewardItem[];
  onClaimReward: (id: string) => Promise<any>;
  overdueCardsCount: number;
  onQuickStudy: (topic: string) => void;
}

export default function Dashboard({ 
  stats, 
  onNavigate, 
  onSetPremium, 
  rewards, 
  onClaimReward, 
  overdueCardsCount, 
  onQuickStudy 
}: DashboardProps) {
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [storeMessage, setStoreMessage] = useState<{ type: 'success' | 'err'; text: string } | null>(null);

  const xpRequiredForNextLevel = 500;
  const xpInCurrentLevel = stats.xp % xpRequiredForNextLevel;
  const levelProgressPercent = Math.min(100, Math.round((xpInCurrentLevel / xpRequiredForNextLevel) * 100));

  const handleClaim = async (id: string, cost: number) => {
    if (stats.gems < cost) {
      setStoreMessage({ type: 'err', text: 'You do not have enough gems! Complete reviews or write study plans to collect more.' });
      setTimeout(() => setStoreMessage(null), 4000);
      return;
    }
    setClaimingId(id);
    try {
      const res = await onClaimReward(id);
      if (res.error) {
        setStoreMessage({ type: 'err', text: res.error });
      } else {
        setStoreMessage({ type: 'success', text: `Item claimed successfully! Premium tier rewards added to shelf.` });
      }
    } catch (e) {
      setStoreMessage({ type: 'err', text: 'Action lookup failed in Store server.' });
    } finally {
      setClaimingId(null);
      setTimeout(() => setStoreMessage(null), 4000);
    }
  };

  const bannerBadges: Record<string, { label: string; icon: string; bg: string; border: string }> = {
    'pioneer': { label: 'Pioneer Scholar', icon: '🚀', bg: 'bg-teal-50 text-teal-700', border: 'border-teal-200' },
    'sage_feynman': { label: 'Feynman Sage', icon: '🧠', bg: 'bg-indigo-50 text-indigo-700', border: 'border-indigo-200' },
    'voice_gold': { label: 'Tone Architect', icon: '🎙️', bg: 'bg-blue-50 text-blue-700', border: 'border-blue-200' },
    'level-2': { label: 'Sophomore Level 2', icon: '📖', bg: 'bg-yellow-50 text-yellow-800 border-yellow-200', border: 'border-yellow-250' },
    'level-3': { label: 'Acolyte Level 3', icon: '🎓', bg: 'bg-purple-50 text-purple-700', border: 'border-purple-200' }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 px-4 text-slate-800">
      {/* Premium Upgrade Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200 p-8 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center shadow-sm">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-xs font-sans font-bold text-blue-600">
            <Sparkles className="w-4 h-4 text-blue-500 animate-spin" />
            <span>EXPLAIN ANYTHING OPERATING SYSTEM</span>
          </div>
          <h1 className="text-3xl font-sans font-extrabold tracking-tight text-slate-900">
            Welcome Back, Scholar
          </h1>
          <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
            Satori AI has compiled your spaced schedules. Access the modules below to start reviewing topics or generate dynamic quizzes.
          </p>
        </div>

        <div className="flex gap-3 relative z-10 flex-shrink-0">
          <button 
            onClick={() => onNavigate('explorer')}
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-md transition-transform active:scale-[0.98] cursor-pointer border-none"
          >
            <Zap className="w-4 h-4 fill-white text-white" />
            <span>New Study Topic</span>
          </button>
          
          <button 
            onClick={() => onSetPremium(!stats.isPremium)}
            className={`px-5 py-3 rounded-xl text-sm font-semibold transition-all border cursor-pointer active:scale-[0.98] ${
              stats.isPremium 
                ? 'bg-emerald-100 border-emerald-250 border-emerald-200 text-emerald-805 text-emerald-700'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 hover:text-slate-900 shadow-sm font-semibold'
            }`}
          >
            {stats.isPremium ? '✓ Premium Active' : '👑 Upgrade Demo Account'}
          </button>
        </div>
      </div>

      {/* Stats Widgets Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Flame Streak Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 relative shadow-sm">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
            <Flame className="w-6 h-6 fill-amber-500 text-amber-550" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-sans">{stats.streak} Days</div>
            <div className="text-xs text-slate-500 mt-0.5 font-sans font-semibold">Study Streak</div>
          </div>
        </div>

        {/* Level Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 font-bold font-sans text-lg">
            {stats.level}
          </div>
          <div className="flex-1">
            <div className="text-sm font-bold text-slate-900 font-sans">Level {stats.level}</div>
            <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden border border-slate-200">
              <div 
                className="bg-blue-600 h-full rounded-full" 
                style={{ width: `${levelProgressPercent}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1 uppercase font-semibold font-sans tracking-wider flex justify-between">
              <span>{xpInCurrentLevel} XP</span>
              <span>{xpRequiredForNextLevel} Next</span>
            </div>
          </div>
        </div>

        {/* Gems Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-650">
            <Gem className="w-6 h-6 fill-emerald-500 text-emerald-505" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-sans">{stats.gems} Gems</div>
            <div className="text-xs text-slate-505 text-slate-500 mt-0.5 font-sans font-semibold">Exchange Balance</div>
          </div>
        </div>

        {/* Credit Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center text-purple-650">
            <Coins className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 font-sans">
              {stats.isPremium ? 'Unlimited' : `${stats.premiumCreditsRemaining}`}
            </div>
            <div className="text-xs text-slate-505 text-slate-500 mt-0.5 font-sans font-semibold">AI Queries Left</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Content Schedule Left, Store & Badges Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Overdue SRS block */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-bold text-slate-905 text-slate-900 font-sans">Forgetting Curve schedule</h2>
              </div>
              <span className="text-xs bg-red-50 text-red-650 border border-red-200 px-2.5 py-1 rounded-full font-bold font-sans">
                {overdueCardsCount} due reviews
              </span>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-150 border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold font-sans tracking-wider text-amber-600">Space review (SM-2 Algorithm)</span>
                <h3 className="text-sm font-bold text-slate-805 text-slate-800 font-sans">Reset forgotten memory pathways</h3>
                <p className="text-xs text-slate-505 text-slate-500 max-w-md font-medium leading-relaxed">
                  We pinpoint weak areas dynamically in your profile. Review schedules flatten forgetting speed indices over time.
                </p>
              </div>

              <button
                onClick={() => onNavigate('srs')}
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 cursor-pointer border-none shadow-sm"
              >
                <span>Enter Review Room</span>
                <Play className="w-3.5 h-3.5 fill-white text-white" />
              </button>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <span className="text-xs text-slate-500 font-sans font-bold block mb-3">Topic Mastery Tracker:</span>
              <div className="space-y-3">
                {Object.entries(stats.masteryLevels).map(([topic, perc]) => (
                  <div key={topic} className="flex justify-between items-center text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <span onClick={() => onQuickStudy(topic)} className="text-slate-700 font-bold font-sans hover:text-blue-650 hover:text-blue-600 transition-colors cursor-pointer">{topic}</span>
                    <div className="flex items-center gap-3 w-1/2">
                      <div className="flex-1 bg-slate-200 h-1.5 rounded-full border border-slate-200 overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: `${perc}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-500 font-sans font-bold w-8 text-right">{perc}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick study path reminders */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900 font-sans">Recommended Learning Focus</h2>
              </div>
              <button 
                onClick={() => onNavigate('planner')}
                className="text-xs text-blue-600 hover:text-blue-500 font-sans font-bold bg-transparent border-none cursor-pointer"
              >
                Study schedule →
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-6 font-medium leading-relaxed">
              AI recommendation suggests mastering concepts sequentially to secure higher cognitive structure levels.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div 
                className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-slate-100/50 transition-all cursor-pointer flex flex-col justify-between"
                onClick={() => onQuickStudy('Spaced Repetition')}
              >
                <div>
                  <div className="text-[10px] uppercase font-bold font-sans tracking-wider text-blue-600">COGNITIVE STRATEGY</div>
                  <h4 className="text-sm font-bold text-slate-800 mt-1">Spaced Repetition Mechanics</h4>
                  <p className="text-xs text-slate-500 mt-1.5 font-medium leading-relaxed">Learn how neural memory nodes decline and re-fire.</p>
                </div>
                <div className="text-[10px] font-sans font-semibold text-slate-400 mt-4">Prerequisites: None</div>
              </div>

              <div 
                className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-slate-100/50 transition-all cursor-pointer flex flex-col justify-between"
                onClick={() => onQuickStudy('Quantum Computing')}
              >
                <div>
                  <div className="text-[10px] uppercase font-bold font-sans tracking-wider text-indigo-650 text-indigo-600">PHYSICS AND COMPUTING</div>
                  <h4 className="text-sm font-bold text-slate-800 mt-1">Quantum Superposition</h4>
                  <p className="text-xs text-slate-500 mt-1.5 font-medium leading-relaxed">Explain superposition principles through real coins and vectors.</p>
                </div>
                <div className="text-[10px] font-sans font-semibold text-slate-400 mt-4">Prerequisites: Linear Algebra</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Badges & Rewards store */}
        <div className="space-y-8">
          {/* Badge shelf */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-yellow-550 text-yellow-500" />
              <h2 className="text-lg font-bold text-slate-900 font-sans">Satori Achievements</h2>
            </div>
            
            {stats.unlockedBadges.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 font-medium">Claim gems inside the store or level up to stack badges here.</p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {stats.unlockedBadges.map((badgeKey) => {
                  const bInfo = bannerBadges[badgeKey] || { label: badgeKey, icon: '🏆', bg: 'bg-indigo-50 text-indigo-750 text-indigo-700', border: 'border-indigo-200' };
                  return (
                    <div 
                      key={badgeKey} 
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-default shadow-sm ${bInfo.bg} ${bInfo.border}`}
                    >
                      <span className="text-sm">{bInfo.icon}</span>
                      <span>{bInfo.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Gamified Exchange shop */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900 font-sans">Gem Exchange Shop</h3>
              </div>
              <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-250 border-emerald-200 rounded px-2 py-0.5 text-xs font-sans font-bold">
                <Gem className="w-3 h-3 fill-emerald-500" />
                <span>{stats.gems}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 mb-6 font-medium leading-relaxed">
              Complete review cards, daily schedules, and mock quizzes to gather gems and unlock academic benefits!
            </p>

            {storeMessage && (
              <div className={`p-3 rounded-lg text-xs mb-4 flex items-center gap-2 border ${
                storeMessage.type === 'success' 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-red-50 text-red-700 border-red-200'
              }`}>
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{storeMessage.text}</span>
              </div>
            )}

            <div className="space-y-3 flex-1 overflow-y-auto max-h-80">
              {rewards.map((item) => (
                <div key={item.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex justify-between items-center gap-3">
                  <div className="space-y-0.5">
                    <h5 className="text-xs font-bold text-slate-805 text-slate-805 text-slate-800">{item.title}</h5>
                    <p className="text-[10px] text-slate-500 leading-normal font-medium">{item.description}</p>
                  </div>

                  <button
                    disabled={claimingId === item.id || item.claimed}
                    onClick={() => handleClaim(item.id, item.cost)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-sans font-semibold flex items-center gap-1 transition-all flex-shrink-0 cursor-pointer border-none ${
                      item.claimed 
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        : stats.gems >= item.cost 
                          ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm' 
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {item.claimed ? (
                      'Claimed'
                    ) : claimingId === item.id ? (
                      '...'
                    ) : (
                      <>
                        <Gem className="w-3 h-3 fill-current flex-shrink-0" />
                        <span>{item.cost}</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

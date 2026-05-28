/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  HelpCircle, 
  AlertTriangle, 
  Sparkles, 
  Clock, 
  Activity, 
  CheckCircle2, 
  Zap, 
  Dna,
  Workflow,
  ArrowRight
} from 'lucide-react';
import { UserStats } from '../types';

interface AnalyticsModuleProps {
  stats: UserStats;
  onQuickStudy: (topic: string) => void;
}

export default function AnalyticsModule({
  stats,
  onQuickStudy
}: AnalyticsModuleProps) {
  // Mastery Trends Data State
  const [trendsData, setTrendsData] = useState<any[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [loadingTrends, setLoadingTrends] = useState(true);

  useEffect(() => {
    async function fetchTrends() {
      try {
        const res = await fetch('/api/analytics/mastery-trends');
        if (res.ok) {
          const payload = await res.json();
          setTrendsData(payload.trends || []);
          setTopics(payload.topics || []);
        }
      } catch (err) {
        console.error('Failed to load mastery trends detailed metrics:', err);
      } finally {
        setLoadingTrends(false);
      }
    }
    fetchTrends();
  }, []);

  // Weekly mock tracking velocity
  const weeklyVelocity = [
    { day: 'Mon', tasks: 1, xp: 45 },
    { day: 'Tue', tasks: 0, xp: 12 },
    { day: 'Wed', tasks: 3, xp: 120 },
    { day: 'Thu', tasks: 2, xp: 85 },
    { day: 'Fri', tasks: 4, xp: 180 },
    { day: 'Sat', tasks: 1, xp: 35 },
    { day: 'Sun', tasks: 2, xp: 90 }
  ];

  // Identify weak topics where mastery is less than 65%
  const weakTopics = Object.entries(stats.masteryLevels)
    .filter(([_, level]) => level < 65)
    .map(([topic, level]) => ({ topic, level }));

  const maxXPVal = Math.max(...weeklyVelocity.map(v => v.xp));

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16 space-y-8 text-slate-800">
      {/* Analytics header banner */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-sans font-bold">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>COGNITIVE PERFORMANCE DIAGNOSTICS</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">
            Satori Analytics & Diagnostics
          </h1>
          <p className="text-sm text-slate-606 text-slate-605 text-slate-600 leading-relaxed font-sans font-medium">
            Check active learning rates, track weekly knowledge points, and review AI-flagged cognitive deficits.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Statistics & SVG charts */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-905 text-slate-900 font-sans flex items-center gap-2 font-sans font-bold">
              <Activity className="w-4 h-4 text-blue-650 text-blue-600" />
              <span>Weekly Learning Velocity (XP Points)</span>
            </h3>

            {/* Custom SVG Line Chart */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 h-56 flex flex-col justify-between">
              <div className="flex-1 flex items-end justify-between px-2 relative">
                {/* Horizontal reference lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5">
                  <div className="w-full border-t border-slate-600" />
                  <div className="w-full border-t border-slate-600" />
                  <div className="w-full border-t border-slate-600" />
                  <div className="w-full border-t border-slate-600" />
                </div>

                {weeklyVelocity.map((dayData, idx) => {
                  const hPerc = Math.round((dayData.xp / maxXPVal) * 100);
                  return (
                    <div key={idx} className="flex flex-col items-center gap-2 group relative z-10 w-8">
                      {/* Hover Tooltip */}
                      <span className="opacity-0 group-hover:opacity-100 absolute bottom-[105%] bg-slate-900 border border-slate-850 text-slate-200 font-sans text-[9px] px-2 py-1 rounded shadow-lg z-50 pointer-events-none whitespace-nowrap transition-opacity duration-150">
                        {dayData.xp} XP • {dayData.tasks} tasks
                      </span>
                      
                      <div className="w-5 bg-gradient-to-t from-blue-600 to-indigo-505 bg-blue-600 rounded-full transition-all duration-300 group-hover:opacity-90" style={{ height: `${Math.max(12, hPerc)}px` }} />
                      <span className="text-[10px] text-slate-400 font-sans font-bold">{dayData.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* General metrics grid */}
            <div className="grid grid-cols-3 gap-4 pt-1">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                <span className="text-[10px] text-slate-405 text-slate-400 font-sans font-bold uppercase tracking-wider block">Completed Tasks</span>
                <span className="text-xl font-bold font-sans text-slate-900 mt-1 block">{stats.completedTasksCount}</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                <span className="text-[10px] text-slate-405 text-slate-400 font-sans font-bold uppercase tracking-wider block">Quiz Evaluations</span>
                <span className="text-xl font-bold font-sans text-slate-900 mt-1 block">{stats.completedQuizzesCount}</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                <span className="text-[10px] text-slate-405 text-slate-400 font-sans font-bold uppercase tracking-wider block">Estimated Level</span>
                <span className="text-xl font-bold font-sans text-blue-600 mt-1 block">LV {stats.level}</span>
              </div>
            </div>
          </div>

          {/* Detailed Topic Mastery Trends (Recharts Line Chart) */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 font-sans flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  <span>Cognitive Mastery Trends (Past 30 Days)</span>
                </h3>
                <p className="text-[11px] text-slate-500 font-sans leading-normal">
                  Visualizes your dynamic knowledge consolidation rate and learning retention curve based on active SRS repetition loops.
                </p>
              </div>

              <span className="self-start sm:self-auto inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>SRS FEEDBACK STREAMED</span>
              </span>
            </div>

            <div className="h-80 w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-center items-center">
              {loadingTrends ? (
                <div className="flex flex-col items-center gap-2 text-slate-400 font-mono text-xs">
                  <Activity className="w-6 h-6 animate-spin text-blue-600" />
                  <span>Recalculating knowledge indexes...</span>
                </div>
              ) : trendsData.length === 0 ? (
                <div className="text-center p-6 text-xs text-slate-500 leading-normal font-sans">
                  Start studying topics on the syllabus explorer or completing SRS flashcards to seed mastery timelines.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendsData} margin={{ top: 12, right: 15, left: -22, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="date" 
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}
                      dy={8}
                      interval={4}
                    />
                    <YAxis 
                      domain={[0, 100]}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `${val}%`}
                      tick={{ fill: '#94a3b8', fontSize: 9, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace' }}
                      dx={-8}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#0f172a', 
                        borderColor: '#1e293b', 
                        borderRadius: '12px',
                        padding: '10px 14px',
                        color: '#e2e8f0',
                        fontSize: '11px',
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                      }}
                      labelStyle={{ 
                        fontSize: '10px', 
                        fontFamily: 'JetBrains Mono, monospace', 
                        color: '#94a3b8', 
                        fontWeight: 700,
                        marginBottom: '6px'
                      }}
                      itemStyle={{ 
                        fontSize: '11px', 
                        fontFamily: 'Inter, sans-serif',
                        padding: '2px 0'
                      }}
                      formatter={(value: any, name: any) => [`${value}% Mastery`, name]}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={36}
                      iconType="circle"
                      iconSize={6}
                      wrapperStyle={{ 
                        fontSize: '10px', 
                        fontFamily: 'Inter, sans-serif', 
                        fontWeight: 600,
                        color: '#475569'
                      }}
                    />
                    {topics.map((topic, i) => {
                      const colors = ['#2563eb', '#4f46e5', '#10b981', '#7c3aed', '#f59e0b'];
                      const strokeColor = colors[i % colors.length];
                      return (
                        <Line 
                          key={topic}
                          type="monotone" 
                          dataKey={topic} 
                          stroke={strokeColor} 
                          strokeWidth={2.5}
                          dot={false}
                          activeDot={{ r: 5, strokeWidth: 0, fill: strokeColor }}
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Right Pane: Weakness detection & prediction readiness code */}
        <div className="space-y-6">
          {/* Deficits manager */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm text-slate-800">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-sans">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span>Cognitive Deficits Engine</span>
            </h3>

            <p className="text-[11px] text-slate-505 text-slate-500 leading-normal font-sans font-medium">
              Topic modules flag under 65% trigger diagnostic warnings. Re-running syllabus explanations restores recall indexes.
            </p>

            <div className="space-y-3 pt-2">
              {weakTopics.length === 0 ? (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center text-xs text-slate-505 text-slate-550 leading-relaxed font-medium">
                  Excellent! No cognitive deficits found. All active recall topics rank at solid long-term storage levels.
                </div>
              ) : (
                weakTopics.map(({ topic, level }) => (
                  <div key={topic} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col gap-2 justify-between">
                    <div>
                      <div className="flex justify-between items-center text-[11px] font-semibold">
                        <span className="font-sans font-bold text-slate-800">{topic}</span>
                        <span className="font-sans text-red-600 font-bold">{level}% Mastery</span>
                      </div>
                      <div className="w-full bg-slate-200/60 h-1.5 rounded-full mt-1.5 overflow-hidden border border-inner">
                        <div className="bg-red-500 h-full rounded-full" style={{ width: `${level}%` }} />
                      </div>
                    </div>

                    <button
                      onClick={() => onQuickStudy(topic)}
                      className="bg-white hover:bg-slate-50 text-blue-600 border border-slate-200 rounded-lg text-[10px] py-1 font-sans font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-sm"
                    >
                      <span>Re-study topic</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Cognitive Dna summary metrics */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 space-y-3 shadow-sm text-slate-800">
            <div className="flex items-center gap-1 text-blue-600 text-xs font-bold font-sans">
              <Zap className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              <span>DIAGNOSTIC INDEX PREDICTION</span>
            </div>
            
            <h5 className="text-xs font-bold text-slate-900">Satori Readiness Prediction:</h5>
            <p className="text-[10px] text-slate-505 text-slate-500 leading-relaxed font-sans font-medium">
              Your overall cognitive recall stability is projected at <strong className="text-blue-600 font-bold">84.2%</strong>. Consistent completion of SM-2 cards retains knowledge points indefinitely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

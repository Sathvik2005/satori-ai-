/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar, 
  Clock, 
  CheckSquare, 
  Square, 
  RotateCcw, 
  Play, 
  Pause, 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Award, 
  AlertCircle,
  TrendingUp,
  XCircle,
  CheckCircle
} from 'lucide-react';
import { StudyPlan, UserStats } from '../types';

interface StudyPlannerProps {
  stats: UserStats;
  studyPlan: StudyPlan | null;
  onGenerateStudyPlan: (goal: string) => Promise<any>;
  onToggleTask: (id: string) => Promise<any>;
  isLoading: boolean;
}

export default function StudyPlanner({
  stats,
  studyPlan,
  onGenerateStudyPlan,
  onToggleTask,
  isLoading
}: StudyPlannerProps) {
  const [goalInput, setGoalInput] = useState('');
  
  // Pomodoro focus timer state
  const [timerActive, setTimerActive] = useState(false);
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [initialMinutes, setInitialMinutes] = useState(25);
  const [pomodoroCompleted, setPomodoroCompleted] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds(prev => prev - 1);
        } else if (minutes > 0) {
          setMinutes(prev => prev - 1);
          setSeconds(59);
        } else {
          // Timer finished!
          setTimerActive(false);
          setPomodoroCompleted(true);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, minutes, seconds]);

  const toggleTimer = () => {
    setTimerActive(!timerActive);
  };

  const resetTimer = (mins = 25) => {
    setTimerActive(false);
    setMinutes(mins);
    setSeconds(0);
    setInitialMinutes(mins);
    setPomodoroCompleted(false);
  };

  const selectPrebuiltTimer = (mins: number) => {
    resetTimer(mins);
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalInput.trim()) return;
    await onGenerateStudyPlan(goalInput);
  };

  const progressPercent = studyPlan 
    ? Math.round((studyPlan.tasks.filter(t => t.completed).length / studyPlan.tasks.length) * 100) 
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16 space-y-8 text-slate-800">
      {/* Search Plan input */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-3 relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-sans font-bold">
            <Calendar className="w-3.5 h-3.5" />
            <span>AI COGNITIVE STUDY PATH CALENDAR</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">
            Satori Study Pathway Planner
          </h1>
          <p className="text-sm text-slate-606 text-slate-600 leading-relaxed font-sans font-medium">
            Design an adaptive task calendar mapped dynamically to your long-term scientific training goal.
          </p>

          <form onSubmit={handleCreatePlan} className="flex flex-col sm:flex-row gap-3 pt-4" id="generate-plan-form">
            <input 
              type="text" 
              placeholder="E.g., Master Neural Networks in 10 days, Prepare for Biology exam" 
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="flex-1 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 text-slate-800 placeholder:text-slate-400 outline-none text-sm font-sans font-medium focus-within:border-blue-500/50"
              disabled={isLoading}
              id="plan-goal-input"
            />
            <button
              type="submit"
              disabled={isLoading || !goalInput.trim()}
              className="bg-blue-650 bg-blue-600 hover:bg-blue-505 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border-none shadow-sm"
              id="plan-generate-btn"
            >
              <span>{isLoading ? 'Creating Plan...' : 'Design Calendar'}</span>
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </form>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center space-y-6 shadow-sm">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
            <Calendar className="w-6 h-6 text-blue-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-slate-900 font-bold font-sans">Drafting Learning Pathway</h3>
            <p className="text-xs text-slate-505 text-slate-500 font-sans font-bold">Splicing daily concept nodes chronologically...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Calendar List Panel */}
          <div className="md:col-span-2 space-y-6">
            {studyPlan ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-full font-sans font-bold">
                      {studyPlan.durationDays} Days Duration
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-2 font-sans">{studyPlan.goal}</h2>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-black text-blue-600 font-sans">{progressPercent}%</span>
                    <span className="text-[10px] text-slate-400 block uppercase font-sans font-bold tracking-wider">completed</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="bg-slate-100 h-2 w-full rounded-full overflow-hidden border border-slate-200">
                  <div className="bg-blue-600 h-full rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
                </div>

                <div className="space-y-4 pt-2">
                  {studyPlan.tasks.map((task) => (
                    <div 
                      key={task.id}
                      onClick={() => onToggleTask(task.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex gap-4 items-start shadow-sm ${
                        task.completed 
                          ? 'bg-emerald-50/50 border-emerald-100 opacity-80' 
                          : 'bg-white hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      <button className="pt-0.5 text-slate-400 hover:text-blue-600 cursor-pointer flex-shrink-0 bg-transparent border-none">
                        {task.completed ? (
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-405 text-slate-400" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-sans font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-505 text-slate-500">
                            Day {task.day}
                          </span>
                          <span className={`text-xs font-bold ${task.completed ? 'text-slate-500 line-through' : 'text-slate-805'}`}>{task.title}</span>
                        </div>
                        <p className="text-xs text-slate-505 text-slate-500 leading-relaxed font-sans font-medium">{task.description}</p>
                        <div className="text-[9px] text-blue-600 font-sans uppercase font-bold">Focus Topic: {task.topic}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 p-20 rounded-3xl text-center space-y-4 shadow-sm">
                <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
                <div>
                  <h4 className="text-slate-800 font-bold text-sm">Learning Timeline Empty</h4>
                  <p className="text-xs text-slate-500 font-sans font-medium">Formulate a goal to generate an AI daily agenda.</p>
                </div>
              </div>
            )}
          </div>

          {/* DND Pomodoro focus panel */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between h-[450px] shadow-sm">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 font-sans">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>Deep Focus Pomodoro</span>
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Unlock distraction-free focus block cycles to maximize your retention.
              </p>
            </div>

            {/* Pomodoro radial ticking block */}
            <div className="bg-slate-50 flex-1 my-4 border border-slate-200 rounded-xl relative flex flex-col items-center justify-center p-6 text-center">
              {pomodoroCompleted ? (
                <div className="space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto animate-bounce" />
                  <h4 className="text-xs font-bold text-slate-800">Cycle Finished!</h4>
                  <p className="text-[10px] text-slate-505 text-slate-500 max-w-[160px] mx-auto font-medium">Take 5 minutes break and trigger the next block.</p>
                  <button onClick={() => resetTimer(initialMinutes)} className="text-[10px] text-blue-600 underline font-sans font-bold cursor-pointer bg-transparent border-none">Reset timer</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Digital timer */}
                  <div className="text-4xl font-bold font-sans tracking-wider text-slate-900">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                  </div>

                  <span className="text-[10px] text-slate-400 uppercase font-sans font-semibold tracking-wider animate-pulse block">
                    {timerActive ? '🔴 FOCUS TICKING...' : '⏸ PAUSED'}
                  </span>

                  {/* Manual clock selectors */}
                  <div className="flex gap-1.5 justify-center pt-2">
                    <button 
                      onClick={() => selectPrebuiltTimer(10)} 
                      className={`text-[9px] font-sans font-bold px-2.5 py-1 rounded bg-white border text-slate-600 cursor-pointer ${initialMinutes === 10 ? 'border-blue-500 text-blue-600' : 'border-slate-205 border-slate-200'}`}
                    >
                      10m
                    </button>
                    <button 
                      onClick={() => selectPrebuiltTimer(25)} 
                      className={`text-[9px] font-sans font-bold px-2.5 py-1 rounded bg-white border text-slate-600 cursor-pointer ${initialMinutes === 25 ? 'border-blue-500 text-blue-600' : 'border-slate-205 border-slate-200'}`}
                    >
                      25m
                    </button>
                    <button 
                      onClick={() => selectPrebuiltTimer(45)} 
                      className={`text-[9px] font-sans font-bold px-2.5 py-1 rounded bg-white border text-slate-600 cursor-pointer ${initialMinutes === 45 ? 'border-blue-500 text-blue-600' : 'border-slate-205 border-slate-200'}`}
                    >
                      45m
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Timers controls */}
            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={pomodoroCompleted}
                onClick={toggleTimer}
                className={`py-2 px-3 rounded-lg text-xs font-sans font-bold flex items-center justify-center gap-1 cursor-pointer border-none ${
                  timerActive 
                    ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' 
                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
                }`}
              >
                {timerActive ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{timerActive ? 'Pause' : 'Focus'}</span>
              </button>

              <button
                onClick={() => resetTimer(initialMinutes)}
                className="bg-white border border-slate-205 border-slate-200 text-slate-600 hover:text-slate-800 rounded-lg text-xs font-sans font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

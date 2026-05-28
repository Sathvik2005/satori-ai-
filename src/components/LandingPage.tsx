/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Brain, 
  Play, 
  Clock, 
  Volume2, 
  Award, 
  ChevronRight, 
  Cpu, 
  GitBranch, 
  ShieldCheck, 
  CheckCircle2, 
  TrendingUp, 
  Activity, 
  UserCheck 
} from 'lucide-react';

interface LandingPageProps {
  onStartLearning: (initialTopic?: string) => void;
  onExploreCommunity: () => void;
  isPremium: boolean;
  onUpgrade: () => void;
}

export default function LandingPage({ onStartLearning, onExploreCommunity, isPremium, onUpgrade }: LandingPageProps) {
  const [trialInput, setTrialInput] = useState('');

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trialInput.trim()) {
      onStartLearning(trialInput);
    } else {
      onStartLearning('Feynman Technique');
    }
  };

  const sampleTopics = [
    'Quantum Computing',
    'Feynman Technique',
    'Machine Learning',
    'Crypto Mining',
    'Spaced Repetition'
  ];

  return (
    <div className="bg-slate-50 text-slate-800 min-h-screen overflow-hidden font-sans relative">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-400/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Hero Section */}
      <header className="max-w-7xl mx-auto px-6 pt-16 pb-20 md:py-24 text-center relative z-10 flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100 text-blue-700 text-xs font-sans mb-6 backdrop-blur-md font-semibold"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-blue-500" />
          <span>V1.4.0 Live: Advanced Multimodal EdTech SaaS</span>
        </motion.div>

        <motion.h1 
          className="text-4xl sm:text-6xl lg:text-7xl font-sans font-bold tracking-tight text-slate-900 max-w-5xl leading-[1.1] mb-6"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.8 }}
        >
          Master Any Complex Topic <br className="hidden sm:inline" />
          With AI-Powered Structural Clarity
        </motion.h1>

        <motion.p 
          className="text-slate-600 text-lg sm:text-xl max-w-3xl leading-relaxed mb-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          Satori is a premium learning operating system that decompresses complex concepts into multi-level breakdowns, interactive quizzes, adaptive study schedules, and neural auditory reviews.
        </motion.p>

        {/* Free-tier Trial Input Bar */}
        <motion.form 
          onSubmit={handleQuickSubmit}
          className="w-full max-w-2xl bg-white p-1.5 rounded-2xl border border-slate-200 focus-within:border-blue-500/50 shadow-lg flex flex-col sm:flex-row gap-2 mb-8 backdrop-blur"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          id="trial-form"
        >
          <input 
            type="text" 
            placeholder="What do you want to master deep today? (e.g. Quantum Computing)" 
            value={trialInput}
            onChange={(e) => setTrialInput(e.target.value)}
            className="flex-1 bg-transparent px-4 py-3.5 outline-none text-slate-800 placeholder:text-slate-400 text-sm focus:ring-0"
            id="trial-input"
          />
          <button 
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white px-7 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 shadow-md transition-all duration-200 cursor-pointer active:scale-[0.98] border-none"
            id="trial-submit-btn"
          >
            <span>Explain Instantly</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </motion.form>

        {/* Quick Suggestion Tags */}
        <motion.div 
          className="flex flex-wrap justify-center items-center gap-2.5 text-xs text-slate-500 max-w-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <span className="font-sans font-semibold text-slate-400">Trending topics:</span>
          {sampleTopics.map((item) => (
            <button
              key={item}
              onClick={() => onStartLearning(item)}
              className="bg-white hover:bg-slate-100 text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition-all duration-150 text-[11px] font-sans font-medium"
            >
              {item}
            </button>
          ))}
        </motion.div>
      </header>

      {/* Trust Metrics Grid */}
      <section className="border-y border-slate-200 bg-white/60 py-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-blue-600 font-sans">1.2M+</div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Concepts Generated</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-indigo-600 font-sans">98.4%</div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Accuracy Grade</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-blue-600 font-sans">24/7</div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">AI Speech Support</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-indigo-600 font-sans">SM-2</div>
            <div className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Algorithmic Engine</div>
          </div>
        </div>
      </section>

      {/* Interactive Core Capabilities */}
      <section className="max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-4xl font-sans font-bold text-slate-800">The Ultimate Learning Tech Stack</h2>
          <p className="text-slate-505 mt-3 max-w-2xl mx-auto">Satori utilizes five advanced learning pillars designed out of cognitive psychology and LLM engineering.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Pillar 1 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-500/30 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Multi-Level Compression</h3>
            <p className="text-sm text-slate-505 leading-relaxed">
              Dynamically switch an explanation from pure child metaphors, structured college study guides, up to advanced theoretical trade-offs.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-indigo-500/30 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">SM-2 Spaced Repetition</h3>
            <p className="text-sm text-slate-550 leading-relaxed text-slate-500">
              Auto-generate flashcards from your custom study target and review them algorithmically. Ease factor scales with recall accuracy.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-500/30 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 transition-transform">
              <GitBranch className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Automated Node Graphs</h3>
            <p className="text-sm text-slate-550 leading-relaxed text-slate-500">
              Visualize conceptual dependencies. See connected prerequisite layers and related theories inside an AI-generated node relationship graph.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-indigo-500/30 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-650 text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
              <Volume2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Auditory AI Tutor</h3>
            <p className="text-sm text-slate-550 leading-relaxed text-slate-500">
              Generate studio-quality voice-overs for explanations with high-fidelity prebuilt voice synthesis engines to listen on the go.
            </p>
          </div>

          {/* Pillar 5 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-blue-500/30 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-650 text-blue-600 mb-6 group-hover:scale-110 transition-transform">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Adaptive Graded Testing</h3>
            <p className="text-sm text-slate-550 leading-relaxed text-slate-500">
              Take AI-generated quizzes that check actual core grasp. Get deep explanations after every response to identify learning loopholes.
            </p>
          </div>

          {/* Pillar 6 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 hover:border-indigo-500/30 transition-all duration-300 group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-650 text-indigo-600 mb-6 group-hover:scale-110 transition-transform">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">XP and Streak Gamification</h3>
            <p className="text-sm text-slate-550 leading-relaxed text-slate-500">
              Maintain daily learning targets, accumulate levels and stars, and spend credits to purchase custom badges and themes.
            </p>
          </div>
        </div>
      </section>

      {/* Multimodal Demo Segment */}
      <section className="bg-slate-100/30 border-y border-slate-200 py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="text-xs text-blue-600 font-sans font-bold uppercase tracking-wider mb-2">Multimodal AI Power</div>
            <h2 className="text-3xl sm:text-5xl font-sans font-bold text-slate-900 leading-tight">Combine Audio, Dynamic Visual Graphs and Interactive Quoting</h2>
            <p className="text-slate-600 mt-6 text-sm sm:text-base leading-relaxed">
              Don't compromise on learning methods. With Satori, you receive rigorous voice-overs, customized interactive text nodes, conceptual analogies, and code execution schemas inside one screen.
            </p>

            <ul className="mt-8 space-y-4 font-medium">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="text-sm text-slate-700">Custom voice tuning selection (Kore, Zephyr, Puck)</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="text-sm text-slate-700">AI-powered prerequisite mapping on a visual graph canvas</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span className="text-sm text-slate-700">Detailed SM-2 cards tailored instantly to your target</span>
              </li>
            </ul>

            <div className="mt-10 flex gap-4">
              <button 
                onClick={() => onStartLearning('Feynman Technique')}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors cursor-pointer border-none shadow-sm font-semibold"
              >
                Access Sample Lesson
              </button>
              <button 
                onClick={onExploreCommunity}
                className="text-slate-505 hover:text-blue-600 px-6 py-3 text-sm font-medium transition-colors flex items-center gap-2 border-none bg-transparent font-semibold"
              >
                <span>Browse Student Forum</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="relative">
            {/* Visual Glassmorphic Mock Box */}
            <div className="absolute inset-0 bg-blue-500/5 rounded-2xl blur-3xl pointer-events-none" />
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xl relative z-10 text-slate-805">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <span className="text-xs text-slate-400 font-mono">concept_feynman_technique.json</span>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs text-blue-600 font-sans font-bold">BEGINNER MODE</span>
                    <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                  </div>
                  <p className="text-xs text-slate-605 leading-relaxed italic">
                    "Learning the hard way without stripping away high-level words is like sailing a ship with an anchor dragged on the bottom..."
                  </p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <span className="text-xs text-indigo-600 font-sans font-bold block mb-1">CONCEPT GRAPH RELATIONSHIPS</span>
                  <div className="flex items-center gap-2 py-1">
                    <span className="text-[10px] bg-white px-2 py-1 rounded text-red-500 border border-slate-200">Prereq: Study Theory</span>
                    <span className="text-xs text-slate-400 font-mono">→</span>
                    <span className="text-[10px] bg-white px-2 py-1 rounded text-emerald-600 border border-slate-200">Core: Feynman Tech</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-emerald-650 text-emerald-600 font-sans font-bold">SPACED REPETITION ENFORCED</span>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-mono">SM-2 Ease Factor: 2.50 • Overdue</div>
                  </div>
                  <span className="text-xs bg-emerald-100 border border-emerald-200 text-emerald-700 px-2.5 py-1 rounded-lg font-bold">
                    Review Due
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing / Monetization Gated Modules */}
      <section className="max-w-7xl mx-auto px-6 py-24 relative z-10" id="pricing-section">
        <div className="text-center mb-16">
          <h2 className="text-2xl sm:text-4xl font-sans font-bold text-slate-800 font-bold">Flexible SaaS Pricing Plans</h2>
          <p className="text-slate-500 mt-3 max-w-2xl mx-auto">Sartori locks advanced modules behind premium models to preserve computational bandwidth.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Plan 1 */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-sm">
            <div>
              <div className="text-xs text-slate-400 font-sans font-bold uppercase tracking-wider mb-2">EXPLORER BASELINE</div>
              <h3 className="text-2xl font-bold text-slate-800">Free Tier</h3>
              <p className="text-slate-505 text-slate-500 text-sm mt-3">Basic multi-level explanation lookups for simplified learning.</p>
              
              <div className="my-6">
                <span className="text-4xl font-bold text-slate-800 font-sans font-black">$0</span>
                <span className="text-xs text-slate-450 text-slate-400 font-sans"> / forever</span>
              </div>

              <ul className="space-y-3 pt-6 border-t border-slate-100 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  <span>3 Standard Concept Explanations</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  <span>Interactive Flashcards access</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  <span>Basic study statistics</span>
                </li>
                <li className="flex items-center gap-2 text-slate-400 line-through">
                  <span>No premium Gemini audio readings</span>
                </li>
                <li className="flex items-center gap-2 text-slate-400 line-through">
                  <span>No customized calendar pathways</span>
                </li>
              </ul>
            </div>

            <button
              onClick={() => onStartLearning()}
              className="mt-8 bg-slate-100 hover:bg-slate-200 text-slate-700 w-full py-3 rounded-xl font-medium text-sm transition-colors cursor-pointer outline-none border border-slate-200"
            >
              Start for Free
            </button>
          </div>

          {/* Plan 2 */}
          <div className="bg-gradient-to-b from-white to-blue-50/10 p-8 rounded-2xl border-2 border-blue-500 flex flex-col justify-between relative shadow-blue-500/5 shadow-xl">
            <div className="absolute top-0 right-6 translate-y-[-50%] bg-blue-600 text-white text-[10px] font-sans font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-blue-400">
              Most Popular
            </div>

            <div>
              <div className="text-xs text-blue-600 font-sans font-bold uppercase tracking-wider mb-2">INFINITE MASTERY</div>
              <h3 className="text-2xl font-bold text-slate-800 font-bold">Satori Scholar</h3>
              <p className="text-slate-600 text-sm mt-3">Infinite deep inquiries, custom visual graphs, and dynamic audio spoken explanations.</p>
              
              <div className="my-6">
                <span className="text-4xl font-bold text-blue-600 font-sans font-black">$12</span>
                <span className="text-xs text-slate-400 font-sans text-slate-400"> / month</span>
              </div>

              <ul className="space-y-3 pt-6 border-t border-blue-100 text-sm text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-105 text-blue-600" />
                  <span>Unlimited High-Quality AI inquiries</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-105 text-blue-600" />
                  <span>Studio Voice explanation outputs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-105 text-blue-600" />
                  <span>Unlimited Quiz & exam challenges</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-105 text-blue-600" />
                  <span>Active Study Calendar Planner & goal track</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-105 text-blue-600" />
                  <span>Interactive Node dependency visualizer</span>
                </li>
              </ul>
            </div>

            <button
              onClick={onUpgrade}
              className="mt-8 bg-blue-600 hover:bg-blue-500 text-white w-full py-3 rounded-xl font-bold text-sm transition-colors cursor-pointer outline-none shadow-md active:scale-[0.98] border-none font-semibold"
            >
              {isPremium ? 'Plan Active' : 'Upgrade to Premium'}
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-12 text-center text-slate-400 text-xs font-sans relative z-10 bg-white">
        <p>© 2026 Satori AI Inc. Designed in Silicon Valley for frictionless cognitive compression.</p>
      </footer>
    </div>
  );
}

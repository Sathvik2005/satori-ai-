/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  Layers, 
  RotateCw, 
  Check, 
  X, 
  Zap, 
  RotateCcw, 
  Info, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { SRSCard, UserStats } from '../types';

interface SRSReviewProps {
  stats: UserStats;
  srsCards: SRSCard[];
  onGenerateFlashcards: (topic: string) => Promise<any>;
  onReviewCard: (cardId: string, score: number) => Promise<any>;
  isLoading: boolean;
  onNavigate: (view: string) => void;
}

export default function SRSReview({
  stats,
  srsCards,
  onGenerateFlashcards,
  onReviewCard,
  isLoading,
  onNavigate
}: SRSReviewProps) {
  const [topicInput, setTopicInput] = useState('');
  const [activeReviewDeck, setActiveReviewDeck] = useState<SRSCard[]>([]);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardsReviewedCount, setCardsReviewedCount] = useState(0);
  const [flashcardCreationError, setFlashcardCreationError] = useState<string | null>(null);

  // filter only overdue cards for the active review session
  const overdueCards = srsCards.filter(card => {
    return new Date(card.dueDate).getTime() <= Date.now();
  });

  const launchReviewSession = () => {
    if (overdueCards.length === 0) return;
    setActiveReviewDeck(overdueCards);
    setIsSessionActive(true);
    setCurrentIdx(0);
    setIsFlipped(false);
    setCardsReviewedCount(0);
  };

  const handleGenerateCards = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;
    setFlashcardCreationError(null);
    try {
      const res = await onGenerateFlashcards(topicInput);
      if (res && res.error) {
        setFlashcardCreationError(res.error);
      } else {
        setTopicInput('');
        // Alert completion or instruct to click "Review Deck"
      }
    } catch (e) {
      setFlashcardCreationError('Failed to generate cards. AI endpoint failed.');
    }
  };

  const submitScore = async (score: number) => {
    const card = activeReviewDeck[currentIdx];
    await onReviewCard(card.id, score);
    
    setCardsReviewedCount(prev => prev + 1);
    setIsFlipped(false);

    // If more cards left, increment index, else finish session
    if (currentIdx < activeReviewDeck.length - 1) {
      setTimeout(() => {
        setCurrentIdx(prev => prev + 1);
      }, 150);
    } else {
      setIsSessionActive(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16 space-y-8 text-slate-800">
      {/* Search and Auto-Gen Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-3 relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-sans font-bold">
            <Layers className="w-3.5 h-3.5" />
            <span>SM-2 SPACED REPETITION OPERATING SYSTEM</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">
            Satori Memory Flashcard Deck
          </h1>
          <p className="text-sm text-slate-605 text-slate-600 leading-relaxed font-sans font-medium">
            Apply automated flashcards generation for any topic. The SM-2 spaced schedule flattens your forgetting curve dynamically.
          </p>

          <form onSubmit={handleGenerateCards} className="flex flex-col sm:flex-row gap-3 pt-4" id="generate-flashcard-form">
            <input 
              type="text" 
              placeholder="Topic name (e.g. Feynman Technique, Cellular Mitosis)" 
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              className="flex-1 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 text-slate-800 placeholder:text-slate-400 outline-none text-sm font-sans font-medium focus-within:border-blue-500/55"
              disabled={isLoading}
              id="srs-topic-input"
            />
            <button
              type="submit"
              disabled={isLoading || !topicInput.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border-none shadow-sm"
              id="srs-generate-btn"
            >
              <span>{isLoading ? 'Creating Flashcards...' : 'Compile cards'}</span>
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </form>
        </div>
      </div>

      {flashcardCreationError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-750 text-sm flex gap-2 font-medium">
          <Info className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span>{flashcardCreationError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center space-y-6 shadow-sm">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-blue-650 border-t-blue-600 animate-spin" />
            <Layers className="w-6 h-6 text-blue-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-slate-900 font-bold font-sans">Compiling Active Recall Flashcards</h3>
            <p className="text-xs text-slate-505 text-slate-500 font-sans font-bold">Formulating conceptual front cards and back solutions...</p>
          </div>
        </div>
      ) : isSessionActive && activeReviewDeck.length > 0 ? (
        /* Inside active flashcard review session */
        <div className="space-y-6">
          <div className="flex justify-between items-center text-xs text-slate-500 font-bold">
            <span>Category Focus: <strong className="text-slate-800 font-sans">{activeReviewDeck[currentIdx].topic}</strong></span>
            <span>Card {currentIdx + 1} of {activeReviewDeck.length}</span>
          </div>

          {/* Staged flipping card container */}
          <div 
            onClick={() => setIsFlipped(!isFlipped)}
            className="h-80 w-full perspective-1000 cursor-pointer group select-none relative"
          >
            <div className={`relative w-full h-full duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
              
              {/* Front Plate */}
              <div className="absolute inset-0 w-full h-full bg-white border border-slate-200 rounded-3xl p-8 flex flex-col justify-between backface-hidden shadow-sm">
                <div className="flex justify-between items-start text-[10px] text-slate-400 font-sans uppercase font-bold">
                  <span>Front: Prompt Card</span>
                  <RotateCw className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:rotate-45 transition-transform" />
                </div>

                <div className="text-center py-6">
                  <h4 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed font-sans max-w-2xl mx-auto">
                    {activeReviewDeck[currentIdx].front}
                  </h4>
                </div>

                <div className="text-center text-[11px] text-slate-400 font-sans font-bold">
                  Click prompt to flip and reveal recall explanation
                </div>
              </div>

              {/* Back Plate */}
              <div className="absolute inset-0 w-full h-full bg-white border-2 border-blue-500 rounded-3xl p-8 flex flex-col justify-between backface-hidden rotate-y-180 shadow-md">
                <div className="flex justify-between items-start text-[10px] text-blue-600 font-sans uppercase font-bold">
                  <span>Back: Deep Recall explanation</span>
                  <RotateCw className="w-4 h-4 text-blue-650 text-blue-600" />
                </div>

                <div className="text-center py-4">
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-sans max-w-2xl mx-auto italic font-medium">
                    {activeReviewDeck[currentIdx].back}
                  </p>
                </div>

                {/* SM-2 algorithm variables block */}
                <div className="flex justify-center gap-4 text-[9px] text-slate-450 text-slate-400 font-sans font-bold border-t border-slate-100 pt-3">
                  <span>Repetitions: {activeReviewDeck[currentIdx].repetitions || 0}</span>
                  <span>Ease Factor: {activeReviewDeck[currentIdx].easeFactor || 2.5}</span>
                  <span>Interval: {activeReviewDeck[currentIdx].interval || 1}d</span>
                </div>
              </div>

            </div>
          </div>

          {/* Spaced repetition rating shelf */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
            <span className="text-xs text-slate-600 font-semibold font-sans">How was your memory recall confidence?</span>

            <div className="flex gap-2.5 w-full sm:w-auto">
              {/* Score 1 - Reset */}
              <button
                onClick={() => submitScore(1)}
                className="flex-1 sm:flex-none bg-red-50 hover:bg-red-100 border border-red-200 text-red-650 text-red-600 font-sans font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                title="Forgot entirely. Reset interval to tomorrow."
              >
                Again (Tomorrow)
              </button>

              {/* Score 3 - Medium */}
              <button
                onClick={() => submitScore(3)}
                className="flex-1 sm:flex-none bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-sans font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                title="Stumbled but correct. Increment minor schedule."
              >
                Hard (A few days)
              </button>

              {/* Score 5 - Smooth */}
              <button
                onClick={() => submitScore(5)}
                className="flex-1 sm:flex-none bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-sans font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors"
                title="Frictionless. High ease multiplier adjustment."
              >
                Easy (Slightly further)
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty / finished / deck review manager dashboard */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Deck metrics card */}
          <div className="md:col-span-2 bg-white p-8 rounded-3xl border border-slate-200 flex flex-col justify-between space-y-6 shadow-sm">
            <div className="space-y-3">
              <span className="text-xs text-slate-400 uppercase font-sans font-bold tracking-wider">Algorithmic metrics</span>
              <h3 className="text-lg font-bold text-slate-900 font-sans">Forgetting Curve Status</h3>
              <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                We organize all active recall flashcards in memory intervals. Cards appear here right before they decline past your long-term retention index threshold.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-sans font-bold">PENDING SCHEDULE REVIEW</div>
                  <div className="text-2xl font-bold font-sans text-blue-600 mt-1">{overdueCards.length} Cards</div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-sans font-bold">TOTAL ACTIVE SHELF DECK</div>
                  <div className="text-2xl font-bold font-sans text-indigo-600 mt-1">{srsCards.length} Cards</div>
                </div>
              </div>
            </div>

            <button
              disabled={overdueCards.length === 0}
              onClick={launchReviewSession}
              className={`w-full py-3 rounded-xl font-bold text-xs font-sans uppercase tracking-wider transition-all cursor-pointer border-none ${
                overdueCards.length > 0 
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              Start Review session ({overdueCards.length} due)
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-xs text-amber-600 font-bold font-sans">
              <Info className="w-3.5 h-3.5" />
              <span>THE SM-2 SYSTEM</span>
            </div>
            <h4 className="text-sm font-bold text-slate-900">How SM-2 Works:</h4>
            
            <ul className="text-[11px] text-slate-550 text-slate-500 space-y-3 font-medium">
              <li className="leading-relaxed">
                <strong className="text-slate-805 block">Repetitions:</strong> Counts consecutive recall successes.
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-805 block">Ease Factor:</strong> Multiplying constant showing how simple a term was; drops by 0.20 on failures and increments slightly on ease.
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-805 block">Interval:</strong> Number of days before card is scheduled due again: calculated chronologically.
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

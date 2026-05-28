/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Award, 
  HelpCircle, 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Zap, 
  Gem, 
  Cpu, 
  Sparkles,
  ArrowRight,
  Info 
} from 'lucide-react';
import { Quiz, QuizQuestion } from '../types';

interface QuizModuleProps {
  currentQuiz: Quiz | null;
  onGenerateQuiz: (topic: string) => Promise<any>;
  isLoading: boolean;
  onAddXP: (amount: number, reason: string) => void;
  onAddGems: (amount: number) => void;
  onUpdateCompletedQuizCount: () => void;
  onUpdateMastery: (topic: string, increment: number) => void;
}

export default function QuizModule({
  currentQuiz,
  onGenerateQuiz,
  isLoading,
  onAddXP,
  onAddGems,
  onUpdateCompletedQuizCount,
  onUpdateMastery
}: QuizModuleProps) {
  const [topicInput, setTopicInput] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  
  // Quiz progress state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [isSubmitError, setIsSubmitError] = useState<string | null>(null);

  const startNewQuizGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;
    setIsSubmitError(null);
    try {
      const res = await onGenerateQuiz(topicInput);
      if (res && res.error) {
        setIsSubmitError(res.error);
      } else {
        // Reset local quiz session
        setCurrentIdx(0);
        setSelectedIdx(null);
        setIsAnswerLocked(false);
        setCorrectAnswersCount(0);
        setQuizFinished(false);
      }
    } catch (err) {
      setIsSubmitError('Quiz generation error. The server pipeline failed.');
    }
  };

  const handleOptionClick = (idx: number) => {
    if (isAnswerLocked) return;
    setSelectedIdx(idx);
  };

  const lockAnswer = () => {
    if (selectedIdx === null || isAnswerLocked || !currentQuiz) return;
    setIsAnswerLocked(true);
    
    const question = currentQuiz.questions[currentIdx];
    if (selectedIdx === question.correctAnswerIndex) {
      setCorrectAnswersCount(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (!currentQuiz) return;
    
    if (currentIdx < currentQuiz.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedIdx(null);
      setIsAnswerLocked(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setQuizFinished(true);
    
    // Awards calculation
    if (currentQuiz) {
      const xpWon = correctAnswersCount * 20 + 20; // 20 XP per node, plus 20 bonus!
      const gemsWon = correctAnswersCount * 4; // 4 gems per correct node
      
      onAddXP(xpWon, `Scored ${correctAnswersCount}/${currentQuiz.questions.length} in ${currentQuiz.topic}`);
      if (gemsWon > 0) {
        onAddGems(gemsWon);
      }
      onUpdateCompletedQuizCount();
      onUpdateMastery(currentQuiz.topic, correctAnswersCount * 8);
    }
  };

  const restartQuiz = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setIsAnswerLocked(false);
    setCorrectAnswersCount(0);
    setQuizFinished(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pb-16 space-y-8 text-slate-800">
      {/* Quiz setup bar */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="space-y-3 relative z-10">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-sans font-bold">
            <Cpu className="w-3.5 h-3.5" />
            <span>AI TEST ENGINE & EXAM COGNITION</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 font-sans">
            Adaptive Testing Sandbox
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed font-sans font-medium">
            Generate multiple choice graded assessments containing comprehensive explanations for diagnostic loop feedback.
          </p>

          <form onSubmit={startNewQuizGenerate} className="flex flex-col sm:flex-row gap-3 pt-4" id="generate-quiz-form">
            <input 
              type="text" 
              placeholder="Enter Quiz Topic (e.g., Cryptography, Mitochondria)" 
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              className="flex-1 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 text-slate-800 placeholder:text-slate-400 outline-none text-sm font-sans font-medium focus-within:border-blue-500/50"
              disabled={isLoading}
              id="quiz-topic-input"
            />
            <button
              type="submit"
              disabled={isLoading || !topicInput.trim()}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 border-none shadow-sm"
              id="quiz-generate-btn"
            >
              <span>{isLoading ? 'Compiling Quiz...' : 'Generate challenge'}</span>
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </form>
        </div>
      </div>

      {isSubmitError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex gap-2 shadow-sm font-medium">
          <Info className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span>{isSubmitError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center space-y-6 shadow-sm">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
            <Sparkles className="w-6 h-6 text-blue-600 absolute inset-0 m-auto animate-pulse" />
          </div>
          <div className="space-y-1">
            <h3 className="text-slate-800 font-bold font-sans">Compiling Quiz Syllabus Schema</h3>
            <p className="text-xs text-slate-505 text-slate-500 font-sans font-bold">Tuning multiple choices inputs & debugging logical options...</p>
          </div>
        </div>
      ) : quizFinished && currentQuiz ? (
        /* Final results panel */
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-8 relative overflow-hidden shadow-sm"
        >
          <div className="absolute inset-0 bg-blue-500/5 rounded-3xl blur-3xl pointer-events-none" />
          <div className="max-w-md mx-auto space-y-4 relative z-10">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto">
              <Award className="w-10 h-10" />
            </div>

            <h2 className="text-2xl font-bold font-sans text-slate-950 font-sans">Test Complete!</h2>
            
            <p className="text-sm text-slate-650 text-slate-600 leading-relaxed font-sans font-medium">
              You scored <span className="text-blue-600 font-bold">{correctAnswersCount}</span> out of <span className="text-slate-800 font-bold">{currentQuiz.questions.length}</span> correct answers on the topic: <span className="font-bold text-slate-800">{currentQuiz.topic}</span>.
            </p>

            <div className="grid grid-cols-2 gap-4 py-4">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-400 uppercase font-sans font-bold tracking-wider">Total XP Gain</div>
                <div className="text-xl font-bold text-blue-600 mt-1">+{correctAnswersCount * 20 + 20} XP</div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="text-xs text-slate-400 uppercase font-sans font-bold tracking-wider">Gems earned</div>
                <div className="text-xl font-bold text-emerald-600 mt-1 flex items-center justify-center gap-1">
                  <Gem className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                  <span>+{correctAnswersCount * 4}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={restartQuiz}
                className="bg-white hover:bg-slate-50 text-slate-750 border border-slate-200 px-5 py-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Repeat Test</span>
              </button>

              <button
                onClick={() => onGenerateQuiz(currentQuiz.topic)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-3 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border-none"
              >
                <span>New Graded Test</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      ) : currentQuiz ? (
        /* Inside Quiz questions loop */
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          {/* Progress header bar */}
          <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center text-xs text-slate-500 font-semibold font-sans">
            <span className="uppercase">Quiz Category: <strong className="text-slate-800 font-bold">{currentQuiz.topic}</strong></span>
            <span>Question {currentIdx + 1} of {currentQuiz.questions.length}</span>
          </div>

          <div className="bg-slate-100 h-1.5 w-full">
            <div 
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${((currentIdx) / currentQuiz.questions.length) * 100}%` }}
            />
          </div>

          <div className="p-6 md:p-8 space-y-6">
            {/* Question title */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 uppercase font-sans font-bold px-2.5 py-0.5 rounded">
                  Difficulty: {currentQuiz.questions[currentIdx].difficulty}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 font-sans leading-relaxed">
                {currentQuiz.questions[currentIdx].question}
              </h3>
            </div>

            {/* Options grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {currentQuiz.questions[currentIdx].options.map((option, idx) => {
                const questionObj = currentQuiz.questions[currentIdx];
                const isSelected = selectedIdx === idx;
                const isCorrect = idx === questionObj.correctAnswerIndex;
                const isSelectionDoneAndWrong = isAnswerLocked && isSelected && !isCorrect;

                let btnStyles = 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-350';
                if (isSelected) {
                  btnStyles = 'bg-blue-50 border-blue-400 text-blue-700 ring-4 ring-blue-500/5';
                }
                if (isAnswerLocked) {
                  if (isCorrect) {
                    btnStyles = 'bg-emerald-50 border-emerald-400 text-emerald-800 ring-4 ring-emerald-500/5';
                  } else if (isSelectionDoneAndWrong) {
                    btnStyles = 'bg-red-50 border-red-300 text-red-700 ring-4 ring-red-500/5';
                  } else {
                    btnStyles = 'bg-slate-50/50 border-slate-100 text-slate-400 cursor-not-allowed';
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionClick(idx)}
                    disabled={isAnswerLocked}
                    className={`p-4 rounded-xl border text-left text-xs sm:text-sm font-semibold transition-all duration-150 flex items-start gap-3 cursor-pointer select-none ${btnStyles}`}
                  >
                    <span className="w-6 h-6 rounded-lg bg-slate-50 border border-slate-200 flex-shrink-0 flex items-center justify-center font-sans font-bold text-xs text-slate-500">
                      {String.fromCharCode(64 + 1 + idx)}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Explanations container shows up upon locking submission */}
            {isAnswerLocked && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                className={`p-5 rounded-2xl border ${
                  selectedIdx === currentQuiz.questions[currentIdx].correctAnswerIndex 
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                    : 'bg-red-50 text-red-800 border-red-200'
                } space-y-2 shadow-sm`}
              >
                <div className="flex items-center gap-2 font-sans text-[11px] font-bold">
                  {selectedIdx === currentQuiz.questions[currentIdx].correctAnswerIndex ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 uppercase">Correct answer!</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-red-650 text-red-600" />
                      <span className="text-red-700 uppercase">Incorrect match!</span>
                    </>
                  )}
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-slate-705 font-medium">
                  {currentQuiz.questions[currentIdx].explanation}
                </p>
              </motion.div>
            )}

            {/* Action drawer */}
            <div className="border-t border-slate-200 pt-6 flex justify-end gap-3">
              {!isAnswerLocked ? (
                <button
                  disabled={selectedIdx === null}
                  onClick={lockAnswer}
                  className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer border-none shadow-sm"
                >
                  Confirm Answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1 shadow-sm transition-all cursor-pointer border-none"
                >
                  <span>{currentIdx < currentQuiz.questions.length - 1 ? 'Next question' : 'Finish Quiz'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Welcome diagnostic landing fallback */
        <div className="bg-white rounded-3xl border border-slate-200 p-20 text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <HelpCircle className="w-12 h-12 text-slate-300 animate-pulse mx-auto" />
          <div className="space-y-1">
            <h3 className="text-slate-900 font-bold text-sm">No Active Quiz Deck</h3>
            <p className="text-xs text-slate-500 font-sans font-medium">
              Pick your target study focus concept and use our search box above to trigger dynamic quiz parsing.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

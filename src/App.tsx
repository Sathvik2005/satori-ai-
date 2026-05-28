/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Home, 
  BookOpen, 
  Cpu, 
  Layers, 
  Calendar, 
  Users, 
  TrendingUp, 
  Sparkles, 
  Gem, 
  User, 
  Globe, 
  Zap, 
  Crown, 
  Grid,
  CreditCard,
  X,
  CheckCircle2,
  Menu,
  ChevronDown
} from 'lucide-react';

// Shared types
import { TopicExplanation, Quiz, SRSCard, StudyPlan, UserStats, CommunityPost, RewardItem } from './types';

// Child components
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import TopicExplorer from './components/TopicExplorer';
import QuizModule from './components/QuizModule';
import SRSReview from './components/SRSReview';
import StudyPlanner from './components/StudyPlanner';
import CommunityBoard from './components/CommunityBoard';
import AnalyticsModule from './components/AnalyticsModule';

export default function App() {
  // Navigation state: 'landing' | 'dashboard' | 'explorer' | 'quiz' | 'srs' | 'planner' | 'community' | 'analytics'
  const [currentView, setCurrentView] = useState<string>('landing');
  
  // Data State
  const [stats, setStats] = useState<UserStats>({
    xp: 250,
    level: 1,
    streak: 3,
    completedTasksCount: 4,
    completedQuizzesCount: 2,
    gems: 75,
    unlockedBadges: ['pioneer'],
    masteryLevels: {
      'Quantum Computing': 45,
      'Feynman Technique': 90,
      'Vector Graphics': 15,
    },
    isPremium: false,
    premiumCreditsRemaining: 20
  });

  const [currentExplanation, setCurrentExplanation] = useState<TopicExplanation | null>(null);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [srsCards, setSrsCards] = useState<SRSCard[]>([]);
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [rewardItems, setRewardItems] = useState<RewardItem[]>([]);
  
  // Loading & Global Indicators
  const [isLoadingTopic, setIsLoadingTopic] = useState(false);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [isLoadingFlashcards, setIsLoadingFlashcards] = useState(false);
  const [isLoadingPlanner, setIsLoadingPlanner] = useState(false);

  // Billing Modal (Stripe checkout simulator)
  const [isBillingOpen, setIsBillingOpen] = useState(false);
  const [billingProcessing, setBillingProcessing] = useState(false);
  const [billingSuccess, setBillingSuccess] = useState(false);

  // Mobile menu control
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fetch initial state from database.json via server routes at boot
  useEffect(() => {
    async function initFetch() {
      try {
        const statsRes = await fetch('/api/user/status');
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setStats(statsData);
        }

        const cardsRes = await fetch('/api/srs');
        if (cardsRes.ok) {
          const cardsData = await cardsRes.json();
          setSrsCards(cardsData);
        }

        const planRes = await fetch('/api/study-plan');
        if (planRes.ok) {
          const planData = await planRes.json();
          setStudyPlan(planData);
        }

        const commRes = await fetch('/api/community');
        if (commRes.ok) {
          const commData = await commRes.json();
          setCommunityPosts(commData);
        }

        const rewardsRes = await fetch('/api/rewards');
        if (rewardsRes.ok) {
          const rewardsData = await rewardsRes.json();
          setRewardItems(rewardsData);
        }
      } catch (err) {
        console.error('Error conducting initial state database fetch:', err);
      }
    }
    initFetch();
  }, []);

  // Sync / fetch updates
  const refreshStats = async () => {
    try {
      const res = await fetch('/api/user/status');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const refreshRewards = async () => {
    try {
      const res = await fetch('/api/rewards');
      if (res.ok) {
        const data = await res.json();
        setRewardItems(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const refreshSrs = async () => {
    try {
      const res = await fetch('/api/srs');
      if (res.ok) {
        const data = await res.json();
        setSrsCards(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 1. Topic explaining engine trigger
  const handleExplainTopic = async (topic: string): Promise<any> => {
    setIsLoadingTopic(true);
    setCurrentView('explorer');
    try {
      const response = await fetch('/api/topics/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ concept: topic })
      });

      const body = await response.json();
      if (!response.ok) {
        return { error: body.error || 'Cognitive API rate limited.' };
      }

      setCurrentExplanation(body.data);
      // Award XP indirectly by refreshing stats
      await refreshStats();
      return body.data;
    } catch (err: any) {
      console.error(err);
      return { error: 'Cognitive API offline. Please verify network or key.' };
    } finally {
      setIsLoadingTopic(false);
    }
  };

  // 2. Graded Adaptive Quiz launcher
  const handleGenerateQuiz = async (topic: string): Promise<any> => {
    setIsLoadingQuiz(true);
    setCurrentView('quiz');
    try {
      const response = await fetch('/api/quizzes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });

      const body = await response.json();
      if (!response.ok) {
        return { error: body.error || 'Quiz pipeline error.' };
      }

      setCurrentQuiz(body);
      return body;
    } catch (err: any) {
      console.error(err);
      return { error: 'Failed to establish connection to quiz compiler.' };
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  // 3. Spaced Flashcards Generator
  const handleGenerateFlashcards = async (topic: string): Promise<any> => {
    setIsLoadingFlashcards(true);
    setCurrentView('srs');
    try {
      const response = await fetch('/api/srs/generate-flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });

      const body = await response.json();
      if (!response.ok) {
        return { error: body.error || 'Failed to compiles recall cards.' };
      }

      await refreshSrs();
      return body;
    } catch (err) {
      console.error(err);
      return { error: 'Flashcard pipeline timed out.' };
    } finally {
      setIsLoadingFlashcards(false);
    }
  };

  // 4. Study calendar path constructor
  const handleGenerateStudyPlan = async (goal: string): Promise<any> => {
    setIsLoadingPlanner(true);
    try {
      const response = await fetch('/api/study-plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, durationDays: 5 })
      });

      const body = await response.json();
      if (!response.ok) {
        return { error: body.error || 'Planner down.' };
      }

      setStudyPlan(body);
      await refreshStats();
      return body;
    } catch (e) {
      console.error(e);
      return { error: 'Scheduler connection failed.' };
    } finally {
      setIsLoadingPlanner(false);
    }
  };

  // 5. Card review rate updater
  const handleReviewCard = async (cardId: string, score: number): Promise<any> => {
    try {
      const res = await fetch('/api/srs/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, score })
      });
      const data = await res.json();
      await refreshSrs();
      await refreshStats();
      return data;
    } catch (e) {
      console.error(e);
    }
  };

  // 6. Task Toggles
  const handleToggleTask = async (id: string): Promise<any> => {
    try {
      const res = await fetch('/api/study-plan/task/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      setStudyPlan(data);
      await refreshStats();
      return data;
    } catch (e) {
      console.error(e);
    }
  };

  // 7. Community forums sharing posting
  const handleAddPost = async (topic: string, author: string, content: string): Promise<any> => {
    try {
      const res = await fetch('/api/community/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, author, content })
      });
      const data = await res.json();
      // reload lists
      const listRes = await fetch('/api/community');
      const list = await listRes.json();
      setCommunityPosts(list);
      await refreshStats();
      return data;
    } catch (e) {
      console.error(e);
    }
  };

  // 8. Upvoting forum references
  const handleUpvotePost = async (id: string): Promise<any> => {
    try {
      const res = await fetch('/api/community/upvote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      setCommunityPosts(data);
    } catch (e) {
      console.error(e);
    }
  };

  // 9. Claim Gem Exchange Store rewards
  const handleClaimReward = async (id: string): Promise<any> => {
    try {
      const res = await fetch('/api/rewards/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      await refreshStats();
      await refreshRewards();
      return data;
    } catch (e) {
      return { error: 'Failed to access catalog claim pipeline.' };
    }
  };

  // Local helper awards triggers
  const addXP = async (amount: number, reason: string) => {
    try {
      const res = await fetch('/api/user/add-xp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, reason })
      });
      await refreshStats();
    } catch (e) {
      console.error(e);
    }
  };

  const addGems = async (amount: number) => {
    // handled on server upon success, manually adjust locally or refresh
    await refreshStats();
  };

  const setPremiumStatusOnServer = async (status: boolean) => {
    try {
      const res = await fetch('/api/user/set-premium', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPremium: status })
      });
      const statsData = await res.json();
      setStats(statsData);
    } catch (e) {
      console.error(e);
    }
  };

  // Billing Modal simulator (Premium Upgrade checkout)
  const invokeCheckoutSub = () => {
    setBillingSuccess(false);
    setIsBillingOpen(true);
  };

  const handleProcessCheckout = () => {
    setBillingProcessing(true);
    setTimeout(() => {
      setBillingProcessing(false);
      setBillingSuccess(true);
      setPremiumStatusOnServer(true);
      setTimeout(() => {
        setIsBillingOpen(false);
        setBillingSuccess(false);
      }, 2500);
    }, 2000);
  };

  const overdueCardsCount = srsCards.filter(card => {
    return new Date(card.dueDate).getTime() <= Date.now();
  }).length;

  return (
    <div className="bg-slate-50 text-slate-900 min-h-screen font-sans flex flex-col">
      {/* Dynamic Global Header bar when we leave landing view */}
      {currentView !== 'landing' && (
        <header className="bg-white/80 border-b border-slate-200 sticky top-0 z-50 backdrop-blur-md px-6 py-4 shadow-sm">
          <div className="max-w-7xl mx-auto flex justify-between items-center gap-4">
            {/* Branding launcher */}
            <div 
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold tracking-tight text-sm shadow-md shadow-blue-500/10 group-hover:scale-105 transition-transform">
                S
              </div>
              <span className="font-sans font-extrabold text-slate-800 text-sm tracking-tight group-hover:text-blue-600 transition-colors">
                satori<span className="text-blue-600 text-lg">.ai</span>
              </span>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1.5 text-xs text-slate-600 font-sans font-bold">
              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('dashboard'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'dashboard' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>

              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('explorer'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'explorer' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Syllabus Explorer</span>
              </button>

              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('quiz'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'quiz' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>Adaptive Tests</span>
              </button>

              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('srs'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'srs' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Spaced Cards</span>
              </button>

              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('planner'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'planner' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Timeline schedule</span>
              </button>

              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('community'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'community' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Forums</span>
              </button>

              <button 
                onClick={() => { setMobileMenuOpen(false); setCurrentView('analytics'); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${currentView === 'analytics' ? 'bg-blue-50 border border-blue-100 text-blue-700 font-semibold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Review charts</span>
              </button>
            </nav>

            {/* Profile and Premium badge */}
            <div className="flex items-center gap-3">
              {/* Gem and stats summary indicator */}
              <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-mono font-medium text-slate-700">
                <Gem className="w-3.5 h-3.5 fill-emerald-500 text-emerald-600" />
                <span>{stats.gems}</span>
              </div>

              {/* level tracker */}
              <div className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-[10px] uppercase font-mono bg-blue-50 border border-blue-200 text-blue-600 rounded-lg">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>Level {stats.level}</span>
              </div>

              {/* Scholar Crown */}
              <button 
                onClick={stats.isPremium ? undefined : invokeCheckoutSub}
                className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 transition-all outline-none ${
                  stats.isPremium 
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 border-amber-400 font-bold'
                    : 'bg-blue-600 hover:bg-blue-500 text-white border-blue-600 cursor-pointer shadow-sm'
                }`}
              >
                <Crown className={`w-3.5 h-3.5 ${stats.isPremium ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">{stats.isPremium ? 'Scholar Premium' : 'Subscribe'}</span>
              </button>

              {/* Mobile menu trigger */}
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-1.5 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile responsive navigation overlay */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden border-t border-slate-200 mt-4 pt-4 flex flex-col gap-2 font-sans text-xs text-slate-600 font-bold"
              >
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('dashboard'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Dashboard
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('explorer'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Syllabus Explorer
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('quiz'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Adaptive Tests
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('srs'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Spaced Cards
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('planner'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Timeline schedule
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('community'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Forums
                </button>
                <button 
                  onClick={() => { setMobileMenuOpen(false); setCurrentView('analytics'); }}
                  className="px-4 py-2.5 hover:bg-slate-100 rounded text-left"
                >
                  Review charts
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </header>
      )}

      {/* Pages View Dispatch Router */}
      <main className="flex-1 w-full flex flex-col justify-start py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {currentView === 'landing' && (
              <LandingPage 
                onStartLearning={(topic) => {
                  setCurrentView('explorer');
                  if (topic) handleExplainTopic(topic);
                }}
                onExploreCommunity={() => setCurrentView('community')}
                isPremium={stats.isPremium}
                onUpgrade={invokeCheckoutSub}
              />
            )}

            {currentView === 'dashboard' && (
              <Dashboard 
                stats={stats}
                onNavigate={(view) => setCurrentView(view)}
                onSetPremium={setPremiumStatusOnServer}
                rewards={rewardItems}
                onClaimReward={handleClaimReward}
                overdueCardsCount={overdueCardsCount}
                onQuickStudy={handleExplainTopic}
              />
            )}

            {currentView === 'explorer' && (
              <TopicExplorer 
                stats={stats}
                currentExplanation={currentExplanation}
                onExplainTopic={handleExplainTopic}
                onGenerateQuiz={handleGenerateQuiz}
                onGenerateFlashcards={handleGenerateFlashcards}
                isLoading={isLoadingTopic}
                onAddXP={addXP}
              />
            )}

            {currentView === 'quiz' && (
              <QuizModule 
                currentQuiz={currentQuiz}
                onGenerateQuiz={handleGenerateQuiz}
                isLoading={isLoadingQuiz}
                onAddXP={addXP}
                onAddGems={addGems}
                onUpdateCompletedQuizCount={refreshStats}
                onUpdateMastery={(topic, inc) => addXP(inc, `Updated mastery indices for ${topic}`)}
              />
            )}

            {currentView === 'srs' && (
              <SRSReview 
                stats={stats}
                srsCards={srsCards}
                onGenerateFlashcards={handleGenerateFlashcards}
                onReviewCard={handleReviewCard}
                isLoading={isLoadingFlashcards}
                onNavigate={(view) => setCurrentView(view)}
              />
            )}

            {currentView === 'planner' && (
              <StudyPlanner 
                stats={stats}
                studyPlan={studyPlan}
                onGenerateStudyPlan={handleGenerateStudyPlan}
                onToggleTask={handleToggleTask}
                isLoading={isLoadingPlanner}
              />
            )}

            {currentView === 'community' && (
              <CommunityBoard 
                posts={communityPosts}
                onAddPost={handleAddPost}
                onUpvotePost={handleUpvotePost}
              />
            )}

            {currentView === 'analytics' && (
              <AnalyticsModule 
                stats={stats}
                onQuickStudy={handleExplainTopic}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Stripe Checkout Simulator Dialog popup */}
      <AnimatePresence>
        {isBillingOpen && (
          <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4 backdrop-blur">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 shadow-xl rounded-3xl p-6 sm:p-8 max-w-md w-full relative overflow-hidden text-slate-900"
            >
              <button 
                onClick={() => setIsBillingOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {billingSuccess ? (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 mx-auto">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-xl font-bold font-sans text-slate-900">Subscription Activated!</h3>
                  <p className="text-xs text-slate-500 font-sans">Welcome to Satori Scholar premium. Infinite AI bandwidth assigned safely to your account.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="text-[10px] bg-blue-50 text-blue-600 border border-blue-105 px-2.5 py-0.5 rounded-full font-mono font-bold">
                      SECURE SaaS PAYMENT PORTAL
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 font-sans border-none">
                      Subscribe to Satori Scholar
                    </h3>
                    <p className="text-xs text-slate-500 leading-normal font-sans">
                      Experience infinite high-bandwidth multi-level inquiries, adaptive diagnostic calendars, and prebuilt voice spoken streams.
                    </p>
                  </div>

                  {/* Pricing tier review */}
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-slate-800 block">Satori Scholar Premium</span>
                      <span className="text-slate-500">Billed monthly. Cancel anytime.</span>
                    </div>

                    <span className="text-lg font-mono font-bold text-blue-600">$12.00</span>
                  </div>

                  {/* Dummy Payment Input fields (Stripe mockup interface) */}
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 font-mono block">CARD INFORMATION (MOCKUP)</label>
                      <div className="bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-400" />
                        <span>4242  • • • •  • • • •  4242</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono block">EXPIRY DATE</label>
                        <div className="bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200 text-xs text-slate-600">12 / 29</div>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 font-mono block">CVV</label>
                        <div className="bg-slate-50 px-3 py-2.5 rounded-lg border border-slate-200 text-xs text-slate-600">•••</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleProcessCheckout}
                    disabled={billingProcessing}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs py-3 rounded-xl shadow transition-all flex items-center justify-center gap-1 cursor-pointer border-none"
                  >
                    {billingProcessing ? 'Processing Transaction...' : 'Activate Subscription ($12.00)'}
                  </button>

                  <p className="text-[10px] text-slate-400 text-center font-mono">
                    Locked with 256-bit SSL encapsulation. Powered by Stripe checkout.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating launch button if we are on landing page to instantly traverse dashboard */}
      {currentView === 'landing' && (
        <div className="fixed bottom-6 right-6 z-40">
          <button 
            onClick={() => setCurrentView('dashboard')}
            className="bg-blue-600 hover:bg-blue-500 text-white rounded-full h-12 px-6 flex items-center justify-center gap-2 shadow-lg hover:shadow-blue-500/10 cursor-pointer active:scale-95 transition-all text-xs font-sans font-bold border-none"
          >
            <Grid className="w-4 h-4 fill-current" />
            <span>Launch Academic Hub</span>
          </button>
        </div>
      )}
    </div>
  );
}

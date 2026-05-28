/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TopicExplanation {
  concept: string;
  difficultyRating: number; // 1-10 scale
  prerequisites: string[];
  relatedTopics: string[];
  oneMinuteSummary: string;
  beginner: string;
  intermediate: string;
  advanced: string;
  analogies: string[];
  steps: string[];
  misconceptions: string[];
  takeaways: string[];
  codingExample?: {
    language: string;
    code: string;
    description: string;
  };
  visualNodes: Array<{ id: string; label: string; group: 'core' | 'prereq' | 'subconcept' | 'related' }>;
  visualLinks: Array<{ source: string; target: string; label?: string }>;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  topic: string;
  questions: QuizQuestion[];
}

export interface StudyTask {
  id: string;
  day: number;
  title: string;
  description: string;
  completed: boolean;
  topic: string;
}

export interface StudyPlan {
  id: string;
  goal: string;
  durationDays: number;
  tasks: StudyTask[];
}

export interface SRSCard {
  id: string;
  topic: string;
  front: string;
  back: string;
  interval: number; // in days
  easeFactor: number; // SM-2 multiplier (default 2.5)
  repetitions: number; // consecutive standard reviews
  dueDate: string; // ISO DateTime string
  lastReviewed?: string;
}

export interface UserStats {
  xp: number;
  level: number;
  streak: number;
  lastActiveDate?: string;
  completedTasksCount: number;
  completedQuizzesCount: number;
  gems: number; // earn gems on streaking / quizzes
  unlockedBadges: string[];
  masteryLevels: Record<string, number>; // topic -> percentage mastery
  isPremium: boolean;
  premiumCreditsRemaining: number;
}

export interface CommunityPost {
  id: string;
  topic: string;
  author: string;
  content: string;
  upvotes: number;
  timestamp: string;
  commentsCount: number;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  cost: number;
  claimed: boolean;
  badge?: string;
}

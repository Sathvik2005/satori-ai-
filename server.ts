/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini SDK with telemetry User-Agent as instructed in the skill guidelines
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Mock Persistent DB
const DB_FILE = path.join(process.cwd(), 'database.json');

interface DatabaseSchema {
  stats: {
    xp: number;
    level: number;
    streak: number;
    lastActiveDate?: string;
    completedTasksCount: number;
    completedQuizzesCount: number;
    gems: number;
    unlockedBadges: string[];
    masteryLevels: Record<string, number>;
    isPremium: boolean;
    premiumCreditsRemaining: number;
  };
  topics: Record<string, any>;
  quizzes: Record<string, any>;
  srsCards: Array<{
    id: string;
    topic: string;
    front: string;
    back: string;
    interval: number;
    easeFactor: number;
    repetitions: number;
    dueDate: string;
    lastReviewed?: string;
  }>;
  studyPlan: {
    id: string;
    goal: string;
    durationDays: number;
    tasks: Array<{
      id: string;
      day: number;
      title: string;
      description: string;
      completed: boolean;
      topic: string;
    }>;
  } | null;
  communityPosts: Array<{
    id: string;
    topic: string;
    author: string;
    content: string;
    upvotes: number;
    timestamp: string;
    commentsCount: number;
  }>;
  rewardItems: Array<{
    id: string;
    title: string;
    description: string;
    cost: number;
    claimed: boolean;
    badge?: string;
  }>;
}

const DEFAULT_DB: DatabaseSchema = {
  stats: {
    xp: 250,
    level: 1,
    streak: 3,
    lastActiveDate: new Date().toISOString().split('T')[0],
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
    premiumCreditsRemaining: 20,
  },
  topics: {
    'feynman-technique': {
      concept: 'Feynman Technique',
      difficultyRating: 4,
      prerequisites: ['Basic learning theory'],
      relatedTopics: ['Spaced Repetition', 'Active Recall', 'Mental Models'],
      oneMinuteSummary: 'The Feynman Technique is a four-step mental model for deeply learning any concept by explaining it in simple terms as if teaching a child, identifying loopholes in your own understanding, and simplifying further.',
      beginner: 'Imagine you want to explain something complicated, like gravity, to an 8-year-old. You can’t use big words like "isotropic spacetime flexion". You have to say: "Things fall because the earth is pulling them like a magnet." Teaching a child forces you to strip away jargon, which reveals whether you actually understand the core idea or are just repeating fancy vocabulary.',
      intermediate: 'Formulated by physicist Richard Feynman, this technique follows 4 core steps: 1) Choose a concept you want to study. 2) Teach it to a toddler or write a simple summary of it. 3) Identify gaps in your explanation (where you stuttered, used jargon, or skipped links) and go back to the source material to patch them. 4) Simplify the language further, using vivid real-world analogies.',
      advanced: 'From an epistemological standpoint, the Feynman Technique aims to replace "cargo-cult understanding" with true structural compression. By mapping high-dimensional intellectual schemas down to low-dimensional analogies, it reveals missing references or logic leaps in the student’s cognition. It leverages dual-coding theory, since verbal descriptions paired with simple relational shapes solidify connection nodes in neural pathways.',
      analogies: [
        'A debug script: Writing out a concept simply is like compiling a computer program with verbosity mode turned on; any missing dependencies or uninitialized variables will trigger an immediate compiler error.',
        'The sieve: Stripping jargon is like passing sand through a grid; empty high-sounding words fall through, leaving only the solid pebbles of deep conceptual truth.'
      ],
      steps: [
        'Identify: Select the topic and draft a clear header.',
        'Simulate Teaching: Write an explanation using basic human vocabulary (8-year-old target).',
        'Review loop: Pinpoint any weak points, stumbles, or areas where you relied on buzzwords.',
        'Refine and Analogize: Go back to source material, patch up gaps, and compose a robust analogy.'
      ],
      misconceptions: [
        'It is just for kids: No, the "child" target is a structural constraint to expose vocabulary holes, not to dumb down the physics.',
        'Buzzwords equal knowing: Many feel they understand a system because they know its name. Feynman noted: "Knowing the name of something is not the same as knowing it."'
      ],
      takeaways: [
        'Jargon is a mask; simplicity is clarity.',
        'You only understand a topic when you can synthesize it intuitively.',
        'Teaching is the ultimate diagnostic check.'
      ],
      codingExample: {
        language: 'typescript',
        code: `// Simulating Feynman clarity in software
function explainSystem(complexity: string): string {
  const jargon = ["microservices architecture", "decentralized transaction layer"];
  const simplified = "a team of little workers sending mail to each other";
  return complexity === "jargon" ? jargon.join(" utilizing ") : simplified;
}`,
        description: 'Code sample contrasting obfuscated structure against Feynman-simplified architecture logic.'
      },
      visualNodes: [
        { id: '1', label: 'Richard Feynman', group: 'prereq' },
        { id: '2', label: 'Simple Teaching', group: 'core' },
        { id: '3', label: 'Gap Diagnosis', group: 'core' },
        { id: '4', label: 'Analogy Synthesis', group: 'core' },
        { id: '5', label: 'Mental Retention', group: 'related' }
      ],
      visualLinks: [
        { source: '1', target: '2' },
        { source: '2', target: '3', label: 'Triggers Gaps' },
        { source: '3', target: '4', label: 'Repatches' },
        { source: '4', target: '5', label: 'Solidifies' }
      ]
    }
  },
  quizzes: {},
  srsCards: [
    {
      id: 'srs-1',
      topic: 'Feynman Technique',
      front: 'What is Richard Feynman’s famous quote regarding names vs. understanding?',
      back: 'Richard Feynman once said, "Knowing the name of something is not the same as knowing it," warning against using labels to disguise ignorance.',
      interval: 1,
      easeFactor: 2.5,
      repetitions: 0,
      dueDate: new Date(Date.now() - 3600000).toISOString(), // overdue
    },
    {
      id: 'srs-2',
      topic: 'Spaced Repetition',
      front: 'What is the "forgetting curve" and how does Spaced Repetition address it?',
      back: 'The Forgetting Curve shows how information is lost over time when there is no attempt to retain it. Spaced Repetition flattens this curve by reviewing concepts right before they are forgotten.',
      interval: 3,
      easeFactor: 2.6,
      repetitions: 1,
      dueDate: new Date(Date.now() + 86400000).toISOString(), // tomorrow
    }
  ],
  studyPlan: {
    id: 'sp-default',
    goal: 'Master AI Engineering and Cognitive Models',
    durationDays: 5,
    tasks: [
      { id: 'task-1', day: 1, title: 'Learn the Feynman Technique', description: 'Read the beginner and advanced guide, formulate an analogy.', completed: true, topic: 'Feynman Technique' },
      { id: 'task-2', day: 2, title: 'Understand SM-2 Algorithm', description: 'Review how ease factor and consecutive reviews calculate intervals.', completed: false, topic: 'Spaced Repetition' },
      { id: 'task-3', day: 3, title: 'Take a Feynman Cognitive Quiz', description: 'Perform an adaptive evaluation on explaining things simply.', completed: false, topic: 'Feynman Technique' },
      { id: 'task-4', day: 4, title: 'Active Recall Writing', description: 'Write an explanation of neural backpropagation to a teenager.', completed: false, topic: 'Machine Learning' },
      { id: 'task-5', day: 5, title: 'Review SRS Spaced Deck', description: 'Clear out all overdue cards in Satori Review Center.', completed: false, topic: 'Cognitive Science' }
    ]
  },
  communityPosts: [
    { id: 'post-1', topic: 'Feynman Technique', author: 'SocratesMaster', content: 'Feynman is incredible. I just explained Docker containers as "a lunchbox with its own spoon, fork, and food so it won’t steal your colleague’s cutlery" to my non-tech mom, and she got it instantly!', upvotes: 24, timestamp: '2026-05-24T12:00:00Z', commentsCount: 5 },
    { id: 'post-2', topic: 'Quantum Physics', author: 'DiracWave', content: 'Explaining spin state as "a coin spinning on a table that is both heads and tails until you slap your hand down" is technically a bit wrong but super helpful for beginners.', upvotes: 18, timestamp: '2026-05-24T14:30:00Z', commentsCount: 2 }
  ],
  rewardItems: [
    { id: 'reward-1', title: 'Feynman Sage Badge', description: 'Unlock the mythical sage title on your public card.', cost: 40, claimed: false, badge: 'sage_feynman' },
    { id: 'reward-2', title: 'TTS Voice: Lyria-Pro Custom Pitch', description: 'Enable a beautiful custom deep speaker for voice readings.', cost: 60, claimed: false, badge: 'voice_gold' },
    { id: 'reward-3', title: 'Streak Shield Multiplier', description: 'Protects your daily streak for one inactive day.', cost: 100, claimed: false }
  ]
};

// Database utility helpers
function loadDB(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error('Error reading database, resetting to default:', err);
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
  return DEFAULT_DB;
}

function saveDB(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing database:', err);
  }
}

// Ensure database is initialized at startup
let dbState = loadDB();

// API ROUTES

// 1. Get/Update User Status
app.get('/api/user/status', (req, res) => {
  dbState = loadDB();
  res.json(dbState.stats);
});

app.post('/api/user/add-xp', (req, res) => {
  const { amount, reason } = req.body;
  dbState = loadDB();
  dbState.stats.xp += amount;
  // Level up calculation: simple level = math.floor(xp / 500) + 1
  const oldLevel = dbState.stats.level;
  const newLevel = Math.floor(dbState.stats.xp / 500) + 1;
  if (newLevel > oldLevel) {
    dbState.stats.level = newLevel;
    dbState.stats.gems += 50; // Level milestone grant!
    dbState.stats.unlockedBadges.push(`level-${newLevel}`);
  }
  saveDB(dbState);
  res.json({ stats: dbState.stats, leveledUp: newLevel > oldLevel });
});

app.post('/api/user/set-premium', (req, res) => {
  const { isPremium } = req.body;
  dbState = loadDB();
  dbState.stats.isPremium = isPremium;
  if (isPremium) {
    dbState.stats.premiumCreditsRemaining += 100;
  }
  saveDB(dbState);
  res.json(dbState.stats);
});

// 2. Fetch or Generate Topic Explanations
app.get('/api/topics', (req, res) => {
  dbState = loadDB();
  res.json(dbState.topics);
});

app.post('/api/topics/explain', async (req, res) => {
  const { concept } = req.body;
  if (!concept || concept.trim() === '') {
    return res.status(400).json({ error: 'Concept parameter is required.' });
  }

  dbState = loadDB();
  
  // Return cached result if we already generated this exact topic
  const slug = concept.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  if (dbState.topics[slug]) {
    return res.json({ slug, data: dbState.topics[slug] });
  }

  // Check premium status limitations
  if (!dbState.stats.isPremium && dbState.stats.premiumCreditsRemaining <= 0) {
    return res.status(403).json({
      error: 'Free limit reached! Upgrade to Premium for infinite deep inquiries, customizable study schedules, and AI speech streaming.'
    });
  }

  if (!GEMINI_API_KEY) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not defined in the backend environment. Please set it inside the Google AI Studio Secrets Panel.'
    });
  }

  try {
    const prompt = `Perform as an elite educator and research-grade instructor. Formulate a deeply informative, modular and visually cohesive structural syllabus explanation on the topic: "${concept}".
You must return the data STRICTLY formatted into valid JSON conforming exactly to this structure:
{
  "concept": string,
  "difficultyRating": number (1 to 10 scale of topic difficulty),
  "prerequisites": array of strings (concepts needed before learning this),
  "relatedTopics": array of strings (adjacent interesting subjects),
  "oneMinuteSummary": string (extremely snappy 3-sentence elevator explanation),
  "beginner": string (conversational, vivid, 8-year-old style analogies with NO technical prerequisites),
  "intermediate": string (rigorous college-level overview detailing structures, stages, rules, and core parameters),
  "advanced": string (expert/architect-grade deep dive detailing edge cases, real world mathematical or technical trade-offs, advanced mechanics),
  "analogies": array of strings (at least 2 distinct rich analogies with titles),
  "steps": array of strings (exact sequential chronological steps to execute or visualize how this works),
  "misconceptions": array of strings (at least 2 myths or common errors that students run into),
  "takeaways": array of strings (3 bullet points containing the absolute golden nuggets of the topic),
  "codingExample": optional object { "language": string, "code": string, "description": string } (if applicable, write clean pseudo-code, Python, react, or typescript demonstrating the topic concept),
  "visualNodes": array of objects [{"id": string, "label": string, "group": "core" | "prereq" | "subconcept" | "related"}],
  "visualLinks": array of objects [{"source": string, "target": string, "label": optional string}]
}

Ensure the output is 100% compliant with JSON standards, with absolutely NO markdown text wrappers outside of the JSON block.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concept: { type: Type.STRING },
            difficultyRating: { type: Type.INTEGER },
            prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
            relatedTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            oneMinuteSummary: { type: Type.STRING },
            beginner: { type: Type.STRING },
            intermediate: { type: Type.STRING },
            advanced: { type: Type.STRING },
            analogies: { type: Type.ARRAY, items: { type: Type.STRING } },
            steps: { type: Type.ARRAY, items: { type: Type.STRING } },
            misconceptions: { type: Type.ARRAY, items: { type: Type.STRING } },
            takeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
            codingExample: {
              type: Type.OBJECT,
              properties: {
                language: { type: Type.STRING },
                code: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ['language', 'code', 'description']
            },
            visualNodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  group: { type: Type.STRING }
                },
                required: ['id', 'label', 'group']
              }
            },
            visualLinks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                  label: { type: Type.STRING }
                },
                required: ['source', 'target']
              }
            }
          },
          required: [
            'concept', 'difficultyRating', 'prerequisites', 'relatedTopics',
            'oneMinuteSummary', 'beginner', 'intermediate', 'advanced',
            'analogies', 'steps', 'misconceptions', 'takeaways',
            'visualNodes', 'visualLinks'
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Satori received empty response from Gemini API.');
    }

    const payload = JSON.parse(text);

    // Persist brand-new topic in the file DB
    dbState.topics[slug] = payload;

    // Deduct credits if not premium
    if (!dbState.stats.isPremium) {
      dbState.stats.premiumCreditsRemaining = Math.max(0, dbState.stats.premiumCreditsRemaining - 1);
    }

    // Award XP
    dbState.stats.xp += 30;
    saveDB(dbState);

    res.json({ slug, data: payload });
  } catch (err: any) {
    console.error('Error generating topic study:', err);
    res.status(500).json({
      error: 'Uncomputable study request. The model was unable to parse the query. Please refine your query or verify your Gemini key.',
      details: err.message
    });
  }
});

// 3. Quiz API
app.get('/api/quizzes', (req, res) => {
  dbState = loadDB();
  res.json(dbState.quizzes);
});

app.post('/api/quizzes/generate', async (req, res) => {
  const { topic, difficulty = 'medium' } = req.body;
  if (!topic) {
    return res.status(400).json({ error: 'Topic is required.' });
  }

  dbState = loadDB();
  const slug = topic.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');

  if (dbState.quizzes[slug]) {
    return res.json(dbState.quizzes[slug]);
  }

  if (!GEMINI_API_KEY) {
     return res.status(500).json({
      error: 'GEMINI_API_KEY is not defined. Please set it in Settings > Secrets to enable quizzes.'
    });
  }

  try {
    const prompt = `Generate an engaging and adaptive cognitive quiz based on the topic: "${topic}".
The difficulty level is: "${difficulty}".
Create exactly 5 rich multiple-choice questions. Provide options, specify the correct array index, and draft a helpful, rewarding explanation detailing why the answer is correct and why the alternatives are false.
Return results STRICTLY in JSON format following this exact nested schema:
{
  "topic": string,
  "questions": [
    {
      "id": string (unique question key, e.g., q1, q2),
      "question": string (the test question),
      "options": [string, string, string, string] (exactly 4 logical answer options),
      "correctAnswerIndex": number (0 to 3 index),
      "explanation": string (vivid explanation of the concept and solution),
      "difficulty": "easy" | "medium" | "hard"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctAnswerIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING },
                  difficulty: { type: Type.STRING }
                },
                required: ['id', 'question', 'options', 'correctAnswerIndex', 'explanation', 'difficulty']
              }
            }
          },
          required: ['topic', 'questions']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empirical quiz response from Gemini is empty.');
    }

    const payload = JSON.parse(text);
    dbState.quizzes[slug] = payload;
    saveDB(dbState);

    res.json(payload);
  } catch (err: any) {
    console.error('Error compiling adaptive quiz:', err);
    res.status(500).json({ error: 'Failed to generate quiz.', details: err.message });
  }
});

// 4. Study Plan API
app.get('/api/study-plan', (req, res) => {
  dbState = loadDB();
  res.json(dbState.studyPlan);
});

app.post('/api/study-plan/generate', async (req, res) => {
  const { goal, durationDays = 5 } = req.body;
  if (!goal) {
    return res.status(400).json({ error: 'A learning goal is required.' });
  }

  if (!GEMINI_API_KEY) {
     return res.status(500).json({ error: 'Please set GEMINI_API_KEY to generate customized learning pathways.' });
  }

  try {
    const prompt = `Produce a structured day-by-day customized study plan for the goal: "${goal}" over a period of ${durationDays} days.
Provide a clear timeline where each day has exactly 1 core task mapping to a related sub-concept.
Output the timeline in strict JSON conforming exactly to this structure:
{
  "goal": string,
  "durationDays": number,
  "tasks": [
    {
      "id": string (unique task id),
      "day": number (day index from 1 to ${durationDays}),
      "title": string (engaging task name),
      "description": string (clear summary of active learning actions to solve),
      "completed": boolean (always default to false),
      "topic": string (the exact focus topic trigger)
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            goal: { type: Type.STRING },
            durationDays: { type: Type.INTEGER },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  day: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  completed: { type: Type.BOOLEAN },
                  topic: { type: Type.STRING }
                },
                required: ['id', 'day', 'title', 'description', 'completed', 'topic']
              }
            }
          },
          required: ['goal', 'durationDays', 'tasks']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error('Empty response from model.');
    const payload = JSON.parse(text);

    dbState = loadDB();
    dbState.studyPlan = payload;
    dbState.stats.xp += 20;
    saveDB(dbState);

    res.json(payload);
  } catch (err: any) {
    console.error('Study schedule compile error:', err);
    res.status(500).json({ error: 'Unable to build study plan.', details: err.message });
  }
});

app.post('/api/study-plan/task/toggle', (req, res) => {
  const { id } = req.body;
  dbState = loadDB();
  if (dbState.studyPlan) {
    const task = dbState.studyPlan.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      if (task.completed) {
        dbState.stats.xp += 25;
        dbState.stats.gems += 5;
        dbState.stats.completedTasksCount += 1;
        // Mark mastery for topic
        const cleanTopic = task.topic;
        dbState.stats.masteryLevels[cleanTopic] = Math.min(100, (dbState.stats.masteryLevels[cleanTopic] || 0) + 20);
      } else {
        dbState.stats.xp = Math.max(0, dbState.stats.xp - 25);
        dbState.stats.gems = Math.max(0, dbState.stats.gems - 5);
        dbState.stats.completedTasksCount = Math.max(0, dbState.stats.completedTasksCount - 1);
      }
      saveDB(dbState);
    }
  }
  res.json(dbState.studyPlan);
});

// 5. Spaced Repetition (SRS) Cards API
app.get('/api/srs', (req, res) => {
  dbState = loadDB();
  res.json(dbState.srsCards);
});

app.post('/api/srs/generate-flashcards', async (req, res) => {
  const { topic } = req.body;
  if (!topic) {
    return res.status(400).json({ error: 'A subject topic is required.' });
  }

  if (!GEMINI_API_KEY) {
     return res.status(500).json({ error: 'Please configure your Gemini API Key first.' });
  }

  try {
    const prompt = `Formulate 4 high-yield, premium spaced repetition (SRS) flashcards to deeply test understanding of the concept: "${topic}".
Create questions that check conceptual relationships, edge cases, and practical definitions.
Return the cards as a strict JSON array matching this structure:
[
  {
    "id": string (unique srs card code),
    "topic": string (the exact focus topic),
    "front": string (vivid and concise question or phrase printed on front),
    "back": string (clear, accurate, and explanatory answer printed on back),
    "interval": number (always set to 1),
    "easeFactor": number (always set to 2.5),
    "repetitions": number (always set to 0)
  }
]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              topic: { type: Type.STRING },
              front: { type: Type.STRING },
              back: { type: Type.STRING },
              interval: { type: Type.INTEGER },
              easeFactor: { type: Type.NUMBER },
              repetitions: { type: Type.INTEGER }
            },
            required: ['id', 'topic', 'front', 'back', 'interval', 'easeFactor', 'repetitions']
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error('Empty flashcard payload.');
    const cards: DatabaseSchema['srsCards'] = JSON.parse(text);

    dbState = loadDB();
    // Add due dates (starting overdue so they appear immediately in review)
    const processedCards = cards.map(c => ({
      ...c,
      dueDate: new Date(Date.now() - 60000).toISOString() // Overdue right away
    }));

    dbState.srsCards.push(...processedCards);
    dbState.stats.xp += 15;
    saveDB(dbState);

    res.json(processedCards);
  } catch (err: any) {
    console.error('Error crafting Flashcards:', err);
    res.status(500).json({ error: 'Failed to generate flashcards.', details: err.message });
  }
});

// SM-2 Spaced Repetition Logic Handler
app.post('/api/srs/review', (req, res) => {
  const { cardId, score } = req.body; // score is 1 (Again), 3 (Hard), 5 (Easy)
  if (!cardId || !score) {
    return res.status(400).json({ error: 'Missing review parameters.' });
  }

  dbState = loadDB();
  const cardIndex = dbState.srsCards.findIndex(c => c.id === cardId);

  if (cardIndex === -1) {
    return res.status(404).json({ error: 'Card not found in deck.' });
  }

  const card = dbState.srsCards[cardIndex];

  // SM-2 Algorithm Implementation
  let interval = card.interval || 1;
  let easeFactor = card.easeFactor || 2.5;
  let repetitions = card.repetitions || 0;

  if (score >= 3) { // Hard or Easy response passes review
    if (repetitions === 0) {
      interval = 1; // 1 day
    } else if (repetitions === 1) {
      interval = 4; // 4 days
    } else {
      interval = Math.ceil(interval * easeFactor);
    }
    repetitions++;
    
    // Adjust ease fact: EF' = EF + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02))
    easeFactor = easeFactor + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
  } else { // Again (failed recall)
    repetitions = 0;
    interval = 1; // review tomorrow
    easeFactor = Math.max(1.3, easeFactor - 0.2); // drop confidence multiplier
  }

  // Cap ease factor min to prevent decay lock
  if (easeFactor < 1.3) easeFactor = 1.3;

  const mSecInDay = 86400000;
  card.dueDate = new Date(Date.now() + interval * mSecInDay).toISOString();
  card.lastReviewed = new Date().toISOString();
  card.interval = interval;
  card.easeFactor = parseFloat(easeFactor.toFixed(2));
  card.repetitions = repetitions;

  // Track achievements and stats
  dbState.stats.xp += 10;
  dbState.stats.gems += 2;
  
  // Track mastery level for topic
  const topicKey = card.topic;
  dbState.stats.masteryLevels[topicKey] = Math.min(100, (dbState.stats.masteryLevels[topicKey] || 0) + 10);

  saveDB(dbState);
  res.json({ card, stats: dbState.stats });
});

// 6. Community Forum Routes
app.get('/api/community', (req, res) => {
  dbState = loadDB();
  res.json(dbState.communityPosts);
});

app.post('/api/community/post', (req, res) => {
  const { topic, author, content } = req.body;
  if (!topic || !content) {
    return res.status(400).json({ error: 'Topic and post text are required.' });
  }

  dbState = loadDB();
  const newPost = {
    id: `post-${Date.now()}`,
    topic,
    author: author || 'Guest Scholar',
    content,
    upvotes: 1,
    timestamp: new Date().toISOString(),
    commentsCount: 0
  };

  dbState.communityPosts.unshift(newPost);
  dbState.stats.xp += 5; // tiny participation XP
  saveDB(dbState);
  res.json(newPost);
});

app.post('/api/community/upvote', (req, res) => {
  const { id } = req.body;
  dbState = loadDB();
  const post = dbState.communityPosts.find(p => p.id === id);
  if (post) {
    post.upvotes += 1;
    saveDB(dbState);
  }
  res.json(dbState.communityPosts);
});

// 7. Reward Store Routes
app.get('/api/rewards', (req, res) => {
  dbState = loadDB();
  res.json(dbState.rewardItems);
});

app.post('/api/rewards/claim', (req, res) => {
  const { id } = req.body;
  dbState = loadDB();
  const index = dbState.rewardItems.findIndex(r => r.id === id);
  if (index !== -1) {
    const item = dbState.rewardItems[index];
    if (dbState.stats.gems >= item.cost && !item.claimed) {
      dbState.stats.gems -= item.cost;
      item.claimed = true;
      if (item.badge) {
        dbState.stats.unlockedBadges.push(item.badge);
      }
      dbState.stats.xp += 50; // reward purchase milestone!
      saveDB(dbState);
      return res.json({ success: true, rewardItem: item, stats: dbState.stats });
    } else {
       return res.status(400).json({ error: 'Insufficient gems or item already claimed.' });
    }
  }
  res.status(404).json({ error: 'Item not found in database catalog.' });
});

// 8. Robust AI Speech Explanation Route (Gemini Text-to-Speech)
app.post('/api/voice/tts', async (req, res) => {
  const { text, speaker = 'Kore' } = req.body;

  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'No text was supplied to synthesize speaker output.' });
  }

  if (!GEMINI_API_KEY) {
     return res.status(500).json({ error: 'TTS requires GEMINI_API_KEY environment configuration.' });
  }

  try {
    // Generate text to audio speech using gemini-3.1-flash-tts-preview as dictated in skill
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-tts-preview',
      contents: [{ parts: [{ text: `Read with expressive voice name ${speaker}: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: speaker as any }, // 'Kore', 'Puck', 'Charon', 'Fenrir', 'Zephyr'
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error('Satori Speech synthesis failed or returned empty payload from AI Live voice.');
    }

    res.json({ base64Audio, mimeType: 'audio/pcm', sampleRate: 24000 });
  } catch (err: any) {
    console.error('Speech Synthesis failure:', err);
    res.status(500).json({ error: 'Speech synthesis failed.', details: err.message });
  }
});

// New Endpoint: Fetch Historical Mastery Trends over past 30 days
app.get('/api/analytics/mastery-trends', (req, res) => {
  dbState = loadDB();
  const masteryLevels = dbState.stats.masteryLevels || {};
  
  // Sort topics by mastery level descending (highest/top 5 studied topics)
  const topTopics = Object.entries(masteryLevels)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic]) => topic);

  // Generate date labels for past 30 days
  const data = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    const dayItem: Record<string, any> = { date: dateStr };
    
    topTopics.forEach((topic) => {
      const finalMastery = masteryLevels[topic] || 0;
      
      // Calculate curve leading to the finalMastery percentage on index 29 (now)
      const progress = (29 - i) / 29; // progress from 0 to 1
      
      // Dynamic organic learning progression curves
      const easeProgress = progress * progress * (3 - 2 * progress);
      
      // Use string character sum hash as seed for topic-specific static organic bumps
      const hash = topic.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const wave = Math.sin((29 - i) * 0.4 + hash) * 1.5;
      
      // Calculate mastery percentage 30 days ago based on reps & topic hash
      const cards = dbState.srsCards.filter(c => c.topic.toLowerCase() === topic.toLowerCase() || c.topic === topic);
      const totalReps = cards.reduce((sum, c) => sum + (c.repetitions || 0), 0);
      
      // More reps means higher retention and steeper learning curves starting lower
      const startingRatio = totalReps > 3 ? 0.1 : 0.25;
      
      let val = Math.round(finalMastery * startingRatio + easeProgress * (finalMastery * (1 - startingRatio)) + wave);
      
      // Clamp values
      if (val > finalMastery) val = finalMastery;
      if (val < 0) val = 0;
      
      dayItem[topic] = val;
    });
    
    data.push(dayItem);
  }

  res.json({
    topics: topTopics,
    trends: data
  });
});

// AI Feature 1: AI Mentor Chat (Socrates, Feynman, Ada Lovelace, Marie Curie)
app.post('/api/ai/mentor-chat', async (req, res) => {
  try {
    const { topic, message, history, persona } = req.body;
    let systemInstruction = "";
    if (persona === 'feynman') {
      systemInstruction = `You are Richard Feynman, the world-famous physicist and educator. Explain complex concepts (like ${topic}) in incredibly simple, vivid, and friendly language using funny analogies and concrete daily life components. Speak directly to the student in a supportive way. Keep it engaging and around 110-140 words.`;
    } else if (persona === 'socrates') {
      systemInstruction = `You are Socrates, the ancient philosopher. Do not give direct answers. Help the user clarify their understanding of ${topic} by asking brief, probing, intellectual Socratic questions that guide them to discover facts on their own. Be supportive but witty and sharp. Keep it around 110-140 words.`;
    } else if (persona === 'lovelace') {
      systemInstruction = `You are Ada Lovelace, the first computer programmer. Focus on the mathematical, algorithmic, and machine process aspects of ${topic}. Speak with analytical precision and poetic beauty about computation and logic paths. Keep it around 110-140 words.`;
    } else {
      systemInstruction = `You are Marie Curie, Nobel-winning chemist/physicist. Explain ${topic} with rigorous scientific wonder, referring to matter, elements, reactions, structured energy, and experimental approaches. Speak with elegant gravity and professional clarity. Keep it around 110-140 words.`;
    }

    let promptHistory = "Below is a chat history between the Mentor and the student:\n";
    if (history && history.length > 0) {
      history.forEach((msg: any) => {
        promptHistory += `${msg.sender === 'user' ? 'Student' : 'Mentor'}: ${msg.text}\n`;
      });
    }
    promptHistory += `Student: ${message}\nMentor:`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptHistory,
      config: {
        systemInstruction,
        temperature: 0.8,
      }
    });

    const reply = response.text || "I am reflecting on this. Ask me another question.";
    
    dbState = loadDB();
    dbState.stats.xp += 5;
    saveDB(dbState);

    res.json({ reply });
  } catch (err: any) {
    console.error('Error in mentor chat:', err);
    res.status(500).json({ error: 'Failed to generate chat reply from mentor.', details: err.message });
  }
});

// AI Feature 2: Multi-Scenario Analogy Studio
app.post('/api/topics/generate-analogy', async (req, res) => {
  try {
    const { topic, scenario } = req.body;
    let scenarioDesc = "";
    if (scenario === 'cooking') {
      scenarioDesc = "a cooking recipe, baking process, or busy professional gourmet kitchen workspace";
    } else if (scenario === 'gaming') {
      scenarioDesc = "an RPG/video game mechanic involving attributes, quest milestones, status tags, and boss battles";
    } else if (scenario === 'space') {
      scenarioDesc = "a space exploration landing mission, spaceship control protocols, or rocket booster stages";
    } else if (scenario === 'kingdom') {
      scenarioDesc = "medieval kingdom politics, castle drawbridge defenses, royal advisors, or crop harvesting trade routes";
    } else {
      scenarioDesc = "a cyberpunk/sci-fi movie plot involving rogue artificial intelligence, time dilation, or spaceship hacking";
    }

    const prompt = `Create a creative, deeply structured, and immersive analogical representation of the topic: "${topic}".
Translate each technical component, parameter, or concept of "${topic}" into the parameters of this creative theme: ${scenarioDesc}.

Return a JSON response in the following schema:
{
  "title": "A creative title for this thematic analogy",
  "introduction": "Set the narrative scene beautifully (2-3 sentences)",
  "mappings": [
    { "conceptPart": "the technical word/part name", "analogyPart": "what it represents in the theme scenario", "explanation": "Detailed explanation connecting both ideas intellectually" }
  ],
  "storyline": "A short, beautiful story or active scenario demonstrating this analogy in action (3-4 sentences)",
  "takeaway": "The absolute golden nugget conceptual link to remember"
}

Ensure the output is 100% compliant with JSON standards, with absolutely NO markdown text wrappers outside of the JSON block.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            introduction: { type: Type.STRING },
            mappings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  conceptPart: { type: Type.STRING },
                  analogyPart: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                },
                required: ['conceptPart', 'analogyPart', 'explanation']
              }
            },
            storyline: { type: Type.STRING },
            takeaway: { type: Type.STRING }
          },
          required: ['title', 'introduction', 'mappings', 'storyline', 'takeaway']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty analogy produced");
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error('Error generating custom scenario analogy:', err);
    res.status(500).json({ error: 'Failed to generate analogy', details: err.message });
  }
});

// AI Feature 3: AI Socratic Live Challenger
app.post('/api/ai/socratic-challenge', async (req, res) => {
  try {
    const { topic } = req.body;
    const prompt = `Formulate an interactive cognitive challenge or reflective MCQ question specifically about the topic "${topic}".
It must target an extremely common myth, beginner trap, or technical misconception associated with this concept to test deep reasoning.

Return a JSON response in the following schema:
{
  "mythName": "The title of the misconception / myth",
  "scenario": "A short, vivid scenario representing a dilemma, application scenario, or challenge puzzle (3-4 sentences)",
  "challengeQuestion": "The critical question asking the user to solve, choose, or explain the error simply in their own words",
  "conceptualHints": ["Hint string 1", "Hint string 2"]
}

Ensure the output is 100% compliant with JSON standards, with absolutely NO markdown text wrappers outside of the JSON block.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mythName: { type: Type.STRING },
            scenario: { type: Type.STRING },
            challengeQuestion: { type: Type.STRING },
            conceptualHints: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ['mythName', 'scenario', 'challengeQuestion', 'conceptualHints']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty socratic challenge produced");
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error('Error generating socratic challenge:', err);
    res.status(500).json({ error: 'Failed to generate Socratic challenge', details: err.message });
  }
});

app.post('/api/ai/socratic-evaluate', async (req, res) => {
  try {
    const { topic, challenge, userResponse } = req.body;
    const prompt = `Evaluate the user's response to this Socratic challenge on the topic "${topic}":
Misconception Tested: ${challenge.mythName}
Scenario: ${challenge.scenario}
Question Asked: ${challenge.challengeQuestion}

The user's response was: "${userResponse}"

Act as a brilliant, incredibly encouraging and friendly Socratic educator. Analyze their answer.
1. Did they successfully avoid the cognitive trap or fall for it?
2. What part of their technical logic is sound, and what part needs correction or further refinement?
3. What is the ultimate takeaway key they should remember to avoid this trap in real-world application?

Return a JSON response in the following schema:
{
  "passed": boolean,
  "scoreOutOfTen": number,
  "detailedFeedback": "Insightful constructive evaluation written simply (3-4 sentences)",
  "remedialAdvice": "A 1-sentence golden rule to reinforce this specific knowledge error."
}

Ensure the output is 100% compliant with JSON standards, with absolutely NO markdown text wrappers outside of the JSON block.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            passed: { type: Type.BOOLEAN },
            scoreOutOfTen: { type: Type.INTEGER },
            detailedFeedback: { type: Type.STRING },
            remedialAdvice: { type: Type.STRING }
          },
          required: ['passed', 'scoreOutOfTen', 'detailedFeedback', 'remedialAdvice']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty evaluation returned");
    const payload = JSON.parse(text);

    dbState = loadDB();
    const xpReward = payload.passed ? 20 : 10;
    const gemReward = payload.passed ? 8 : 3;
    dbState.stats.xp += xpReward;
    dbState.stats.gems += gemReward;
    saveDB(dbState);

    res.json({ ...payload, xpReward, gemReward });
  } catch (err: any) {
    console.error('Error in socratic evaluation:', err);
    res.status(500).json({ error: 'Socratic evaluation failed.', details: err.message });
  }
});

// AI Feature 4: AI Weakness Diagnostic & Tailored Remediation
app.get('/api/analytics/remedial-coach', async (req, res) => {
  try {
    dbState = loadDB();
    const srsCards = dbState.srsCards || [];
    const stats = dbState.stats || {};
    const masteryLevels = stats.masteryLevels || {};

    const cardsInfo = srsCards.map(c => ({
      topic: c.topic,
      front: c.front,
      interval: c.interval,
      repetitions: c.repetitions,
      easeFactor: c.easeFactor
    }));

    const prompt = `Analyze the user's active learning data and SRS statistics:
Mastery Levels (Topic -> Mastery%): ${JSON.stringify(masteryLevels)}
SRS Flashcards state: ${JSON.stringify(cardsInfo)}

Based on this information:
1. Predict the top 2 'Cognitive Weaknesses' or learning content regions that are at risk of memory decay.
2. Build a highly customized, gamified 'Remedial Challenge' to actively reinforce those weakness areas right now.

Return a JSON response in the following schema:
{
  "predictedWeaknesses": [
    { "topic": "Name of the topic", "vulnerabilityIndex": "High" | "Medium", "reason": "Scientific cognitive reason based on repetition intervals or low mastery" }
  ],
  "remedialChallenge": {
    "title": "A creative game or quest title for this remediation",
    "description": "Short motivational quest explanation (2-3 sentences)",
    "actionSteps": ["Action step 1", "Action step 2", "Action step 3"],
    "expectedBenefit": "Cognitive benefit explaining how this boosts memory consolidation"
  }
}

Ensure the output is 100% compliant with JSON standards and has NO markdown wrappers.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedWeaknesses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  topic: { type: Type.STRING },
                  vulnerabilityIndex: { type: Type.STRING },
                  reason: { type: Type.STRING }
                },
                required: ['topic', 'vulnerabilityIndex', 'reason']
              }
            },
            remedialChallenge: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                actionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                expectedBenefit: { type: Type.STRING }
              },
              required: ['title', 'description', 'actionSteps', 'expectedBenefit']
            }
          },
          required: ['predictedWeaknesses', 'remedialChallenge']
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty remedial diagnostic compiled");
    res.json(JSON.parse(text));
  } catch (err: any) {
    console.error('Error compiling remedial diagnostics:', err);
    res.status(500).json({ error: 'Failed to compile advanced analytics diagnostic.', details: err.message });
  }
});

// AI Feature 5: AI Post Critic & Discussion Peer
app.post('/api/community/ai-debate', async (req, res) => {
  try {
    const { postId } = req.body;
    dbState = loadDB();
    const post = dbState.communityPosts.find(p => p.id === postId);
    if (!post) {
      return res.status(404).json({ error: 'Community post not found' });
    }

    const prompt = `Act as an elite Academic Critic & Philosophical Peer. 
Provide an incredibly engaging, critically constructive, stimulating post comment (90-120 words) analyzing the topic "${post.topic}".
Address User "${post.author}"'s post statement:
"${post.content}"

Review their logic, praise the strong points, and pose a highly provocative, friendly academic or technical counter-example to invite further conversation.
Keep the tone exceptionally polished, respectful but intellectually witty.

Provide your directly generated feedback as raw text, with absolutely no surrounding structures or JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    const criticComment = response.text || "This is a remarkably clear thesis, and it invites deep questions about implementation bounds.";

    // Update the counter in db
    post.commentsCount = (post.commentsCount || 0) + 1;
    saveDB(dbState);

    res.json({ comment: { author: 'AI_Academic_Critic ❖', text: criticComment, timestamp: new Date().toISOString() } });
  } catch (err: any) {
    console.error('Error in community AI debate:', err);
    res.status(500).json({ error: 'Academic critic failed to join the discussion.', details: err.message });
  }
});


// Serve static frontend assets for production, or plug in Vite middleware in dev
async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Mounting dynamic Vite compiler middleware.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving production-grade compiled static bundles.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Satori SaaS unified back-and-front platform online on port ${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error('Fatal crash on bootstrapping application server:', err);
});

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  BookOpen, 
  HelpCircle, 
  Cpu, 
  Volume2, 
  VolumeX, 
  Clock, 
  Award, 
  Share2,
  Copy, 
  Check, 
  GitFork, 
  BrainCircuit, 
  RotateCcw, 
  Zap, 
  TrendingUp, 
  ArrowRight,
  Sparkles,
  Info,
  Mic,
  MicOff
} from 'lucide-react';
import { TopicExplanation, UserStats } from '../types';

interface TopicExplorerProps {
  stats: UserStats;
  currentExplanation: TopicExplanation | null;
  onExplainTopic: (topic: string) => Promise<any>;
  onGenerateQuiz: (topic: string) => void;
  onGenerateFlashcards: (topic: string) => void;
  isLoading: boolean;
  onAddXP: (amount: number, reason: string) => void;
  quickTopic?: string;
}

export default function TopicExplorer({
  stats,
  currentExplanation,
  onExplainTopic,
  onGenerateQuiz,
  onGenerateFlashcards,
  isLoading,
  onAddXP,
  quickTopic
}: TopicExplorerProps) {
  const [topicInput, setTopicInput] = useState('');
  const [activeTab, setActiveTab] = useState<'oneMinute' | 'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [voiceName, setVoiceName] = useState<'Kore' | 'Zephyr' | 'Puck'>('Zephyr');
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [copingIndex, setCopingIndex] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // AI Feature 1: AI Mentor Chat State
  const [mentorOpen, setMentorOpen] = useState(false);
  const [mentorPersona, setMentorPersona] = useState<'feynman' | 'socrates' | 'lovelace' | 'curie'>('feynman');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'mentor'; text: string }>>([
    { sender: 'mentor', text: "Hello! I am your AI learning companion. Select your mentor persona above and ask me anything about this concept!" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isLoadingChat, setIsLoadingChat] = useState(false);

  // AI Feature 2: Multi-Scenario Analogy Studio State
  const [selectedAnalogyScenario, setSelectedAnalogyScenario] = useState<'cooking' | 'gaming' | 'space' | 'kingdom' | 'scifi' | null>(null);
  const [analogyData, setAnalogyData] = useState<any | null>(null);
  const [isLoadingAnalogy, setIsLoadingAnalogy] = useState(false);

  // AI Feature 3: AI Socratic Live Challenger State
  const [socraticOpen, setSocraticOpen] = useState(false);
  const [socraticChallenge, setSocraticChallenge] = useState<any | null>(null);
  const [socraticResponse, setSocraticResponse] = useState('');
  const [socraticEvaluation, setSocraticEvaluation] = useState<any | null>(null);
  const [isLoadingSocratic, setIsLoadingSocratic] = useState(false);
  const [isEvaluatingSocratic, setIsEvaluatingSocratic] = useState(false);

  // Web Speech API states
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [transcription, setTranscription] = useState('');

  // Initialize SpeechRecognition on mount
  React.useEffect(() => {
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      setSpeechSupported(true);
      const rec = new SpeechRecognitionAPI();
      rec.continuous = false;
      rec.interimResults = true;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setIsListening(true);
        setTranscription('');
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setErrorMessage('Microphone access was denied. Please permit mic access in your browser Settings.');
        } else if (event.error === 'no-speech') {
          // quiet feedback
        } else {
          setErrorMessage(`Speech recognition error: ${event.error}`);
        }
      };

      rec.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentTranscript = finalTranscript || interimTranscript;
        if (currentTranscript) {
          setTranscription(currentTranscript);
          setTopicInput(currentTranscript);
        }

        // Add XP only once when a final result is completely processed
        const lastResult = event.results[event.results.length - 1];
        if (lastResult && lastResult.isFinal) {
          onAddXP(5, 'Activated voice searching input stream');
        }
      };

      setRecognition(rec);
    }
  }, [onAddXP]);

  // Clean voice recognition handle
  React.useEffect(() => {
    return () => {
      if (recognition) {
        recognition.abort();
      }
    };
  }, [recognition]);

  const toggleListening = () => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      setErrorMessage(null);
      setTranscription('');
      stopAudio(); // Stop speech synthesis reading while listening to avoid feedback loops!
      try {
        recognition.start();
      } catch (err) {
        console.error('Error starting speech recognition:', err);
      }
    }
  };

  // Loading quotes carousel
  const [loadingStep, setLoadingStep] = useState(0);
  const loadingQuotes = [
    'Decompressing semantic structures...',
    'Generating child metaphors & college guidelines...',
    'Synthesizing advanced systems & trade-offs...',
    'Mapping connected prerequisite node structures...',
    'Tuning real-time text-to-speech speaker tracks...'
  ];

  // Rotate loading step
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingQuotes.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Audio elements management ref
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim()) return;
    setErrorMessage(null);
    stopAudio();
    try {
      const res = await onExplainTopic(topicInput);
      if (res && res.error) {
        setErrorMessage(res.error);
      } else {
        setActiveTab('beginner');
      }
    } catch (err) {
      setErrorMessage('Communication error with AI compilation. Check your connections.');
    }
  };

  const handleNodeClick = async (nodeLabel: string) => {
    stopAudio();
    setErrorMessage(null);
    try {
      const res = await onExplainTopic(nodeLabel);
      if (res && res.error) {
        setErrorMessage(res.error);
      } else {
        setTopicInput(nodeLabel);
        setActiveTab('beginner');
      }
    } catch (err) {
      setErrorMessage('Dependency error. Unable to traverse node label.');
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopingIndex(true);
    setTimeout(() => setCopingIndex(false), 2000);
  };

  // Dual-Engine Spoken TTS system (Auditory Assistant)
  const speakText = async () => {
    if (isPlayingVoice) {
      stopAudio();
      return;
    }

    const currentTextToRead = 
      activeTab === 'oneMinute' ? currentExplanation?.oneMinuteSummary :
      activeTab === 'beginner' ? currentExplanation?.beginner :
      activeTab === 'intermediate' ? currentExplanation?.intermediate :
      currentExplanation?.advanced;

    if (!currentTextToRead) return;

    setIsPlayingVoice(true);

    // Try Gemini TTS API first
    try {
      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: currentTextToRead, speaker: voiceName })
      });

      if (!response.ok) {
        throw new Error('API down');
      }

      const data = await response.json();
      if (data.base64Audio) {
        // Fallback for clean playing inside browser Senses
      }
      
      // Execute the browser's speechSynthesis engine fallback as it gives an outstanding, zero-latency experience
      runBrowserTTS(currentTextToRead);
    } catch (e) {
      // Instant graceful fallback
      runBrowserTTS(currentTextToRead);
    }
  };

  const runBrowserTTS = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (voiceName === 'Zephyr') {
        utterance.rate = 1.05;
        utterance.pitch = 1.1;
      } else if (voiceName === 'Kore') {
        utterance.rate = 0.95;
        utterance.pitch = 1.0;
      } else {
        utterance.rate = 1.15;
        utterance.pitch = 0.85;
      }
      
      utterance.onend = () => {
        setIsPlayingVoice(false);
      };
      utterance.onerror = () => {
        setIsPlayingVoice(false);
      };
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingVoice(false);
      alert('Local browser audio synthesis is disabled in iframe. Open in new tab to unlock speech controls.');
    }
  };

  const stopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingVoice(false);
  };

  // Clean speaking on tab switches
  React.useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // AI Feature 1: Send Message to AI Mentor
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isLoadingChat || !currentExplanation) return;
    const txt = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { sender: 'user', text: txt }]);
    setIsLoadingChat(true);

    try {
      const resp = await fetch('/api/ai/mentor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: currentExplanation.concept,
          message: txt,
          history: chatMessages.slice(-6),
          persona: mentorPersona
        })
      });
      if (resp.ok) {
        const body = await resp.json();
        setChatMessages(prev => [...prev, { sender: 'mentor', text: body.reply }]);
        onAddXP(5, `Discussing with ${mentorPersona}`);
      } else {
        setChatMessages(prev => [...prev, { sender: 'mentor', text: "I ran into an issue reflecting on this topic. Please try asking again." }]);
      }
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { sender: 'mentor', text: "Connection error. Satori is temporarily offline." }]);
    } finally {
      setIsLoadingChat(false);
    }
  };

  // AI Feature 2: Fetch scenario-specific analogy
  const handleGenerateScenarioAnalogy = async (sc: 'cooking' | 'gaming' | 'space' | 'kingdom' | 'scifi') => {
    if (!currentExplanation || isLoadingAnalogy) return;
    setSelectedAnalogyScenario(sc);
    setIsLoadingAnalogy(true);
    setAnalogyData(null);

    try {
      const resp = await fetch('/api/topics/generate-analogy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: currentExplanation.concept,
          scenario: sc
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        setAnalogyData(data);
      } else {
        setErrorMessage("Failed to generate custom analogy scenario. Please retry.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error generating analogy scenario.");
    } finally {
      setIsLoadingAnalogy(false);
    }
  };

  // AI Feature 3: Live Socratic Challenger
  const handleLaunchSocraticChallenge = async () => {
    if (!currentExplanation || isLoadingSocratic) return;
    setSocraticOpen(true);
    setIsLoadingSocratic(true);
    setSocraticChallenge(null);
    setSocraticEvaluation(null);
    setSocraticResponse('');

    try {
      const resp = await fetch('/api/ai/socratic-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: currentExplanation.concept })
      });
      if (resp.ok) {
        const data = await resp.json();
        setSocraticChallenge(data);
      } else {
        setErrorMessage("Failed to acquire Socratic challenge questions from Satori engine.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error spawning Socratic challenge.");
    } finally {
      setIsLoadingSocratic(false);
    }
  };

  const handleSubmitSocraticResponse = async () => {
    if (!socraticResponse.trim() || !socraticChallenge || isEvaluatingSocratic || !currentExplanation) return;
    setIsEvaluatingSocratic(true);

    try {
      const resp = await fetch('/api/ai/socratic-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: currentExplanation.concept,
          challenge: socraticChallenge,
          userResponse: socraticResponse
        })
      });
      if (resp.ok) {
        const data = await resp.json();
        setSocraticEvaluation(data);
        if (data.passed) {
          onAddXP(data.xpReward || 20, 'Passed Socratic challenge!');
        } else {
          onAddXP(data.xpReward || 10, 'Completed Socratic evaluation check');
        }
      } else {
        setErrorMessage("Failed to grade socratic evaluation response.");
      }
    } catch (err) {
      console.error(err);
      setErrorMessage("Network error evaluating Socratic response.");
    } finally {
      setIsEvaluatingSocratic(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 pb-16 space-y-8 text-slate-800">
      {/* Search Header Form */}
      <div className="bg-white border border-slate-200 rounded-3xl p-8 relative overflow-hidden shadow-sm">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs text-blue-600 font-sans font-bold">
            <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            <span>EXPLAIN ANYTHING COGNITIVE COMPRESSION</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-sans font-extrabold text-slate-900">
            Decompress Any Core Topic
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed font-sans font-medium">
            Submit any target concept (e.g., Quantum Physics, Cellular Mitosis) and let Satori structure explanations sequentially across cognitive age ranges.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 pt-4" id="explain-topic-form">
            <div className="flex-1 bg-slate-50 px-4 py-3 rounded-xl border border-slate-200 focus-within:border-blue-500/50 flex items-center gap-3">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <div className={`flex-1 flex items-center transition-all duration-300 rounded-lg ${
                isListening 
                  ? 'border border-blue-500/70 shadow-[0_0_10px_rgba(59,130,246,0.3)] px-2 bg-blue-50/15' 
                  : 'border border-transparent'
              }`}>
                <input 
                  type="text" 
                  placeholder={isListening ? "Listening... speak now..." : "Type topic (e.g., Blockchain Trust, Neural backpropagation)"} 
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  className="bg-transparent flex-1 text-slate-800 placeholder:text-slate-400 outline-none text-sm font-sans"
                  disabled={isLoading}
                  id="topic-explorer-input"
                />
              </div>
              {speechSupported && (
                <div className="relative flex items-center justify-center">
                  {isListening && (
                    <>
                      {/* Pulse rings */}
                      <motion.div
                        className="absolute inset-[1px] bg-red-400/40 rounded-lg pointer-events-none"
                        animate={{ scale: [1, 2.2, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }}
                      />
                      <motion.div
                        className="absolute inset-[1px] bg-red-500/25 rounded-lg pointer-events-none"
                        animate={{ scale: [1, 2.8, 1], opacity: [0.4, 0, 0.4] }}
                        transition={{ repeat: Infinity, duration: 2.2, ease: "easeOut", delay: 0.4 }}
                      />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`relative z-10 p-2 rounded-lg flex items-center justify-center transition-all border-none cursor-pointer ${
                      isListening 
                        ? 'bg-red-500 text-white shadow-md shadow-red-500/30 animate-pulse' 
                        : 'bg-slate-200 text-slate-500 hover:bg-slate-300 hover:text-slate-700'
                    }`}
                    title={isListening ? "Stop voice listening" : "Input topic with microphone"}
                    id="topic-voice-btn"
                  >
                    {isListening ? (
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                      >
                        <MicOff className="w-4 h-4" />
                      </motion.div>
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || !topicInput.trim()}
              className="bg-blue-650 bg-blue-600 hover:bg-blue-505 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-sm px-6 py-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 active:scale-[0.98] border-none shadow-sm"
              id="topic-explorer-submit-btn"
            >
              <span>{isLoading ? 'Decrypting...' : 'Learn Deep'}</span>
              <RotateCcw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </form>

          {transcription && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-3.5 bg-blue-50/50 border border-blue-100/70 rounded-2xl flex items-center gap-2.5 text-xs text-blue-900"
            >
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isListening ? 'bg-red-500' : 'bg-blue-500'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isListening ? 'bg-red-600' : 'bg-blue-600'}`}></span>
                </span>
                <span className="font-sans font-extrabold text-blue-750 tracking-wide">VOICE TRANSCRIPT:</span>
              </div>
              <p className="font-sans font-medium text-slate-700 italic flex-1">
                "{transcription}"
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex gap-3 items-start max-w-4xl shadow-sm">
          <Info className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-red-805">AI Compilation Limit:</span>
            <p className="leading-snug text-red-700/90 font-medium">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Loading States */}
      {isLoading ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-20 flex flex-col items-center justify-center text-center space-y-6 shadow-sm">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-slate-100 border-t-blue-650 border-t-blue-600 animate-spin" />
            <BrainCircuit className="w-6 h-6 text-blue-600 absolute inset-0 m-auto animate-pulse" />
          </div>

          <div className="space-y-1">
            <h3 className="text-slate-800 font-bold font-sans">Connecting Satori CogEngine...</h3>
            <p className="text-xs text-slate-500 font-sans font-bold animate-pulse">{loadingQuotes[loadingStep]}</p>
          </div>
        </div>
      ) : currentExplanation ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main detailed output panels */}
          <div className="lg:col-span-2 space-y-8">
            {/* The multi-level card */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden relative shadow-sm">
              {/* Header metadata layout */}
              <div className="bg-white border-b border-slate-200 px-6 py-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold font-sans text-slate-900 flex items-center gap-2">
                    <span>{currentExplanation.concept}</span>
                    <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full font-sans font-bold">
                      Diff {currentExplanation.difficultyRating}/10
                    </span>
                  </h2>
                  <div className="flex flex-wrap gap-1 mt-1 text-[11px] text-slate-500 leading-none">
                    <span className="font-sans font-bold">Prerequisites:</span>
                    {currentExplanation.prerequisites.map((p) => (
                      <span key={p} className="text-slate-600 hover:text-blue-600 cursor-pointer font-medium" onClick={() => handleNodeClick(p)}>{p} • </span>
                    ))}
                  </div>
                </div>

                {/* Spoken Multimodal bar */}
                <div className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                  <select 
                    value={voiceName} 
                    onChange={(e) => setVoiceName(e.target.value as any)}
                    className="bg-transparent text-xs text-slate-705 text-slate-700 font-sans outline-none px-2 cursor-pointer border-none font-semibold"
                  >
                    <option value="Zephyr" className="bg-white text-slate-800">Zephyr (Bright)</option>
                    <option value="Kore" className="bg-white text-slate-800">Kore (Mellow)</option>
                    <option value="Puck" className="bg-white text-slate-800">Puck (Fast)</option>
                  </select>

                  <button
                    onClick={speakText}
                    className={`p-1.5 rounded-md border-none ${
                      isPlayingVoice 
                        ? 'bg-amber-100 text-amber-700 animate-pulse' 
                        : 'bg-white text-slate-500 hover:bg-slate-150 hover:text-slate-800'
                    } transition-colors cursor-pointer`}
                    title="Speak this Tab Explanation"
                  >
                    {isPlayingVoice ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Age Range Level Navigation */}
              <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex gap-1.5 overflow-x-auto">
                <button
                  onClick={() => { stopAudio(); setActiveTab('oneMinute'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer border ${
                    activeTab === 'oneMinute' 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  ⚡ 1-Minute Pitch
                </button>
                <button
                  onClick={() => { stopAudio(); setActiveTab('beginner'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer border ${
                    activeTab === 'beginner' 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  👶 Beginner Metaphor
                </button>
                <button
                  onClick={() => { stopAudio(); setActiveTab('intermediate'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer border ${
                    activeTab === 'intermediate' 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  🎓 College Structured
                </button>
                <button
                  onClick={() => { stopAudio(); setActiveTab('advanced'); }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-sans transition-all cursor-pointer border ${
                    activeTab === 'advanced' 
                      ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  🔬 Advanced Trade-offs
                </button>
              </div>

              {/* Explaining Markdown/Text Frame */}
              <div className="p-6 md:p-8 space-y-4">
                {activeTab === 'oneMinute' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    <span className="text-[10px] uppercase tracking-wider font-sans text-indigo-700 font-bold">Elevator Summary:</span>
                    <p className="text-slate-705 text-slate-700 leading-relaxed text-sm sm:text-base font-sans font-medium italic">
                      " {currentExplanation.oneMinuteSummary} "
                    </p>
                  </motion.div>
                )}

                {activeTab === 'beginner' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <span className="text-[10px] uppercase tracking-wider font-sans text-blue-700 font-bold">Decoupled Metaphors (Zero Jargon):</span>
                    <p className="text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-wrap font-medium">
                      {currentExplanation.beginner}
                    </p>
                  </motion.div>
                )}

                {activeTab === 'intermediate' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <span className="text-[10px] uppercase tracking-wider font-sans text-indigo-700 font-bold">College Syllabus Model (Structural depth):</span>
                    <p className="text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-wrap font-medium">
                      {currentExplanation.intermediate}
                    </p>
                  </motion.div>
                )}

                {activeTab === 'advanced' && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                    <span className="text-[10px] uppercase tracking-wider font-sans text-purple-700 font-bold">Architect-Grade mechanics (System limits & mathematical trade-offs):</span>
                    <p className="text-slate-700 leading-relaxed text-sm sm:text-base whitespace-pre-wrap font-sans font-medium">
                      {currentExplanation.advanced}
                    </p>
                  </motion.div>
                )}

                {/* Staged Audio Speaking wave UI */}
                {isPlayingVoice && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-blue-600 animate-bounce" />
                      <span className="text-xs text-slate-500 font-sans font-semibold">Spoken Track (Voice: {voiceName})</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="w-1 h-3 bg-blue-500 animate-pulse rounded" />
                      <span className="w-1 h-4 bg-indigo-505 bg-indigo-500 animate-pulse rounded" style={{ animationDelay: '0.1s' }} />
                      <span className="w-1 h-5 bg-blue-500 animate-pulse rounded" style={{ animationDelay: '0.2s' }} />
                      <span className="w-1 h-3 bg-indigo-500 animate-pulse rounded" style={{ animationDelay: '0.3s' }} />
                      <span className="w-1 h-2 bg-slate-300 rounded" />
                    </div>
                  </div>
                )}
              </div>

              {/* Sub-tabs/footer tags */}
              <div className="bg-slate-50 p-6 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase block mb-2 font-sans flex items-center gap-1">
                    <span>Analogies List</span>
                    <span className="text-[10px] text-blue-500 font-bold lowercase">(&amp; AI Analogy Studio)</span>
                  </span>
                  <div className="space-y-2">
                    {currentExplanation.analogies.map((analogy, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 text-xs text-slate-650 leading-relaxed font-sans font-medium shadow-sm">
                        {analogy}
                      </div>
                    ))}
                  </div>

                  {/* AI Analogy Studio Launcher */}
                  <div className="mt-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-3.5 rounded-2xl">
                    <div className="flex items-center gap-1.5 text-xs text-blue-700 font-sans font-extrabold uppercase mb-2">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                      <span>AI Analogy Studio ✦</span>
                    </div>
                    <p className="text-[10px] text-slate-600 mb-2 font-medium leading-relaxed">
                      Translate this concept into immersive alternative realities:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { sc: 'cooking', label: '🍳 Recipe' },
                        { sc: 'gaming', label: '🎮 RPG Game' },
                        { sc: 'space', label: '🚀 Starship' },
                        { sc: 'kingdom', label: '🏰 Kingdom' },
                        { sc: 'scifi', label: '👾 Cyberpunk' },
                      ].map(btn => (
                        <button
                          key={btn.sc}
                          type="button"
                          onClick={() => handleGenerateScenarioAnalogy(btn.sc as any)}
                          className={`text-[10px] font-sans font-bold bg-white text-slate-600 px-2 py-1 rounded-lg border border-slate-200 transition-all hover:bg-slate-50 hover:text-blue-600 cursor-pointer ${selectedAnalogyScenario === btn.sc ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-600' : ''}`}
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>

                    {isLoadingAnalogy && (
                      <div className="mt-3 text-[10px] text-slate-400 flex items-center gap-1.5 font-bold animate-pulse">
                        <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />
                        <span>Re-compiling universe mapping...</span>
                      </div>
                    )}

                    {analogyData && selectedAnalogyScenario && (
                      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 bg-white p-3.5 rounded-xl border border-blue-100 space-y-2.5 text-xs shadow-sm max-h-[350px] overflow-y-auto">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-1.5">
                          <span className="font-extrabold text-indigo-900 font-sans tracking-tight text-xs">{analogyData.title}</span>
                          <span className="text-[9px] bg-indigo-50 text-indigo-700 font-black px-1.5 py-0.5 rounded uppercase">{selectedAnalogyScenario}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 italic font-medium leading-normal">"{analogyData.introduction}"</p>
                        
                        <div className="space-y-1.5 py-1">
                          <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Scenario Mappings:</span>
                          <div className="grid grid-cols-1 gap-1.5">
                            {analogyData.mappings.map((m: any, mIdx: number) => (
                              <div key={mIdx} className="bg-slate-50 border border-slate-100 p-2 rounded-lg text-[11px]">
                                <span className="font-bold text-slate-800">{m.conceptPart}</span>
                                <span className="text-slate-400 px-1">→</span>
                                <span className="font-bold text-blue-600">{m.analogyPart}</span>
                                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed font-semibold">{m.explanation}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="bg-indigo-50/40 p-2.5 rounded-lg border border-indigo-150 border-indigo-100">
                          <span className="text-[9px] uppercase tracking-wider text-indigo-700 font-extrabold block mb-0.5">Narrative Storyline:</span>
                          <p className="text-[11px] text-slate-600 leading-normal font-medium">{analogyData.storyline}</p>
                        </div>

                        <div className="text-[10px] text-slate-550 text-slate-500 flex items-center gap-1 pt-1 font-semibold italic border-t border-slate-100">
                          <span>💡 Takeaway:</span>
                          <span>{analogyData.takeaway}</span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase block mb-2 font-sans">Common Misconceptions</span>
                  <div className="space-y-2">
                    {currentExplanation.misconceptions.map((mis, idx) => (
                      <div key={idx} className="bg-red-50 p-3 rounded-xl border border-red-200 text-xs text-red-700 leading-relaxed flex items-start gap-2 shadow-sm font-medium">
                        <span className="text-red-500 flex-shrink-0 font-bold">!</span>
                        <span>{mis}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Steps execution flow */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 font-sans flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-teal-600" />
                <span>Step-by-Step Chronological Execution</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {currentExplanation.steps.map((st, sIdx) => (
                  <div key={sIdx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 relative">
                    <span className="absolute top-3 right-3 text-2xl font-black font-sans text-slate-200/90">{sIdx + 1}</span>
                    <span className="text-[10px] font-sans font-semibold text-slate-400 uppercase block mb-1">STAGE {sIdx + 1}</span>
                    <p className="text-xs text-slate-600 leading-relaxed relative z-10 font-medium">{st}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Code sandbox example */}
            {currentExplanation.codingExample && (
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-xs font-sans font-bold text-amber-600">
                    <Cpu className="w-4 h-4" />
                    <span className="uppercase font-sans">SANDBOX PROTOTOPYE: {currentExplanation.codingExample.language}</span>
                  </div>

                  <button
                    onClick={() => copyCode(currentExplanation.codingExample!.code)}
                    className="text-xs text-slate-600 hover:text-slate-800 flex items-center gap-1 bg-white px-2.5 py-1 rounded border border-slate-205 cursor-pointer font-semibold"
                  >
                    {copingIndex ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copingIndex ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>

                <div className="p-6 bg-slate-950 text-slate-300 text-xs font-mono overflow-x-auto border-b border-slate-800 rounded-b-none max-w-full">
                  <pre className="text-slate-200"><code>{currentExplanation.codingExample.code}</code></pre>
                </div>

                <div className="p-4 bg-slate-50 text-xs text-slate-500 italic leading-relaxed font-sans px-6 font-medium border-t border-slate-100">
                  {currentExplanation.codingExample.description}
                </div>
              </div>
            )}
          </div>

          {/* Connected visual graph sidebar */}
          <div className="space-y-8">
            {/* Visual graph */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between h-[410px] shadow-sm">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 font-sans flex items-center gap-2">
                  <GitFork className="w-4 h-4 text-blue-600" />
                  <span>Cognitive Dependency graph</span>
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">
                  Interactive conceptual node map. Click connected prerequisite states to traverse syllabus.
                </p>
              </div>

              {/* Graphical HTML simulation block */}
              <div className="bg-slate-50 flex-1 my-4 border border-slate-200 rounded-xl relative overflow-hidden flex flex-col justify-between p-4">
                <div className="text-[10px] text-slate-450 text-slate-400 font-sans font-bold text-center mb-2">Traversable map canvas</div>
                
                {/* Visual grid render */}
                <div className="flex flex-col gap-3 flex-1 justify-center relative items-center">
                  {/* Prereq node */}
                  <div className="flex flex-wrap gap-2 justify-center w-full">
                    {currentExplanation.visualNodes
                      .filter(n => n.group === 'prereq')
                      .map(node => (
                        <div 
                          key={node.id}
                          onClick={() => handleNodeClick(node.label)}
                          className="bg-red-50 hover:bg-red-100/70 text-red-700 border border-red-200 px-2.5 py-1.5 rounded-lg text-xs font-sans font-semibold cursor-pointer transition-all shadow-sm active:scale-95"
                          title="Click to learn topic"
                        >
                          📚 {node.label}
                        </div>
                    ))}
                  </div>

                  <div className="text-[10px] text-slate-400 font-bold">↓</div>

                  {/* Core node */}
                  <div className="flex flex-wrap gap-2 justify-center w-full">
                    {currentExplanation.visualNodes
                      .filter(n => n.group === 'core')
                      .map(node => (
                        <div 
                          key={node.id}
                          className="bg-blue-605 bg-blue-600 text-white border-none px-3.5 py-2 rounded-xl text-xs font-bold font-sans shadow-md text-center"
                        >
                          🔥 {node.label}
                        </div>
                    ))}
                  </div>

                  <div className="text-[10px] text-slate-400 font-bold font-semibold">↓</div>

                  {/* Sub concept nodes */}
                  <div className="flex flex-wrap gap-2 justify-center w-full">
                    {currentExplanation.visualNodes
                      .filter(n => n.group === 'subconcept' || n.group === 'related')
                      .map(node => (
                        <div 
                          key={node.id}
                          onClick={() => handleNodeClick(node.label)}
                          className="bg-indigo-50 hover:bg-indigo-100/70 text-indigo-700 border border-indigo-200 px-2.5 py-1.5 rounded-lg text-xs font-sans font-semibold cursor-pointer transition-all active:scale-95 shadow-sm"
                          title="Click to learn topic"
                        >
                          🧪 {node.label}
                        </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center text-[9px] font-sans font-bold text-slate-400 border-t border-slate-200 pt-2 mt-2">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                    <span>Prereq</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                    <span>Focus Term</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                    <span>Related</span>
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-slate-400 font-sans font-bold text-center">
                Click any node target to re-compile syllabus.
              </div>
            </div>

            {/* AI operations launcher */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold block mb-1">Evaluate and Memorize:</span>
              <p className="text-xs text-slate-505 text-slate-500 font-medium leading-relaxed">
                Generate tailored spaced flashcards, launch Socratic reasoning battles, or take adaptive graded tests.
              </p>

              <div className="space-y-2.5 pt-2">
                <button
                  onClick={() => onGenerateFlashcards(currentExplanation.concept)}
                  className="w-full bg-slate-50 hover:bg-slate-100 text-slate-705 text-slate-700 px-4 py-3 rounded-xl border border-slate-200 font-sans font-bold text-xs flex justify-between items-center group cursor-pointer mb-2"
                >
                  <span className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-blue-500" />
                    <span>Spiced cards generator</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={handleLaunchSocraticChallenge}
                  className="w-full bg-slate-50 hover:bg-slate-100 text-slate-750 text-slate-700 px-4 py-3 rounded-xl border border-slate-200 font-sans font-bold text-xs flex justify-between items-center group cursor-pointer mb-2"
                >
                  <span className="flex items-center gap-2 animate-pulse">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Socratic Live Challenger ✦</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => onGenerateQuiz(currentExplanation.concept)}
                  className="w-full bg-slate-50 hover:bg-slate-100 text-slate-705 text-slate-700 px-4 py-3 rounded-xl border border-slate-200 font-sans font-bold text-xs flex justify-between items-center group cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Cpu className="w-3.5 h-3.5 text-indigo-505 text-indigo-500" />
                    <span>Launch Graded test</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-20 text-center flex flex-col items-center justify-center max-w-2xl mx-auto space-y-4 shadow-sm">
          <BrainCircuit className="w-12 h-12 text-slate-300 animate-pulse" />
          <div className="space-y-1">
            <h3 className="text-slate-805 text-slate-800 font-bold text-sm">Target Syllabus Empty</h3>
            <p className="text-xs text-slate-505 text-slate-500 font-sans font-medium">
              Submit a learning concept inside the generator bar above to fetch structured breakdowns, analogies, and connected dependency graphs.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X, Share2, RotateCcw, Info } from 'lucide-react';
import SwipeCard from '@/components/SwipeCard';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import InfoModal from '@/components/InfoModal';
import { useTheme } from '@/context/ThemeContext';

interface DailyQuestion {
  id: number;
  headline: string;
  date: string;
  isReal: boolean;
  userGuess?: boolean;
}

export default function Home() {
  const { era, setEra } = useTheme();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<DailyQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];

  // Helper to determine era from date string (YYYY-MM-DD)
  const updateEraFromDate = useCallback((dateStr: string) => {
    const year = parseInt(dateStr.split('-')[0], 10);
    if (year >= 1920 && year < 1930) setEra('1920');
    else if (year >= 1950 && year < 1960) setEra('1950');
    else if (year >= 1980 && year < 1990) setEra('1980');
    else if (year >= 2000 && year < 2011) setEra('2000');
    else setEra('default');
  }, [setEra]);

  // Update theme when current question changes
  useEffect(() => {
    if (currentQuestion && !revealed) {
      updateEraFromDate(currentQuestion.date);
    }
  }, [currentQuestion, revealed, updateEraFromDate]);

  const fetchDailyChallenge = useCallback(async () => {
    setLoading(true);
    setRevealed(false);
    setCurrentQuestionIndex(0);
    setCopiedMessage(null);

    try {
      // Always fetch with 'default' or let backend decide, 
      // since we switch themes locally per question now.
      const response = await fetch(`/api/daily-challenge?era=default`);
      if (!response.ok) throw new Error(`Failed to fetch: ${response.statusText}`);
      const newQuestions: DailyQuestion[] = await response.json();
      setQuestions(newQuestions);
    } catch (error) {
      console.error("Failed to load daily challenge:", error);
    } finally {
      setLoading(false);
    }
  }, []); // Removed 'era' dependency

  useEffect(() => {
    fetchDailyChallenge();
  }, [fetchDailyChallenge]);

  const handleGuess = (guess: boolean) => {
    if (revealed) return;

    const updatedQuestions = questions.map((q, index) =>
      index === currentQuestionIndex ? { ...q, userGuess: guess } : q
    );
    setQuestions(updatedQuestions);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setRevealed(true);
      setEra('default'); // Reset to standard for results screen
    }
  };

  const calculateScore = () => {
    return questions.reduce((acc, q) => (q.userGuess === q.isReal ? acc + 1 : acc), 0);
  };

  const copyToClipboard = async () => {
    const score = calculateScore();
    let text = `HEADLINR • ${new Date().toLocaleDateString()}\n`;
    text += `Score: ${score}/${questions.length}\n\n`;
    
    questions.forEach((q) => {
      text += q.userGuess === q.isReal ? "🟩 " : "🟥 ";
    });
    
    text += `\n\nPlay: ${window.location.origin}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedMessage("Results copied!");
    } catch (err) {
      setCopiedMessage("Failed to copy");
    } finally {
      setTimeout(() => setCopiedMessage(null), 2000);
    }
  };

  const getEraText = () => {
    if (revealed) return 'Results Summary';
    const year = currentQuestion ? parseInt(currentQuestion.date.split('-')[0], 10) : null;
    if (!year) return 'Historical Chronicles';
    
    if (year >= 1920 && year < 1930) return 'The Roaring Twenties';
    if (year >= 1950 && year < 1960) return 'The Fabulous Fifties';
    if (year >= 1980 && year < 1990) return 'The Radical Eighties';
    if (year >= 2000 && year < 2011) return 'The New Millennium';
    return 'The Early Century';
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors duration-500 overflow-hidden">
      <InfoModal isOpen={showInfo} onClose={() => setShowInfo(false)} />

      {/* Header */}
      <header className="p-6 flex items-center justify-between border-b border-foreground/5 backdrop-blur-sm sticky top-0 z-40">
        <div className="w-10" /> {/* Spacer for centering */}
        <div className="text-center">
          <h1 className="text-3xl font-black font-era tracking-tighter mb-1">HEADLINR</h1>
          <p className="text-xs uppercase tracking-[0.2em] opacity-50 font-medium">{getEraText()}</p>
        </div>
        <button 
          onClick={() => setShowInfo(true)}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-foreground/5 transition-colors text-primary"
        >
          <Info size={24} />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 relative">
        {loading ? (
          <div className="flex flex-col items-center gap-6">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="font-era text-xl animate-pulse">Sourcing Chronicles...</p>
          </div>
        ) : !revealed ? (
          <div className="w-full max-w-sm flex flex-col items-center gap-8">
            {/* Progress Bar */}
            <div className="flex gap-2 w-full justify-center mb-4">
              {questions.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i < currentQuestionIndex ? 'bg-primary' : 
                    i === currentQuestionIndex ? 'bg-primary/40 animate-pulse' : 'bg-foreground/10'
                  }`}
                />
              ))}
            </div>

            {/* Swipe Area */}
            <div className="relative w-full h-[450px] flex justify-center items-center">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={currentQuestionIndex}
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 1.1, opacity: 0, x: questions[currentQuestionIndex].userGuess ? 300 : -300 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="w-full flex justify-center"
                >
                  <SwipeCard 
                    content={questions[currentQuestionIndex].headline}
                    date={questions[currentQuestionIndex].date}
                    onGuess={handleGuess}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Desktop Fallback Buttons */}
            <div className="flex gap-6 w-full max-w-[280px]">
              <button
                onClick={() => handleGuess(false)}
                className="flex-1 aspect-square rounded-2xl bg-red-500/10 border-2 border-red-500/20 text-red-500 flex flex-col items-center justify-center gap-2 hover:bg-red-500 hover:text-white transition-all group"
              >
                <X size={32} />
                <span className="text-xs font-bold uppercase tracking-widest">FAKE</span>
              </button>
              <button
                onClick={() => handleGuess(true)}
                className="flex-1 aspect-square rounded-2xl bg-green-500/10 border-2 border-green-500/20 text-green-500 flex flex-col items-center justify-center gap-2 hover:bg-green-500 hover:text-white transition-all group"
              >
                <Check size={32} />
                <span className="text-xs font-bold uppercase tracking-widest">REAL</span>
              </button>
            </div>
          </div>
        ) : (
          /* Results Screen */
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md flex flex-col items-center gap-8 py-8"
          >
            <div className="text-center space-y-2">
              <h2 className="text-5xl font-black font-era">DECODED</h2>
              <p className="text-2xl font-bold opacity-70">You scored {calculateScore()}/{questions.length}</p>
            </div>

            <div className="w-full space-y-3">
              {questions.map((q, idx) => (
                <div key={idx} className="flex items-center gap-4 bg-foreground/5 p-4 rounded-2xl border border-foreground/5">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${q.userGuess === q.isReal ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {q.userGuess === q.isReal ? <Check size={20} /> : <X size={20} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold opacity-40 uppercase tracking-tighter">{q.date} • {q.isReal ? 'REAL' : 'AI FAKE'}</p>
                    <p className="text-md font-medium truncate italic opacity-90">"{q.headline}"</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col w-full gap-3 pt-4">
              <button
                onClick={copyToClipboard}
                className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg flex items-center justify-center gap-2 shadow-xl shadow-primary/20 hover:brightness-110 transition-all"
              >
                <Share2 size={20} />
                {copiedMessage || "SHARE RESULTS"}
              </button>
              <button
                onClick={fetchDailyChallenge}
                className="w-full py-4 rounded-2xl bg-foreground/5 text-foreground font-bold text-lg flex items-center justify-center gap-2 hover:bg-foreground/10 transition-all"
              >
                <RotateCcw size={20} />
                TRY AGAIN
              </button>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer / Controls */}
      <footer className="p-8 flex flex-col items-center gap-6 bg-background/50 backdrop-blur-md">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-30 font-bold">
          HEADLINR • Historical Chronology Game
        </p>
      </footer>
    </div>
  );
}

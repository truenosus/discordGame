'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Info } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InfoModal({ isOpen, onClose }: InfoModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative bg-background border-2 border-foreground/10 rounded-3xl p-8 max-w-md w-full shadow-2xl overflow-hidden"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-foreground/5 transition-colors"
            >
              <X size={24} className="opacity-50" />
            </button>

            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-3 text-primary">
                <Info size={32} />
                <h2 className="text-2xl font-black font-era tracking-tight">HOW TO PLAY</h2>
              </div>

              <div className="space-y-4 text-lg font-medium opacity-80 leading-relaxed">
                <p>
                  Welcome to <span className="font-bold text-foreground">HEADLINR</span>.
                </p>
                <p>
                  Each day, you face <span className="text-primary font-bold">5 Headlines</span> from history.
                </p>
                <ul className="list-disc pl-5 space-y-2">
                  <li>Some are <span className="text-green-500 font-bold">REAL</span> (authentic historical news).</li>
                  <li>Some are <span className="text-red-500 font-bold">FAKE</span> (hallucinations by AI).</li>
                </ul>
                <p>
                  <span className="font-bold">Swipe Right</span> or click <span className="text-green-500 font-bold">REAL</span> if you trust it.
                </p>
                <p>
                  <span className="font-bold">Swipe Left</span> or click <span className="text-red-500 font-bold">FAKE</span> if you spot the lie.
                </p>
              </div>

              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-primary text-white font-bold tracking-widest hover:brightness-110 transition-all mt-2"
              >
                START PLAYING
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

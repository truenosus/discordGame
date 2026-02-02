'use client';

import { useState } from 'react';
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';

interface SwipeCardProps {
  content: string;
  date: string;
  onGuess: (guess: boolean) => void; // true for REAL, false for FAKE
}

export default function SwipeCard({ content, date, onGuess }: SwipeCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
  
  // Color transforms for visual cues
  const yesOpacity = useTransform(x, [50, 150], [0, 1]);
  const noOpacity = useTransform(x, [-50, -150], [0, 1]);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x > 100) {
      onGuess(true); // REAL
    } else if (info.offset.x < -100) {
      onGuess(false); // FAKE
    }
  };

  return (
    <div className="relative w-full max-w-sm aspect-[3/4] perspective-1000">
      <motion.div
        style={{ x, rotate, opacity }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={handleDragEnd}
        whileTap={{ scale: 1.05 }}
        className="absolute inset-0 bg-primary-bg border-4 border-foreground/10 rounded-3xl shadow-2xl p-8 flex flex-col justify-center items-center text-center cursor-grab active:cursor-grabbing touch-none select-none overflow-hidden"
      >
        {/* Visual Cues for Swiping */}
        <motion.div 
          style={{ opacity: yesOpacity }}
          className="absolute top-8 right-8 text-green-500 flex flex-col items-center pointer-events-none"
        >
          <CheckCircle size={48} />
          <span className="font-bold text-xl uppercase">REAL</span>
        </motion.div>

        <motion.div 
          style={{ opacity: noOpacity }}
          className="absolute top-8 left-8 text-red-500 flex flex-col items-center pointer-events-none"
        >
          <XCircle size={48} />
          <span className="font-bold text-xl uppercase">FAKE</span>
        </motion.div>

        {/* Content */}
        <div className="space-y-6 w-full">
          <div className="border-b-2 border-primary/20 pb-4 mb-2">
            <p className="text-3xl font-black tracking-widest text-primary font-era uppercase">
              {date}
            </p>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold font-era leading-tight text-foreground">
            "{content}"
          </h2>
        </div>

        <div className="absolute bottom-8 left-0 right-0 text-foreground/30 text-xs font-medium">
          ← SWIPE FAKE • SWIPE REAL →
        </div>
      </motion.div>
    </div>
  );
}

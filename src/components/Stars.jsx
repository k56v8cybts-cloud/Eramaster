import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

// Verliert man im Spiel einen Stern, bläht er sich kurz auf und erlischt.
export default function Stars({ count, size = 'h-4 w-4' }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${count} von 3 Sternen`}>
      {[1, 2, 3].map((n) => (
        <motion.span key={n} initial={false} animate={{ scale: n <= count ? 1 : [1.9, 1] }} transition={{ duration: 0.5 }}>
          <Star className={`${size} transition-colors duration-500 ${n <= count ? 'text-accent' : 'text-muted-foreground/35'}`}
            fill={n <= count ? 'currentColor' : 'none'} />
        </motion.span>
      ))}
    </span>
  );
}

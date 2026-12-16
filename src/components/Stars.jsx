import React from 'react';
import { Star } from 'lucide-react';

export default function Stars({ count, size = 'h-4 w-4' }) {
  return (
    <span className="flex items-center gap-0.5" role="img" aria-label={`${count} von 3 Sternen`}>
      {[1, 2, 3].map((n) => (
        <Star key={n} className={`${size} transition-colors duration-300 ${n <= count ? 'text-accent' : 'text-muted-foreground/35'}`}
          fill={n <= count ? 'currentColor' : 'none'} />
      ))}
    </span>
  );
}

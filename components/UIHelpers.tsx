import React, { useEffect, useRef, useState } from 'react';

// --- 1. Scroll-Aware Fade In ---
interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  threshold?: number;
}

export const FadeIn: React.FC<FadeInProps> = ({ children, delay = 0, className = "", threshold = 0.1 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Trigger once
        }
      },
      { threshold }
    );

    if (ref.current) observer.observe(ref.current);

    return () => observer.disconnect();
  }, [threshold]);

  const style = {
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 0.6s ease-out ${delay}ms, transform 0.6s ease-out ${delay}ms`,
  };

  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  );
};

// --- 2. Skeleton Loader (Shimmer) ---
export const SkeletonCard: React.FC<{ type?: 'hero' | 'card' | 'feed' }> = ({ type = 'card' }) => {
  if (type === 'hero') {
    return (
      <div className="w-full h-[60vh] rounded-3xl overflow-hidden relative border border-gray-100 dark:border-dark-border shadow-sm bg-white dark:bg-dark-card">
        <div className="absolute inset-0 animate-shimmer" />
      </div>
    );
  }

  if (type === 'feed') {
     return (
       <div className="flex gap-4 p-4 border border-gray-100 dark:border-dark-border rounded-xl bg-white dark:bg-dark-card mb-4">
          <div className="w-32 h-24 rounded-lg animate-shimmer shrink-0" />
          <div className="flex-1 space-y-2 py-2">
             <div className="h-4 w-3/4 rounded animate-shimmer" />
             <div className="h-3 w-1/2 rounded animate-shimmer" />
          </div>
       </div>
     )
  }

  return (
    <div className="bg-white dark:bg-dark-card rounded-2xl overflow-hidden border border-gray-100 dark:border-dark-border shadow-sm h-full flex flex-col">
      <div className="aspect-[16/9] animate-shimmer w-full" />
      <div className="p-6 flex flex-col flex-1 gap-4">
        <div className="h-6 animate-shimmer rounded w-3/4" />
        <div className="h-4 animate-shimmer rounded w-full" />
        <div className="h-4 animate-shimmer rounded w-2/3" />
        <div className="mt-auto flex justify-between items-center pt-2">
           <div className="h-3 animate-shimmer rounded w-20" />
           <div className="h-4 animate-shimmer rounded w-24" />
        </div>
      </div>
    </div>
  );
};

// --- 3. Reading Progress Bar ---
export const ReadingProgress: React.FC = () => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.body.scrollHeight - window.innerHeight;
      const scrollPercent = (scrollTop / docHeight) * 100;
      setWidth(scrollPercent);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-1 z-[60] dir-ltr">
      <div 
        className="h-full bg-blue-600 dark:bg-dark-accent transition-all duration-150 ease-out"
        style={{ width: `${width}%` }}
      />
    </div>
  );
};

// --- 4. Relative Time Formatter (Persian) ---
export const formatRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'لحظاتی پیش';
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} دقیقه پیش`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} ساعت پیش`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} روز پیش`;
  
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} هفته پیش`;
  
  // Fallback to absolute date
  return new Intl.DateTimeFormat('fa-IR').format(date);
};

// --- 5. Live Pulse Badge ---
export const LivePulse: React.FC<{ label?: string }> = ({ label = 'جدید' }) => (
  <div className="flex items-center gap-2">
    <span className="relative flex h-3 w-3">
      <span className="animate-pulse-red absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
    </span>
    {label && <span className="text-xs font-bold text-red-600 dark:text-red-400 tracking-wide">{label}</span>}
  </div>
);
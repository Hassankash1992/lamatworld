'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

interface WhatsAppAudioPlayerProps {
  src: string;
  duration?: number; // Optional duration in seconds if known ahead of time
  isSender: boolean; // To style it differently for sender vs receiver
}

export const WhatsAppAudioPlayer: React.FC<WhatsAppAudioPlayerProps> = ({ src, duration: initialDuration, isSender }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 100
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration || 0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  // Format time (e.g., 65 -> 1:05)
  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds) || !isFinite(timeInSeconds)) return '0:00';
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration > 0) {
        setProgress((audio.currentTime / audio.duration) * 100);
        setCurrentTime(audio.currentTime);
      }
    };

    const handleLoadedMetadata = () => {
      // Sometimes audio.duration might be Infinity initially for webm, but let's try
      if (audio.duration !== Infinity && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(100);
      setCurrentTime(duration || audio.duration);
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [duration]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        // If ended, restart
        if (progress === 100) {
          audioRef.current.currentTime = 0;
          setProgress(0);
        }
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current && audioRef.current) {
      const rect = progressRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left; // Adjust for RTL if needed, but progress logic is generally LTR mathematically
      const isRTL = document.documentElement.dir === 'rtl';
      
      let newProgressPercent = clickX / rect.width;
      if (isRTL) {
         newProgressPercent = 1 - newProgressPercent;
      }
      // Clamp between 0 and 1
      newProgressPercent = Math.max(0, Math.min(1, newProgressPercent));
      
      const newTime = newProgressPercent * (duration || audioRef.current.duration);
      
      if (isFinite(newTime)) {
        audioRef.current.currentTime = newTime;
        setProgress(newProgressPercent * 100);
        setCurrentTime(newTime);
      }
    }
  };

  // Sender gets the brand color (accent/primary), Receiver gets a grey/neutral color
  const bgColor = isSender ? 'bg-indigo-600/10' : 'bg-gray-100 dark:bg-gray-700';
  const progressBgColor = isSender ? 'bg-indigo-200' : 'bg-gray-300 dark:bg-gray-600';
  const progressFillColor = isSender ? 'bg-indigo-600' : 'bg-blue-500';
  const primaryTextColor = isSender ? 'text-indigo-900 dark:text-indigo-100' : 'text-gray-900 dark:text-gray-100';
  const secondaryTextColor = isSender ? 'text-indigo-600/80 dark:text-indigo-300' : 'text-gray-500 dark:text-gray-400';

  return (
    <div className={`flex items-center gap-3 p-2 rounded-xl w-64 max-w-full ${bgColor}`} dir="ltr">
      <audio ref={audioRef} src={src} className="hidden" preload="metadata" />
      
      {/* Play/Pause Button */}
      <button 
        onClick={togglePlayPause}
        className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isSender ? 'bg-indigo-500 text-white' : 'bg-blue-500 text-white'} hover:opacity-90 transition-opacity`}
      >
        {isPlaying ? (
          <Pause size={20} fill="currentColor" />
        ) : (
          <Play size={20} fill="currentColor" className="ml-1" /> // ml-1 to visually center the play triangle
        )}
      </button>

      {/* Waveform / Progress Slider */}
      <div className="flex-1 flex flex-col justify-center">
        {/* Progress Bar (Simulated Waveform) */}
        <div 
          ref={progressRef}
          className={`h-1.5 w-full rounded-full cursor-pointer relative ${progressBgColor} overflow-hidden group`}
          onClick={handleSeek}
        >
          {/* Fill */}
          <div 
            className={`absolute top-0 bottom-0 left-0 ${progressFillColor}`} 
            style={{ width: `${progress}%` }}
          />
          {/* Thumb hint on hover */}
          <div 
            className={`absolute top-1/2 -mt-1.5 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition-opacity`}
            style={{ left: `calc(${progress}% - 6px)` }}
          />
        </div>

        {/* Timers */}
        <div className="flex justify-between items-center mt-1 text-[11px] font-medium">
          <span className={secondaryTextColor}>
            {formatTime(currentTime)}
          </span>
          <span className={secondaryTextColor}>
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Optional: User Avatar or Mic Icon representing voice note */}
      <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center overflow-hidden flex-shrink-0">
         <div className={`w-3 h-3 rounded-full ${isSender ? 'bg-indigo-400' : 'bg-blue-400'} animate-pulse`} style={{ animationDuration: '2s' }} />
      </div>
    </div>
  );
};

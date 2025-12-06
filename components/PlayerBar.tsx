import React, { useState, useEffect, useRef } from 'react';
import { Track, RepeatMode } from '../types';
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, 
  Heart, ListMusic, Download, CheckCircle, 
  RotateCcw, RotateCw, Gauge, Moon, Settings2, X, Signal, Check,
  SlidersHorizontal, Share2, Mic2
} from 'lucide-react';

interface PlayerBarProps {
  currentTrack: Track | null;
  queue: Track[];
  onNext: () => void;
  onPrev: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  isShuffled: boolean;
  repeatMode: RepeatMode;
  isPremium?: boolean;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({ 
  currentTrack, 
  queue,
  onNext, 
  onPrev,
  onToggleShuffle,
  onToggleRepeat,
  isShuffled,
  repeatMode,
  isPremium = false
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isQueueOpen, setIsQueueOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  
  // Advanced Features State
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [showSleepMenu, setShowSleepMenu] = useState(false);
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [bitrate, setBitrate] = useState<'64k' | '128k' | '320k'>('128k');
  const [crossfade, setCrossfade] = useState(false);
  const [crossfadeDuration, setCrossfadeDuration] = useState(5);
  const [gapless, setGapless] = useState(false);

  // Lyrics State
  const [showLyrics, setShowLyrics] = useState(false);
  const [lyrics, setLyrics] = useState<string[]>([]);
  const [loadingLyrics, setLoadingLyrics] = useState(false);

  // Download State
  const [downloaded, setDownloaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Fake Chapter Markers for Podcasts
  const chapters = useRef<number[]>([]);

  // Mock Lyrics Fetcher
  const fetchLyrics = (track: Track) => {
    setLoadingLyrics(true);
    // Simulate network request
    setTimeout(() => {
        if (track.category === 'Music' || track.category === 'Ugandan Music') {
            setLyrics([
                "(Verse 1)",
                `Walking down the street, listening to ${track.title}`,
                "The vibes are right, the feeling is real",
                `Only ${track.artist} knows how I feel`,
                " ",
                "(Chorus)",
                "We're streaming all night long",
                "Singing the same old song",
                "CBM Stream is the place to be",
                "Music setting our spirits free",
                " ",
                "(Verse 2)",
                "The rhythm hits, the bass drops low",
                "Where the melody goes, I will go",
                "Lost in the sound, found in the beat",
                "This track makes my life complete",
                " ",
                "(Outro)",
                "Fade out...",
                "Yeah..."
            ]);
        } else {
             setLyrics([
                "[Transcript Available]",
                `This is a placeholder transcript for the episode "${track.title}".`,
                " ",
                "Speaker 1: Welcome back to the show.",
                "Speaker 2: It's great to be here.",
                "Speaker 1: Today we are discussing meaningful topics.",
                "...",
                "[Transcript continues...]"
             ]);
        }
        setLoadingLyrics(false);
    }, 800);
  };

  // Reset local states on track change
  useEffect(() => {
    setDownloaded(false);
    setIsLiked(false); // Reset like state for new track (mock)
    if (currentTrack) {
      if (showLyrics) fetchLyrics(currentTrack); // Fetch lyrics if view is open
      
      if (audioRef.current) {
        audioRef.current.src = currentTrack.audioUrl;
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.load();
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setIsPlaying(true))
            .catch(e => console.error("Autoplay prevented", e));
        }

        // Generate fake chapters for podcasts
        if (currentTrack.category === 'Podcast') {
           chapters.current = [0.15, 0.40, 0.75].map(p => p * currentTrack.duration);
        } else {
           chapters.current = [];
        }

        // Setup Media Session API
        if ('mediaSession' in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: currentTrack.title,
            artist: currentTrack.artist,
            album: currentTrack.category,
            artwork: [
              { src: currentTrack.coverUrl, sizes: '512x512', type: 'image/jpeg' }
            ]
          });

          navigator.mediaSession.setActionHandler('play', () => { setIsPlaying(true); });
          navigator.mediaSession.setActionHandler('pause', () => { setIsPlaying(false); });
          navigator.mediaSession.setActionHandler('previoustrack', onPrev);
          navigator.mediaSession.setActionHandler('nexttrack', onNext);
          navigator.mediaSession.setActionHandler('seekbackward', () => handleSkip(-15));
          navigator.mediaSession.setActionHandler('seekforward', () => handleSkip(30));
        }
      }
    }
  }, [currentTrack]);

  // Handle Playback Rate
  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle Sleep Timer
  useEffect(() => {
    if (sleepTimer !== null) {
        if (sleepTimer <= 0) {
            if (audioRef.current) audioRef.current.pause();
            setIsPlaying(false);
            setSleepTimer(null);
            return;
        }

        const interval = setInterval(() => {
            setSleepTimer(prev => (prev && prev > 0 ? prev - 1 : 0));
        }, 60000); // Decrease every minute
        return () => clearInterval(interval);
    }
  }, [sleepTimer]);

  // Handle Play/Pause toggle
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error(e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Toggle Lyrics View
  const toggleLyrics = () => {
      const newState = !showLyrics;
      setShowLyrics(newState);
      if (newState) {
          setIsQueueOpen(false); // Close queue if opening lyrics
          if (currentTrack) fetchLyrics(currentTrack);
      }
  };
  
  // Calculate active lyric line based on progress
  const activeLyricIndex = lyrics.length > 0 && duration > 0 
      ? Math.floor((progress / duration) * lyrics.length) 
      : 0;

  // Handle End of Track
  const handleEnded = () => {
    if (repeatMode === 'one') {
      if(audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else {
      onNext();
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  const handleSkip = (seconds: number) => {
    if (audioRef.current) {
        audioRef.current.currentTime = Math.min(Math.max(audioRef.current.currentTime + seconds, 0), duration);
    }
  };

  const cycleSpeed = () => {
    const rates = [0.5, 1, 1.5, 2];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    setPlaybackRate(rates[nextIdx]);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = Number(e.target.value);
    setVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  const handleDownload = () => {
    if (downloaded) return;
    if (bitrate === '320k' && !isPremium) {
        alert("High Quality downloads are available for Premium users only.");
        return;
    }
    setIsDownloading(true);
    // Simulate network delay
    setTimeout(() => {
      setIsDownloading(false);
      setDownloaded(true);
    }, 1500);
  };

  const handleShare = () => {
    alert(`Shared "${currentTrack?.title}" with your friends!`);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!currentTrack) return null;

  return (
    <>
      {/* Queue Drawer */}
      {isQueueOpen && (
        <div className="fixed bottom-24 right-4 md:right-8 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-40 animate-fade-in overflow-hidden flex flex-col max-h-[60vh]">
           <div className="p-4 border-b border-slate-800 bg-slate-900 sticky top-0 z-10 flex justify-between items-center">
              <h3 className="font-bold text-white text-sm uppercase tracking-wide">Play Queue</h3>
              <button onClick={() => setIsQueueOpen(false)}><X size={16} className="text-slate-500 hover:text-white"/></button>
           </div>
           <div className="overflow-y-auto p-2 space-y-1">
              {queue.map((track, idx) => (
                <div key={`${track.id}-${idx}`} className={`flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800 ${track.id === currentTrack.id ? 'bg-slate-800/50' : ''}`}>
                   <img src={track.coverUrl} className="w-8 h-8 rounded object-cover opacity-80" />
                   <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${track.id === currentTrack.id ? 'text-emerald-400 font-medium' : 'text-slate-200'}`}>{track.title}</p>
                      <p className="text-xs text-slate-500 truncate">{track.artist}</p>
                   </div>
                   {track.id === currentTrack.id && <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>}
                </div>
              ))}
              {queue.length === 0 && <p className="text-slate-500 text-sm p-4 text-center">Queue is empty</p>}
           </div>
        </div>
      )}

      {/* Lyrics Drawer */}
      {showLyrics && (
        <div className="fixed bottom-24 right-4 md:right-8 w-[90vw] md:w-[400px] h-[60vh] bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-xl shadow-2xl z-40 animate-fade-in overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-800 bg-slate-900/50 sticky top-0 z-10 flex justify-between items-center">
              <div>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wide">Lyrics</h3>
                  <p className="text-xs text-slate-400">Synced to {currentTrack.title}</p>
              </div>
              <button onClick={() => setShowLyrics(false)}><X size={16} className="text-slate-500 hover:text-white"/></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 text-center space-y-6 scroll-smooth">
                {loadingLyrics ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-3">
                        <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-xs text-slate-500">Loading lyrics...</p>
                    </div>
                ) : (
                    lyrics.map((line, idx) => (
                        <p 
                            key={idx} 
                            className={`transition-all duration-500 ease-in-out font-medium ${
                                idx === activeLyricIndex 
                                    ? 'text-emerald-400 text-xl scale-105' 
                                    : idx < activeLyricIndex 
                                        ? 'text-slate-600 text-sm blur-[0.5px]' 
                                        : 'text-slate-400 text-base'
                            }`}
                        >
                            {line}
                        </p>
                    ))
                )}
                <div className="h-20"></div> {/* Spacer for scroll */}
            </div>
        </div>
      )}

      {/* Settings Popover */}
      {showSettings && (
        <div className="fixed bottom-24 right-20 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 p-4 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2"><Settings2 size={16} className="text-emerald-500"/> Playback Settings</h3>
                <button onClick={() => setShowSettings(false)}><X size={16} className="text-slate-500 hover:text-white"/></button>
            </div>
            
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-slate-400 font-medium mb-2 block uppercase">Streaming Quality</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-lg">
                        {(['64k', '128k', '320k'] as const).map(rate => (
                            <button 
                                key={rate}
                                onClick={() => setBitrate(rate)}
                                className={`text-[10px] font-bold py-1.5 rounded transition-colors ${bitrate === rate ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                {rate}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-300">Crossfade ({crossfadeDuration}s)</span>
                        <button 
                            onClick={() => setCrossfade(!crossfade)}
                            className={`w-9 h-5 rounded-full relative transition-colors ${crossfade ? 'bg-emerald-500' : 'bg-slate-700'}`}
                        >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${crossfade ? 'left-5' : 'left-1'}`}></div>
                        </button>
                    </div>
                    {crossfade && (
                        <div className="pt-1">
                             <input 
                                type="range" 
                                min={1} 
                                max={12} 
                                value={crossfadeDuration}
                                onChange={(e) => setCrossfadeDuration(Number(e.target.value))}
                                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                             />
                             <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                                <span>1s</span>
                                <span>12s</span>
                             </div>
                        </div>
                    )}
                </div>
                
                <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">Gapless Playback</span>
                    <button 
                        onClick={() => setGapless(!gapless)}
                        className={`w-9 h-5 rounded-full relative transition-colors ${gapless ? 'bg-emerald-500' : 'bg-slate-700'}`}
                    >
                        <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${gapless ? 'left-5' : 'left-1'}`}></div>
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Sleep Timer Menu */}
      {showSleepMenu && (
        <div className="fixed bottom-24 right-40 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 p-2 animate-fade-in">
            <div className="flex justify-between items-center px-2 mb-2 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase">Sleep Timer</span>
                <button onClick={() => setShowSleepMenu(false)}><X size={14} className="text-slate-500 hover:text-white"/></button>
            </div>
            <div className="space-y-1">
                {[15, 30, 45, 60].map(m => (
                    <button 
                        key={m} 
                        onClick={() => { setSleepTimer(m); setShowSleepMenu(false); }} 
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between items-center ${sleepTimer === m ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                    >
                        {m} Minutes
                        {sleepTimer === m && <Check size={14} />}
                    </button>
                ))}
                <button 
                    onClick={() => { setSleepTimer(0); setShowSleepMenu(false); }} 
                    className="w-full text-left px-3 py-2 hover:bg-red-500/20 hover:text-red-400 text-slate-400 rounded-lg text-sm transition-colors mt-1"
                >
                    Turn Off Timer
                </button>
            </div>
        </div>
      )}

      {/* Main Bar */}
      <div className="fixed bottom-0 left-0 right-0 h-24 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 flex items-center px-4 md:px-6 z-50 transition-all duration-300">
        <audio
          ref={audioRef}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />

        {/* Track Info */}
        <div className="flex items-center w-1/4 min-w-[160px] md:min-w-[200px]">
          <div className="relative group">
            <img 
              src={currentTrack.coverUrl} 
              alt={currentTrack.title} 
              className={`h-14 w-14 rounded-md object-cover shadow-lg transition-transform duration-700 ${isPlaying ? 'scale-100' : 'scale-95 opacity-80'}`} 
            />
          </div>
          <div className="ml-3 truncate">
            <h4 className="text-white font-medium truncate text-sm md:text-base hover:underline cursor-pointer">{currentTrack.title}</h4>
            <p className="text-slate-400 text-xs truncate hover:text-white cursor-pointer transition-colors">{currentTrack.artist}</p>
          </div>
          <button 
            onClick={() => setIsLiked(!isLiked)}
            className={`ml-4 transition-colors hidden lg:block ${isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-white'}`}
            title={isLiked ? "Remove from Favorites" : "Add to Favorites"}
          >
              <Heart size={18} fill={isLiked ? "currentColor" : "none"} />
          </button>
          <button 
             onClick={handleShare}
             className="ml-3 text-slate-400 hover:text-white transition-colors hidden lg:block"
             title="Share with friends"
          >
              <Share2 size={18} />
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center flex-1 max-w-2xl px-2 md:px-6">
          <div className="flex items-center gap-3 md:gap-5 mb-1">
            <button 
              onClick={onToggleShuffle}
              className={`${isShuffled ? 'text-emerald-400' : 'text-slate-400 hover:text-white'} transition-colors relative`}
              title="Shuffle"
            >
              <Shuffle size={18} />
              {isShuffled && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full"></div>}
            </button>
            
            <button onClick={onPrev} className="text-slate-200 hover:text-white transition-colors hover:scale-110">
              <SkipBack size={20} fill="currentColor" />
            </button>

            {/* Skip Back 15s */}
            <button onClick={() => handleSkip(-15)} className="text-slate-400 hover:text-white transition-colors hover:scale-110 group relative" title="Rewind 15s">
                <RotateCcw size={18} />
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">15s</span>
            </button>
            
            <button 
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-white text-slate-900 flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg shadow-white/10"
            >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
            </button>

            {/* Skip Fwd 30s */}
            <button onClick={() => handleSkip(30)} className="text-slate-400 hover:text-white transition-colors hover:scale-110 group relative" title="Forward 30s">
                <RotateCw size={18} />
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[8px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">30s</span>
            </button>
            
            <button onClick={onNext} className="text-slate-200 hover:text-white transition-colors hover:scale-110">
              <SkipForward size={20} fill="currentColor" />
            </button>
            
            <button 
              onClick={onToggleRepeat}
              className={`${repeatMode !== 'off' ? 'text-emerald-400' : 'text-slate-400 hover:text-white'} transition-colors relative`}
              title="Repeat"
            >
              <Repeat size={18} />
              {repeatMode === 'one' && <span className="absolute -top-2 -right-2 text-[10px] font-bold">1</span>}
              {repeatMode !== 'off' && <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full"></div>}
            </button>
          </div>
          
          <div className="w-full flex items-center gap-3 text-xs text-slate-400 font-mono group">
            <span className="min-w-[40px] text-right">{formatTime(progress)}</span>
            
            <div className="relative flex-1 h-1.5 bg-slate-800 rounded-full cursor-pointer group-hover:h-2 transition-all">
               {/* Progress Fill */}
               <div 
                 className="absolute top-0 left-0 h-full bg-emerald-500 rounded-full"
                 style={{ width: `${(progress / (duration || 1)) * 100}%` }}
               ></div>
               
               {/* Chapter Markers */}
               {chapters.current.map((time, i) => (
                   <div 
                     key={i} 
                     className="absolute top-0 w-0.5 h-full bg-white/50 hover:bg-white hover:w-1 transition-all z-10"
                     style={{ left: `${(time / (duration || 1)) * 100}%` }}
                     title={`Chapter ${i + 1}`}
                   ></div>
               ))}

               {/* Input Range (Invisible but clickable) */}
               <input 
                type="range" 
                min={0} 
                max={duration || 100} 
                value={progress} 
                onChange={handleSeek}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
              />
            </div>

            <span className="min-w-[40px]">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume & Extras */}
        <div className="w-1/4 flex justify-end items-center gap-3 md:gap-4 hidden md:flex">
          
          {/* Speed Control */}
          <button 
             onClick={cycleSpeed}
             className="text-slate-400 hover:text-white transition-colors flex items-center gap-0.5 min-w-[32px]"
             title="Playback Speed"
          >
             {playbackRate === 1 ? <Gauge size={18} /> : <span className="text-xs font-bold text-emerald-400">{playbackRate}x</span>}
          </button>

          {/* Sleep Timer */}
          <button 
             onClick={() => setShowSleepMenu(!showSleepMenu)}
             className={`transition-colors relative ${sleepTimer ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
             title="Sleep Timer"
          >
             <Moon size={18} />
             {sleepTimer !== null && <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>}
          </button>

          {/* Lyrics Toggle */}
          <button 
            onClick={toggleLyrics}
            className={`transition-colors ${showLyrics ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
            title="Lyrics"
          >
             <Mic2 size={18} />
          </button>

          {/* Download Button */}
          <button 
            onClick={handleDownload}
            disabled={downloaded || isDownloading}
            className={`transition-colors ${downloaded ? 'text-emerald-500' : 'text-slate-400 hover:text-white'}`}
            title={downloaded ? "Downloaded" : "Download for offline"}
          >
             {isDownloading ? (
               <div className="w-4 h-4 border-2 border-slate-500 border-t-white rounded-full animate-spin"></div>
             ) : downloaded ? (
               <CheckCircle size={18} />
             ) : (
               <Download size={18} />
             )}
          </button>

          {/* Settings Toggle */}
          <button 
             onClick={() => setShowSettings(!showSettings)}
             className={`transition-colors ${showSettings ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
             title="Settings"
          >
             <SlidersHorizontal size={18} />
          </button>

          {/* Queue Toggle */}
          <button 
            onClick={() => {
                setIsQueueOpen(!isQueueOpen);
                if (!isQueueOpen) setShowLyrics(false);
            }}
            className={`transition-colors ${isQueueOpen ? 'text-emerald-400' : 'text-slate-400 hover:text-white'}`}
            title="Queue"
          >
             <ListMusic size={18} />
          </button>

          <div className="flex items-center gap-2 w-20 lg:w-24 group">
            <Volume2 size={18} className="text-slate-400 group-hover:text-white flex-shrink-0" />
            <input 
              type="range" 
              min={0} 
              max={1} 
              step={0.01} 
              value={volume} 
              onChange={handleVolumeChange}
              className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-300 group-hover:accent-emerald-400"
            />
          </div>
        </div>
      </div>
    </>
  );
};
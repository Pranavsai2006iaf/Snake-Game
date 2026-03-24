/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- Constants & Types ---
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 }; // UP
const GAME_SPEED = 100;

type Point = { x: number; y: number };

const TRACKS = [
  {
    id: 1,
    title: "SECTOR_01_OVERRIDE",
    artist: "SYS.OP.1",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/200/200?grayscale"
  },
  {
    id: 2,
    title: "NULL_POINTER_EXCEPTION",
    artist: "SYS.OP.2",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/200/200?grayscale"
  },
  {
    id: 3,
    title: "MEMORY_LEAK_DETECTED",
    artist: "SYS.OP.3",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/200/200?grayscale"
  }
];

// --- Helper Functions ---
const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // eslint-disable-next-line no-loop-func
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function App() {
  // --- Music Player State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameRunning, setIsGameRunning] = useState(false);

  // --- Music Player Effects ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };
  
  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTrackEnded = () => {
    nextTrack();
  };

  // --- Snake Game Logic ---
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsGameRunning(true);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default scrolling for arrow keys
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
      e.preventDefault();
    }

    if (e.key === ' ' && gameOver) {
      resetGame();
      return;
    }

    if (!isGameRunning && !gameOver && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key)) {
      setIsGameRunning(true);
    }

    setDirection(prev => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          return prev.y === 1 ? prev : { x: 0, y: -1 };
        case 'ArrowDown':
        case 's':
          return prev.y === -1 ? prev : { x: 0, y: 1 };
        case 'ArrowLeft':
        case 'a':
          return prev.x === 1 ? prev : { x: -1, y: 0 };
        case 'ArrowRight':
        case 'd':
          return prev.x === -1 ? prev : { x: 1, y: 0 };
        default:
          return prev;
      }
    });
  }, [gameOver, isGameRunning]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (!isGameRunning || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { x: head.x + direction.x, y: head.y + direction.y };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          setIsGameRunning(false);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          setIsGameRunning(false);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameInterval);
  }, [direction, food, gameOver, isGameRunning, highScore]);


  const currentTrack = TRACKS[currentTrackIndex];

  return (
    <div className="min-h-screen bg-dark-bg text-cyan font-mono p-4 md:p-8 relative overflow-hidden crt-flicker flex flex-col justify-between">
      <div className="static-noise" />
      <div className="scanlines" />
      
      <header className="w-full max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-end border-b-4 border-magenta pb-4 mb-8 screen-tear z-10">
        <div>
          <h1 className="text-4xl md:text-6xl font-bold glitch text-magenta" data-text="SYS.SNAKE_PROTOCOL">SYS.SNAKE_PROTOCOL</h1>
          <p className="text-cyan text-sm tracking-widest mt-1">STATUS: ONLINE // V.9.9.9</p>
        </div>
        <div className="text-left md:text-right mt-4 md:mt-0">
          <div className="text-sm text-magenta">DATA_COLLECTED: <span className="text-2xl text-cyan">{score}</span></div>
          <div className="text-sm text-magenta">PEAK_EFFICIENCY: <span className="text-xl text-cyan">{highScore}</span></div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center z-10 w-full max-w-4xl mx-auto relative">
        <div className="p-2 bg-magenta screen-tear relative">
          <div className="bg-dark-bg border-2 border-cyan p-1 relative">
            <div 
              className="relative bg-dark-surface overflow-hidden"
              style={{
                width: `${GRID_SIZE * 18}px`,
                height: `${GRID_SIZE * 18}px`,
                display: 'grid',
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
              }}
            >
              {snake.map((segment, index) => {
                const isHead = index === 0;
                return (
                  <div
                    key={`${segment.x}-${segment.y}-${index}`}
                    className={`${isHead ? 'bg-magenta z-10' : 'bg-cyan'} border border-dark-bg`}
                    style={{
                      gridColumnStart: segment.x + 1,
                      gridRowStart: segment.y + 1,
                      transform: isHead ? 'scale(1.1)' : 'scale(0.95)',
                    }}
                  />
                );
              })}
              
              <div
                className="bg-white border-2 border-magenta animate-pulse"
                style={{
                  gridColumnStart: food.x + 1,
                  gridRowStart: food.y + 1,
                }}
              />

              {!isGameRunning && !gameOver && (
                <div className="absolute inset-0 bg-dark-bg/90 flex flex-col items-center justify-center text-center p-4">
                  <p className="text-magenta text-2xl md:text-3xl glitch mb-4" data-text="AWAITING_INPUT...">AWAITING_INPUT...</p>
                  <p className="text-cyan text-sm animate-pulse">[PRESS_ANY_KEY_TO_EXECUTE]</p>
                </div>
              )}

              {gameOver && (
                <div className="absolute inset-0 bg-magenta/90 flex flex-col items-center justify-center text-center p-4">
                  <p className="text-dark-bg text-3xl md:text-4xl font-bold glitch mb-2" data-text="SYSTEM_FAILURE">SYSTEM_FAILURE</p>
                  <p className="text-cyan bg-dark-bg px-2 py-1 mb-6">FINAL_OUTPUT: {score}</p>
                  <button 
                    onClick={resetGame}
                    className="px-4 py-2 bg-dark-bg text-cyan border-2 border-cyan hover:bg-cyan hover:text-dark-bg transition-colors uppercase tracking-widest"
                  >
                    [ REBOOT_SEQUENCE ]
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-4xl mx-auto mt-8 border-t-4 border-cyan pt-4 screen-tear z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 w-full md:w-1/2">
            <div className="w-16 h-16 border-2 border-magenta overflow-hidden relative grayscale contrast-150 shrink-0">
              <img src={currentTrack.cover} alt="COVER" className="w-full h-full object-cover mix-blend-screen" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-cyan/20 mix-blend-overlay" />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-xs text-magenta">AUDIO_SUBSYSTEM</span>
              <h3 className="text-cyan font-bold text-lg md:text-xl uppercase tracking-wider truncate">{currentTrack.title}</h3>
              <p className="text-cyan/70 text-sm truncate">{currentTrack.artist}</p>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-4 w-full md:w-1/2">
            <div className="flex items-center gap-4 text-xl">
              <button onClick={prevTrack} className="hover:text-magenta hover:bg-cyan px-2 transition-colors">[&lt;&lt;]</button>
              <button onClick={togglePlay} className="hover:text-dark-bg hover:bg-magenta px-4 py-1 border border-magenta transition-colors">
                {isPlaying ? '[ PAUSE ]' : '[ EXECUTE ]'}
              </button>
              <button onClick={nextTrack} className="hover:text-magenta hover:bg-cyan px-2 transition-colors">[&gt;&gt;]</button>
            </div>
            <div className="flex items-center gap-2 text-sm w-full justify-center md:justify-end">
              <span className="text-magenta">VOL:</span>
              <button onClick={() => setIsMuted(!isMuted)} className="hover:bg-cyan hover:text-dark-bg px-1">
                {isMuted || volume === 0 ? '[MUTE]' : '[ON]'}
              </button>
              <input 
                type="range" min="0" max="1" step="0.01" 
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (parseFloat(e.target.value) > 0) setIsMuted(false);
                }}
                className="w-24 h-2 bg-dark-surface border border-cyan appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-magenta"
              />
            </div>
          </div>
        </div>
      </footer>
      <audio ref={audioRef} src={currentTrack.url} onEnded={handleTrackEnded} />
    </div>
  );
}

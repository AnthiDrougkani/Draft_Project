
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SolvedTarget } from '../types';

interface ExplorationArenaProps {
  playerEmoji: string;
  solvedTargets: SolvedTarget[];
  onCollide: (x: number, y: number) => void;
  subject: string;
}

const WORLD_SIZE = 3000; 
const BOX_COUNT = 15;

const ExplorationArena: React.FC<ExplorationArenaProps> = ({ playerEmoji, solvedTargets, onCollide, subject }) => {
  const [playerPos, setPlayerPos] = useState({ x: WORLD_SIZE / 2, y: WORLD_SIZE / 2 });
  const [mysteryBoxes, setMysteryBoxes] = useState<{ id: number; x: number; y: number }[]>([]);
  const [viewportSize, setViewportSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  
  const requestRef = useRef<number>();
  const keysPressed = useRef<Set<string>>(new Set());

  useEffect(() => {
    const handleResize = () => setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (mysteryBoxes.length === 0) {
      const newBoxes = Array.from({ length: BOX_COUNT }, (_, i) => ({
        id: Math.random(),
        x: 150 + Math.random() * (WORLD_SIZE - 300),
        y: 150 + Math.random() * (WORLD_SIZE - 300)
      }));
      setMysteryBoxes(newBoxes);
    }
  }, [mysteryBoxes]);

  const move = useCallback(() => {
    const speed = 8; 
    setPlayerPos(prev => {
      let newX = prev.x;
      let newY = prev.y;

      if (keysPressed.current.has('ArrowUp') || keysPressed.current.has('w')) newY -= speed;
      if (keysPressed.current.has('ArrowDown') || keysPressed.current.has('s')) newY += speed;
      if (keysPressed.current.has('ArrowLeft') || keysPressed.current.has('a')) newX -= speed;
      if (keysPressed.current.has('ArrowRight') || keysPressed.current.has('d')) newX += speed;

      newX = Math.max(80, Math.min(WORLD_SIZE - 80, newX));
      newY = Math.max(80, Math.min(WORLD_SIZE - 80, newY));

      return { x: newX, y: newY };
    });

    requestRef.current = requestAnimationFrame(move);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keysPressed.current.add(e.key);
    const handleKeyUp = (e: KeyboardEvent) => keysPressed.current.delete(e.key);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    requestRef.current = requestAnimationFrame(move);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [move]);

  useEffect(() => {
    mysteryBoxes.forEach(box => {
      const dist = Math.sqrt(Math.pow(playerPos.x - box.x, 2) + Math.pow(playerPos.y - box.y, 2));
      if (dist < 75) {
        setMysteryBoxes(prev => prev.filter(item => item.id !== box.id));
        onCollide(box.x, box.y);
      }
    });
  }, [playerPos, mysteryBoxes, onCollide]);

  const camX = Math.max(0, Math.min(WORLD_SIZE - viewportSize.w, playerPos.x - viewportSize.w / 2));
  const camY = Math.max(0, Math.min(WORLD_SIZE - viewportSize.h, playerPos.y - viewportSize.h / 2));

  // Determine thematic styles based on keywords
  const getThemeStyles = () => {
    const s = subject.toLowerCase();
    
    if (s.includes('ηλιακό') || s.includes('διάστημα') || s.includes('αστρονομία')) {
      return {
        bg: 'bg-[#020617]',
        gradient: 'radial-gradient(circle at center, #1e1b4b 0%, #020617 100%)',
        gridColor: '#60a5fa',
        overlay: 'radial-gradient(white, rgba(255,255,255,0) 1.5px)',
        overlaySize: '100px 100px',
        animation: 'animate-pulse'
      };
    }
    
    if (s.includes('ιστορία') || s.includes('ελλάδα') || s.includes('αρχαία')) {
      return {
        bg: 'bg-[#1c1917]',
        gradient: 'linear-gradient(135deg, #292524 0%, #1c1917 100%)',
        gridColor: '#d4c599',
        overlay: 'repeating-linear-gradient(45deg, transparent, transparent 80px, rgba(212,197,153,0.02) 80px, rgba(212,197,153,0.02) 160px)',
        overlaySize: '200px 200px',
        animation: ''
      };
    }
    
    if (s.includes('βιολογία') || s.includes('σώμα') || s.includes('οικολογία') || s.includes('φύση')) {
      return {
        bg: 'bg-[#022c22]',
        gradient: 'radial-gradient(circle at 50% 50%, #064e3b 0%, #022c22 100%)',
        gridColor: '#34d399',
        overlay: 'radial-gradient(circle, rgba(52,211,153,0.04) 20%, transparent 20.1%)',
        overlaySize: '60px 60px',
        animation: 'animate-pulse'
      };
    }
    
    if (s.includes('μαθηματικά') || s.includes('φυσική')) {
      return {
        bg: 'bg-[#0f172a]',
        gradient: 'linear-gradient(to bottom, #1e293b, #0f172a)',
        gridColor: '#94a3b8',
        overlay: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        overlaySize: '50px 50px',
        animation: ''
      };
    }

    if (s.includes('χημεία')) {
        return {
          bg: 'bg-[#1e1b4b]',
          gradient: 'radial-gradient(circle at 30% 30%, #312e81 0%, #1e1b4b 100%)',
          gridColor: '#818cf8',
          overlay: 'radial-gradient(circle, rgba(129,140,248,0.05) 15%, transparent 15.5%)',
          overlaySize: '120px 120px',
          animation: 'animate-bounce'
        };
      }

    if (s.includes('μουσική')) {
        return {
          bg: 'bg-[#2e1065]',
          gradient: 'linear-gradient(to right, #4c1d95, #2e1065)',
          gridColor: '#c084fc',
          overlay: 'linear-gradient(transparent 95%, rgba(192,132,252,0.1) 95%)',
          overlaySize: '100% 40px',
          animation: 'animate-pulse'
        };
      }

    if (s.includes('τέχνη')) {
        return {
          bg: 'bg-[#450a0a]',
          gradient: 'linear-gradient(45deg, #7f1d1d 0%, #450a0a 100%)',
          gridColor: '#f87171',
          overlay: 'radial-gradient(circle at 20% 20%, rgba(248,113,113,0.05) 0%, transparent 40%)',
          overlaySize: '300px 300px',
          animation: ''
        };
      }

    if (s.includes('πληροφορική')) {
        return {
          bg: 'bg-[#020617]',
          gradient: 'linear-gradient(to bottom, #020617, #052e16)',
          gridColor: '#10b981',
          overlay: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(16,185,129,0.03) 2px, rgba(16,185,129,0.03) 4px)',
          overlaySize: '100% 4px',
          animation: ''
        };
      }

    if (s.includes('λογοτεχνία')) {
        return {
          bg: 'bg-[#431407]',
          gradient: 'linear-gradient(to bottom, #78350f, #431407)',
          gridColor: '#fbbf24',
          overlay: 'linear-gradient(rgba(251,191,36,0.02) 1px, transparent 1px)',
          overlaySize: '100% 30px',
          animation: ''
        };
      }
    
    const hue = (subject.charCodeAt(0) || 0) % 360;
    return {
      bg: `bg-[hsl(${hue},30%,10%)]`,
      gradient: `radial-gradient(circle at center, hsl(${hue},40%,15%) 0%, hsl(${hue},40%,5%) 100%)`,
      gridColor: `hsl(${hue},70%,50%)`,
      overlay: 'linear-gradient(45deg, rgba(255,255,255,0.01) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.01) 50%, rgba(255,255,255,0.01) 75%, transparent 75%, transparent)',
      overlaySize: '120px 120px',
      animation: ''
    };
  };

  const theme = getThemeStyles();

  return (
    <div className={`absolute inset-0 ${theme.bg} overflow-hidden cursor-none select-none transition-all duration-1000`} style={{ background: theme.gradient }}>
      {/* WORLD LAYER */}
      <div 
        className="absolute transition-transform duration-75 ease-out will-change-transform"
        style={{ 
          width: WORLD_SIZE, 
          height: WORLD_SIZE,
          transform: `translate(${-camX}px, ${-camY}px)`
        }}
      >
        {/* Thematic Background Pattern */}
        <div className={`absolute inset-0 pointer-events-none opacity-30 ${theme.animation}`} 
             style={{ 
               backgroundImage: theme.overlay, 
               backgroundSize: theme.overlaySize
             }} />

        {/* Global Grid Overlay */}
        <div className="absolute inset-0 pointer-events-none" 
             style={{ 
               backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`, 
               backgroundSize: '200px 200px',
               opacity: 0.08
             }} />

        {/* Boundary Frame */}
        <div className="absolute inset-0 border-[30px] border-white/5 rounded-[6rem] pointer-events-none shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]" />

        {/* SOLVED KNOWLEDGE MARKERS */}
        {solvedTargets.map(t => (
          <div 
            key={t.id}
            className="absolute text-7xl flex items-center justify-center animate-in zoom-in duration-700"
            style={{ left: t.x, top: t.y, transform: 'translate(-50%, -50%)' }}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-blue-400/20 blur-2xl rounded-full scale-125" />
              <span className="relative drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] filter grayscale-[0.2]">{t.emoji}</span>
            </div>
          </div>
        ))}

        {/* MYSTERY BOXES */}
        {mysteryBoxes.map(b => (
          <div 
            key={b.id}
            className="absolute text-8xl flex items-center justify-center animate-bounce"
            style={{ left: b.x, top: b.y, transform: 'translate(-50%, -50%)', animationDuration: '3s' }}
          >
            <div className="relative group">
               <div className="absolute inset-0 bg-amber-500/10 blur-[3rem] rounded-full scale-150 animate-pulse" />
               <span className="relative drop-shadow-2xl">📦</span>
               <div className="absolute -top-3 -right-3 bg-white text-slate-900 text-xs font-black w-8 h-8 rounded-full flex items-center justify-center border-2 border-amber-500 shadow-xl group-hover:scale-110 transition-transform">?</div>
            </div>
          </div>
        ))}

        {/* PLAYER AVATAR */}
        <div 
          className="absolute text-9xl z-20 flex items-center justify-center will-change-transform"
          style={{ left: playerPos.x, top: playerPos.y, transform: 'translate(-50%, -50%)' }}
        >
          <div className="relative">
            <div className="absolute inset-0 bg-blue-400/30 blur-[4rem] rounded-full scale-150 animate-pulse" />
            <span className="relative drop-shadow-[0_10px_25px_rgba(0,0,0,0.4)]">{playerEmoji}</span>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-16 h-4 bg-black/40 blur-xl rounded-full" />
          </div>
        </div>
      </div>

      {/* FIXED UI ELEMENTS */}
      <div className="absolute bottom-10 left-10 pointer-events-none px-6 py-3 glass rounded-full border-white/5 animate-in slide-in-from-left-10 duration-1000">
        <div className="flex items-center gap-3">
           <span className="text-xl">🧭</span>
           <span className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.3em]">
             Χρησιμοποίησε τα <span className="text-blue-400 font-black">Βέλη</span> για να εξερευνήσεις
           </span>
        </div>
      </div>

      {/* Minimap */}
      <div className="absolute top-10 right-28 w-36 h-36 glass rounded-[2.5rem] border-white/20 p-1 hidden md:block shadow-2xl group hover:scale-105 transition-all duration-500 overflow-hidden">
        <div className="relative w-full h-full bg-slate-950/90 rounded-[2.2rem] overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `linear-gradient(${theme.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px)`, backgroundSize: '15px 15px' }} />
          {mysteryBoxes.map(b => (
             <div key={b.id} className="absolute w-1.5 h-1.5 bg-amber-500/60 rounded-full" style={{ left: `${(b.x / WORLD_SIZE) * 100}%`, top: `${(b.y / WORLD_SIZE) * 100}%` }} />
          ))}
          <div 
            className="absolute w-3 h-3 bg-blue-400 rounded-full shadow-[0_0_10px_#60a5fa] animate-pulse"
            style={{ 
              left: `${(playerPos.x / WORLD_SIZE) * 100}%`, 
              top: `${(playerPos.y / WORLD_SIZE) * 100}%`,
              transform: 'translate(-50%, -50%)'
            }}
          />
        </div>
      </div>

      {/* Mobile Controls */}
      <div className="absolute bottom-12 right-12 grid grid-cols-3 gap-3 md:hidden z-50 scale-125 opacity-70 active:opacity-100 transition-opacity">
        <div />
        <ControlBtn icon="↑" onToggle={(a) => keysPressed.current[a ? 'add' : 'delete']('ArrowUp')} />
        <div />
        <ControlBtn icon="←" onToggle={(a) => keysPressed.current[a ? 'add' : 'delete']('ArrowLeft')} />
        <ControlBtn icon="↓" onToggle={(a) => keysPressed.current[a ? 'add' : 'delete']('ArrowDown')} />
        <ControlBtn icon="→" onToggle={(a) => keysPressed.current[a ? 'add' : 'delete']('ArrowRight')} />
      </div>
    </div>
  );
};

const ControlBtn = ({ icon, onToggle }: { icon: string; onToggle: (a: boolean) => void }) => (
  <button 
    onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); onToggle(true); }}
    onPointerUp={() => onToggle(false)}
    className="w-14 h-14 glass border-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold active:bg-blue-500/50 active:scale-90 transition-all touch-none select-none backdrop-blur-md"
  >
    {icon}
  </button>
);

export default ExplorationArena;

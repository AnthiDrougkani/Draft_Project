
import React, { useState, useCallback, useEffect } from 'react';
import { GameStatus, GameState, MissionConfig, SolvedTarget, ScoreEntry } from './types';
import * as gemini from './services/geminiService';
import StatsHeader from './components/StatsHeader';
import SetupScreen from './components/SetupScreen';
import GameScreen from './components/GameScreen';
import ExplorationArena from './components/ExplorationArena';

const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [status, setStatus] = useState<GameStatus>(GameStatus.SETUP);
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);
  const [lastTargetPos, setLastTargetPos] = useState<{ x: number, y: number } | null>(null);
  const [scoreboard, setScoreboard] = useState<ScoreEntry[]>([]);

  const [state, setState] = useState<GameState>({
    playerName: '',
    level: 1,
    xp: 0,
    lives: 3,
    subject: '',
    age: 10,
    currentQuestion: null,
    history: [],
    playerEmoji: '👤',
    solvedTargets: []
  });
  
  const [missionIntro, setMissionIntro] = useState<string>('');
  const [loadingMsg, setLoadingMsg] = useState('Προετοιμασία...');
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    // Basic initialization
    const saved = localStorage.getItem('eduquest_scores');
    if (saved) {
      try {
        setScoreboard(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse scores", e);
      }
    }
    setIsReady(true);
  }, []);

  const saveScore = (playerName: string, subject: string, xp: number, level: number) => {
    const newEntry: ScoreEntry = {
      playerName,
      subject,
      xp,
      level,
      date: new Date().toLocaleDateString('el-GR')
    };
    const updated = [...scoreboard, newEntry]
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 10);
    setScoreboard(updated);
    localStorage.setItem('eduquest_scores', JSON.stringify(updated));
  };

  const getThematicPlayer = (subject: string) => {
    const s = subject.toLowerCase();
    if (s.includes('ηλιακό') || s.includes('διάστημα')) return '🚀';
    if (s.includes('ιστορία')) return '🏺';
    if (s.includes('σώμα') || s.includes('βιολογία')) return '🧬';
    if (s.includes('μαθηματικά')) return '🧮';
    if (s.includes('γεωγραφία')) return '⛰️';
    return '🧑‍🚀';
  };

  const startMission = async (config: MissionConfig) => {
    setStatus(GameStatus.LOADING);
    setLoadingMsg('Δημιουργία αποστολής...');
    try {
      const intro = await gemini.generateStoryIntro(config.subject, config.age);
      const player = getThematicPlayer(config.subject);
      setMissionIntro(intro);
      
      setState(prev => ({
        ...prev,
        playerName: config.playerName,
        subject: config.subject,
        age: config.age,
        history: [],
        playerEmoji: player,
        solvedTargets: [],
        xp: 0,
        level: 1,
        lives: 3
      }));

      await loadNextQuestion(config.subject, config.age, 1, []);
      setStatus(GameStatus.STARTING);
    } catch (error) {
      console.error(error);
      alert("Κάτι πήγε στραβά με την εκκίνηση της αποστολής. Βεβαιωθείτε ότι το API Key είναι σωστό.");
      setStatus(GameStatus.SETUP);
    }
  };

  const loadNextQuestion = async (subject: string, age: number, level: number, history: string[]) => {
    try {
      const question = await gemini.generateQuestion(subject, age, level, history);
      setState(prev => ({ ...prev, currentQuestion: question }));
    } catch (error) {
      console.error(error);
    }
  };

  const handleCollision = (x: number, y: number) => {
    setLastTargetPos({ x, y });
    setStatus(GameStatus.ANSWERING);
  };

  const handleCorrect = useCallback(() => {
    setState(prev => {
      if (!prev.currentQuestion || !lastTargetPos) return prev;

      const newHistory = [...prev.history, prev.currentQuestion.text].slice(-10);
      const newXp = prev.xp + 10;
      const nextLevel = Math.floor(newXp / 30) + 1;
      
      const newSolvedTarget: SolvedTarget = {
        id: Math.random(),
        x: lastTargetPos.x,
        y: lastTargetPos.y,
        emoji: prev.currentQuestion.conceptEmoji
      };

      loadNextQuestion(prev.subject, prev.age, nextLevel, newHistory);

      return {
        ...prev,
        xp: newXp,
        level: nextLevel,
        history: newHistory,
        solvedTargets: [...prev.solvedTargets, newSolvedTarget]
      };
    });
    setShowHint(false);
    setStatus(GameStatus.EXPLORING);
  }, [lastTargetPos]);

  const handleWrong = useCallback(() => {
    setState(prev => {
      const newLives = prev.lives - 1;
      if (newLives === 0) {
        saveScore(prev.playerName, prev.subject, prev.xp, prev.level);
        setStatus(GameStatus.GAME_OVER);
      }
      return { ...prev, lives: newLives };
    });
    setShowHint(true);
  }, [state.playerName, state.subject, state.xp, state.level, scoreboard]);

  const confirmRestart = () => {
    setShowRestartConfirm(false);
    setStatus(GameStatus.SETUP);
  };

  if (!isReady) return <div className="fixed inset-0 bg-slate-950 flex items-center justify-center text-blue-400 font-bold">Φόρτωση...</div>;

  return (
    <div className="fixed inset-0 bg-slate-950 text-white overflow-hidden select-none">
      
      {/* ARENA BACKGROUND */}
      {(status === GameStatus.EXPLORING || status === GameStatus.ANSWERING || status === GameStatus.STARTING) && (
        <ExplorationArena 
          playerEmoji={state.playerEmoji}
          solvedTargets={state.solvedTargets}
          onCollide={handleCollision}
          subject={state.subject}
        />
      )}

      {/* OVERLAY UI (Stats and Restart) */}
      {status !== GameStatus.SETUP && status !== GameStatus.LOADING && status !== GameStatus.GAME_OVER && status !== GameStatus.SCOREBOARD && (
        <>
          <div className="absolute top-0 left-0 p-6 z-30 pointer-events-none">
            <div className="pointer-events-auto">
              <StatsHeader level={state.level} xp={state.xp} lives={state.lives} playerName={state.playerName} />
            </div>
          </div>
          
          <div className="absolute top-8 right-8 z-30 pointer-events-none">
            <button 
              onClick={() => setShowRestartConfirm(true)}
              className="pointer-events-auto w-12 h-12 glass hover:bg-white/10 text-rose-400 rounded-full flex items-center justify-center transition-all shadow-xl border-white/5 group active:scale-90"
              title="Επανεκκίνηση"
            >
              <svg className="w-6 h-6 group-hover:rotate-[-180deg] transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
        </>
      )}

      {/* MODAL SCREENS */}
      {status === GameStatus.SETUP && (
        <SetupScreen 
          onStart={startMission} 
          onViewScoreboard={() => setStatus(GameStatus.SCOREBOARD)} 
          takenNames={scoreboard.map(s => s.playerName)}
        />
      )}

      {status === GameStatus.SCOREBOARD && (
        <div className="absolute inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-6 backdrop-blur-sm bg-slate-950/90">
          <div className="glass max-w-xl w-full p-10 rounded-[3rem] border-white/10 space-y-6 overflow-y-auto no-scrollbar max-h-[85vh] shadow-2xl">
            <div className="text-center space-y-2">
              <span className="text-5xl">🏆</span>
              <h2 className="text-3xl font-black text-white">Κορυφαίοι Παίκτες</h2>
            </div>
            <div className="space-y-3">
              {scoreboard.length === 0 ? (
                <p className="text-center text-slate-500 py-12 italic">Γίνε ο πρώτος που θα μπει στο Hall of Fame!</p>
              ) : (
                scoreboard.map((s, i) => (
                  <div key={i} className="bg-white/5 p-5 rounded-[1.5rem] flex items-center justify-between border border-white/5 hover:border-blue-500/30 transition-all">
                    <div className="flex items-center gap-4">
                      <span className={`text-xl font-black ${i < 3 ? 'text-amber-400' : 'text-slate-600'}`}>#{i + 1}</span>
                      <div>
                        <div className="font-bold text-white text-lg">{s.playerName}</div>
                        <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{s.subject} • {s.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-blue-400 text-xl">{s.xp} XP</div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold">LVL {s.level}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button 
              onClick={() => setStatus(GameStatus.SETUP)}
              className="w-full py-4.5 bg-white text-slate-950 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all active:scale-95"
            >
              ΠΙΣΩ ΣΤΟ SETUP
            </button>
          </div>
        </div>
      )}

      {status === GameStatus.LOADING && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950 space-y-6 animate-in fade-in">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-2xl">🚀</div>
          </div>
          <p className="font-black text-blue-400 tracking-[0.2em] animate-pulse text-sm uppercase">{loadingMsg}</p>
        </div>
      )}

      {status === GameStatus.STARTING && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="glass p-12 rounded-[3.5rem] max-w-2xl w-full text-center space-y-8 border-white/10 animate-in zoom-in duration-500 shadow-2xl">
            <div className="text-8xl animate-bounce">{state.playerEmoji}</div>
            <div className="space-y-4">
              <h2 className="text-3xl font-black text-white italic">Έτοιμος, {state.playerName};</h2>
              <div className="h-px w-24 bg-blue-500/30 mx-auto" />
              <p className="text-xl text-slate-300 italic leading-relaxed">"{missionIntro}"</p>
            </div>
            <button 
              onClick={() => setStatus(GameStatus.EXPLORING)}
              className="px-16 py-5 bg-blue-600 rounded-2xl font-black text-xl hover:bg-blue-500 hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-blue-900/40"
            >
              ΞΕΚΙΝΑΜΕ
            </button>
          </div>
        </div>
      )}

      {status === GameStatus.ANSWERING && state.currentQuestion && (
        <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-2xl flex items-center justify-center p-6 overflow-y-auto no-scrollbar">
           <GameScreen 
            question={state.currentQuestion} 
            onCorrect={handleCorrect}
            onWrong={handleWrong}
            currentHint={showHint ? state.currentQuestion.hint : null}
          />
        </div>
      )}

      {status === GameStatus.GAME_OVER && (
        <div className="absolute inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-10 text-center animate-in fade-in duration-700 backdrop-blur-lg">
          <div className="glass p-14 rounded-[4rem] max-w-md w-full border-rose-500/20 space-y-8 shadow-2xl">
            <span className="text-8xl block animate-pulse">🏁</span>
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-white">Αποστολή Εξετελέσθη!</h2>
              <p className="text-lg text-slate-400">Εξαιρετική δουλειά, <span className="text-blue-400 font-bold">{state.playerName}</span>.</p>
            </div>
            <div className="bg-white/5 py-4 rounded-3xl border border-white/5">
              <div className="text-4xl font-black text-white">{state.xp} XP</div>
              <div className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Συνολικό Σκορ</div>
            </div>
            <div className="space-y-4">
              <button 
                onClick={() => setStatus(GameStatus.SCOREBOARD)}
                className="w-full py-4.5 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-500 transition-all active:scale-95 shadow-xl shadow-blue-900/40"
              >
                SCOREBOARD
              </button>
              <button 
                onClick={confirmRestart}
                className="w-full py-4.5 bg-white text-slate-950 rounded-2xl font-black hover:bg-blue-50 transition-all active:scale-95"
              >
                ΝΕΑ ΠΕΡΙΠΕΤΕΙΑ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESTART MODAL */}
      {showRestartConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass p-10 rounded-[2.5rem] max-w-sm w-full text-center space-y-8 border-rose-500/30 shadow-2xl">
            <div className="text-5xl">🛑</div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">Είσαι σίγουρος;</h3>
              <p className="text-slate-400 text-sm">Όλη η τρέχουσα πρόοδος και τα XP της αποστολής θα χαθούν!</p>
            </div>
            <div className="flex gap-4">
              <button onClick={() => setShowRestartConfirm(false)} className="flex-1 py-4 bg-slate-800 text-slate-300 rounded-2xl font-bold hover:bg-slate-700 transition-all">Άκυρο</button>
              <button onClick={confirmRestart} className="flex-1 py-4 bg-rose-600 text-white rounded-2xl font-bold shadow-xl shadow-rose-900/40 hover:bg-rose-500 transition-all">Ναι, Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;

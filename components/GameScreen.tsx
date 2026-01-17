
import React, { useState } from 'react';
import { Question } from '../types';

interface GameScreenProps {
  question: Question;
  onCorrect: () => void;
  onWrong: () => void;
  currentHint: string | null;
}

const GameScreen: React.FC<GameScreenProps> = ({ question, onCorrect, onWrong, currentHint }) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);

  const handleSelect = (index: number) => {
    if (isChecking || feedback === 'correct') return;
    setSelected(index);
  };

  const handleCheck = () => {
    if (selected === null || isChecking) return;
    
    setIsChecking(true);
    const isCorrect = selected === question.correctIndex;
    
    setFeedback(isCorrect ? 'correct' : 'wrong');
    
    setTimeout(() => {
      if (isCorrect) {
        onCorrect();
        setFeedback(null);
        setSelected(null);
      } else {
        onWrong();
        setFeedback(null);
        setSelected(null);
      }
      setIsChecking(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto w-full animate-in fade-in zoom-in duration-300">
      <div className="glass rounded-[2.5rem] overflow-hidden shadow-2xl border-white/20">
        <div className="bg-gradient-to-r from-blue-600/30 to-indigo-600/10 p-8 border-b border-white/10">
          <div className="flex items-center gap-4 mb-2">
            <span className="px-3 py-1 bg-blue-500 text-[10px] font-black uppercase rounded-full tracking-widest">Πρόκληση</span>
          </div>
          <h2 className="text-xl md:text-3xl font-bold leading-relaxed text-slate-100">
            {question.text}
          </h2>
        </div>

        <div className="p-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                disabled={isChecking}
                className={`
                  p-5 rounded-2xl text-left font-medium transition-all duration-200 border-2
                  ${selected === idx 
                    ? 'border-blue-400 bg-blue-500/10 text-white shadow-[0_0_20px_rgba(59,130,246,0.2)]' 
                    : 'border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/20'}
                  ${feedback === 'correct' && idx === question.correctIndex ? 'border-green-500 bg-green-500/20 !text-green-100' : ''}
                  ${feedback === 'wrong' && selected === idx && idx !== question.correctIndex ? 'border-rose-500 bg-rose-500/20 !text-rose-100' : ''}
                `}
              >
                <div className="flex items-center gap-4">
                  <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${selected === idx ? 'bg-blue-500 border-blue-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </div>
              </button>
            ))}
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex-1 min-h-[60px]">
              {currentHint && feedback !== 'correct' && (
                <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-2xl flex gap-3 animate-in slide-in-from-left-4">
                  <span className="text-xl">💡</span>
                  <p className="text-sm text-amber-200 italic font-medium leading-tight">
                    <span className="font-bold text-amber-400 uppercase text-[10px] block mb-1">Hint:</span>
                    {currentHint}
                  </p>
                </div>
              )}
            </div>
            
            <button
              onClick={handleCheck}
              disabled={selected === null || isChecking}
              className={`
                px-12 py-4 rounded-2xl font-black tracking-widest transition-all
                ${selected === null || isChecking 
                  ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 text-white shadow-xl shadow-blue-900/40 active:scale-95'}
              `}
            >
              {isChecking ? 'ΕΛΕΓΧΟΣ...' : 'ΕΠΙΒΕΒΑΙΩΣΗ'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameScreen;

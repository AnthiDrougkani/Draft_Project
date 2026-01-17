
import React, { useState } from 'react';
import { MissionConfig } from '../types';

interface SetupScreenProps {
  onStart: (config: MissionConfig) => void;
  onViewScoreboard: () => void;
  takenNames: string[];
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart, onViewScoreboard, takenNames }) => {
  const [subject, setSubject] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [age, setAge] = useState(10);

  const exampleTopics = [
    { name: 'Αρχαία Ελλάδα', emoji: '🏺' },
    { name: 'Ηλιακό Σύστημα', emoji: '🚀' },
    { name: 'Βιολογία', emoji: '🧬' },
    { name: 'Μαθηματικά', emoji: '🧮' },
    { name: 'Οικολογία', emoji: '🌿' },
    { name: 'Γεωγραφία', emoji: '🌍' },
    { name: 'Χημεία', emoji: '🧪' },
    { name: 'Φυσική', emoji: '⚛️' },
    { name: 'Μουσική', emoji: '🎵' },
    { name: 'Τέχνη', emoji: '🎨' },
    { name: 'Πληροφορική', emoji: '💻' },
    { name: 'Λογοτεχνία', emoji: '📚' },
  ];

  const trimmedName = playerName.trim();
  const isNameTaken = takenNames.includes(trimmedName) && trimmedName !== '';
  const canStart = subject.trim() !== '' && trimmedName !== '' && !isNameTaken;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 overflow-y-auto no-scrollbar">
      <div className="glass max-w-xl w-full p-8 md:p-10 rounded-[3rem] text-center space-y-8 shadow-2xl border-white/10 my-8">
        <div className="space-y-2">
          <div className="text-5xl mb-2">🎓</div>
          <h1 className="text-4xl font-black text-white tracking-tight">EduQuest AI</h1>
          <p className="text-slate-400 text-sm font-medium">Η δική σου εξατομικευμένη περιπέτεια μάθησης</p>
        </div>

        <div className="space-y-6 text-left">
          {/* Name Field */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Όνομα Παίκτη</label>
              {isNameTaken && (
                <span className="text-[10px] font-black text-rose-500 uppercase animate-pulse">Το όνομα χρησιμοποιείται ήδη! ⚠️</span>
              )}
            </div>
            <input 
              type="text" 
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className={`w-full bg-white/5 border rounded-2xl px-5 py-3.5 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600 font-medium ${isNameTaken ? 'border-rose-500/50 text-rose-200' : 'border-white/10'}`}
              placeholder="Το όνομά σου..."
            />
          </div>

          {/* Subject Field */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] px-1">Επίλεξε ή Γράψε Θέμα</label>
            <input 
              type="text" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600 font-medium"
              placeholder="Πληκτρολόγησε ένα δικό σου θέμα..."
            />
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {exampleTopics.map((topic) => (
                <button
                  key={topic.name}
                  onClick={() => setSubject(topic.name)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-[10px] font-bold border transition-all duration-300 ${
                    subject === topic.name 
                    ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-900/40 scale-[1.02]' 
                    : 'bg-slate-900/50 text-slate-400 border-white/5 hover:border-white/20 hover:bg-slate-800'
                  }`}
                >
                  <span className="text-sm">{topic.emoji}</span>
                  <span className="truncate">{topic.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Age Field */}
          <div className="space-y-3 bg-white/5 p-5 rounded-[2rem] border border-white/5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Ηλικία Μαθητή: <span className="text-blue-400 text-sm font-black">{age}</span></label>
            </div>
            <input 
              type="range" min="5" max="18" value={age}
              onChange={(e) => setAge(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between px-1">
              <span className="text-[8px] font-bold text-slate-600 uppercase">Δημοτικό</span>
              <span className="text-[8px] font-bold text-slate-600 uppercase">Γυμνάσιο</span>
              <span className="text-[8px] font-bold text-slate-600 uppercase">Λύκειο</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <button 
            onClick={() => canStart && onStart({ subject, playerName: trimmedName, age })}
            disabled={!canStart}
            className={`w-full font-black py-4.5 rounded-2xl transition-all transform active:scale-95 text-lg shadow-xl ${
              canStart 
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110 shadow-blue-900/40' 
              : 'bg-slate-800 text-slate-600 cursor-not-allowed'
            }`}
          >
            ΕΚΚΙΝΗΣΗ ΑΠΟΣΤΟΛΗΣ
          </button>
          
          <button 
            onClick={onViewScoreboard}
            className="text-slate-500 text-xs font-bold hover:text-white transition-colors uppercase tracking-[0.2em] group"
          >
            ΠΡΟΒΟΛΗ SCOREBOARD <span className="group-hover:inline-block group-hover:animate-bounce">🏆</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetupScreen;

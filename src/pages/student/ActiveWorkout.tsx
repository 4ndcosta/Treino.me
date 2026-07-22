import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, doc, getDoc, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/AuthContext';
import { ArrowLeft, Check, Dumbbell, Clock, Info, Bot } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export const ActiveWorkout: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [workout, setWorkout] = useState<any>(null);
  const [day, setDay] = useState<any>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  
  const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  
  const [logs, setLogs] = useState<any>({});
  
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMsgs, setChatMsgs] = useState<{role: string, text: string}[]>([]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    const fetchWorkout = async () => {
      if (!profile) return;
      try {
        const workoutQ = query(
          collection(db, 'workouts'), 
          where('studentId', '==', profile.uid),
          where('status', '==', 'published')
        );
        const workoutSnap = await getDocs(workoutQ);
        if (workoutSnap.empty) {
          setLoading(false);
          return;
        }
        
        const w = { id: workoutSnap.docs[0].id, ...workoutSnap.docs[0].data() };
        setWorkout(w);
        
        const daysQ = query(collection(db, 'workout_days'), where('workoutId', '==', w.id));
        const daysSnap = await getDocs(daysQ);
        if (!daysSnap.empty) {
          // just taking the first day for MVP
          const d = { id: daysSnap.docs[0].id, ...daysSnap.docs[0].data() };
          setDay(d);
          
          const exQ = query(collection(db, 'workout_exercises'), where('workoutDayId', '==', d.id));
          const exSnap = await getDocs(exQ);
          const exList = exSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a: any, b: any) => a.order - b.order);
          setExercises(exList);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkout();
  }, [profile]);

  useEffect(() => {
    let interval: any;
    if (isResting && restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer(t => t - 1);
      }, 1000);
    } else if (isResting && restTimer === 0) {
      setIsResting(false);
      if (currentSet > exercises[currentExerciseIdx].sets) {
        // Move to next exercise
        if (currentExerciseIdx < exercises.length - 1) {
          setCurrentExerciseIdx(c => c + 1);
          setCurrentSet(1);
        } else {
          finishWorkout();
        }
      }
    }
    return () => clearInterval(interval);
  }, [isResting, restTimer, currentSet, currentExerciseIdx, exercises]);

  const finishWorkout = async () => {
    if (!profile || !workout || !day) return;
    try {
      await addDoc(collection(db, 'workout_logs'), {
        studentId: profile.uid,
        workoutId: workout.id,
        workoutDayId: day.id,
        duration: 0, // Should be calculated
        createdAt: new Date(),
        completed: true,
      });
      alert('Treino finalizado com sucesso!');
      navigate('/student');
    } catch (e) {
      console.error(e);
      alert('Erro ao finalizar o treino.');
    }
  };

  const handleCompleteSet = () => {
    const ex = exercises[currentExerciseIdx];
    
    // Save log for this set (in state for now)
    const logKey = `${ex.id}_${currentSet}`;
    const logData = logs[logKey] || {};
    setLogs({ ...logs, [logKey]: { ...logData, completed: true } });
    
    setCurrentSet(s => s + 1);
    
    // Check if we need to rest
    setRestTimer(ex.rest || 60);
    setIsResting(true);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleAskCoach = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput('');
    setChatMsgs(prev => [...prev, { role: 'user', text: msg }]);
    setChatLoading(true);

    try {
      const context = {
        workout: workout.name,
        day: day.name,
        currentExercise: exercises[currentExerciseIdx].exerciseName,
      };
      
      const response = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: msg, context })
      });
      const data = await response.json();
      setChatMsgs(prev => [...prev, { role: 'coach', text: data.reply }]);
    } catch (error) {
      console.error(error);
      setChatMsgs(prev => [...prev, { role: 'coach', text: 'Desculpe, tive um problema ao tentar responder.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-zinc-500">Carregando treino...</div>;
  if (!workout || !day || exercises.length === 0) return <div className="text-center py-12 text-zinc-500">Nenhum treino disponível hoje.</div>;

  const ex = exercises[currentExerciseIdx];
  const isLastExercise = currentExerciseIdx === exercises.length - 1;
  const isLastSet = currentSet === ex.sets;

  return (
    <div className="max-w-md mx-auto space-y-6 pb-24 relative">
      <div className="flex items-center gap-4">
        <Link to="/student" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">{day.name}</h1>
          <p className="text-zinc-400 text-sm">Exercício {currentExerciseIdx + 1} de {exercises.length}</p>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        {/* Placeholder for GIF/Image */}
        <div className="aspect-video bg-zinc-800 relative flex items-center justify-center">
          <Dumbbell className="w-12 h-12 text-zinc-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent"></div>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold">{ex.exerciseName}</h2>
              <p className="text-lime-400 font-medium text-sm mt-1">{day.muscleGroups.join(', ')}</p>
            </div>
            <button onClick={() => setChatOpen(!chatOpen)} className="p-3 bg-purple-900/30 text-purple-400 rounded-xl hover:bg-purple-900/50 transition-colors">
              <Bot className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
              <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Séries</p>
              <p className="text-xl font-bold">{currentSet > ex.sets ? ex.sets : currentSet} <span className="text-sm text-zinc-500 font-normal">/ {ex.sets}</span></p>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
              <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Repetições</p>
              <p className="text-xl font-bold">{ex.reps}</p>
            </div>
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-center">
              <p className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Carga Sug.</p>
              <p className="text-lg font-bold truncate">{ex.suggestedLoad || '-'}</p>
            </div>
          </div>

          {ex.observation && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex gap-3 text-sm text-zinc-300">
              <Info className="w-5 h-5 text-lime-400 shrink-0" />
              <p>{ex.observation}</p>
            </div>
          )}

          {isResting ? (
            <div className="bg-zinc-950 border-2 border-lime-500/30 rounded-2xl p-8 text-center flex flex-col items-center justify-center animate-pulse">
              <Clock className="w-8 h-8 text-lime-500 mb-2" />
              <p className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-2">Descanso</p>
              <p className="text-5xl font-bold text-lime-400 font-mono tracking-tighter">{formatTime(restTimer)}</p>
              <button 
                onClick={() => setRestTimer(0)}
                className="mt-6 text-sm text-zinc-500 hover:text-zinc-300 underline"
              >
                Pular descanso
              </button>
            </div>
          ) : (
            <div className="space-y-4 pt-4 border-t border-zinc-800">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-500 uppercase">Carga utilizada (kg)</label>
                  <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 mt-1 text-center font-bold text-xl focus:border-lime-500 focus:outline-none" placeholder={ex.suggestedLoad} />
                </div>
                <div>
                  <label className="text-xs font-bold text-zinc-500 uppercase">Reps realizadas</label>
                  <input type="number" className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-3 mt-1 text-center font-bold text-xl focus:border-lime-500 focus:outline-none" placeholder={ex.reps.split('-')[0]} />
                </div>
              </div>
              
              <button 
                onClick={handleCompleteSet}
                className="w-full bg-lime-500 hover:bg-lime-400 text-zinc-950 font-bold py-4 rounded-xl flex items-center justify-center gap-2 text-lg transition-colors"
              >
                <Check className="w-6 h-6" />
                CONCLUIR SÉRIE
              </button>
            </div>
          )}
        </div>
      </div>

      {chatOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-sm flex flex-col pt-12">
          <div className="flex-1 max-w-md w-full mx-auto bg-zinc-900 border border-zinc-800 rounded-t-3xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-purple-900/20">
              <div className="flex items-center gap-2 text-purple-400 font-bold">
                <Bot className="w-5 h-5" />
                Coach IA
              </div>
              <button onClick={() => setChatOpen(false)} className="text-zinc-400 hover:text-white p-2">Fechar</button>
            </div>
            
            <div className="flex-1 overflow-auto p-4 space-y-4">
              <div className="bg-zinc-800 rounded-2xl rounded-tl-none p-3 max-w-[85%] text-sm">
                Olá! Sou seu assistente de treino virtual. Tem alguma dúvida sobre o {ex.exerciseName}?
              </div>
              {chatMsgs.map((msg, i) => (
                <div key={i} className={`rounded-2xl p-3 max-w-[85%] text-sm ${msg.role === 'user' ? 'bg-lime-900/30 text-lime-100 ml-auto rounded-tr-none' : 'bg-zinc-800 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              ))}
              {chatLoading && (
                <div className="bg-zinc-800 rounded-2xl rounded-tl-none p-3 max-w-[85%] text-sm text-zinc-500 animate-pulse">
                  Digitando...
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-zinc-800 bg-zinc-950">
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={chatInput} 
                  onChange={e => setChatInput(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && handleAskCoach()}
                  placeholder="Pergunte sobre o exercício..."
                  className="flex-1 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-2 text-sm focus:border-purple-500 focus:outline-none"
                />
                <button onClick={handleAskCoach} className="bg-purple-600 text-white rounded-full p-2 w-10 h-10 flex items-center justify-center">
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc, addDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ArrowLeft, Brain, Plus, Save, Dumbbell, Trash2, Edit2 } from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { StudentProfile, Assessment, WorkoutDay, WorkoutExercise } from '../../types';

export const WorkoutBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { profile } = useAuth();
  const navigate = useNavigate();
  
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [workoutData, setWorkoutData] = useState<any>({
    name: '',
    objective: '',
    level: 'INICIANTE',
    frequency: 3,
    days: []
  });

  useEffect(() => {
    const fetchStudentAndAssessment = async () => {
      if (!id) return;
      try {
        const studentDoc = await getDoc(doc(db, 'students', id));
        if (studentDoc.exists()) {
          const userDoc = await getDoc(doc(db, 'users', id));
          setStudent({ id, ...studentDoc.data(), name: userDoc.data()?.name } as StudentProfile);
        }
        const assessQ = query(collection(db, 'assessments'), where('studentId', '==', id));
        const assessSnap = await getDocs(assessQ);
        if (!assessSnap.empty) {
          setAssessment({ id: assessSnap.docs[0].id, ...assessSnap.docs[0].data() } as Assessment);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudentAndAssessment();
  }, [id]);

  const generateWithAI = async () => {
    if (!student || !assessment) return;
    setGenerating(true);
    
    // We mock the AI analysis output here, but ideally we pass the same analysis from the previous step
    // For simplicity, we just pass the profile and assessment to the generation endpoint
    
    try {
      const response = await fetch('/api/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentProfile: student, analysis: assessment })
      });
      const data = await response.json();
      setWorkoutData(data);
    } catch (error) {
      console.error(error);
      alert("Erro ao gerar treino com IA");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (status: 'draft' | 'published') => {
    if (!profile || !id) return;
    setSaving(true);
    try {
      // Create workout
      const workoutRef = await addDoc(collection(db, 'workouts'), {
        studentId: id,
        personalId: profile.uid,
        name: workoutData.name,
        objective: workoutData.objective,
        level: workoutData.level,
        frequency: workoutData.frequency,
        status: status,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // We should ideally save the days and exercises in subcollections or batch write.
      // For this MVP, since we didn't strictly normalize every doc in the UI logic here yet, 
      // let's save the days inside the workout document for ease of use in the MVP, 
      // or we can just iterate and save them. We'll iterate to match the blueprint structure.
      
      for (let i = 0; i < workoutData.days.length; i++) {
        const day = workoutData.days[i];
        const dayRef = await addDoc(collection(db, 'workout_days'), {
          workoutId: workoutRef.id,
          name: day.name,
          muscleGroups: day.muscleGroups,
          order: i
        });
        
        for (let j = 0; j < day.exercises.length; j++) {
          const ex = day.exercises[j];
          await addDoc(collection(db, 'workout_exercises'), {
            workoutDayId: dayRef.id,
            exerciseId: 'mock_id', // We should map real exercise IDs, but MVP allows free text for now
            exerciseName: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            rest: ex.rest,
            suggestedLoad: ex.suggestedLoad || '',
            observation: ex.observation || '',
            order: j
          });
        }
      }
      
      alert(`Treino ${status === 'published' ? 'publicado' : 'salvo'} com sucesso!`);
      navigate(`/admin`);
    } catch (error) {
      console.error("Error saving workout:", error);
      alert("Erro ao salvar treino");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-zinc-500">Carregando...</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/admin/students/${id}`} className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Criar Treino</h1>
            <p className="text-zinc-400 text-sm">Aluno: {student?.name}</p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={generateWithAI}
            disabled={generating}
            className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Brain className="w-4 h-4" />
            {generating ? 'Gerando...' : 'Gerar Sugestão IA'}
          </button>
          {workoutData.days.length > 0 && (
            <button 
              onClick={() => handleSave('published')}
              disabled={saving}
              className="bg-lime-500 hover:bg-lime-400 text-zinc-950 px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Salvando...' : 'Aprovar e Publicar'}
            </button>
          )}
        </div>
      </div>

      {!workoutData.days.length && !generating ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center">
          <Dumbbell className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Nenhum treino gerado</h2>
          <p className="text-zinc-400 max-w-md mx-auto mb-6">Você pode montar o treino manualmente ou usar nossa Inteligência Artificial para gerar uma sugestão baseada na avaliação do aluno.</p>
          <button 
            onClick={generateWithAI}
            className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-lg font-bold inline-flex items-center gap-2 transition-colors"
          >
            <Brain className="w-5 h-5" />
            GERAR COM IA
          </button>
        </div>
      ) : generating ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center flex flex-col items-center">
          <Brain className="w-12 h-12 text-purple-500 animate-pulse mb-4" />
          <p className="text-lg font-medium text-zinc-300">Analisando o perfil do aluno e montando o treino...</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Nome do Plano</label>
              <input type="text" value={workoutData.name} onChange={e => setWorkoutData({...workoutData, name: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm focus:border-lime-500 focus:outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Objetivo</label>
              <input type="text" value={workoutData.objective} onChange={e => setWorkoutData({...workoutData, objective: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm focus:border-lime-500 focus:outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Frequência</label>
              <div className="flex items-center gap-2 text-sm">
                <input type="number" value={workoutData.frequency} onChange={e => setWorkoutData({...workoutData, frequency: Number(e.target.value)})} className="w-16 bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 focus:border-lime-500 focus:outline-none" />
                <span>dias / semana</span>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-zinc-500 font-bold uppercase tracking-wider">Nível</label>
              <select value={workoutData.level} onChange={e => setWorkoutData({...workoutData, level: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-md px-3 py-2 text-sm focus:border-lime-500 focus:outline-none">
                <option value="INICIANTE">Iniciante</option>
                <option value="INTERMEDIÁRIO">Intermediário</option>
                <option value="AVANÇADO">Avançado</option>
              </select>
            </div>
          </div>

          <div className="space-y-6">
            {workoutData.days.map((day: any, dayIndex: number) => (
              <div key={dayIndex} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                <div className="bg-zinc-800/50 px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-lg text-lime-400">{day.name}</h3>
                    <div className="flex gap-1">
                      {day.muscleGroups.map((m: string) => (
                        <span key={m} className="text-[10px] uppercase font-bold bg-zinc-950 border border-zinc-700 px-2 py-0.5 rounded text-zinc-400">
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-1.5 text-zinc-400 hover:text-white transition-colors"><Edit2 className="w-4 h-4" /></button>
                    <button className="p-1.5 text-zinc-400 hover:text-red-400 transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                
                <div className="p-6">
                  <table className="w-full text-left text-sm">
                    <thead className="text-zinc-500 uppercase text-xs font-bold border-b border-zinc-800">
                      <tr>
                        <th className="pb-3 w-1/3">Exercício</th>
                        <th className="pb-3 w-20">Séries</th>
                        <th className="pb-3 w-24">Reps</th>
                        <th className="pb-3 w-20">Descanso</th>
                        <th className="pb-3 w-24">Carga Sug.</th>
                        <th className="pb-3">Observação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/50">
                      {day.exercises.map((ex: any, exIndex: number) => (
                        <tr key={exIndex} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="py-3 font-medium text-zinc-200">{ex.name}</td>
                          <td className="py-3">{ex.sets}</td>
                          <td className="py-3">{ex.reps}</td>
                          <td className="py-3">{ex.rest}s</td>
                          <td className="py-3 text-zinc-400">{ex.suggestedLoad || '-'}</td>
                          <td className="py-3 text-zinc-400 text-xs">{ex.observation || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  
                  <button className="mt-4 flex items-center gap-2 text-sm font-medium text-lime-400 hover:text-lime-300 transition-colors">
                    <Plus className="w-4 h-4" />
                    Adicionar Exercício
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <button className="w-full py-4 border-2 border-dashed border-zinc-800 rounded-xl text-zinc-400 hover:text-lime-400 hover:border-lime-500/50 transition-colors flex items-center justify-center gap-2 font-medium">
            <Plus className="w-5 h-5" />
            Adicionar Dia de Treino
          </button>
        </div>
      )}
    </div>
  );
};

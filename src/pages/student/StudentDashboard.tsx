import React, { useEffect, useState } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Activity, Dumbbell, Calendar, Flame, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const StudentDashboard: React.FC = () => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [hasAssessment, setHasAssessment] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState<any>(null);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!profile) return;
      try {
        // Check for assessment
        const assessmentQ = query(collection(db, 'assessments'), where('studentId', '==', profile.uid));
        const assessmentSnap = await getDocs(assessmentQ);
        setHasAssessment(!assessmentSnap.empty);

        // Check for active workout
        const workoutQ = query(
          collection(db, 'workouts'), 
          where('studentId', '==', profile.uid),
          where('status', '==', 'published')
        );
        const workoutSnap = await getDocs(workoutQ);
        if (!workoutSnap.empty) {
          setActiveWorkout({ id: workoutSnap.docs[0].id, ...workoutSnap.docs[0].data() });
        }
      } catch (error) {
        console.error("Error fetching student data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStudentData();
  }, [profile]);

  if (loading) {
    return <div className="text-center py-12 text-zinc-500">Carregando dados...</div>;
  }

  return (
    <div className="space-y-6 max-w-lg mx-auto md:max-w-none">
      <header className="py-2">
        <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">Olá,<br/>{profile?.name?.split(' ')[0]}</h1>
        <p className="text-[10px] uppercase tracking-widest text-zinc-500 mt-4">Pronto para mais um dia de evolução?</p>
      </header>

      {!hasAssessment && (
        <div className="bg-zinc-900 border border-white/5 p-8 text-center flex flex-col items-center">
          <Activity className="w-12 h-12 text-[#D4FF00] mb-6" />
          <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Avaliação Pendente</h2>
          <p className="text-xs uppercase tracking-widest text-zinc-500 mb-8 max-w-sm">Para montarmos o seu treino ideal, precisamos que você preencha a avaliação inicial.</p>
          <Link 
            to="/student/assessment" 
            className="bg-[#D4FF00] hover:bg-lime-500 text-black font-black uppercase tracking-tighter text-xs px-8 py-4 rounded-sm transition-colors w-full sm:w-auto"
          >
            Responder Agora
          </Link>
        </div>
      )}

      {hasAssessment && !activeWorkout && (
        <div className="bg-zinc-900 border border-white/5 p-8 text-center flex flex-col items-center">
          <Dumbbell className="w-12 h-12 text-zinc-600 mb-6" />
          <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Treino em elaboração</h2>
          <p className="text-xs uppercase tracking-widest text-zinc-500 max-w-sm">Seu personal está preparando o seu plano de treinos baseado na sua avaliação. Avisaremos quando estiver pronto.</p>
        </div>
      )}

      {activeWorkout && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-900 border border-white/5 p-6 flex flex-col items-start">
              <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Sequência</p>
              <p className="text-4xl font-black italic">3<span className="text-sm text-white/20 ml-1">dias</span></p>
            </div>
            <div className="bg-zinc-900 border border-white/5 p-6 flex flex-col items-start">
              <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Treinos</p>
              <p className="text-4xl font-black italic">12</p>
            </div>
          </div>

          <div className="bg-[#D4FF00] text-black p-8 relative overflow-hidden flex flex-col">
            <h2 className="text-[10px] font-bold uppercase tracking-widest mb-2">Treino de Hoje</h2>
            <h3 className="text-4xl font-black italic uppercase tracking-tighter leading-none mb-6">{activeWorkout.name || 'Treino A'}</h3>
            
            <div className="flex gap-4 mb-8 text-xs font-bold uppercase tracking-widest opacity-60">
              <span>6 exercícios</span>
              <span>•</span>
              <span>~ 45 min</span>
            </div>

            <Link 
              to={`/student/workout/active`}
              className="w-full bg-black text-[#D4FF00] hover:bg-zinc-900 font-black uppercase text-xs tracking-tighter py-4 px-4 rounded-sm flex items-center justify-center gap-2 transition-colors mt-auto"
            >
              Começar Treino
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

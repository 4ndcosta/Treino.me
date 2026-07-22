import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { StudentProfile, Assessment } from '../../types';
import { ArrowLeft, Brain, Activity, User, ChevronRight } from 'lucide-react';

export const AdminStudentProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const fetchStudent = async () => {
      if (!id) return;
      try {
        const studentDoc = await getDoc(doc(db, 'students', id));
        if (studentDoc.exists()) {
          const userDoc = await getDoc(doc(db, 'users', id));
          setStudent({ id, ...studentDoc.data(), name: userDoc.data()?.name, email: userDoc.data()?.email } as StudentProfile);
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
    fetchStudent();
  }, [id]);

  const handleAnalyze = async () => {
    if (!assessment) return;
    setAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessment })
      });
      const data = await response.json();
      setAiAnalysis(data);
    } catch (error) {
      console.error(error);
      alert("Erro ao analisar com IA");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-zinc-500">Carregando aluno...</div>;
  if (!student) return <div className="text-center py-12 text-zinc-500">Aluno não encontrado.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            {student.name}
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
              student.status === 'active' ? 'bg-green-900/30 text-green-400 border-green-900/50' : 'bg-yellow-900/30 text-yellow-400 border-yellow-900/50'
            }`}>
              {student.status === 'active' ? 'Ativo' : 'Pendente'}
            </span>
          </h1>
          <p className="text-zinc-400 text-sm">{student.email} • {student.objective}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Perfil Sidebar */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center text-lime-400 font-bold text-xl">
              {student.name?.charAt(0)}
            </div>
            <div>
              <p className="font-semibold">{student.name}</p>
              <p className="text-sm text-zinc-400">Nível {student.level}</p>
            </div>
          </div>
          <div className="space-y-3 pt-4 border-t border-zinc-800">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Altura</span>
              <span className="font-medium">{student.height} cm</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Peso Inicial</span>
              <span className="font-medium">{student.initialWeight} kg</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400">Nascimento</span>
              <span className="font-medium">{student.dateOfBirth}</span>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {!assessment ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center text-zinc-400">
              <FileIcon />
              <p>O aluno ainda não respondeu a avaliação inicial.</p>
            </div>
          ) : (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Activity className="w-5 h-5 text-lime-400" />
                    Avaliação Inicial
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">Respostas do aluno ao questionário</p>
                </div>
                {!aiAnalysis && (
                  <button 
                    onClick={handleAnalyze}
                    disabled={analyzing}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Brain className="w-4 h-4" />
                    {analyzing ? 'Analisando...' : 'Analisar com IA'}
                  </button>
                )}
              </div>

              {aiAnalysis && (
                <div className="bg-purple-900/20 border-b border-purple-900/30 p-6">
                  <div className="flex items-center gap-2 text-purple-400 font-bold mb-4">
                    <Brain className="w-5 h-5" />
                    Análise da Inteligência Artificial
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                    <div className="bg-zinc-950/50 p-3 rounded-lg border border-purple-900/20">
                      <p className="text-zinc-400 text-xs uppercase font-semibold mb-1">Nível Sugerido</p>
                      <p className="font-medium text-purple-300">{aiAnalysis.level}</p>
                    </div>
                    <div className="bg-zinc-950/50 p-3 rounded-lg border border-purple-900/20">
                      <p className="text-zinc-400 text-xs uppercase font-semibold mb-1">Frequência</p>
                      <p className="font-medium text-purple-300">{aiAnalysis.frequency}</p>
                    </div>
                    <div className="bg-zinc-950/50 p-3 rounded-lg border border-purple-900/20 md:col-span-2">
                      <p className="text-zinc-400 text-xs uppercase font-semibold mb-1">Divisão Semanal</p>
                      <p className="font-medium text-purple-300">{aiAnalysis.split}</p>
                    </div>
                  </div>
                  <div className="space-y-4 text-sm text-zinc-300">
                    <div>
                      <p className="font-semibold text-purple-400 mb-1">Estratégia Geral:</p>
                      <p>{aiAnalysis.strategy}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-purple-400 mb-1">Pontos de Atenção:</p>
                      <p>{aiAnalysis.attentionPoints}</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Link 
                      to={`/admin/students/${student.id}/workout-builder`}
                      className="bg-lime-500 hover:bg-lime-400 text-zinc-950 px-5 py-2.5 rounded-lg font-bold text-sm inline-flex items-center gap-2 transition-colors"
                    >
                      GERAR TREINO COM IA
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              )}

              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-zinc-500 uppercase text-xs font-bold tracking-wider mb-1">Objetivo</p>
                  <p className="font-medium">{assessment.objective}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase text-xs font-bold tracking-wider mb-1">Experiência</p>
                  <p className="font-medium">{assessment.experience}</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase text-xs font-bold tracking-wider mb-1">Disponibilidade</p>
                  <p className="font-medium">{assessment.daysPerWeek} dias / {assessment.timePerWorkout} min</p>
                </div>
                <div>
                  <p className="text-zinc-500 uppercase text-xs font-bold tracking-wider mb-1">Local</p>
                  <p className="font-medium">{assessment.location}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-zinc-500 uppercase text-xs font-bold tracking-wider mb-1">Equipamentos</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {assessment.equipments.map(eq => (
                      <span key={eq} className="bg-zinc-800 text-zinc-300 px-2.5 py-1 rounded-md text-xs border border-zinc-700">
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <p className="text-zinc-500 uppercase text-xs font-bold tracking-wider mb-1">Limitações</p>
                  <p className={`font-medium ${assessment.limitations !== 'Não' ? 'text-red-400' : ''}`}>
                    {assessment.limitations}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const FileIcon = () => (
  <svg className="w-12 h-12 mx-auto mb-3 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

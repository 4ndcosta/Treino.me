import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../lib/AuthContext';
import { Users, FileText, ClipboardList, Activity, ArrowRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StudentProfile } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { profile } = useAuth();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    pendingAssessments: 0,
    activeWorkouts: 0,
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!profile) return;
      
      try {
        // Fetch recent students
        const qStudents = query(
          collection(db, 'students'),
          where('personalId', '==', profile.uid),
          limit(5)
        );
        const studentsSnapshot = await getDocs(qStudents);
        const studentsData = studentsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as StudentProfile[];
        
        // Fetch user data for students
        const enrichedStudents = await Promise.all(studentsData.map(async (student) => {
          const userDoc = await getDocs(query(collection(db, 'users'), where('__name__', '==', student.id)));
          if (!userDoc.empty) {
            student.name = userDoc.docs[0].data().name;
          }
          return student;
        }));
        
        setStudents(enrichedStudents);

        // Fetch stats
        const allStudentsQ = query(collection(db, 'students'), where('personalId', '==', profile.uid));
        const allStudentsSnap = await getDocs(allStudentsQ);
        const total = allStudentsSnap.size;
        const active = allStudentsSnap.docs.filter(d => d.data().status === 'active').length;
        
        setStats({
          totalStudents: total,
          activeStudents: active,
          pendingAssessments: 0, // Mock for now
          activeWorkouts: 0, // Mock for now
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [profile]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter leading-none">Dashboard</h1>
          <p className="text-[10px] uppercase tracking-widest text-zinc-500 mt-2">Visão geral dos seus alunos e treinos.</p>
        </div>
        <Link 
          to="/admin/students/new"
          className="bg-lime-400 text-black font-black uppercase text-xs tracking-tighter px-6 py-4 rounded-sm flex items-center gap-2 transition-colors hover:bg-lime-500"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Novo Aluno</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total de Alunos" value={stats.totalStudents} icon={Users} color="text-lime-400" />
        <StatCard title="Alunos Ativos" value={stats.activeStudents} icon={Activity} color="text-green-400" />
        <StatCard title="Avaliações Pendentes" value={stats.pendingAssessments} icon={FileText} color="text-yellow-400" />
        <StatCard title="Treinos Ativos" value={stats.activeWorkouts} icon={ClipboardList} color="text-blue-400" />
      </div>

      <div className="bg-zinc-900 border border-white/5 overflow-hidden">
        <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase italic tracking-widest">Alunos Recentes</h2>
          <Link to="/admin/students" className="text-sm text-lime-400 hover:text-lime-300 font-medium flex items-center gap-1">
            Ver todos <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="p-8 text-center text-zinc-500">Carregando...</div>
        ) : students.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-400">Nenhum aluno cadastrado ainda.</p>
            <Link to="/admin/students/new" className="text-lime-400 font-medium mt-2 inline-block hover:underline">
              Cadastrar primeiro aluno
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900 text-white/30 border-b border-white/5 uppercase tracking-widest text-[10px] font-bold">
                <tr>
                  <th className="px-8 py-4">Nome</th>
                  <th className="px-8 py-4">Objetivo</th>
                  <th className="px-8 py-4">Nível</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-zinc-800/50 transition-colors">
                    <td className="px-8 py-4 font-bold text-sm text-white/90 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-black text-lime-400">
                        {student.name?.charAt(0) || '?'}
                      </div>
                      {student.name || 'Sem nome'}
                    </td>
                    <td className="px-8 py-4 text-xs font-bold text-white/70 uppercase">{student.objective || '-'}</td>
                    <td className="px-8 py-4">
                      <span className="bg-zinc-800 text-white/70 px-2 py-0.5 rounded-sm text-[9px] uppercase tracking-widest font-bold">
                        {student.level || 'Não definido'}
                      </span>
                    </td>
                    <td className="px-8 py-4">
                      <span className={`px-2 py-0.5 rounded-sm text-[9px] uppercase tracking-widest font-bold ${
                        student.status === 'active' ? 'bg-lime-400/10 text-lime-400' :
                        student.status === 'pending' ? 'bg-yellow-400/10 text-yellow-400' :
                        'bg-zinc-800 text-zinc-400'
                      }`}>
                        {student.status === 'active' ? 'Ativo' : student.status === 'pending' ? 'Pendente' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-right">
                      <Link to={`/admin/students/${student.id}`} className="text-lime-400 hover:text-white font-black text-[10px] uppercase tracking-widest transition-colors">
                        Visualizar →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, color }: { title: string, value: number, icon: any, color: string }) => (
  <div className="bg-zinc-900 p-6 border border-white/5 flex flex-col justify-between">
    <div className="flex items-start justify-between mb-4">
      <p className="text-[10px] uppercase text-white/30 tracking-widest">{title}</p>
      <Icon className={`w-4 h-4 ${color}`} />
    </div>
    <p className="text-4xl font-black italic">{value}</p>
  </div>
);

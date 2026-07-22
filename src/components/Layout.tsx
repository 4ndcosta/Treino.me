import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { Activity, Dumbbell, LayoutDashboard, Users, LogOut, FileText, ClipboardList, Bot, Settings, LineChart } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SIDEBAR_ITEMS = {
  admin: [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
    { icon: Users, label: 'Alunos', href: '/admin/students' },
    { icon: FileText, label: 'Avaliações', href: '/admin/assessments' },
    { icon: ClipboardList, label: 'Treinos', href: '/admin/workouts' },
    { icon: Dumbbell, label: 'Exercícios', href: '/admin/exercises' },
    { icon: Bot, label: 'Assistente IA', href: '/admin/ai' },
    { icon: LineChart, label: 'Evolução', href: '/admin/progress' },
    { icon: Settings, label: 'Configurações', href: '/admin/settings' },
  ],
  student: [
    { icon: LayoutDashboard, label: 'Início', href: '/student' },
    { icon: Dumbbell, label: 'Treino', href: '/student/workout' },
    { icon: Activity, label: 'Evolução', href: '/student/progress' },
    { icon: Settings, label: 'Perfil', href: '/student/profile' },
  ],
};

export const Layout: React.FC = () => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-lime-400">
        <Activity className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user || !profile) {
    return <Navigate to="/login" replace />;
  }

  const items = SIDEBAR_ITEMS[profile.role] || [];
  const isStudent = profile.role === 'student';

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-zinc-900 border-r border-zinc-800">
        <div className="p-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-lime-400 rounded-sm flex items-center justify-center shrink-0">
              <div className="w-4 h-4 bg-black"></div>
            </div>
            <span className="text-xl font-black tracking-tighter uppercase italic">Treino.me</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-sm text-xs font-bold uppercase tracking-widest transition-colors hover:bg-zinc-800/50 hover:text-white text-zinc-500"
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </a>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-lime-400 font-black shrink-0">
              {profile.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase truncate text-zinc-100">{profile.name}</p>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest truncate">{profile.role}</p>
            </div>
            <button onClick={handleLogout} className="p-2 text-zinc-400 hover:text-white rounded-md hover:bg-zinc-800 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation (Students mostly, but we can show it for all on mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800 flex items-center justify-around p-2 pb-safe">
        {items.slice(0, 5).map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-1 p-2 text-zinc-400 hover:text-lime-400 transition-colors"
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </a>
        ))}
      </nav>
    </div>
  );
};

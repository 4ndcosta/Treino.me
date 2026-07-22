import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export const Login: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'student'>('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userRole = userDoc.data().role;
          navigate(userRole === 'admin' ? '/admin' : '/student');
        } else {
          navigate('/student');
        }
      } else {
        if (!name) {
          setError('Preencha seu nome para criar a conta.');
          setLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await setDoc(doc(db, 'users', user.uid), {
          role: role,
          name: name,
          email: email,
          createdAt: new Date()
        });
        navigate(role === 'admin' ? '/admin' : '/student');
      }
    } catch (err: any) {
      console.error(err);
      if (isLogin) {
        setError('Credenciais inválidas. Verifique seu email e senha.');
      } else {
        setError('Erro ao criar conta. O email pode já estar em uso ou a senha é muito fraca.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;

      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const userRole = userDoc.data().role;
        navigate(userRole === 'admin' ? '/admin' : '/student');
      } else {
        // Novo usuário via Google, criar registro no banco
        const selectedRole = !isLogin ? role : 'student';
        await setDoc(userDocRef, {
          role: selectedRole,
          name: user.displayName || 'Aluno',
          email: user.email,
          createdAt: new Date()
        });
        navigate(selectedRole === 'admin' ? '/admin' : '/student');
      }
    } catch (err: any) {
      console.error(err);
      setError('Erro ao fazer login com Google.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center items-center gap-4">
          <div className="w-12 h-12 bg-[#D4FF00] rounded-sm flex items-center justify-center shrink-0">
            <div className="w-6 h-6 bg-black"></div>
          </div>
          <span className="text-4xl font-black tracking-tighter uppercase italic text-white">Treino.me</span>
        </div>
        <h2 className="mt-8 text-center text-sm font-black tracking-widest uppercase italic text-zinc-400">
          {isLogin ? 'Entre para continuar sua evolução.' : 'Crie sua conta para começar.'}
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900 py-8 px-4 shadow-xl sm:rounded-sm sm:px-10 border border-white/5">
          <div className="flex gap-4 mb-8 border-b border-white/5 pb-4">
            <button
              onClick={() => { setIsLogin(true); setError(''); }}
              className={`flex-1 text-xs font-black uppercase tracking-widest pb-2 ${isLogin ? 'text-[#D4FF00] border-b-2 border-[#D4FF00]' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Entrar
            </button>
            <button
              onClick={() => { setIsLogin(false); setError(''); }}
              className={`flex-1 text-xs font-black uppercase tracking-widest pb-2 ${!isLogin ? 'text-[#D4FF00] border-b-2 border-[#D4FF00]' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              Criar Conta
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleAuth}>
            {!isLogin && (
              <div>
                <label htmlFor="name" className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">
                  Nome Completo
                </label>
                <div className="mt-1">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required={!isLogin}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full appearance-none rounded-sm border border-zinc-800 bg-black px-4 py-3 text-zinc-100 placeholder-zinc-700 focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 sm:text-sm transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">
                E-mail
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full appearance-none rounded-sm border border-zinc-800 bg-black px-4 py-3 text-zinc-100 placeholder-zinc-700 focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 sm:text-sm transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">
                Senha
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full appearance-none rounded-sm border border-zinc-800 bg-black px-4 py-3 text-zinc-100 placeholder-zinc-700 focus:border-lime-400 focus:outline-none focus:ring-1 focus:ring-lime-400 sm:text-sm transition-colors"
                />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-4">
                  Eu sou um...
                </label>
                <div className="flex gap-4">
                  <label className={`flex-1 cursor-pointer border p-4 rounded-sm flex flex-col items-center gap-2 transition-colors ${role === 'student' ? 'border-[#D4FF00] bg-lime-400/10 text-[#D4FF00]' : 'border-zinc-800 bg-black text-zinc-500 hover:border-zinc-600'}`}>
                    <input
                      type="radio"
                      name="role"
                      value="student"
                      checked={role === 'student'}
                      onChange={(e) => setRole(e.target.value as 'student')}
                      className="sr-only"
                    />
                    <span className="text-xs font-black uppercase tracking-tighter">Aluno</span>
                  </label>
                  <label className={`flex-1 cursor-pointer border p-4 rounded-sm flex flex-col items-center gap-2 transition-colors ${role === 'admin' ? 'border-[#D4FF00] bg-lime-400/10 text-[#D4FF00]' : 'border-zinc-800 bg-black text-zinc-500 hover:border-zinc-600'}`}>
                    <input
                      type="radio"
                      name="role"
                      value="admin"
                      checked={role === 'admin'}
                      onChange={(e) => setRole(e.target.value as 'admin')}
                      className="sr-only"
                    />
                    <span className="text-xs font-black uppercase tracking-tighter">Personal</span>
                  </label>
                </div>
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-800 text-lime-500 focus:ring-lime-500"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-zinc-400">
                    Lembrar-me
                  </label>
                </div>

                <div className="text-sm">
                  <a href="#" className="font-medium text-lime-400 hover:text-lime-300">
                    Esqueci minha senha
                  </a>
                </div>
              </div>
            )}

            {error && (
              <div className="text-red-400 text-sm text-center bg-red-900/20 py-2 rounded-sm border border-red-900/50">
                {error}
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full justify-center rounded-sm border border-transparent bg-[#D4FF00] py-4 px-4 text-xs font-black uppercase tracking-tighter text-black shadow-sm hover:bg-lime-500 transition-colors disabled:opacity-50"
              >
                {loading ? (isLogin ? 'Entrando...' : 'Criando...') : (isLogin ? 'Entrar' : 'Criar Conta')}
              </button>
              
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/5"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-zinc-900 px-2 text-zinc-500 uppercase tracking-widest text-[10px] font-bold">Ou continue com</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="flex w-full justify-center items-center gap-2 rounded-sm border border-zinc-800 bg-black py-4 px-4 text-xs font-black uppercase tracking-tighter text-white shadow-sm hover:bg-zinc-900 transition-colors disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                  <path d="M1 1h22v22H1z" fill="none" />
                </svg>
                Google
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

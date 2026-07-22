import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/AuthContext';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ArrowLeft, Copy, Send } from 'lucide-react';
import { Link } from 'react-router-dom';

export const NewStudent: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    whatsapp: '',
    dateOfBirth: '',
    gender: 'M',
    height: '',
    initialWeight: '',
    objective: '',
    level: 'INICIANTE',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setLoading(true);
    
    try {
      // Create a temporary password
      const tempPassword = Math.random().toString(36).slice(-8);
      
      // In a real app we'd use Firebase Admin to create the user, 
      // but for MVP we might simulate it or use an API route. 
      // Since we don't have Admin SDK initialized on the server yet for Auth creation,
      // we can just store the student profile and they would sign up themselves, or we mock the "creation"
      // Wait, we can create a record in 'students' and 'users' collections with a generated ID, 
      // and when they login, we use a custom flow, or just use the Firebase REST API.
      // For MVP, we will simulate the creation process.
      
      const newUserId = "user_" + Date.now(); // Mock ID for now

      // Save Student Profile
      await setDoc(doc(db, 'students', newUserId), {
        personalId: profile.uid,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        height: Number(formData.height),
        initialWeight: Number(formData.initialWeight),
        status: 'pending',
        objective: formData.objective,
        level: formData.level,
        updatedAt: new Date()
      });

      // Save User Doc
      await setDoc(doc(db, 'users', newUserId), {
        role: 'student',
        name: formData.name,
        email: formData.email,
        phone: formData.whatsapp,
        createdAt: new Date()
      });

      setCredentials({ email: formData.email, password: tempPassword });
      setSuccess(true);
    } catch (error) {
      console.error("Error creating student", error);
      alert("Erro ao cadastrar aluno");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    const text = `Olá ${formData.name}, seu acesso ao TREINO.ME foi criado!\nLogin: ${credentials.email}\nSenha: ${credentials.password}\nAcesse agora para responder sua avaliação.`;
    navigator.clipboard.writeText(text);
    alert('Acesso copiado para a área de transferência!');
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-zinc-900 border border-green-900/50 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-green-900/30 text-green-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-900">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold mb-2 text-zinc-100">Aluno Cadastrado!</h2>
          <p className="text-zinc-400 mb-8">Envie as credenciais abaixo para o aluno acessar a plataforma.</p>
          
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-6 max-w-sm mx-auto space-y-4 mb-8 text-left">
            <div>
              <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-1">E-mail</p>
              <p className="text-zinc-100 font-medium">{credentials.email}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 uppercase font-bold tracking-wider mb-1">Senha Temporária</p>
              <p className="text-lime-400 font-mono text-lg">{credentials.password}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={copyToClipboard}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg font-medium transition-colors"
            >
              <Copy className="w-5 h-5" />
              COPIAR ACESSO
            </button>
            <button 
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-colors"
            >
              <Send className="w-5 h-5" />
              ENVIAR WHATSAPP
            </button>
          </div>
          
          <div className="mt-12">
            <Link to="/admin" className="text-zinc-500 hover:text-zinc-300 transition-colors">
              Voltar ao dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-zinc-100 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Novo Aluno</h1>
          <p className="text-zinc-400 text-sm">Cadastre um novo aluno e gere seu acesso.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 md:p-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Nome Completo</label>
            <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">E-mail</label>
            <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">WhatsApp</label>
            <input required type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Data de Nascimento</label>
            <input required type="date" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Sexo</label>
            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500">
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-300">Altura (cm)</label>
              <input required type="number" name="height" value={formData.height} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-zinc-300">Peso (kg)</label>
              <input required type="number" step="0.1" name="initialWeight" value={formData.initialWeight} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Objetivo Principal</label>
            <input required type="text" name="objective" value={formData.objective} onChange={handleChange} placeholder="Ex: Hipertrofia, Emagrecimento..." className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500" />
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-300">Nível</label>
            <select name="level" value={formData.level} onChange={handleChange} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:border-lime-500">
              <option value="INICIANTE">Iniciante</option>
              <option value="INTERMEDIÁRIO">Intermediário</option>
              <option value="AVANÇADO">Avançado</option>
            </select>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="bg-lime-500 hover:bg-lime-400 text-zinc-950 font-bold px-8 py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? 'Cadastrando...' : 'CADASTRAR ALUNO'}
          </button>
        </div>
      </form>
    </div>
  );
};

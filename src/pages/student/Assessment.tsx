import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/AuthContext';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';

const STEPS = [
  { id: 'objective', title: 'Qual é seu principal objetivo?' },
  { id: 'experience', title: 'Qual sua experiência com musculação?' },
  { id: 'days', title: 'Quantos dias por semana você pode treinar?' },
  { id: 'time', title: 'Quanto tempo você tem disponível por treino?' },
  { id: 'location', title: 'Onde você treina?' },
  { id: 'equipments', title: 'Quais equipamentos você tem disponíveis?' },
  { id: 'limitations', title: 'Possui alguma limitação física?' },
  { id: 'routine', title: 'Como você avalia sua rotina atual?' },
  { id: 'priority', title: 'Qual sua prioridade?' },
  { id: 'details', title: 'Conte mais sobre seu objetivo' },
];

export const Assessment: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const [data, setData] = useState({
    objective: '',
    experience: '',
    daysPerWeek: 3,
    timePerWorkout: 60,
    location: '',
    equipments: [] as string[],
    limitations: '',
    hasLimitations: false,
    routine: '',
    priority: '',
    details: ''
  });

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      submitAssessment();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep(s => s - 1);
  };

  const submitAssessment = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const studentDoc = await getDoc(doc(db, 'students', profile.uid));
      const personalId = studentDoc.exists() ? studentDoc.data().personalId : '';

      await addDoc(collection(db, 'assessments'), {
        studentId: profile.uid,
        personalId,
        objective: data.objective,
        experience: data.experience,
        daysPerWeek: data.daysPerWeek,
        timePerWorkout: data.timePerWorkout,
        location: data.location,
        equipments: data.equipments,
        limitations: data.hasLimitations ? data.limitations : 'Não',
        routine: data.routine,
        priority: data.priority,
        details: data.details,
        status: 'pending',
        createdAt: new Date()
      });
      
      // Navigate to dashboard
      navigate('/student');
    } catch (error) {
      console.error(error);
      alert("Erro ao enviar avaliação.");
    } finally {
      setLoading(false);
    }
  };

  const OptionBtn: React.FC<{ selected: boolean, onClick: () => void, children: React.ReactNode }> = ({ selected, onClick, children }) => (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-xl border ${selected ? 'bg-lime-900/20 border-lime-500 text-lime-400' : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800'} transition-colors font-medium flex justify-between items-center`}
    >
      {children}
      {selected && <Check className="w-5 h-5 text-lime-500" />}
    </button>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-3">
            {['Perder peso', 'Ganhar massa muscular', 'Definir o corpo', 'Ganhar força', 'Melhorar condicionamento', 'Melhorar resistência', 'Melhorar qualidade de vida'].map(opt => (
              <OptionBtn key={opt} selected={data.objective === opt} onClick={() => setData({ ...data, objective: opt })}>
                {opt}
              </OptionBtn>
            ))}
          </div>
        );
      case 1:
        return (
          <div className="space-y-3">
            {['Nunca treinei', 'Menos de 6 meses', 'De 6 meses a 2 anos', 'Mais de 2 anos'].map(opt => (
              <OptionBtn key={opt} selected={data.experience === opt} onClick={() => setData({ ...data, experience: opt })}>
                {opt}
              </OptionBtn>
            ))}
          </div>
        );
      case 2:
        return (
          <div className="space-y-3">
            {[2, 3, 4, 5, 6].map(opt => (
              <OptionBtn key={opt} selected={data.daysPerWeek === opt} onClick={() => setData({ ...data, daysPerWeek: opt })}>
                {opt} dias por semana
              </OptionBtn>
            ))}
          </div>
        );
      case 3:
        return (
          <div className="space-y-3">
            {[30, 45, 60, 90].map(opt => (
              <OptionBtn key={opt} selected={data.timePerWorkout === opt} onClick={() => setData({ ...data, timePerWorkout: opt })}>
                {opt} minutos
              </OptionBtn>
            ))}
          </div>
        );
      case 4:
        return (
          <div className="space-y-3">
            {['Academia completa', 'Academia de condomínio', 'Academia pequena', 'Em casa'].map(opt => (
              <OptionBtn key={opt} selected={data.location === opt} onClick={() => setData({ ...data, location: opt })}>
                {opt}
              </OptionBtn>
            ))}
          </div>
        );
      case 5:
        return (
          <div className="space-y-3">
            {['Barra', 'Halteres', 'Máquinas', 'Cabos', 'Esteira', 'Bicicleta', 'Elíptico', 'Leg Press', 'Smith'].map(opt => {
              const isSelected = data.equipments.includes(opt);
              return (
                <OptionBtn key={opt} selected={isSelected} onClick={() => {
                  setData({
                    ...data,
                    equipments: isSelected ? data.equipments.filter(e => e !== opt) : [...data.equipments, opt]
                  });
                }}>
                  {opt}
                </OptionBtn>
              );
            })}
          </div>
        );
      case 6:
        return (
          <div className="space-y-4">
            <OptionBtn selected={!data.hasLimitations} onClick={() => setData({ ...data, hasLimitations: false })}>
              Não
            </OptionBtn>
            <OptionBtn selected={data.hasLimitations} onClick={() => setData({ ...data, hasLimitations: true })}>
              Sim
            </OptionBtn>
            {data.hasLimitations && (
              <textarea
                value={data.limitations}
                onChange={(e) => setData({ ...data, limitations: e.target.value })}
                placeholder="Descreva suas restrições (ex: dor no joelho, hérnia de disco...)"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-100 min-h-[120px] focus:outline-none focus:border-lime-500"
              />
            )}
          </div>
        );
      case 7:
        return (
          <div className="space-y-3">
            {['Sedentária', 'Pouco ativa', 'Moderadamente ativa', 'Muito ativa'].map(opt => (
              <OptionBtn key={opt} selected={data.routine === opt} onClick={() => setData({ ...data, routine: opt })}>
                {opt}
              </OptionBtn>
            ))}
          </div>
        );
      case 8:
        return (
          <div className="space-y-3">
            {['Resultados rápidos', 'Consistência', 'Força', 'Estética', 'Saúde', 'Performance'].map(opt => (
              <OptionBtn key={opt} selected={data.priority === opt} onClick={() => setData({ ...data, priority: opt })}>
                {opt}
              </OptionBtn>
            ))}
          </div>
        );
      case 9:
        return (
          <div>
            <textarea
              value={data.details}
              onChange={(e) => setData({ ...data, details: e.target.value })}
              placeholder="Escreva aqui detalhes adicionais que podem ajudar seu personal..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-100 min-h-[160px] focus:outline-none focus:border-lime-500"
            />
          </div>
        );
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center text-sm font-medium text-zinc-500 mb-2">
          <span>Etapa {currentStep + 1} de {STEPS.length}</span>
          <span>{Math.round(((currentStep + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="w-full bg-zinc-900 rounded-full h-2">
          <div 
            className="bg-lime-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-zinc-950/50 p-6 md:p-8 rounded-2xl border border-zinc-800">
        <h2 className="text-2xl font-bold mb-6">{STEPS[currentStep].title}</h2>
        
        {renderStep()}

        <div className="flex justify-between mt-8 pt-6 border-t border-zinc-800">
          <button 
            onClick={handlePrev} 
            disabled={currentStep === 0}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Anterior
          </button>
          
          <button 
            onClick={handleNext} 
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-lime-500 hover:bg-lime-400 text-zinc-950 rounded-lg font-bold transition-colors disabled:opacity-50"
          >
            {currentStep === STEPS.length - 1 ? (loading ? 'Enviando...' : 'ENVIAR AVALIAÇÃO') : 'Próxima'}
            {currentStep < STEPS.length - 1 && <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

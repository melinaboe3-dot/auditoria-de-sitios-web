import React, { useEffect, useState } from 'react';
import { Loader2, Search, BarChart2, FileText } from 'lucide-react';

const steps = [
  { icon: Search, text: "Escaneando URL y endpoints..." },
  { icon: BarChart2, text: "Midiendo métricas de rendimiento..." },
  { icon: FileText, text: "Analizando contenido y SEO..." },
  { icon: Loader2, text: "Generando insights con IA..." },
];

export const LoadingScreen: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse"></div>
        <div className="relative bg-white p-4 rounded-full shadow-lg border border-gray-100">
           {React.createElement(steps[currentStep].icon, { 
             className: "w-12 h-12 text-blue-600 animate-spin-slow" 
           })}
        </div>
      </div>
      
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Ejecutando ProAudit AI
      </h3>
      
      <div className="flex flex-col gap-3 w-full max-w-xs mt-4">
        {steps.map((step, idx) => (
          <div 
            key={idx}
            className={`flex items-center gap-3 transition-all duration-500 ${
              idx <= currentStep ? 'opacity-100 translate-y-0' : 'opacity-30 translate-y-2'
            }`}
          >
             <div className={`w-2 h-2 rounded-full ${idx === currentStep ? 'bg-blue-600 animate-pulse' : idx < currentStep ? 'bg-green-500' : 'bg-gray-300'}`} />
             <span className={`text-sm ${idx === currentStep ? 'text-blue-700 font-medium' : 'text-gray-500'}`}>
               {step.text}
             </span>
          </div>
        ))}
      </div>
    </div>
  );
};

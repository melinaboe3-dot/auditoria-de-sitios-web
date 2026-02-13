import React, { useState } from 'react';
import { AuditReport, AuditItem, BusinessMetric } from '../types';
import { 
  TrendingUp, Shield, Zap, Layout, Search, MousePointerClick, Scale, FileText, 
  ChevronDown, ChevronRight, AlertTriangle, CheckCircle2, Globe, Calendar, Award,
  Lock, Hash, BookOpen, Scale as ScaleIcon, Users, Eye, ShieldCheck, Target, Camera,
  Cpu, Layers, AlertCircle
} from 'lucide-react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface AuditTableProps {
  report: AuditReport;
  brandName: string;
  logoUrl?: string;
  url: string;
  primaryColor: string;
  secondaryColor: string;
  errorScreenshots?: string[];
}

// --- Helper Functions for New Color Logic ---
const getScoreColor = (score: number) => {
  if (score >= 80) return '#10b981'; // Green (Emerald-500)
  if (score >= 66) return '#eab308'; // Yellow (Yellow-500)
  return '#ef4444'; // Red (Red-500)
};

// --- Helper Components ---

const RatingBadge: React.FC<{ rating: string }> = ({ rating }) => {
  let styles = "bg-gray-100 text-gray-600 border-gray-200";
  let dotColor = "bg-gray-400";
  
  if (rating === 'Bueno') {
    styles = "bg-emerald-50 text-emerald-700 border-emerald-200";
    dotColor = "bg-emerald-500";
  } else if (rating === 'Regular') {
    styles = "bg-yellow-50 text-yellow-700 border-yellow-200 border"; // Yellow match
    dotColor = "bg-yellow-500";
  } else if (rating === 'Malo') {
    styles = "bg-red-50 text-red-700 border-red-200 font-bold border"; // Red match
    dotColor = "bg-red-500";
  }

  return (
    <span className={`flex items-center justify-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide w-20 mx-auto border ${styles} shadow-sm`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`}></span>
      {rating}
    </span>
  );
};

const ImpactBar: React.FC<{ impact: string }> = ({ impact }) => {
  let width = '30%';
  let colorClass = 'from-blue-300 to-blue-400';
  
  if (impact === 'Medio') { 
    width = '60%'; 
    colorClass = 'from-yellow-400 to-yellow-500'; // Adjusted to match warning feel
  }
  if (impact === 'Alto') { 
    width = '100%'; 
    colorClass = 'from-red-500 to-red-600'; // Adjusted to match danger feel
  }

  return (
    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
      <div 
        className={`h-full bg-gradient-to-r ${colorClass} rounded-full shadow-sm`} 
        style={{ width }}
      ></div>
    </div>
  );
};

const SectionIcon: React.FC<{ name: string; className?: string }> = ({ name, className = "w-5 h-5" }) => {
  const n = name.toLowerCase();
  if (n.includes('seo')) return <Search className={className} />;
  if (n.includes('performance') || n.includes('rendimiento')) return <Zap className={className} />;
  if (n.includes('seguridad')) return <Shield className={className} />;
  if (n.includes('ui') || n.includes('ux') || n.includes('interfaz')) return <Layout className={className} />;
  if (n.includes('accesibilidad') || n.includes('a11y')) return <Users className={className} />;
  if (n.includes('legal')) return <Scale className={className} />;
  if (n.includes('best practices') || n.includes('código')) return <FileText className={className} />;
  return <FileText className={className} />;
}

const BusinessMetricCard: React.FC<{ metric: BusinessMetric }> = ({ metric }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getIcon = () => {
    switch (metric.iconType) {
      case 'visibility': return <Eye className="w-5 h-5" />;
      case 'retention': return <Users className="w-5 h-5" />;
      case 'conversion': return <MousePointerClick className="w-5 h-5" />; // Changed from Target to MousePointerClick for CRO
      case 'trust': return <ShieldCheck className="w-5 h-5" />;
      default: return <TrendingUp className="w-5 h-5" />;
    }
  };

  const getColors = () => {
    switch (metric.grade) {
      case 'Excelente': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: 'text-emerald-500', indicator: 'bg-emerald-500' };
      case 'Bueno': return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: 'text-blue-500', indicator: 'bg-blue-500' };
      // Visually riskier styles for Regular/Critical
      case 'Regular': return { bg: 'bg-yellow-50', text: 'text-yellow-800', border: 'border-yellow-300 ring-1 ring-yellow-200', icon: 'text-yellow-600', indicator: 'bg-yellow-500' };
      case 'Crítico': return { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-300 ring-1 ring-red-200', icon: 'text-red-600', indicator: 'bg-red-600' };
      default: return { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', icon: 'text-gray-500', indicator: 'bg-gray-400' };
    }
  };

  const colors = getColors();
  const isRisky = metric.grade === 'Crítico' || metric.grade === 'Regular';

  return (
    <div 
      onClick={() => setIsOpen(!isOpen)}
      className={`p-4 rounded-xl border ${colors.border} ${colors.bg} flex flex-col cursor-pointer transition-all duration-200 hover:shadow-md relative overflow-hidden`}
    >
      {isRisky && (
         <div className="absolute top-0 right-0 p-1.5 rounded-bl-lg bg-white/50 border-b border-l border-inherit backdrop-blur-sm">
            <AlertCircle className={`w-3.5 h-3.5 ${colors.text}`} />
         </div>
      )}
      
      <div className="flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
            <div className={`p-2 bg-white rounded-lg shadow-sm ${colors.icon}`}>
              {getIcon()}
            </div>
            <div className="flex flex-col">
                <h5 className={`font-bold text-sm leading-tight ${colors.text}`}>{metric.title}</h5>
                 <div className="flex items-center gap-1.5 mt-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${colors.indicator}`}></div>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${colors.text} opacity-90`}>
                      {metric.grade}
                    </span>
                 </div>
            </div>
        </div>
        <ChevronDown className={`w-4 h-4 ${colors.text} transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      
      <div className={`transition-all duration-300 ease-in-out ${isOpen ? 'max-h-24 opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'}`}>
         <p className="text-xs text-slate-800 font-medium leading-snug border-t border-black/5 pt-2">
            {metric.description}
         </p>
      </div>
    </div>
  );
};


// --- Circular Chart Component ---
const ScoreGauge: React.FC<{ score: number; label: string; color: string }> = ({ score, label, color }) => {
  const data = [{ name: 'score', value: score, fill: color }];
  
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart 
            cx="50%" cy="50%" 
            innerRadius="70%" 
            outerRadius="100%" 
            barSize={6} data={data} 
            startAngle={90} endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar background dataKey="value" cornerRadius={30} />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <span className="text-xl font-bold text-gray-800" style={{ color }}>{score}</span>
        </div>
      </div>
      <span className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-wide text-center">{label}</span>
    </div>
  );
};

// --- MAIN COMPONENT ---

export const AuditTable: React.FC<AuditTableProps> = ({ 
  report, 
  brandName, 
  logoUrl, 
  url,
  primaryColor,
  secondaryColor,
  errorScreenshots
}) => {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    const newSet = new Set(expandedItems);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedItems(newSet);
  };

  return (
    <div className="w-full flex flex-col gap-8 print:block print:gap-0">
      
      {/* ======================= */}
      {/* 1. COVER PAGE           */}
      {/* ======================= */}
      <div 
        className="w-full min-h-[90vh] rounded-3xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none print:overflow-visible relative flex flex-col justify-center page-break-after print:min-h-[95vh] print:mb-0"
        style={{ 
          background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})` 
        }}
      >
         {/* Background Decoration (Subtle Pattern) */}
         <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
         
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
         <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-black opacity-10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

         <div className="flex-1 flex flex-col items-center justify-center text-center p-12 relative z-10 print:p-8">
            
            {/* Logo Container */}
            <div className="mb-12 print:mb-10">
               <div className="inline-flex items-center justify-center p-8 bg-white rounded-[2rem] shadow-2xl print:shadow-none print:border print:border-white/20">
                  {logoUrl ? (
                    <img 
                      src={logoUrl} 
                      alt={`${brandName} Logo`} 
                      className="max-h-52 w-auto object-contain print:max-h-40"
                    />
                  ) : (
                    <Globe 
                        className="w-32 h-32" 
                        style={{ color: primaryColor }}
                    />
                  )}
               </div>
            </div>

            {/* Titles */}
            <div className="mb-16 print:mb-12">
                <h2 className="text-lg tracking-[0.3em] text-white/80 uppercase font-semibold mb-4 drop-shadow-sm">Informe Técnico</h2>
                <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight leading-tight drop-shadow-md print:text-5xl">
                AUDITORÍA DIGITAL
                </h1>
                <span className="block text-2xl md:text-3xl font-light text-white mt-2 opacity-90">DE SITIOS WEB</span>
            </div>
            
            {/* NEW: Prominent Client Name Block */}
            <div className="w-full max-w-4xl bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-2xl text-center print:bg-white print:border-slate-200">
                <div className="mb-4">
                    <span className="block text-xs font-bold text-white/60 uppercase tracking-widest mb-2 print:text-gray-500">Preparado para</span>
                    <h2 className="text-4xl md:text-5xl font-black text-white leading-tight break-words print:text-gray-900">
                        {brandName}
                    </h2>
                </div>
                
                <div className="h-px w-1/3 bg-white/20 mx-auto my-4 print:bg-gray-200"></div>

                <div className="flex flex-col md:flex-row justify-center items-center gap-y-2 gap-x-6 text-white/90 print:text-gray-600 font-medium text-lg">
                    <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 opacity-70" />
                        <span className="underline decoration-dotted underline-offset-4">{url}</span>
                    </div>
                    <span className="hidden md:inline text-white/30 print:text-gray-300">|</span>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 opacity-70" />
                        <span>{report.generatedAt}</span>
                    </div>
                </div>
            </div>

            {/* Footer on Cover */}
            <div className="mt-16 flex items-center gap-2 text-xs text-white/50 uppercase tracking-widest print:mt-10 print:text-gray-400">
                <Lock className="w-3 h-3" />
                Documento Confidencial
            </div>
         </div>
      </div>

      {/* ======================= */}
      {/* 2. EXECUTIVE SUMMARY    */}
      {/* ======================= */}
      <div className="w-full bg-white rounded-2xl shadow-xl border border-gray-200 p-8 print:shadow-none print:border-none print:p-0 page-break-after print:pt-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-8 border-l-8 pl-4 flex items-center gap-3" style={{ borderColor: primaryColor }}>
          1. Resumen Ejecutivo
        </h2>

        {/* Top Section: Metrics & Risk Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
             
             {/* 1. Global Score */}
             <div className="lg:col-span-3 flex flex-col justify-center items-center p-4 bg-slate-50 rounded-xl border border-slate-100 print:bg-white print:border-gray-200">
                <div className="relative mb-2">
                   <ScoreGauge score={report.overallScore} label="Global" color={getScoreColor(report.overallScore)} />
                </div>
                <span className="text-xs font-medium text-center text-slate-500">Puntuación General</span>
             </div>
             
             {/* 2. Category Scores */}
             <div className="lg:col-span-5 grid grid-cols-3 gap-3">
                {report.sections.map((section, idx) => (
                  <div key={idx} className="bg-white border border-slate-100 rounded-xl p-2 flex flex-col items-center justify-center print:border-gray-200">
                    <ScoreGauge 
                      score={section.score} 
                      label={section.name} 
                      color={getScoreColor(section.score)} 
                    />
                  </div>
                ))}
             </div>

             {/* 3. Critical Areas List (FORCED RED & WARNING) */}
             <div className="lg:col-span-4 bg-white rounded-xl p-5 border border-slate-200 shadow-sm print:border-gray-200 flex flex-col">
               <h4 className="font-bold text-slate-700 uppercase text-xs tracking-wider mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  Áreas Críticas
               </h4>
               <ul className="space-y-2 flex-grow overflow-y-auto">
                 {report.sections
                    .filter(s => s.score < 80) // Show anything below green
                    .map((s, i) => {
                      // FORCE RED STYLE FOR ALL CRITICAL AREAS
                      const style = "bg-red-50 text-red-700 border-red-200 ring-1 ring-red-100";
                      
                      return (
                        <li key={i} className={`flex items-center justify-between text-xs font-bold px-3 py-2.5 rounded-lg border ${style} print:border-gray-200`}>
                          <span className="flex items-center gap-2">
                            {/* Force Warning Icon */}
                            <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                            {s.name}
                          </span>
                          <span className="text-sm">{s.score}%</span>
                        </li>
                      )
                    })
                 }
                 {report.sections.every(s => s.score >= 80) && (
                   <li className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                      <CheckCircle2 className="w-3 h-3 mr-2" />
                      Rendimiento óptimo detectado.
                   </li>
                 )}
               </ul>
             </div>
        </div>

        {/* Bottom Section: Full Width Website Analysis */}
        <div className="w-full">
             <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 print:bg-white print:border-gray-200">
               <h4 className="font-bold text-slate-800 uppercase text-sm tracking-wider mb-4 border-b border-slate-200 pb-2">
                 Análisis detallado del Sitio
               </h4>
               <p className="text-slate-700 leading-relaxed text-sm text-justify font-medium columns-1 md:columns-2 gap-8">
                 {report.websiteSummary}
               </p>
             </div>
        </div>
      </div>

      {/* ======================= */}
      {/* 3. TECNOLOGÍAS E IMPACTO*/}
      {/* (Moved after Summary)   */}
      {/* ======================= */}
      <div className="w-full page-break-after print:pt-8">
        {/* Updated Title */}
        <h2 className="text-3xl font-bold text-slate-900 mb-8 border-l-8 pl-4 flex items-center gap-3" style={{ borderColor: primaryColor }}>
          2. Análisis de tecnologías e impacto estimado
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:gap-6">
           
           {/* Tech Stack Detected */}
           <div className="bg-slate-50 border border-slate-100 p-8 rounded-2xl flex flex-col print:bg-white print:border-gray-200 print:p-6">
              <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-6 text-base uppercase tracking-wide">
                 <Layers className="w-5 h-5 text-blue-500" />
                 Tecnologías Detectadas (Tech Stack)
              </h4>
              <div className="flex flex-wrap gap-3">
                 {report.techStack && report.techStack.length > 0 ? (
                    report.techStack.map((tech, idx) => (
                        <span key={idx} className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 shadow-sm flex items-center gap-2">
                            <Cpu className="w-3 h-3 text-slate-400" />
                            {tech}
                        </span>
                    ))
                 ) : (
                    <span className="text-slate-500 text-sm italic">No se detectaron tecnologías específicas.</span>
                 )}
              </div>
              <p className="mt-6 text-xs text-slate-500 leading-relaxed text-justify">
                  El rendimiento y la escalabilidad del sitio dependen directamente de esta arquitectura. Las recomendaciones de este informe están contextualizadas para este stack tecnológico específico.
              </p>
           </div>

           {/* Business Metrics */}
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 print:shadow-none print:border-gray-200 print:p-0">
              <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-6 text-base uppercase tracking-wide">
                 <TrendingUp className="w-5 h-5 text-emerald-500" />
                 Impacto Estimado en Negocio
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                 {report.businessMetrics && report.businessMetrics.map((metric, idx) => (
                    <BusinessMetricCard key={idx} metric={metric} />
                 ))}
                 {(!report.businessMetrics || report.businessMetrics.length === 0) && (
                   <div className="col-span-2 text-center text-gray-400 py-8 text-sm italic">
                     Información de negocio no disponible.
                   </div>
                 )}
              </div>
           </div>
        </div>
      </div>

      {/* ======================= */}
      {/* 4. DETAILED TABLE       */}
      {/* ======================= */}
      <div className="w-full bg-white font-sans text-xs sm:text-sm shadow-xl rounded-2xl overflow-hidden print:overflow-visible border border-gray-200 print:shadow-none print:border-none print:pt-4">
        
        {/* Header */}
        <div className="text-white p-6 flex justify-between items-center print:text-black print:bg-white print:border-b-2 print:border-black print:px-0" style={{ backgroundColor: '#1e293b' }}>
            <div>
              <h2 className="text-lg font-bold">3. Desglose Detallado</h2>
              <p className="text-slate-400 text-xs mt-1 print:text-slate-600">Evaluación exhaustiva de 60 puntos de control técnico</p>
            </div>
            <FileText className="w-6 h-6 text-slate-500 print:hidden" />
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-12 bg-slate-50 text-slate-500 text-center font-bold uppercase text-[10px] sm:text-xs tracking-wider border-b border-slate-200 sticky top-0 z-10 print:static print:bg-white print:text-black">
          <div className="col-span-2 p-3 flex items-center justify-center border-r border-slate-200 print:hidden">Áreas</div>
          <div className="col-span-2 p-3 flex items-center justify-start pl-4 border-r border-slate-200 print:col-span-3">Acción</div>
          <div className="col-span-4 p-3 flex items-center justify-center border-r border-slate-200 print:col-span-6">Diagnóstico</div>
          <div className="col-span-2 p-3 flex items-center justify-center border-r border-slate-200 hidden sm:flex print:hidden">Herramienta</div>
          <div className="col-span-1 p-3 flex items-center justify-center border-r border-slate-200 print:col-span-2">Impacto</div>
          <div className="col-span-1 p-3 flex items-center justify-center print:col-span-1">Calif.</div>
        </div>

        {/* Table Body */}
        <div className="bg-white">
          {report.sections.map((section, sectionIdx) => (
            <div key={sectionIdx} className="grid grid-cols-12 border-b border-gray-100 last:border-b-0 group">
              
              {/* Area Sidebar - HIDDEN IN PRINT to allow proper pagination */}
              <div className="col-span-2 bg-slate-50 flex flex-col items-center justify-center p-2 border-r border-slate-200 relative overflow-hidden group-hover:bg-slate-100 transition-colors print:hidden">
                <div className="relative z-10 flex flex-col items-center text-center">
                  <div className={`p-2 rounded-full mb-2 ${section.score >= 80 ? 'bg-emerald-100 text-emerald-600' : section.score >= 66 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                    <SectionIcon name={section.name} />
                  </div>
                  <span className="font-bold text-[10px] sm:text-xs uppercase tracking-wide leading-tight text-slate-700">{section.name}</span>
                  <div className={`mt-2 font-bold text-xs ${section.score >= 80 ? 'text-emerald-500' : section.score >= 66 ? 'text-yellow-500' : 'text-red-500'}`}>
                    {section.score}%
                  </div>
                </div>
              </div>

              {/* Items Container - SPANS FULL WIDTH IN PRINT */}
              <div className="col-span-10 print:col-span-12">
                
                {/* PRINT ONLY: Section Header (Alternative to Sidebar for multi-page support) */}
                <div className="hidden print:flex items-center gap-4 py-4 border-b-2 border-gray-800 mb-2 mt-4 break-after-avoid bg-gray-50 px-4">
                  <div className="p-2 rounded-full border border-gray-800 text-black">
                    <SectionIcon name={section.name} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-xl text-black uppercase">{section.name}</h3>
                  </div>
                  <div className="text-xl font-bold text-black">{section.score}%</div>
                </div>

                {section.items.map((item, itemIdx) => {
                  const uniqueId = `${sectionIdx}-${itemIdx}`;
                  const isExpanded = expandedItems.has(uniqueId);
                  
                  return (
                    <div key={itemIdx} className="break-inside-avoid page-break-inside-avoid">
                      <div className="grid grid-cols-10 border-b border-gray-50 last:border-b-0 hover:bg-blue-50/20 transition-colors duration-200 min-h-[50px] print:border-gray-200 print:grid-cols-12">
                        
                        {/* Action (Accordion Trigger) */}
                        <div 
                          className="col-span-2 p-3 flex items-center border-r border-gray-50 text-slate-700 font-bold text-xs cursor-pointer select-none hover:text-blue-600 transition-colors print:border-gray-200 print:col-span-3"
                          onClick={() => toggleItem(uniqueId)}
                        >
                           <div className="mr-2 text-slate-300 print:hidden">
                             {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                           </div>
                           <span className="leading-tight">{item.action}</span>
                        </div>

                        {/* Justification (Reason) */}
                        <div className="col-span-4 p-3 flex items-center border-r border-gray-50 text-slate-600 text-[10px] sm:text-xs leading-relaxed print:border-gray-200 print:col-span-6">
                          {item.reason}
                        </div>

                        {/* Verification Tool (Hidden in Print to save space) */}
                        <div className="col-span-2 p-3 flex items-center justify-center border-r border-gray-50 text-slate-500 text-[10px] hidden sm:flex text-center print:border-gray-200 print:hidden">
                          <div className="bg-gray-50 px-2 py-1 rounded border border-gray-100 print:border-gray-300 print:bg-white">
                             {item.verificationTool}
                          </div>
                        </div>

                        {/* Impact */}
                        <div className="col-span-1 p-3 flex items-center justify-center border-r border-gray-50 px-2 print:border-gray-200 print:col-span-2">
                          <ImpactBar impact={item.impact} />
                        </div>

                        {/* Rating */}
                        <div className="col-span-1 p-3 flex items-center justify-center print:col-span-1">
                          <RatingBadge rating={item.rating} />
                        </div>
                      </div>

                      {/* Accordion Content (Description) - VISIBLE ON PRINT regardless of state */}
                      <div className={`bg-slate-50/50 border-b border-gray-100 p-4 text-xs text-slate-600 pl-8 gap-3 shadow-inner ${isExpanded ? 'flex' : 'hidden'} print:flex`}>
                           <div className="min-w-[16px] mt-0.5 text-blue-500 font-bold">ⓘ</div>
                           <div>
                             <span className="font-semibold text-slate-800 block mb-1 uppercase text-[10px] tracking-wider">Concepto</span>
                             {item.description}
                           </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* ======================= */}
      {/* 5. ERROR EVIDENCE       */}
      {/* (New Section)           */}
      {/* ======================= */}
      {errorScreenshots && errorScreenshots.length > 0 && (
         <div className="w-full page-break-after print:pt-8 page-break-inside-avoid">
           <h2 className="text-3xl font-bold text-slate-900 mb-8 border-l-8 pl-4 flex items-center gap-3" style={{ borderColor: primaryColor }}>
              4. Evidencia Visual de Hallazgos
           </h2>
           <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 print:border-gray-200">
               <div className="grid grid-cols-2 gap-6">
                 {errorScreenshots.map((src, idx) => (
                    <div key={idx} className="flex flex-col gap-2 break-inside-avoid">
                       <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50">
                          <img src={src} alt={`Evidencia ${idx + 1}`} className="w-full h-auto object-contain" />
                       </div>
                       <span className="text-xs font-bold text-gray-500 uppercase tracking-wide text-center">
                          Evidencia #{idx + 1}
                       </span>
                    </div>
                 ))}
               </div>
           </div>
         </div>
      )}

      {/* ======================= */}
      {/* 6. CONCLUSIONS & SUGG   */}
      {/* ======================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 page-break-inside-avoid print:mt-8">
        {/* Conclusion */}
        <div className="bg-slate-900 text-white rounded-2xl p-8 shadow-xl print:text-black print:bg-white print:border print:border-gray-200">
           <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
             <Award className="w-5 h-5 text-yellow-400 print:text-black" />
             {errorScreenshots && errorScreenshots.length > 0 ? '5.' : '4.'} Conclusión Final
           </h3>
           <p className="text-slate-300 leading-relaxed text-sm print:text-gray-700">
             {report.conclusion}
           </p>
        </div>

        {/* Suggestions */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-200">
           <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
             <CheckCircle2 className="w-5 h-5 text-emerald-500" />
             Sugerencias Prioritarias
           </h3>
           <ul className="space-y-4">
             {report.suggestions.map((sugg, idx) => (
               <li key={idx} className="flex gap-3 text-sm text-slate-600">
                 <div 
                    className="min-w-[24px] h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs"
                    style={{ backgroundColor: `${primaryColor}20`, color: primaryColor }}
                 >
                   {idx + 1}
                 </div>
                 <span className="mt-0.5">{sugg}</span>
               </li>
             ))}
           </ul>
        </div>
      </div>

      {/* ======================= */}
      {/* 7. LEGAL                */}
      {/* ======================= */}
      <div className="grid grid-cols-1 gap-8 mb-8 page-break-inside-avoid">
         {/* Legal */}
         <div className="bg-gray-50 border-l-4 border-gray-400 p-6 rounded-r-xl print:bg-white print:border-gray-200">
            <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-2 text-sm uppercase tracking-wide">
               <ScaleIcon className="w-4 h-4 text-gray-500" />
               Confidencialidad y Responsabilidad
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed text-justify">
               Este documento contiene información confidencial y propietaria destinada exclusivamente para la entidad receptora. La entrega de este informe se realiza bajo el estricto entendimiento de que su uso, distribución o implementación de sugerencias es responsabilidad exclusiva del cliente. Auditoría Digital de Sitios Web emplea metodologías avanzadas para el diagnóstico digital; sin embargo, debido a la naturaleza cambiante de la tecnología web y algoritmos de terceros, este informe representa un análisis del estado actual y no debe interpretarse como una garantía legal o inmutable de resultados futuros.
            </p>
         </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Palette, 
  Download, 
  AlertTriangle,
  Building2,
  Upload,
  X,
  Hash,
  History,
  ArrowRight,
  Trash2,
  Eye,
  Image as ImageIcon,
  Loader,
  Camera,
  MessageSquare
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { AuditConfig, AppState, TechnicalMetrics, AuditReport, AuditRecord } from './types';
import { generateAuditReport, simulateTechnicalAudit } from './services/geminiService';
import { LoadingScreen } from './components/LoadingScreen';
import { AuditTable } from './components/AuditTable';

function App() {
  const [state, setState] = useState<AppState>(AppState.FORM);
  const [config, setConfig] = useState<AuditConfig>({
    url: '',
    brandName: '',
    primaryColor: '#2563eb',
    secondaryColor: '#22c55e',
    logoUrl: '',
    errorScreenshots: [],
    observations: ''
  });
  const [metrics, setMetrics] = useState<TechnicalMetrics | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AuditRecord[]>([]);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Constants
  const MAX_SCREENSHOTS = 3;

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('audit_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Error parsing history", e);
      }
    }
  }, []);

  // Removed Automatic Print Trigger to avoid confusion
  // Users prefer manual download action.

  const saveToHistory = (newReport: AuditReport, usedConfig: AuditConfig) => {
    const newRecord: AuditRecord = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      config: usedConfig,
      report: newReport
    };
    
    // 1. Update In-Memory State
    const updatedHistory = [newRecord, ...history];
    setHistory(updatedHistory);

    // 2. Try Persisting to LocalStorage
    try {
      localStorage.setItem('audit_history', JSON.stringify(updatedHistory));
    } catch (e: any) {
      // Handle QuotaExceededError
      if (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014) {
         console.warn("LocalStorage quota exceeded. Attempting to optimize storage.");
         
         // Strategy 1: Remove oldest items
         let tempHistory = [...updatedHistory];
         let saved = false;

         while (tempHistory.length > 1) {
            tempHistory.pop(); 
            try {
               localStorage.setItem('audit_history', JSON.stringify(tempHistory));
               saved = true;
               break;
            } catch (innerError) {
               // Continue loop
            }
         }

         // Strategy 2: Save without images
         if (!saved) {
           const liteRecord = {
             ...newRecord,
             config: {
               ...newRecord.config,
               logoUrl: undefined, 
               errorScreenshots: [] 
             }
           };

           let retryHistory = [liteRecord, ...history];
           while(retryHistory.length > 0) {
             try {
                localStorage.setItem('audit_history', JSON.stringify(retryHistory));
                break;
             } catch (finalError) {
                retryHistory.pop();
             }
           }
         }
      } else {
        console.error("Error saving to history:", e);
      }
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    try {
        localStorage.setItem('audit_history', JSON.stringify(updatedHistory));
    } catch (e) {
        console.error("Error updating history after delete:", e);
    }
  };

  const loadFromHistory = (record: AuditRecord) => {
    setConfig(record.config);
    setReport(record.report);
    setState(AppState.REPORT);
  };

  const handleStartAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.url || !config.brandName) {
      setError("Por favor completa los campos requeridos.");
      return;
    }

    let formattedUrl = config.url.trim();
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const activeConfig = { ...config, url: formattedUrl };

    setError(null);
    setState(AppState.ANALYZING);

    try {
      const techData = await simulateTechnicalAudit(activeConfig.url);
      setMetrics(techData);
      const generatedReport = await generateAuditReport(activeConfig, techData);

      setReport(generatedReport);
      saveToHistory(generatedReport, activeConfig);
      setState(AppState.REPORT);
    } catch (err: any) {
      setError(err.message || "Ocurrió un error inesperado.");
      setState(AppState.FORM);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setConfig(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const currentCount = config.errorScreenshots?.length || 0;
      
      if (currentCount + files.length > MAX_SCREENSHOTS) {
        setError(`Máximo ${MAX_SCREENSHOTS} capturas permitidas para optimizar el informe.`);
        return;
      }
      
      setError(null); // Clear error if valid

      const promises = files.map(file => new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file as Blob);
      }));

      Promise.all(promises).then(images => {
        setConfig(prev => ({
          ...prev,
          errorScreenshots: [...(prev.errorScreenshots || []), ...images]
        }));
      });
    }
  };

  const removeScreenshot = (index: number) => {
    setConfig(prev => ({
      ...prev,
      errorScreenshots: (prev.errorScreenshots || []).filter((_, i) => i !== index)
    }));
  };

  const removeLogo = () => {
    setConfig(prev => ({ ...prev, logoUrl: '' }));
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('report-content');
    if (!element) return;

    setIsGeneratingImage(true);

    try {
      // 1. Capture content as high-quality image
      const scrollHeight = element.scrollHeight;
      const scrollWidth = element.scrollWidth;
      
      const dataUrl = await toPng(element, { 
        quality: 0.8,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        width: scrollWidth,
        height: scrollHeight,
        style: {
           padding: '0',
           margin: '0',
           overflow: 'visible',
           height: 'auto',
           maxHeight: 'none',
           width: '100%'
        }
      });

      // 2. Generate PDF with dimensions matching the content (Continuous Page)
      const pdf = new jsPDF({
        orientation: scrollWidth > scrollHeight ? 'landscape' : 'portrait',
        unit: 'px',
        format: [scrollWidth, scrollHeight]
      });

      pdf.addImage(dataUrl, 'PNG', 0, 0, scrollWidth, scrollHeight);
      pdf.save(`auditoria-${config.brandName.toLowerCase().replace(/\s+/g, '-')}.pdf`);

    } catch (err) {
      console.error('Error generating PDF:', err);
      setError('Error al generar PDF. Intenta usar Ctrl+P como alternativa.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleDownloadImage = async () => {
    const element = document.getElementById('report-content');
    if (!element) return;

    setIsGeneratingImage(true);

    try {
      const scrollHeight = element.scrollHeight;
      const scrollWidth = element.scrollWidth;
      
      const dataUrl = await toPng(element, { 
        quality: 0.8, 
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        width: scrollWidth, 
        height: scrollHeight, 
        style: {
           padding: '0', 
           margin: '0',
           overflow: 'visible',
           height: 'auto',
           maxHeight: 'none',
           width: '100%'
        }
      });
      
      const link = document.createElement('a');
      link.download = `auditoria-${config.brandName.toLowerCase().replace(/\s+/g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error generating image:', err);
      setError('No se pudo generar la imagen completa.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const reset = () => {
    setState(AppState.FORM);
    setMetrics(null);
    setReport(null);
    setConfig(prev => ({ ...prev, url: '', brandName: '', errorScreenshots: [], observations: '' })); 
  };

  return (
    <div className="min-h-screen pb-12 bg-gray-50 relative print:pb-0">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setState(AppState.FORM)}>
              {/* E3 Logo */}
              <div className="bg-black p-1.5 rounded-lg w-10 h-10 flex items-center justify-center overflow-hidden">
                 <img 
                    src="https://placehold.co/100x100/000000/ffffff?text=E3" 
                    alt="E3 Logo" 
                    className="w-full h-full object-cover transform scale-125" 
                 />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-900">Auditoría Digital<span className="text-black font-normal opacity-70 ml-1 text-base">de Sitios Web</span></span>
            </div>
            
            <div className="flex items-center gap-4">
              {state !== AppState.HISTORY && (
                 <button 
                  onClick={() => setState(AppState.HISTORY)}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-black font-medium transition-colors"
                 >
                   <History className="w-4 h-4" />
                   <span className="hidden sm:inline">Historial</span>
                 </button>
              )}

              {state === AppState.REPORT && (
                 <div className="flex items-center gap-2">
                    <button 
                      onClick={reset}
                      className="text-sm text-gray-500 hover:text-gray-900 font-medium mr-2"
                    >
                      Nueva
                    </button>
                    
                    <button 
                      onClick={handleDownloadImage}
                      disabled={isGeneratingImage}
                      className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                      title="Descargar como Imagen PNG"
                    >
                      <ImageIcon className="w-4 h-4" />
                      <span className="hidden sm:inline">PNG</span>
                    </button>

                    <button 
                      onClick={handleDownloadPDF}
                      disabled={isGeneratingImage}
                      className="flex items-center gap-2 bg-black hover:bg-gray-800 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                      title="Descargar archivo PDF"
                    >
                      {isGeneratingImage ? <Loader className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                      <span className="hidden sm:inline">PDF</span>
                    </button>
                 </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main 
        className={`mx-auto mt-8 transition-all duration-300 ${state === AppState.REPORT ? 'max-w-7xl px-8 md:px-16 lg:px-24' : 'max-w-6xl px-4 sm:px-6 lg:px-8'} print:max-w-full print:mt-0 print:px-0`}
      >
        
        {/* VIEW: FORM */}
        {state === AppState.FORM && (
          <div className="max-w-lg mx-auto animate-fade-in-up">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">Auditoría Digital de Sitios Web</h1>
              <p className="text-gray-500">Genera un informe técnico profesional con la identidad de tu marca en segundos usando Gemini 3.</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="p-1 bg-gradient-to-r from-gray-800 to-black"></div>
              <form onSubmit={handleStartAudit} className="p-8 space-y-6">
                
                {error && (
                  <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL del Sitio Web</label>
                  <div className="group flex items-center px-4 py-3 bg-white border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-black focus-within:border-black transition-all">
                    <Globe className="w-5 h-5 text-gray-400 group-focus-within:text-black mr-3 transition-colors" />
                    <input 
                      type="text"
                      required
                      placeholder="ejemplo.com"
                      className="block w-full bg-transparent border-none focus:ring-0 p-0 text-gray-900 placeholder-gray-400 outline-none"
                      value={config.url}
                      onChange={(e) => setConfig({...config, url: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la Marca</label>
                  <div className="group flex items-center px-4 py-3 bg-white border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-black focus-within:border-black transition-all">
                    <Building2 className="w-5 h-5 text-gray-400 group-focus-within:text-black mr-3 transition-colors" />
                    <input 
                      type="text"
                      required
                      placeholder="Empresa S.A."
                      className="block w-full bg-transparent border-none focus:ring-0 p-0 text-gray-900 placeholder-gray-400 outline-none"
                      value={config.brandName}
                      onChange={(e) => setConfig({...config, brandName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Color Primario</label>
                    <div className="flex items-center gap-2 bg-white border border-gray-200 p-2 rounded-xl focus-within:ring-2 focus-within:ring-black focus-within:border-black transition-all">
                      <div className="relative">
                        <input 
                          type="color" 
                          className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 p-0.5 bg-white shadow-sm"
                          value={config.primaryColor}
                          onChange={(e) => setConfig({...config, primaryColor: e.target.value})}
                        />
                      </div>
                      <div className="flex-1 flex items-center gap-2 border-l border-gray-200 pl-3 ml-1">
                        <Hash className="w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          className="w-full text-sm font-mono text-gray-700 uppercase outline-none bg-transparent"
                          value={config.primaryColor.replace('#', '')}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (!val.startsWith('#')) val = '#' + val;
                            setConfig({...config, primaryColor: val});
                          }}
                          maxLength={7}
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Color Secundario</label>
                     <div className="flex items-center gap-2 bg-white border border-gray-200 p-2 rounded-xl focus-within:ring-2 focus-within:ring-black focus-within:border-black transition-all">
                      <div className="relative">
                        <input 
                          type="color" 
                          className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200 p-0.5 bg-white shadow-sm"
                          value={config.secondaryColor}
                          onChange={(e) => setConfig({...config, secondaryColor: e.target.value})}
                        />
                      </div>
                      <div className="flex-1 flex items-center gap-2 border-l border-gray-200 pl-3 ml-1">
                        <Hash className="w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          className="w-full text-sm font-mono text-gray-700 uppercase outline-none bg-transparent"
                          value={config.secondaryColor.replace('#', '')}
                          onChange={(e) => {
                            let val = e.target.value;
                            if (!val.startsWith('#')) val = '#' + val;
                            setConfig({...config, secondaryColor: val});
                          }}
                          maxLength={7}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Cargar Logo (Opcional)</label>
                   
                   {!config.logoUrl ? (
                     <div className="group flex items-center px-4 py-3 bg-white border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-black focus-within:border-black transition-all relative">
                        <Upload className="w-5 h-5 text-gray-400 group-focus-within:text-black mr-3 transition-colors" />
                        <span className="text-gray-400 flex-1">
                          Clic para subir imagen...
                        </span>
                        <input 
                          type="file"
                          accept="image/*"
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          onChange={handleLogoUpload}
                        />
                     </div>
                   ) : (
                     <div className="relative group flex items-center justify-between px-4 py-3 bg-white border border-gray-200 rounded-xl">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <img src={config.logoUrl} alt="Preview" className="w-8 h-8 object-contain bg-gray-50 rounded" />
                          <span className="text-sm text-gray-600 truncate">Logo cargado</span>
                        </div>
                        <button 
                          type="button" 
                          onClick={removeLogo}
                          className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                     </div>
                   )}
                </div>

                {/* OBSERVATIONS SECTION */}
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones sobre el sitio web (Opcional)</label>
                   <div className="group flex items-start px-4 py-3 bg-white border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-black focus-within:border-black transition-all">
                      <MessageSquare className="w-5 h-5 text-gray-400 group-focus-within:text-black mr-3 mt-0.5 transition-colors" />
                      <textarea 
                        placeholder="Ej. El sitio carga lento en móviles, el menú no funciona en safari, necesitamos enfocar en SEO..."
                        className="block w-full bg-transparent border-none focus:ring-0 p-0 text-gray-900 placeholder-gray-400 outline-none min-h-[80px] resize-y"
                        value={config.observations || ''}
                        onChange={(e) => setConfig({...config, observations: e.target.value})}
                      />
                   </div>
                </div>

                {/* ERROR SCREENSHOTS SECTION */}
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">Capturas de Errores (Máx 3)</label>
                   <p className="text-xs text-gray-500 mb-2">Sube imágenes de problemas encontrados.</p>
                   
                   <div className="group flex flex-col items-center justify-center px-4 py-6 bg-white border-2 border-dashed border-gray-200 rounded-xl hover:border-black transition-all relative cursor-pointer">
                      <Camera className="w-8 h-8 text-gray-300 group-hover:text-black mb-2 transition-colors" />
                      <span className="text-sm text-gray-400 group-hover:text-black transition-colors">
                        Clic para adjuntar capturas
                      </span>
                      <input 
                        type="file"
                        accept="image/*"
                        multiple
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleScreenshotUpload}
                      />
                   </div>

                   {config.errorScreenshots && config.errorScreenshots.length > 0 && (
                     <div className="grid grid-cols-3 gap-2 mt-3">
                        {config.errorScreenshots.map((src, index) => (
                           <div key={index} className="relative group/img aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200">
                              <img src={src} alt={`Error ${index}`} className="w-full h-full object-cover" />
                              <button 
                                type="button" 
                                onClick={() => removeScreenshot(index)}
                                className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-red-600 text-white rounded-full opacity-0 group-hover/img:opacity-100 transition-all"
                              >
                                <X className="w-3 h-3" />
                              </button>
                           </div>
                        ))}
                     </div>
                   )}
                </div>

                <button 
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-black hover:bg-gray-800 text-white font-semibold py-4 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Generar Auditoría
                </button>
              </form>
            </div>
          </div>
        )}

        {/* VIEW: HISTORY */}
        {state === AppState.HISTORY && (
          <div className="max-w-4xl mx-auto animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
               <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                 <History className="w-7 h-7" />
                 Historial de Auditorías
               </h1>
               <button 
                onClick={() => setState(AppState.FORM)}
                className="text-sm font-medium text-blue-600 hover:text-blue-800"
               >
                 + Nueva Auditoría
               </button>
            </div>

            {history.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
                 <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <History className="w-8 h-8 text-gray-300" />
                 </div>
                 <h3 className="text-gray-900 font-medium mb-1">Sin historial</h3>
                 <p className="text-gray-500 text-sm">Aún no has generado ninguna auditoría.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {history.map((item) => (
                  <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between hover:shadow-md transition-shadow group">
                     <div className="flex items-center gap-4">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-xl uppercase"
                          style={{ background: `linear-gradient(135deg, ${item.config.primaryColor}, ${item.config.secondaryColor})` }}
                        >
                          {item.config.brandName.substring(0,1)}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{item.config.brandName}</h4>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                            <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                            <span>•</span>
                            <span className="truncate max-w-[150px]">{item.config.url}</span>
                            <span>•</span>
                            <span className={`font-semibold ${item.report.overallScore >= 80 ? 'text-green-600' : item.report.overallScore >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                              Score: {item.report.overallScore}
                            </span>
                          </div>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <button 
                          onClick={() => loadFromHistory(item)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Ver Informe"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={(e) => deleteHistoryItem(item.id, e)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Eliminar"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                     </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW: ANALYZING */}
        {state === AppState.ANALYZING && (
          <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-12">
            <LoadingScreen />
          </div>
        )}

        {/* VIEW: REPORT TABLE */}
        {state === AppState.REPORT && report && (
          <div id="report-content" className="print-container animate-fade-in-up">
            <AuditTable 
              report={report} 
              brandName={config.brandName} 
              logoUrl={config.logoUrl} 
              url={config.url}
              primaryColor={config.primaryColor}
              secondaryColor={config.secondaryColor}
              errorScreenshots={config.errorScreenshots}
            />
          </div>
        )}
      </main>

       {/* Footer for Screen */}
      <footer className="mt-auto py-8 text-center text-gray-400 text-sm no-print">
         <p>© {new Date().getFullYear()} Auditoría Digital de Sitios Web. Creado por Consultoría E3.</p>
      </footer>
      
      {/* Footer for Print (Repeats on every page) */}
      <div className="print-footer">
        Auditoría Digital de Sitios Web
      </div>
    </div>
  );
}

export default App;
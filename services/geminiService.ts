import { GoogleGenAI, Type } from "@google/genai";
import { AuditConfig, TechnicalMetrics, AuditReport } from "../types";

export const generateAuditReport = async (
  config: AuditConfig,
  metrics: TechnicalMetrics
): Promise<AuditReport> => {
  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Falta la clave API");
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
      Actúa como un Auditor Web Senior Técnico.
      
      **OBJETIVO:**
      Realizar una auditoría técnica profunda de: "${config.url}" (Marca: "${config.brandName}").
      
      ${config.observations ? `**NOTAS DEL USUARIO:** "${config.observations}" (Úsalas para personalizar el análisis).` : ''}

      **REQUISITOS ESTRICTOS DE CONTENIDO:**
      1.  **TECH STACK**: Enumera SOLO las tecnologías que puedan ser comprobadas externamente mediante análisis de código fuente o headers (Frontend, CMS, CDNs, Librerías JS públicas, Analytics). NO incluyas tecnologías backend (como bases de datos internas o lenguajes de servidor no expuestos) a menos que dejen huella clara.
      2.  **60 PUNTOS DE CONTROL**: Debes generar EXACTAMENTE 6 secciones con 10 ítems CADA UNA. No resumas.
          - **Sección 1: SEO Técnico** (10 ítems: Meta tags, Robots.txt, Sitemap, Canonical, Hreflang, Estructura H1-H6, Alt Text, URL amigables, Schema Markup, Velocidad indexación).
          - **Sección 2: Rendimiento & Core Web Vitals** (10 ítems: LCP, CLS, FID/INP, TTFB, Compresión Gzip/Brotli, Caché, Optimización Imágenes, Minificación CSS/JS, Lazy Loading, CDN).
          - **Sección 3: Seguridad** (10 ítems: HTTPS/SSL, HSTS, X-Content-Type, CSP, Cookies Seguras, X-Frame-Options, Versión oculta, Puertos abiertos, Malware check, Mixed Content).
          - **Sección 4: Accesibilidad (a11y)** (10 ítems: Contraste color, Navegación teclado, ARIA roles, Etiquetas formulario, Focus indicators, Zoom text, HTML Lang, Estructura semántica, No-flashing, Alt text decorativo).
          - **Sección 5: UI/UX & Móvil** (10 ítems: Responsive design, Viewport tag, Tap targets (tamaño táctil), Tamaño fuente legible, Content shifting, Error 404 personalizado, Favicon, Breadcrumbs, Claridad navegación, Uso de espacio).
          - **Sección 6: Mejores Prácticas de Código** (10 ítems: Doctype HTML5, Charset UTF-8, No deprecated APIs, Console errors, HTTPS-only, Rel=noopener, Optimización fuentes, Estructura DOM, Code splitting, Clean code).

      3.  **REALISMO**: Usa Google Search para validar si el sitio usa WordPress, si tiene SSL, qué tecnologías utiliza realmente.

      Métricas base para calibrar (pero prioriza tus hallazgos): Rendimiento ${metrics.performance}, SEO ${metrics.seo}.

      Genera el JSON siguiendo este esquema:
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            websiteSummary: { type: Type.STRING },
            techStack: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Lista estricta de tecnologías detectadas públicamente y verificables (Ej: 'WordPress', 'React', 'Google Analytics', 'Cloudflare', 'jQuery'). No incluir suposiciones de backend ni tecnologías no expuestas."
            },
            businessMetrics: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  grade: { type: Type.STRING, enum: ["Excelente", "Bueno", "Regular", "Crítico"] },
                  description: { type: Type.STRING },
                  iconType: { type: Type.STRING, enum: ["visibility", "retention", "conversion", "trust"] }
                }
              }
            },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  items: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        action: { type: Type.STRING, description: "Nombre técnico del control (Ej: 'Configuración HSTS')" },
                        description: { type: Type.STRING, description: "Explicación didáctica de qué es" },
                        reason: { type: Type.STRING, description: "Hallazgo específico en esta web" },
                        verificationTool: { type: Type.STRING },
                        impact: { type: Type.STRING, enum: ["Alto", "Medio", "Bajo"] },
                        rating: { type: Type.STRING, enum: ["Bueno", "Regular", "Malo"] }
                      }
                    }
                  }
                }
              }
            },
            overallScore: { type: Type.NUMBER },
            conclusion: { type: Type.STRING },
            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        },
        tools: [{ googleSearch: {} }]
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Respuesta vacía de Gemini");

    const parsedData = JSON.parse(jsonText);
    
    return {
      websiteSummary: parsedData.websiteSummary || "Análisis completado.",
      techStack: parsedData.techStack || ["HTML5", "CSS3", "JavaScript"],
      businessMetrics: parsedData.businessMetrics || [],
      sections: parsedData.sections || [],
      overallScore: parsedData.overallScore || metrics.performance, 
      conclusion: parsedData.conclusion || "Se recomienda optimizar los puntos críticos.",
      suggestions: parsedData.suggestions || [],
      generatedAt: new Date().toLocaleDateString()
    };

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(`Error al generar el informe: ${error.message || "Inténtalo de nuevo."}`);
  }
};

export const simulateTechnicalAudit = async (url: string): Promise<TechnicalMetrics> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const seed = url.length; 
      const rand = (offset: number) => {
        const x = Math.sin(seed + offset) * 10000;
        return x - Math.floor(x);
      };

      const performance = Math.floor(rand(1) * 40) + 50; 
      const seo = Math.floor(rand(2) * 30) + 65; 
      const accessibility = Math.floor(rand(3) * 20) + 70; 
      const bestPractices = Math.floor(rand(4) * 20) + 75; 

      resolve({
        performance,
        seo,
        accessibility,
        bestPractices,
        details: {
          lcp: (rand(5) * 2.5 + 0.5).toFixed(1) + 's',
          cls: (rand(6) * 0.2).toFixed(3),
          fcp: (rand(7) * 1.5 + 0.5).toFixed(1) + 's',
          mobileFriendly: rand(8) > 0.2,
          https: true,
          metaTags: rand(9) > 0.3,
        }
      });
    }, 800); 
  });
};
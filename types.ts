export interface AuditConfig {
  url: string;
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  logoUrl?: string;
  errorScreenshots?: string[]; // Array of base64 strings for error evidence
  observations?: string; // New field for user observations
}

export interface TechnicalMetrics {
  performance: number; // 0-100
  seo: number; // 0-100
  accessibility: number; // 0-100
  bestPractices: number; // 0-100
  details: {
    lcp: string;
    cls: string;
    fcp: string;
    mobileFriendly: boolean;
    https: boolean;
    metaTags: boolean;
  };
}

export interface AuditItem {
  action: string;
  description: string; // The "What is this" (Accordion content)
  reason: string;      // The "Why this rating" (Column content)
  verificationTool: string; // "Plataforma de verificación"
  impact: 'Alto' | 'Medio' | 'Bajo';
  rating: 'Bueno' | 'Regular' | 'Malo';
}

export interface AuditSection {
  name: string;
  items: AuditItem[];
  score: number; // 0-100 for this section
}

export interface BusinessMetric {
  title: string;
  grade: 'Excelente' | 'Bueno' | 'Regular' | 'Crítico';
  description: string;
  iconType: 'visibility' | 'retention' | 'conversion' | 'trust';
}

export interface AuditReport {
  websiteSummary: string;
  techStack: string[]; // Restored: List of technologies detected
  businessMetrics: BusinessMetric[];
  sections: AuditSection[];
  overallScore: number;
  conclusion: string;
  suggestions: string[];
  generatedAt: string;
}

export interface AuditRecord {
  id: string;
  timestamp: number;
  config: AuditConfig;
  report: AuditReport;
}

export enum AppState {
  FORM,
  ANALYZING,
  REPORT,
  HISTORY
}
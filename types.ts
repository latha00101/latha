export interface CostBreakdownItem {
  category: string;
  current: number;
  optimized: number;
}

export interface CSPMetric {
  provider: 'AWS' | 'Azure' | 'GCP';
  estimatedCost: number;
  performanceScore: number; // 1-10 scale
  reliabilityScore: number; // 1-10 scale
  recommendedServices: string[];
  pros: string[];
  cons: string[];
}

export interface ArchitectureAnalysis {
  executiveSummary: string;
  technicalAnalysis: string;
  currentEstimatedCost: number;
  optimizedEstimatedCost: number;
  costBreakdown: CostBreakdownItem[];
  recommendations: string[];
  // New fields
  cspComparison: CSPMetric[];
  optimizedArchitectureDescription: string;
  migrationSteps: string[];
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
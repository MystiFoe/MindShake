
export enum MemoryCategory {
  STRATEGY = 'Strategy',
  PERSONAL = 'Personal',
  FINANCE = 'Finance',
  COMPLIANCE = 'Compliance',
  TECHNICAL = 'Technical',
  INTEL = 'Intel'
}

export type IngestionStatus = 'READY' | 'MASKING' | 'ANALYSIS' | 'EMBEDDING' | 'VAULTING' | 'ERROR';

export interface Entity {
  name: string;
  type: string;
  relevance: number;
}

export interface AuditTrail {
  event: string;
  timestamp: number;
  ip_masked: string;
}

export interface MemoryRecord {
  id: string;
  originalText: string;
  maskedText: string;
  title: string;
  summary: string;
  importance: number;
  category: MemoryCategory;
  entities: Entity[];
  imageUrl?: string;
  timestamp: number;
  privacyAlerts: string[];
  embedding?: number[];
  audit: AuditTrail[];
  systemPromptVersion: string;
}

export interface ProcessingResult {
  title: string;
  summary: string;
  importance: number;
  category: MemoryCategory;
  entities: Entity[];
  privacyRisks: string[];
}

export interface QueryResponse {
  answer: string;
  sources: MemoryRecord[];
  confidence: number;
  isThinking: boolean;
  thoughts?: string[];
}

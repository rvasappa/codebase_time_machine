export interface Repository {
  id: string;
  url: string;
  name: string;
  description?: string;
  defaultBranch: string;
  totalCommits: number;
  totalAuthors: number;
  analysisStatus: 'pending' | 'analyzing' | 'completed' | 'failed';
  analysisProgress: number;
  lastAnalyzed?: Date;
}

export interface GraphNode {
  id: string;
  label: string;
  type: 'commit' | 'file' | 'author' | 'pattern' | 'feature';
  properties: Record<string, any>;
}

export interface GraphEdge {
  source: string;
  target: string;
  type: string;
  properties?: Record<string, any>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface CommitInfo {
  hash: string;
  message: string;
  author_name: string;
  author_email: string;
  date: string;
  stats?: {
    insertions: number;
    deletions: number;
    files: number;
  };
  files?: FileChange[];
  diff?: string;
}

export interface FileChange {
  path: string;
  additions: number;
  deletions: number;
  changes: number;
  type: 'added' | 'deleted' | 'modified' | 'renamed';
}

export interface CommitAnalysis {
  intent: string;
  category: string;
  impact: string;
  patterns: string[];
  relatedFeatures: string[];
  technicalDebt?: string;
}

export interface Pattern {
  type: string;
  name: string;
  description: string;
  confidence: number;
  firstSeen?: string;
  examples?: string[];
}

export interface Insights {
  trends: string[];
  recommendations: string[];
  risks: string[];
}
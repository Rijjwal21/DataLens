
export interface DataColumn {
  name: string;
  type: 'numeric' | 'categorical' | 'date';
  summary: {
    min?: number;
    max?: number;
    mean?: number;
    median?: number;
    uniqueCount: number;
    missingCount: number;
    sampleValues: any[];
  };
}

export interface AnalysisAddition {
  id: string;
  type: 'insight' | 'chart';
  title: string;
  content: string;
  chartConfig?: {
    type: 'bar' | 'line' | 'scatter' | 'pie';
    xKey: string;
    yKey?: string;
  };
}

export interface FeatureEngineeringSuggestion {
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
}

export interface DataQualityIssue {
  column: string;
  issue: string;
  severity: 'high' | 'medium' | 'low';
  recommendation: string;
}

export interface AnalysisResult {
  overview: string;
  dataQualityScore: number; // 0-100
  dataQualityIssues: DataQualityIssue[];
  keyInsights: Array<{
    title: string;
    description: string;
    importance: 'high' | 'medium' | 'low';
  }>;
  recommendedCharts: Array<{
    type: 'bar' | 'line' | 'scatter' | 'pie';
    xKey: string;
    yKey?: string;
    title: string;
    description: string;
  }>;
  mlSuggestions: Array<{
    modelName: string;
    taskType: 'regression' | 'classification' | 'clustering';
    reasoning: string;
    features: string[];
    target: string;
  }>;
  featureEngineeringSuggestions: Array<FeatureEngineeringSuggestion>;
}

export interface Dataset {
  id: string;
  name: string;
  rows: Record<string, any>[];
  columns: DataColumn[];
  uploadedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

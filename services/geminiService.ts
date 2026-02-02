
import { GoogleGenAI, Type } from "@google/genai";
import { Dataset, AnalysisResult } from "../types";

// Always use process.env.API_KEY directly in the client initialization as per guidelines.
export const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDataset = async (dataset: Dataset): Promise<AnalysisResult> => {
  const ai = getAIClient();
  
  const columnSummaries = dataset.columns.map(col => ({
    name: col.name,
    type: col.type,
    uniqueCount: col.summary.uniqueCount,
    missingCount: col.summary.missingCount,
    mean: col.summary.mean,
    sample: col.summary.sampleValues
  }));

  const prompt = `
    Analyze this dataset summary and provide professional data science insights.
    Dataset Name: ${dataset.name}
    Total Rows: ${dataset.rows.length}
    Columns: ${JSON.stringify(columnSummaries)}
    
    Please provide:
    1. A high-level overview.
    2. A data quality score (0-100) and specific quality issues found (missing values, skewed data, potential outliers).
    3. Key insights about distributions, correlations, or anomalies.
    4. Recommended visualizations (type, keys, and why).
    5. Suggested ML models (task, features, target).
    6. Feature Engineering Suggestions (new features to create, transformations, etc.).
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overview: { type: Type.STRING },
          dataQualityScore: { type: Type.NUMBER },
          dataQualityIssues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                column: { type: Type.STRING },
                issue: { type: Type.STRING },
                severity: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                recommendation: { type: Type.STRING }
              },
              required: ['column', 'issue', 'severity', 'recommendation']
            }
          },
          keyInsights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                importance: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
              },
              required: ['title', 'description', 'importance']
            }
          },
          recommendedCharts: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ['bar', 'line', 'scatter', 'pie'] },
                xKey: { type: Type.STRING },
                yKey: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ['type', 'xKey', 'title']
            }
          },
          mlSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                modelName: { type: Type.STRING },
                taskType: { type: Type.STRING, enum: ['regression', 'classification', 'clustering'] },
                reasoning: { type: Type.STRING },
                features: { type: Type.ARRAY, items: { type: Type.STRING } },
                target: { type: Type.STRING }
              },
              required: ['modelName', 'taskType', 'reasoning']
            }
          },
          featureEngineeringSuggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
              },
              required: ['title', 'description', 'impact']
            }
          }
        },
        required: ['overview', 'dataQualityScore', 'dataQualityIssues', 'keyInsights', 'recommendedCharts', 'mlSuggestions', 'featureEngineeringSuggestions']
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text);
};

export const generateDetailedReport = async (dataset: Dataset, analysis: AnalysisResult): Promise<string> => {
  const ai = getAIClient();
  const prompt = `
    Generate an EXHAUSTIVELY detailed technical Data Science report for the dataset "${dataset.name}".
    
    Context:
    Records: ${dataset.rows.length}
    Columns: ${JSON.stringify(dataset.columns.map(c => ({ name: c.name, type: c.type, summary: c.summary })))}
    Data Quality Score: ${analysis.dataQualityScore}/100
    Quality Issues: ${JSON.stringify(analysis.dataQualityIssues)}
    Initial Insights: ${JSON.stringify(analysis.keyInsights)}
    ML Roadmap: ${JSON.stringify(analysis.mlSuggestions)}
    Feature Suggestions: ${JSON.stringify(analysis.featureEngineeringSuggestions)}
    
    REPORT STRUCTURE REQUIREMENTS (BE EXTREMELY VERBOSE AND TECHNICAL):
    1. Executive Summary: High-level business impact and primary discoveries.
    2. Data Quality & Profiling: Detailed audit of missingness, outliers, and inconsistencies.
    3. Feature Engineering & Quality Audit: Exhaustive breakdown of column distributions, skewness, kurtosis.
    4. Multivariate Analysis: Detailed correlation matrices and feature interactions.
    5. Machine Learning Architectures: Detailed breakdown of proposed models.
    6. Strategic Roadmap: Step-by-step business implementation guide.
    
    CRITICAL: 
    - Output MUST be beautifully formatted Markdown.
    - Provide deep analysis for EVERY column.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt
  });

  return response.text || "Report generation failed.";
};


import React, { useState } from 'react';
import { Dataset, AnalysisResult, AnalysisAddition, User } from './types';
import { parseCSV } from './services/dataProcessor';
import { analyzeDataset, generateDetailedReport } from './services/geminiService';
import ChartRenderer from './components/ChartRenderer';
import AIPage from './components/AIPage';
import ReportPage from './components/ReportPage';
import { 
  BarChart3, 
  Lightbulb, 
  BrainCircuit, 
  Loader2, 
  UploadCloud, 
  CheckCircle2, 
  Table,
  Database,
  FileText,
  ArrowRight,
  Sparkles,
  X,
  LayoutDashboard,
  MessageSquare,
  Zap,
  Cpu,
  Target,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [additions, setAdditions] = useState<AnalysisAddition[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detailedReport, setDetailedReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ai' | 'report'>('dashboard');

  const resetToUpload = () => {
    setDataset(null);
    setAnalysis(null);
    setAdditions([]);
    setDetailedReport(null);
    setError(null);
    setActiveTab('dashboard');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError(null);
    setAnalysis(null);

    try {
      const content = await file.text();
      const parsedData = parseCSV(content, file.name);
      const datasetObj: Dataset = {
        ...parsedData,
        id: Math.random().toString(36).substr(2, 9),
        uploadedAt: new Date().toISOString()
      };
      setDataset(datasetObj);
      const insights = await analyzeDataset(datasetObj);
      setAnalysis(insights);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to process dataset. Please ensure it's a valid CSV.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateFullReport = async () => {
    if (!dataset || !analysis) return;
    setIsGeneratingReport(true);
    try {
      const report = await generateDetailedReport(dataset, analysis);
      setDetailedReport(report);
      setActiveTab('report');
    } catch (err) {
      setError("Failed to generate full report.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const addAddition = (addition: AnalysisAddition) => {
    setAdditions(prev => [...prev, addition]);
    setActiveTab('dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={resetToUpload}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center transition-all group-hover:rotate-6 group-hover:scale-105 shadow-md shadow-blue-100">
              <BarChart3 className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tighter leading-none">DataLens</h1>
              <span className="text-[8px] font-black text-blue-600 tracking-[0.2em] uppercase">Intelligence</span>
            </div>
          </div>
          
          {dataset && (
            <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-full">
              {(['dashboard', 'ai', 'report'] as const).map((tab) => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black transition-all ${
                    activeTab === tab ? 'bg-white shadow-md text-blue-600' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab === 'dashboard' && <LayoutDashboard className="w-3.5 h-3.5" />}
                  {tab === 'ai' && <MessageSquare className="w-3.5 h-3.5" />}
                  {tab === 'report' && <FileText className="w-3.5 h-3.5" />}
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          )}

          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center border border-slate-200">
            <Database className="w-4 h-4 text-slate-400" />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8 relative">
        {!dataset ? (
          <div className="max-w-5xl mx-auto text-center pt-20">
             <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-5 py-2 rounded-full text-[10px] font-black mb-8 border border-blue-100 shadow-sm uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>Synchronized Neural Intelligence</span>
              </div>
              <h2 className="text-6xl md:text-8xl font-black text-slate-900 mb-8 leading-tight tracking-tighter">
                Audit your <br/> <span className="text-blue-600">data universe.</span>
              </h2>
              <p className="text-xl text-slate-500 max-w-xl mx-auto font-medium mb-12">
                Provide your dataset for automated neural decomposition and strategic business mapping.
              </p>
              
              <div className="max-w-xl mx-auto">
                <label className="block cursor-pointer bg-white border-2 border-dashed border-slate-300 rounded-[2.5rem] p-16 hover:border-blue-500 hover:bg-blue-50/30 transition-all duration-300 shadow-xl group">
                  <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} />
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-20 bg-slate-900 text-white rounded-2xl flex items-center justify-center mb-6 group-hover:-translate-y-2 transition-transform shadow-lg">
                      <UploadCloud className="w-10 h-10" />
                    </div>
                    <span className="text-2xl font-black text-slate-900 mb-2">Initialize Scan</span>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Drop CSV File Here</p>
                  </div>
                </label>
              </div>
          </div>
        ) : activeTab === 'ai' ? (
          <AIPage dataset={dataset} onAddAddition={addAddition} />
        ) : activeTab === 'report' ? (
          <ReportPage dataset={dataset} analysis={analysis!} additions={additions} detailedReport={detailedReport} />
        ) : (
          <div className="space-y-12 pb-20">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="p-5 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-100">
                  <Database className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tighter">{dataset.name}</h2>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                      <Table className="w-3 h-3" /> {dataset.rows.length.toLocaleString()} Records
                    </span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
                      <LayoutDashboard className="w-3 h-3" /> {dataset.columns.length} Dimensions
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={handleGenerateFullReport}
                disabled={isGeneratingReport || !analysis}
                className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
              >
                {isGeneratingReport ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Deep Audit
              </button>
            </div>

            {isProcessing ? (
              <div className="flex flex-col items-center justify-center py-40 gap-8">
                <div className="w-20 h-20 border-8 border-blue-50 border-t-blue-600 rounded-full animate-spin"></div>
                <div className="text-center">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">Decomposing Neural Patterns...</h3>
                </div>
              </div>
            ) : analysis && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <div className="lg:col-span-4 space-y-8">
                  <section className="bg-gradient-to-br from-blue-600 to-indigo-800 text-white p-8 rounded-[2rem] shadow-xl relative overflow-hidden group">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md">
                        <Lightbulb className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-xl font-black tracking-tight uppercase tracking-widest text-[10px]">Executive Dossier</h2>
                    </div>
                    <p className="text-blue-50 leading-relaxed font-medium text-lg italic">
                      "{analysis.overview}"
                    </p>
                  </section>

                  {/* Data Quality Assessment Section */}
                  <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-50">
                      <div className="flex items-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-emerald-600" />
                        <h2 className="text-lg font-black text-slate-900 tracking-tight">Quality Audit</h2>
                      </div>
                      <div className="text-center">
                        <span className={`text-2xl font-black ${analysis.dataQualityScore > 80 ? 'text-emerald-600' : analysis.dataQualityScore > 50 ? 'text-amber-500' : 'text-red-500'}`}>
                          {analysis.dataQualityScore}
                        </span>
                        <span className="text-[8px] font-black text-slate-400 block uppercase">Score</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {analysis.dataQualityIssues.map((issue, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className={`w-3.5 h-3.5 ${issue.severity === 'high' ? 'text-red-500' : 'text-amber-500'}`} />
                            <span className="text-[10px] font-black text-slate-800 truncate">{issue.column}</span>
                            <span className={`ml-auto text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                              issue.severity === 'high' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                            }`}>{issue.severity}</span>
                          </div>
                          <p className="text-[11px] font-bold text-slate-600 mb-2">{issue.issue}</p>
                          <div className="text-[9px] text-slate-400 italic">Rec: {issue.recommendation}</div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm h-fit">
                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
                      <Table className="w-6 h-6 text-blue-600" />
                      <h2 className="text-lg font-black text-slate-900 tracking-tight">Dimensions Scan</h2>
                    </div>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                      {dataset.columns.map((col, idx) => (
                        <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:shadow-md transition-all group">
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-black text-slate-800 text-sm truncate pr-2">{col.name}</span>
                            <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase ${
                              col.type === 'numeric' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {col.type}
                            </span>
                          </div>
                          <div className="flex gap-4">
                            <div className="text-[9px] font-black text-slate-400">UNIQ: {col.summary.uniqueCount}</div>
                            {col.type === 'numeric' && <div className="text-[9px] font-black text-slate-400">AVG: {col.summary.mean?.toFixed(1)}</div>}
                            <div className="text-[9px] font-black text-red-400">NA: {col.summary.missingCount}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                <div className="lg:col-span-8 space-y-12">
                   {additions.length > 0 && (
                    <div className="grid grid-cols-1 gap-8">
                      {additions.map((addition) => (
                        <div key={addition.id} className="relative group min-h-[550px]">
                          <button 
                            onClick={() => setAdditions(prev => prev.filter(a => a.id !== addition.id))}
                            className="absolute -top-3 -right-3 p-3 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all z-10 shadow-lg hover:scale-110 active:scale-95"
                          >
                            <X className="w-5 h-5" />
                          </button>
                          {addition.type === 'chart' && addition.chartConfig ? (
                            <ChartRenderer 
                              type={addition.chartConfig.type}
                              data={dataset.rows}
                              xKey={addition.chartConfig.xKey}
                              yKey={addition.chartConfig.yKey}
                              title={addition.title}
                            />
                          ) : (
                            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm h-full overflow-hidden">
                              <h4 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-4">
                                <Sparkles className="w-6 h-6 text-indigo-500" />
                                {addition.title}
                              </h4>
                              <p className="text-lg font-medium text-slate-600 leading-relaxed overflow-y-auto max-h-[400px] custom-scrollbar pr-4 italic">
                                "{addition.content}"
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="space-y-8">
                    <div className="flex items-center gap-3">
                      <h2 className="text-2xl font-black text-slate-900 tracking-tighter leading-none flex items-center gap-3">
                        <Cpu className="w-7 h-7 text-blue-600" /> ML Recommendations
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {analysis.mlSuggestions.map((ml, idx) => (
                        <div key={idx} className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-md transition-all">
                          <div className="flex items-center justify-between mb-6">
                            <h4 className="text-lg font-black text-slate-900">{ml.modelName}</h4>
                            <span className="text-[9px] font-black px-3 py-1 rounded-full bg-blue-50 text-blue-600 uppercase tracking-widest">{ml.taskType}</span>
                          </div>
                          <p className="text-xs font-medium text-slate-500 mb-6 leading-relaxed line-clamp-3" title={ml.reasoning}>
                            {ml.reasoning}
                          </p>
                          <div className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                              {ml.features.slice(0, 4).map((f, i) => (
                                <span key={i} className="text-[8px] font-black px-2 py-1 bg-slate-100 text-slate-400 rounded-lg">{f}</span>
                              ))}
                              {ml.features.length > 4 && <span className="text-[8px] font-black px-2 py-1 bg-slate-100 text-slate-400 rounded-lg">+{ml.features.length - 4}</span>}
                            </div>
                            <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                              <Target className="w-3 h-3 text-red-500" />
                              <span className="text-[9px] font-black text-slate-900 uppercase">Target: {ml.target}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="flex items-center gap-3">
                      <h2 className="text-2xl font-black text-slate-900 tracking-tighter leading-none flex items-center gap-3">
                        <Zap className="w-7 h-7 text-amber-500" /> Feature Engineering
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      {analysis.featureEngineeringSuggestions.map((sug, idx) => (
                        <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-6 hover:border-amber-200 transition-all">
                          <div className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                            sug.impact === 'high' ? 'bg-amber-100 text-amber-600' : 'bg-blue-50 text-blue-500'
                          }`}>
                            <Zap className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <h4 className="font-black text-slate-900 text-sm">{sug.title}</h4>
                              <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                                sug.impact === 'high' ? 'bg-red-50 text-red-500' : 'bg-slate-50 text-slate-400'
                              }`}>Impact: {sug.impact}</span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed">{sug.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Intelligence Graphics Section - Updated to single column grid */}
                  <div className="space-y-12">
                    <div className="flex items-center gap-3">
                      <h2 className="text-3xl font-black text-slate-900 tracking-tighter leading-none flex items-center gap-3">
                        <BarChart3 className="w-8 h-8 text-indigo-600" /> Intelligence Graphics
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 gap-12">
                      {analysis.recommendedCharts.map((chart, idx) => (
                        <div key={idx} className="flex flex-col gap-6">
                          <div className="w-full">
                            <ChartRenderer 
                              type={chart.type}
                              data={dataset.rows}
                              xKey={chart.xKey}
                              yKey={chart.yKey}
                              title={chart.title}
                            />
                          </div>
                          <div className="p-8 bg-white border border-slate-100 rounded-[2rem] shadow-sm transition-all flex items-start gap-6 group hover:border-blue-200">
                            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
                               <ArrowRight className="w-7 h-7 text-blue-600" />
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Business Interpretation</span>
                              <p className="text-base text-slate-700 font-bold leading-relaxed italic">"{chart.description}"</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}
      </main>

      {dataset && activeTab !== 'ai' && (
        <button 
          onClick={() => setActiveTab('ai')}
          className="fixed bottom-8 right-8 z-40 bg-blue-600 text-white p-5 rounded-2xl shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-3 group border-4 border-white/20"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="font-black text-sm">Neural Explorer</span>
        </button>
      )}
    </div>
  );
};

export default App;

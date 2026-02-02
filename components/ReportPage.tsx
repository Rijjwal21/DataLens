
import React, { useMemo } from 'react';
import { Dataset, AnalysisResult, AnalysisAddition } from '../types';
import ChartRenderer from './ChartRenderer';
// Fix: Added MessageSquare to the import list from lucide-react
import { FileDown, FileText, CheckCircle, BrainCircuit, Table, Layout, Sparkles, TrendingUp, Info, ChevronRight, MessageSquare } from 'lucide-react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import fileSaver from 'file-saver';
import { marked } from 'marked';

interface ReportPageProps {
  dataset: Dataset;
  analysis: AnalysisResult;
  additions: AnalysisAddition[];
  detailedReport: string | null;
}

const ReportPage: React.FC<ReportPageProps> = ({ dataset, analysis, additions, detailedReport }) => {
  const downloadDocx = async () => {
    try {
      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            new Paragraph({
              text: "DATALENS: STRATEGIC INTELLIGENCE REPORT",
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({ text: `Target Asset: ${dataset.name}`, bold: true, size: 28 }),
                new TextRun({ text: `\nDeployment Timestamp: ${new Date().toLocaleString()}`, italics: true, size: 24 }),
              ],
              spacing: { after: 400 },
            }),
            
            new Paragraph({ text: "1. EXECUTIVE OVERVIEW", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 200 } }),
            new Paragraph({ text: analysis.overview, spacing: { after: 200 } }),
            
            new Paragraph({ text: "2. CRITICAL INSIGHTS", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 200 } }),
            ...analysis.keyInsights.flatMap(insight => [
              new Paragraph({
                children: [new TextRun({ text: insight.title, bold: true, color: "2563EB" })],
                spacing: { before: 100 }
              }),
              new Paragraph({ text: insight.description, bullet: { level: 0 } })
            ]),

            new Paragraph({ text: "3. NEURAL ARCHITECTURE & ML ROADMAP", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 200 } }),
            ...analysis.mlSuggestions.flatMap(ml => [
              new Paragraph({
                children: [new TextRun({ text: `${ml.modelName} (${ml.taskType.toUpperCase()})`, bold: true })],
                spacing: { before: 100 }
              }),
              new Paragraph({ text: `Reasoning: ${ml.reasoning}`, bullet: { level: 0 } }),
              new Paragraph({ text: `Feature Set: ${ml.features.join(", ")}`, bullet: { level: 0 } })
            ]),

            ...(detailedReport ? [
              new Paragraph({ text: "4. TECHNICAL AUDIT & FEATURE ANALYSIS", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 200 } }),
              new Paragraph({ text: detailedReport.replace(/[#*]/g, '') }) 
            ] : [])
          ],
        }],
      });

      const blob = await Packer.toBlob(doc);
      const saveAs = (fileSaver as any).saveAs || fileSaver;
      if (typeof saveAs === 'function') {
        saveAs(blob, `${dataset.name}_Strategic_Report.docx`);
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${dataset.name}_Strategic_Report.docx`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Failed to generate DOCX:", err);
    }
  };

  const htmlAuditReport = useMemo(() => {
    if (!detailedReport) return null;
    return { __html: marked.parse(detailedReport) };
  }, [detailedReport]);

  const reportCharts = useMemo(() => {
    const base = analysis.recommendedCharts.map(c => ({...c, id: `base-${Math.random()}`}));
    const extra = additions.filter(a => a.type === 'chart').map(a => ({
      type: a.chartConfig!.type,
      xKey: a.chartConfig!.xKey,
      yKey: a.chartConfig!.yKey,
      title: a.title,
      description: a.content,
      id: a.id
    }));
    return [...base, ...extra];
  }, [analysis, additions]);

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">
      {/* Report Hero Section */}
      <div className="bg-slate-900 p-8 md:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden text-white flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full"></div>
        <div className="relative z-10 flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <FileText className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-blue-500/20 text-blue-400 text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border border-blue-500/30">Official Intelligence</span>
              <span className="text-slate-500 text-[9px] font-black uppercase tracking-widest">{new Date().toLocaleDateString()}</span>
            </div>
            <h2 className="text-4xl font-black tracking-tighter">{dataset.name} Dossier</h2>
          </div>
        </div>
        <button
          onClick={downloadDocx}
          className="relative z-10 bg-white text-slate-900 px-8 py-4 rounded-2xl font-black text-sm flex items-center gap-2 hover:bg-blue-50 transition-all shadow-xl active:scale-95"
        >
          <FileDown className="w-4 h-4" />
          Export Strategic .docx
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar: Highlights & Metadata */}
        <div className="lg:col-span-4 space-y-8">
          <section className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Layout className="w-4 h-4 text-blue-600" />
              Executive Perspective
            </h3>
            <p className="text-slate-600 leading-relaxed font-bold text-sm italic border-l-4 border-blue-600 pl-4 py-1">
              {analysis.overview}
            </p>
          </section>

          <section className="bg-blue-600 p-8 rounded-[2rem] shadow-xl text-white">
            <h3 className="text-xs font-black uppercase tracking-widest mb-8 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Primary Discoveries
            </h3>
            <div className="space-y-6">
              {analysis.keyInsights.map((insight, i) => (
                <div key={i} className="group cursor-default">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-300"></div>
                    <h4 className="font-black text-sm">{insight.title}</h4>
                  </div>
                  <p className="text-xs font-medium text-blue-50/80 leading-relaxed ml-3.5">
                    {insight.description}
                  </p>
                  <div className="mt-2 ml-3.5 opacity-0 group-hover:opacity-100 transition-opacity">
                     <span className="text-[8px] font-black uppercase bg-white/10 px-2 py-0.5 rounded-full tracking-widest">Priority: {insight.importance}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-slate-50 p-8 rounded-[2rem] border border-slate-200">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-blue-600" />
              Inferred ML Roadmap
            </h3>
            <div className="space-y-4">
              {analysis.mlSuggestions.map((ml, i) => (
                <div key={i} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
                   <div className="flex justify-between items-center mb-2">
                      <h4 className="font-black text-xs text-slate-900">{ml.modelName}</h4>
                      <span className="text-[8px] font-black px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 uppercase">{ml.taskType}</span>
                   </div>
                   <p className="text-[10px] text-slate-500 leading-relaxed font-bold">{ml.reasoning}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Main Content Area: Visualizations and Deep Audit */}
        <div className="lg:col-span-8 space-y-12">
          {/* Integrated Charts in Report - Changed to single column stack */}
          <div className="space-y-10">
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter flex items-center gap-3 px-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              Evidence Visualizations
            </h3>
            <div className="grid grid-cols-1 gap-12">
              {reportCharts.slice(0, 5).map((chart) => (
                <div key={chart.id} className="w-full">
                  <ChartRenderer 
                    type={chart.type}
                    data={dataset.rows}
                    xKey={chart.xKey}
                    yKey={chart.yKey}
                    title={chart.title}
                  />
                  <div className="mt-4 px-8 py-4 bg-slate-50 border-l-4 border-blue-600 rounded-r-2xl">
                    <p className="text-xs text-slate-500 font-black uppercase tracking-widest mb-1">Visualization Analyst Context</p>
                    <p className="text-sm font-bold text-slate-700 leading-relaxed italic">"{chart.description}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Markdown Audit */}
          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl p-10 md:p-16">
            <div className="flex items-center justify-between mb-10 pb-6 border-b border-slate-100">
               <div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tighter">Technical Analysis</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Full Detailed Data Audit</p>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl">
                 <Table className="w-6 h-6 text-slate-400" />
               </div>
            </div>

            {detailedReport ? (
              <div 
                className="prose prose-slate prose-lg max-w-none prose-headings:tracking-tighter prose-headings:font-black prose-p:text-slate-600 prose-li:text-slate-600"
                dangerouslySetInnerHTML={htmlAuditReport!}
              />
            ) : (
              <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                 <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                   <Info className="w-8 h-8 text-slate-300" />
                 </div>
                 <p className="text-slate-400 font-bold tracking-tight">Technical Deep Audit hasn't been generated yet.</p>
                 <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest">Click "Deep Audit" in Analysis tab to populate this section.</p>
              </div>
            )}

            {/* Injected Chat Insights */}
            {additions.filter(a => a.type === 'insight').length > 0 && (
              <div className="mt-16 pt-12 border-t border-slate-100">
                 <h4 className="text-xl font-black text-slate-900 mb-8 flex items-center gap-3">
                   <MessageSquare className="w-6 h-6 text-blue-600" />
                   Explorer Injections
                 </h4>
                 <div className="grid grid-cols-1 gap-6">
                   {additions.filter(a => a.type === 'insight').map((addition) => (
                     <div key={addition.id} className="p-8 bg-blue-50/30 rounded-3xl border border-blue-100 group hover:border-blue-400 transition-all">
                        <h5 className="font-black text-blue-900 text-lg mb-2 flex items-center gap-2">
                           <ChevronRight className="w-4 h-4 text-blue-400" />
                           {addition.title}
                        </h5>
                        <p className="text-sm font-medium text-slate-600 leading-relaxed pl-6">
                          {addition.content}
                        </p>
                     </div>
                   ))}
                 </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;

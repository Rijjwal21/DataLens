
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, ScatterChart, Scatter, PieChart, Pie, Cell
} from 'recharts';

interface ChartRendererProps {
  type: 'bar' | 'line' | 'scatter' | 'pie';
  data: any[];
  xKey: string;
  yKey?: string;
  title: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#f43f5e'];

const ChartRenderer: React.FC<ChartRendererProps> = ({ type, data, xKey, yKey, title }) => {
  const chartData = React.useMemo(() => {
    if (type === 'pie' || (type === 'bar' && !yKey)) {
      const counts: Record<string, number> = {};
      data.forEach(item => {
        const val = String(item[xKey] || 'N/A');
        counts[val] = (counts[val] || 0) + 1;
      });
      
      let sorted = Object.entries(counts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

      // Show top 15 categories, group the rest
      if (sorted.length > 15) {
        const top = sorted.slice(0, 14);
        const others = sorted.slice(14).reduce((acc, curr) => acc + curr.value, 0);
        return [...top, { name: 'Others', value: others }];
      }
      return sorted;
    }
    
    // For line/bar/scatter with time or many categories, sample to ~60 points for legibility
    if (data.length > 60) {
      const step = Math.ceil(data.length / 60);
      return data.filter((_, i) => i % step === 0).slice(0, 60);
    }
    return data;
  }, [data, xKey, type, yKey]);

  const renderChart = () => {
    const commonXAxisProps = {
      dataKey: yKey ? xKey : "name",
      fontSize: 10,
      tick: { fill: '#64748b', fontWeight: 500 },
      angle: -90,
      textAnchor: "end" as const,
      height: 120, 
      // Changed interval to 'preserveStartEnd' to automatically hide overlapping labels
      // while ensuring the start and end of the axis are always marked.
      interval: 'preserveStartEnd' as const,
      tickMargin: 15, // Pushes labels further down from the axis line
    };

    switch (type) {
      case 'bar':
        return (
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 30, bottom: 120 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis {...commonXAxisProps} />
            <YAxis fontSize={11} tick={{ fill: '#475569' }} width={60} axisLine={false} tickLine={false} />
            <Tooltip 
              cursor={{fill: '#f8fafc'}}
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '13px' }} 
            />
            <Bar dataKey={yKey || "value"} fill="#3b82f6" radius={[6, 6, 0, 0]} />
          </BarChart>
        );
      case 'line':
        return (
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 30, bottom: 120 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis {...commonXAxisProps} dataKey={xKey} />
            <YAxis fontSize={11} tick={{ fill: '#475569' }} width={60} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '13px' }} />
            <Line type="monotone" dataKey={yKey || "value"} stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
          </LineChart>
        );
      case 'scatter':
        return (
          <ScatterChart margin={{ top: 20, right: 30, left: 30, bottom: 120 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis type="number" dataKey={xKey} name={xKey} fontSize={11} tick={{ fill: '#475569' }} tickMargin={10} />
            <YAxis type="number" dataKey={yKey} name={yKey} fontSize={11} tick={{ fill: '#475569' }} width={60} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name={`${xKey} vs ${yKey}`} data={chartData} fill="#3b82f6" fillOpacity={0.7} />
          </ScatterChart>
        );
      case 'pie':
        const total = chartData.reduce((acc, curr) => acc + curr.value, 0);
        return (
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="45%"
              innerRadius={80}
              outerRadius={140}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => [`${value} (${((value / total) * 100).toFixed(0)}%)`, 'Value']} />
            <Legend verticalAlign="bottom" height={80} wrapperStyle={{ fontSize: '12px', paddingTop: '30px' }} />
          </PieChart>
        );
      default:
        return null;
    }
  };

  return (
    <div className="group/chart relative h-full transition-all duration-500 ease-in-out hover:z-20">
      <div className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm flex flex-col h-full min-h-[650px] transition-all duration-500 ease-in-out group-hover/chart:shadow-2xl group-hover/chart:scale-[1.01] group-hover/chart:-translate-y-2">
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-2.5 h-10 bg-blue-600 rounded-full" />
            <h4 className="text-xl font-black text-slate-900 tracking-tight uppercase tracking-wider">{title}</h4>
          </div>
          <div className="flex items-center gap-3 px-5 py-2.5 bg-blue-50 rounded-2xl opacity-0 group-hover/chart:opacity-100 transition-opacity">
            <span className="text-blue-600 font-black text-xs tracking-widest uppercase">High Fidelity Render</span>
          </div>
        </div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart() || <div />}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ChartRenderer;

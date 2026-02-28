
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { LabMarker } from '../types';
import { Button } from './Button';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

export const LabTrackerView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [markers, setMarkers] = useState<LabMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [value, setValue] = useState<number | ''>('');
  const [unit, setUnit] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<LabMarker['category']>('blood');

  const userId = localStorage.getItem('medsage_user_id') || '';

  const fetchData = async () => {
    const data = await api.getLabMarkers(userId);
    setMarkers(data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAdd = async () => {
    if (!name || value === '' || !unit) return;
    await api.addLabMarker(userId, { name, value: Number(value), unit, date, category });
    setName('');
    setValue('');
    setUnit('');
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this marker record?")) {
      await api.deleteLabMarker(userId, id);
      fetchData();
    }
  };

  // Fix: Explicitly type groupedMarkers to avoid unknown issues during mapping
  const groupedMarkers = markers.reduce((acc, m) => {
    if (!acc[m.name]) acc[m.name] = [];
    acc[m.name].push(m);
    return acc;
  }, {} as Record<string, LabMarker[]>);

  if (loading) return null;

  return (
    <Layout activeTab="labs" onNavigate={onNavigate} onLogout={onLogout} title="Bio-Markers">
      <div className="max-w-6xl mx-auto space-y-10 pb-24 animate-in fade-in duration-500">
        
        <div className="happy-card p-10 bg-white border-black/5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-10">
           <div className="space-y-4">
              <h3 className="text-3xl font-display font-bold text-slate-900">Lab Result Tracker</h3>
              <p className="text-slate-500 font-medium max-w-sm">Track your blood test results over time to see how your health protocols are working.</p>
           </div>
           <div className="w-full md:w-auto">
             <Button onClick={() => onNavigate('documents')} variant="outline" className="w-full">Upload New Report</Button>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <section className="lg:col-span-1 space-y-6">
              <h4 className="text-xl font-display font-bold text-slate-800 px-4">Log Result</h4>
              <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm space-y-5">
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Marker Name</label>
                    <input className="w-full p-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-emerald-200 outline-none" placeholder="e.g. Vitamin D, Glucose" value={name} onChange={e => setName(e.target.value)} />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-400 uppercase ml-1">Value</label>
                       <input type="number" className="w-full p-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-emerald-200 outline-none" value={value} onChange={e => setValue(e.target.value === '' ? '' : Number(e.target.value))} />
                    </div>
                    <div className="space-y-2">
                       <label className="text-xs font-bold text-slate-400 uppercase ml-1">Unit</label>
                       <input className="w-full p-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-emerald-200 outline-none" placeholder="ng/mL" value={unit} onChange={e => setUnit(e.target.value)} />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase ml-1">Date</label>
                    <input type="date" className="w-full p-4 bg-slate-50 rounded-2xl font-bold border-2 border-transparent focus:border-emerald-200 outline-none" value={date} onChange={e => setDate(e.target.value)} />
                 </div>
                 <Button onClick={handleAdd} className="w-full py-4 rounded-2xl">Save Result</Button>
              </div>
           </section>

           <section className="lg:col-span-2 space-y-6">
              <h4 className="text-xl font-display font-bold text-slate-800 px-4">Analysis & Trends</h4>
              <div className="space-y-8">
                 {/* Fix: Explicitly type data during Object.entries mapping */}
                 {(Object.entries(groupedMarkers) as [string, LabMarker[]][]).map(([markerName, data]) => (
                   <div key={markerName} className="bg-white p-8 rounded-[48px] border border-slate-100 shadow-sm">
                      <div className="flex justify-between items-center mb-8">
                         <div>
                            <h5 className="text-2xl font-black text-slate-900">{markerName}</h5>
                            <p className="text-xs font-bold text-slate-400 uppercase">Unit: {data[0].unit}</p>
                         </div>
                         <div className="text-right">
                            <p className="text-3xl font-black text-emerald-600">{data[data.length-1].value}</p>
                            <p className="text-[10px] font-black text-slate-300 uppercase">Latest Result</p>
                         </div>
                      </div>
                      <div className="h-[250px] w-full">
                         <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={[...data].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())}>
                               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                               <XAxis dataKey="date" tick={{fontSize: 10, fontWeight: 700}} tickFormatter={(str) => new Date(str).toLocaleDateString([], {month: 'short', day: 'numeric'})} axisLine={false} tickLine={false} dy={10} />
                               <YAxis tick={{fontSize: 10, fontWeight: 700}} axisLine={false} tickLine={false} dx={-10} />
                               <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)'}} />
                               <Line type="monotone" dataKey="value" stroke="#10b981" strokeWidth={4} dot={{r: 6, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8}} />
                            </LineChart>
                         </ResponsiveContainer>
                      </div>
                      <div className="mt-8 pt-6 border-t border-slate-50 flex gap-2 flex-wrap">
                         {data.map(m => (
                           <div key={m.id} className="px-4 py-2 bg-slate-50 rounded-xl flex items-center gap-3 text-xs font-bold text-slate-500">
                              <span>{new Date(m.date).toLocaleDateString()} // {m.value}</span>
                              <button onClick={() => handleDelete(m.id)} className="text-slate-300 hover:text-red-500">×</button>
                           </div>
                         ))}
                      </div>
                   </div>
                 ))}
                 {!markers.length && (
                   <div className="py-24 bg-white rounded-[48px] border-2 border-dashed border-slate-100 text-center">
                      <p className="text-slate-400 font-bold">No markers logged yet.</p>
                   </div>
                 )}
              </div>
           </section>
        </div>
      </div>
    </Layout>
  );
};

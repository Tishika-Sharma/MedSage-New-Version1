
import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Appointment } from '../types';

export const AppointmentView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    const fetch = async () => {
      const userId = localStorage.getItem('medsage_user_id') || '';
      const data = await api.getAppointments(userId);
      setAppts(data);
      setLoading(false);
    };
    fetch();
  }, []);

  const addAppt = async () => {
    if (!doctor.trim() || !date) return;
    const userId = localStorage.getItem('medsage_user_id') || '';
    await api.addAppointment(userId, { doctor, date, time: '10:00 AM', purpose: 'Checkup' });
    const data = await api.getAppointments(userId);
    setAppts(data);
    setDoctor('');
    setDate('');
  };

  if (loading) return null;

  return (
    <Layout activeTab="appointments" onNavigate={onNavigate} onLogout={onLogout} title="Doctor Visits">
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
        <div className="bg-slate-800 rounded-[40px] p-10 text-white shadow-xl flex items-center gap-8">
          <span className="text-7xl">🏥</span>
          <div>
            <h3 className="text-3xl font-black mb-2">Doctor Visits</h3>
            <p className="text-slate-400 font-medium">Keep your health schedule organized and stress-free.</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-4">
          <h4 className="font-black text-slate-800">Schedule New Visit</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input className="p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white transition-all text-sm" placeholder="Doctor's Name" value={doctor} onChange={e => setDoctor(e.target.value)} />
            <input type="date" className="p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:bg-white transition-all text-sm" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <button onClick={addAppt} className="w-full py-4 bg-slate-800 text-white rounded-2xl font-black shadow-lg">Save Appointment</button>
        </div>

        <div className="space-y-4">
          <h4 className="font-bold text-slate-800 px-2">Upcoming Visits</h4>
          {appts.map((a, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-6">
              <div className="flex flex-col items-center justify-center bg-emerald-50 text-emerald-600 p-4 rounded-2xl min-w-[80px]">
                <span className="text-[10px] font-black uppercase">{new Date(a.date).toLocaleString('default', { month: 'short' })}</span>
                <span className="text-2xl font-black">{new Date(a.date).getDate()}</span>
              </div>
              <div className="flex-1">
                <h5 className="font-black text-slate-800">{a.doctor}</h5>
                <p className="text-xs text-slate-500 font-medium">General Checkup • {a.time}</p>
              </div>
            </div>
          ))}
          {!appts.length && <p className="text-center py-12 text-slate-400 font-medium">No visits scheduled.</p>}
        </div>
      </div>
    </Layout>
  );
};

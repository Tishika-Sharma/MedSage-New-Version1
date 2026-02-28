import React, { useState, useEffect, useRef } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { HealthDocument } from '../types';
import { Button } from './Button';

export const DocumentView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [docs, setDocs] = useState<HealthDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fetchDocs = async () => {
    const userId = localStorage.getItem('medsage_user_id') || '';
    const data = await api.getDocuments(userId);
    setDocs(data);
    setLoading(false);
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const userId = localStorage.getItem('medsage_user_id') || '';

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      await api.uploadDocument(userId, file, base64);
      setIsUploading(false);
      fetchDocs();
    };
    reader.readAsDataURL(file);
  };

  const startScan = async () => {
    setPermissionError(null);
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      setIsScanning(false);
      setPermissionError("Camera access denied. Please enable your camera to scan physical records.");
    }
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        processScan(base64);
      }
    }
  };

  const processScan = async (base64: string) => {
    setIsScanning(false);
    setIsUploading(true);
    const userId = localStorage.getItem('medsage_user_id') || '';
    const mockFile = {
      name: `Scan_${new Date().getTime()}.jpg`,
      type: 'image/jpeg',
      size: Math.round(base64.length * 0.75)
    };
    await api.uploadDocument(userId, mockFile, base64);
    setIsUploading(false);
    fetchDocs();
  };

  const cancelScan = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsScanning(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Remove this document from your records?")) {
      const userId = localStorage.getItem('medsage_user_id') || '';
      await api.deleteDocument(userId, id);
      fetchDocs();
    }
  };

  return (
    <Layout activeTab="documents" onNavigate={onNavigate} onLogout={onLogout} title="My Papers">
      <div className="max-w-6xl mx-auto space-y-12 pb-40 animate-in fade-in duration-700">
        
        {/* Module Header */}
        <div className="glass-card p-12 flex flex-col lg:flex-row items-center justify-between gap-12 border-none shadow-xl bg-white">
           <div className="flex items-center gap-10 text-center lg:text-left">
              <div className="w-24 h-24 bg-emerald-50 rounded-[32px] flex items-center justify-center text-5xl shadow-inner border border-emerald-100/50">📂</div>
              <div className="space-y-2">
                 <h3 className="text-4xl font-display font-black text-slate-900 tracking-tight">My Medical Papers</h3>
                 <p className="text-xl text-slate-500 font-medium max-w-lg">
                   Store your doctor notes and test results here. Luna uses them to give you better advice.
                 </p>
                 {permissionError && (
                   <div className="p-4 bg-rose-50 border-l-4 border-rose-500 rounded-r-2xl text-sm font-bold text-rose-600 animate-in slide-in-from-left-4">
                     {permissionError}
                   </div>
                 )}
              </div>
           </div>
           <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} accept="image/*,.pdf" />
              <Button onClick={startScan} variant="outline" className="px-10 py-5 rounded-[28px] border-2 shadow-sm">
                 Scan with Camera
              </Button>
              <Button onClick={() => fileInputRef.current?.click()} isLoading={isUploading} className="px-10 py-5 rounded-[28px] shadow-2xl">
                Upload a File
              </Button>
           </div>
        </div>

        {isScanning && (
          <div className="fixed inset-0 z-[500] bg-slate-950/98 flex flex-col items-center justify-center p-8 backdrop-blur-3xl animate-in fade-in duration-500">
             <div className="relative w-full max-w-2xl bg-slate-900 rounded-[56px] overflow-hidden shadow-2xl border-4 border-emerald-500/20">
                <video ref={videoRef} className="w-full aspect-[4/5] object-cover" autoPlay playsInline muted />
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute inset-0 flex items-center justify-center p-12">
                  <div className="w-full h-full border-2 border-dashed border-white/20 rounded-3xl relative">
                     <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-emerald-500 rounded-tl-xl"></div>
                     <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-emerald-500 rounded-tr-xl"></div>
                     <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-emerald-500 rounded-bl-xl"></div>
                     <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-emerald-500 rounded-br-xl"></div>
                  </div>
                </div>

                <div className="absolute bottom-10 left-0 right-0 flex items-center justify-center gap-10">
                   <button onClick={cancelScan} className="w-16 h-16 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-all">×</button>
                   <button onClick={captureFrame} className="w-24 h-24 rounded-full bg-white flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all border-[10px] border-emerald-500/10">
                      <div className="w-12 h-12 rounded-full bg-emerald-500"></div>
                   </button>
                </div>
             </div>
             <p className="mt-8 text-white font-black uppercase tracking-[0.6em] text-sm animate-pulse">Get ready to scan...</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {docs.map(doc => (
             <div key={doc.id} className="glass-card flex flex-col p-10 hover:border-emerald-500/30 group bg-white shadow-lg border-none transition-all duration-300">
                <div className="flex justify-between items-start mb-8">
                   <div className="w-16 h-16 bg-slate-50 rounded-[24px] flex items-center justify-center text-3xl shadow-inner border border-slate-100 group-hover:scale-110 transition-all">
                      {doc.type.includes('pdf') ? '📄' : '📷'}
                   </div>
                   <button onClick={() => handleDelete(doc.id)} className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all rounded-xl" title="Delete">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                   </button>
                </div>
                
                <div className="flex-1 space-y-2">
                   <h4 className="text-xl font-bold text-slate-800 line-clamp-1 leading-tight">{doc.name}</h4>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(doc.uploadDate).toLocaleDateString()}</p>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-50">
                   <button 
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = doc.data;
                      link.download = doc.name;
                      link.click();
                    }}
                    className="w-full py-4 bg-slate-900 text-white rounded-[20px] text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all"
                   >
                     Download File
                   </button>
                </div>
             </div>
           ))}

           {!docs.length && !isUploading && (
             <div className="col-span-full py-32 text-center bg-white/50 rounded-[64px] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center space-y-8 group transition-all hover:border-emerald-200">
                <span className="text-8xl grayscale opacity-10 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000">📑</span>
                <div className="space-y-2">
                   <p className="text-slate-900 font-black text-2xl tracking-tight">No records yet.</p>
                   <p className="text-slate-400 text-lg font-medium max-w-sm mx-auto">
                     Add your health papers so Luna can give you personalized tips based on your results.
                   </p>
                </div>
                <Button onClick={() => fileInputRef.current?.click()} className="px-12 py-5 rounded-[28px] shadow-2xl">Add Your First Paper</Button>
             </div>
           )}
           
           {isUploading && (
             <div className="p-12 glass-card border-emerald-500 flex flex-col items-center justify-center space-y-8 animate-in fade-in duration-500 min-h-[400px] bg-white shadow-2xl">
                <div className="relative w-20 h-20">
                   <div className="absolute inset-0 border-[8px] border-emerald-500/10 rounded-full"></div>
                   <div className="absolute inset-0 border-[8px] border-t-emerald-500 rounded-full animate-spin"></div>
                </div>
                <div className="text-center">
                   <p className="text-sm font-black text-emerald-600 uppercase tracking-widest">Uploading...</p>
                   <p className="text-slate-400 font-bold mt-2">Just a quick moment!</p>
                </div>
             </div>
           )}
        </div>
      </div>
    </Layout>
  );
};
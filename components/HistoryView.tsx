
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './Layout';
import { api } from '../services/api';
import { Conversation } from '../types';
// Fix: Import the Logo component
import { Logo } from './Logo';

export const HistoryView: React.FC<{ onNavigate: (p: any) => void; onLogout: () => void }> = ({ onNavigate, onLogout }) => {
  const [history, setHistory] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'relevance'>('recent');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    const fetchHistory = async () => {
      const userId = localStorage.getItem('medsage_user_id') || '';
      const data = await api.getHistory(userId);
      setHistory(data);
      setLoading(false);
    };
    fetchHistory();
  }, []);

  // Filter and sort conversations
  const filteredHistory = useMemo(() => {
    let filtered = history.filter(item => {
      const matchesSearch = item.query.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.response.toLowerCase().includes(searchQuery.toLowerCase());
      
      const itemCategory = getCategory(item.query).label;
      const matchesCategory = selectedCategory === 'All' || itemCategory === selectedCategory;
      
      return matchesSearch && matchesCategory;
    });

    // Sort
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }

    return filtered;
  }, [history, searchQuery, sortBy, selectedCategory]);

  // Get conversation category based on keywords
  const getCategory = (query: string) => {
    const lower = query.toLowerCase();
    if (lower.includes('workout') || lower.includes('exercise') || lower.includes('fitness')) return { label: 'Workout', icon: '🏋️', color: 'emerald' };
    if (lower.includes('cycle') || lower.includes('period') || lower.includes('menstrual')) return { label: 'Cycle', icon: '💥', color: 'rose' };
    if (lower.includes('nutrition') || lower.includes('diet') || lower.includes('eat')) return { label: 'Nutrition', icon: '🥗', color: 'amber' };
    if (lower.includes('sleep') || lower.includes('rest') || lower.includes('tired')) return { label: 'Sleep', icon: '😴', color: 'blue' };
    if (lower.includes('mood') || lower.includes('feel') || lower.includes('mental')) return { label: 'Mental', icon: '🧠', color: 'purple' };
    if (lower.includes('medication') || lower.includes('medicine') || lower.includes('health')) return { label: 'Health', icon: '💊', color: 'pink' };
    return { label: 'General', icon: '💬', color: 'slate' };
  };

  const stats = {
    total: history.length,
    thisWeek: history.filter(h => {
      const d = new Date(h.timestamp);
      const now = new Date();
      return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
    }).length,
    thisMonth: history.filter(h => {
      const d = new Date(h.timestamp);
      const now = new Date();
      return (now.getTime() - d.getTime()) < 30 * 24 * 60 * 60 * 1000;
    }).length
  };

  const categoryBreakdown = useMemo(() => {
    const breakdown: { [key: string]: number } = {};
    history.forEach(item => {
      const cat = getCategory(item.query).label;
      breakdown[cat] = (breakdown[cat] || 0) + 1;
    });
    return breakdown;
  }, [history]);

  return (
    <Layout activeTab="history" onNavigate={onNavigate} onLogout={onLogout} title="Wisdom Log">
      <div className="max-w-6xl mx-auto space-y-12 pb-40 animate-in fade-in duration-500">
        
        {/* Category Filter Bar */}
        {!loading && history.length > 0 && (
          <div className="glass-card p-8 rounded-[40px] bg-white border-slate-100 shadow-lg">
            <p className="text-xs font-black uppercase text-slate-900 tracking-widest mb-6">📂 Filter by Category</p>
            <div className="flex gap-3 flex-wrap">
              {['All', 'Workout', 'Cycle', 'Nutrition', 'Sleep', 'Mental', 'Health'].map((category) => {
                const catData = { All: '📋', Workout: '🏋️', Cycle: '💥', Nutrition: '🥗', Sleep: '😴', Mental: '🧠', Health: '💊' }[category];
                const count = category === 'All' ? history.length : history.filter(h => getCategory(h.query).label === category).length;
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-6 py-3 rounded-[24px] font-black text-xs uppercase tracking-widest transition-all border-2 flex items-center gap-2 ${
                      selectedCategory === category
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <span>{catData}</span>
                    <span>{category}</span>
                    <span className={selectedCategory === category ? 'text-emerald-100' : 'text-slate-400'}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-[56px] bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 text-white p-12 shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -mr-48 -mt-48"></div>
          <div className="relative z-10">
            <h2 className="text-5xl font-black tracking-tighter mb-3">Wisdom Log</h2>
            <p className="text-lg text-emerald-100 font-bold max-w-2xl">Your comprehensive history of health insights, conversations, and personalized recommendations from Luna.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin h-12 w-12 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-slate-600 font-bold">Loading your wisdom log...</p>
            </div>
          </div>
        ) : history.length > 0 ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-emerald-50 to-white border-emerald-100 shadow-lg">
                <p className="text-xs font-black uppercase text-emerald-600 tracking-widest mb-3">Total Sessions</p>
                <p className="text-4xl font-black text-slate-900 mb-2">{stats.total}</p>
                <p className="text-xs font-bold text-slate-600">conversations logged</p>
              </div>
              <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-sky-50 to-white border-sky-100 shadow-lg">
                <p className="text-xs font-black uppercase text-sky-600 tracking-widest mb-3">This Week</p>
                <p className="text-4xl font-black text-slate-900 mb-2">{stats.thisWeek}</p>
                <p className="text-xs font-bold text-slate-600">recent sessions</p>
              </div>
              <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-purple-50 to-white border-purple-100 shadow-lg">
                <p className="text-xs font-black uppercase text-purple-600 tracking-widest mb-3">This Month</p>
                <p className="text-4xl font-black text-slate-900 mb-2">{stats.thisMonth}</p>
                <p className="text-xs font-bold text-slate-600">monthly insights</p>
              </div>
              <div className="glass-card p-8 rounded-[40px] bg-gradient-to-br from-rose-50 to-white border-rose-100 shadow-lg">
                <p className="text-xs font-black uppercase text-rose-600 tracking-widest mb-3">Categories</p>
                <p className="text-4xl font-black text-slate-900 mb-2">{Object.keys(categoryBreakdown).length}</p>
                <p className="text-xs font-bold text-slate-600">topics explored</p>
              </div>
            </div>

            {/* Category Breakdown */}
            {Object.keys(categoryBreakdown).length > 0 && (
              <div className="glass-card p-10 rounded-[48px] bg-white border-slate-100 shadow-lg">
                <h3 className="text-2xl font-black text-slate-900 mb-8">📊 Conversation Breakdown</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {Object.entries(categoryBreakdown).map(([category, count]) => {
                    const cat = history.length > 0 ? getCategory(history.find(h => getCategory(h.query).label === category)?.query || '') : null;
                    return (
                      <div key={category} className="p-6 bg-slate-50 rounded-[28px] border-2 border-slate-200 hover:border-slate-400 hover:shadow-md transition-all text-center">
                        <p className="text-3xl mb-2">{cat?.icon}</p>
                        <p className="text-sm font-black text-slate-900 mb-1">{category}</p>
                        <p className="text-2xl font-black text-slate-700">{count}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Search & Filter */}
            <div className="space-y-6">
              <div className="glass-card p-8 rounded-[40px] bg-white border-slate-100 shadow-lg space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-900 uppercase tracking-widest">🔍 Search Wisdom</label>
                  <input
                    type="text"
                    placeholder="Search by topic, date, or content..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full p-5 bg-slate-50 border-2 border-slate-200 rounded-[24px] focus:border-emerald-400 focus:bg-white outline-none font-bold text-slate-900 transition-all placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-900 uppercase tracking-widest">📅 Sort By</label>
                  <div className="flex gap-3 flex-wrap">
                    {(['recent', 'oldest'] as const).map((option) => (
                      <button
                        key={option}
                        onClick={() => setSortBy(option)}
                        className={`px-6 py-3 rounded-[20px] font-black text-xs uppercase tracking-widest transition-all border-2 ${
                          sortBy === option
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-lg'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {option === 'recent' ? '⏰ Most Recent' : '📆 Oldest First'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Results Count */}
              <div className="flex items-center justify-between px-4">
                <p className="text-sm font-black text-slate-600 uppercase tracking-widest">
                  Found <span className="text-emerald-600">{filteredHistory.length}</span> {filteredHistory.length === 1 ? 'conversation' : 'conversations'}
                </p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-black text-slate-500 hover:text-slate-700 uppercase tracking-widest"
                  >
                    Clear Search ✕
                  </button>
                )}
              </div>
            </div>

            {/* Conversation History */}
            <div className="space-y-6">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((item) => {
                  const category = getCategory(item.query);
                  const colorMap: { [key: string]: string } = {
                    emerald: 'from-emerald-50 to-white border-emerald-100 hover:border-emerald-300',
                    rose: 'from-rose-50 to-white border-rose-100 hover:border-rose-300',
                    amber: 'from-amber-50 to-white border-amber-100 hover:border-amber-300',
                    blue: 'from-blue-50 to-white border-blue-100 hover:border-blue-300',
                    purple: 'from-purple-50 to-white border-purple-100 hover:border-purple-300',
                    pink: 'from-pink-50 to-white border-pink-100 hover:border-pink-300',
                    slate: 'from-slate-50 to-white border-slate-100 hover:border-slate-300'
                  };
                  const isExpanded = expandedId === item.conversation_id;

                  return (
                    <div
                      key={item.conversation_id}
                      className={`glass-card rounded-[40px] border-2 shadow-lg overflow-hidden transition-all group hover:shadow-xl bg-gradient-to-br ${colorMap[category.color as keyof typeof colorMap] || colorMap.slate}`}
                    >
                      {/* Header */}
                      <div className="p-8 border-b-2 border-slate-200/50 flex justify-between items-start gap-4 cursor-pointer" onClick={() => setExpandedId(isExpanded ? null : item.conversation_id)}>
                        <div className="flex items-start gap-5 flex-1 min-w-0">
                          <div className={`p-3 rounded-[20px] flex items-center justify-center text-2xl flex-shrink-0 shadow-md bg-${category.color}-100`}>
                            {category.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-black text-slate-900 text-lg line-clamp-2 leading-tight">{item.query}</h4>
                              <span className={`px-3 py-1 rounded-full text-xs font-black text-white whitespace-nowrap flex-shrink-0 bg-${category.color}-600`}>
                                {category.label}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                                📅 {new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                              </span>
                              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                                🕐 {new Date(item.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                                📝 {item.response.split(' ').length} words
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className={`p-3 rounded-[20px] bg-white border-2 border-slate-200 text-slate-600 flex-shrink-0 group-hover:border-slate-400 transition-all ${isExpanded ? 'rotate-180' : ''}`}>
                          <svg className="w-5 h-5 font-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                          </svg>
                        </div>
                      </div>

                      {/* Expanded Content */}
                      {isExpanded && (
                        <div className="p-8 space-y-6 animate-in slide-in-from-top duration-300">
                          <div className="prose prose-slate prose-sm max-w-none">
                            <div className="bg-white/60 rounded-[28px] p-8 border-2 border-slate-200">
                              <h5 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4">📋 Luna's Response</h5>
                              <p className="text-slate-700 font-bold leading-relaxed whitespace-pre-wrap">{item.response}</p>
                            </div>
                          </div>
                          <button
                            onClick={() => onNavigate('chat')}
                            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-[24px] font-black text-sm uppercase tracking-widest shadow-lg hover:shadow-xl transition-all"
                          >
                            ↩️ Continue Discussion
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16 bg-white rounded-[40px] border-2 border-dashed border-slate-200">
                  <p className="text-slate-600 font-bold text-lg">No conversations match your search</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-4 text-emerald-600 font-black text-sm uppercase tracking-widest hover:text-emerald-700"
                  >
                    Clear Search →
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-32 bg-gradient-to-br from-white to-slate-50 rounded-[48px] border-2 border-dashed border-slate-200 space-y-8">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-[32px] flex items-center justify-center mx-auto shadow-lg">
              <Logo size={50} />
            </div>
            <div className="space-y-3">
              <h3 className="text-3xl font-black text-slate-900 tracking-tight">Your Wisdom Log is Empty</h3>
              <p className="text-slate-600 font-bold text-lg max-w-md mx-auto">Begin your first insight session with Luna to build your comprehensive health history and personalized recommendations.</p>
            </div>
            <button 
              onClick={() => onNavigate('chat')}
              className="px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-[28px] font-black text-sm uppercase tracking-widest shadow-xl hover:shadow-2xl transition-all inline-block"
            >
              🚀 Start Your First Session
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
};

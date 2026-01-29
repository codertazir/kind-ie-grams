
import React, { useMemo } from 'react';
import { Submission } from '../types';
import { storageService } from '../services/storageService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  submissions: Submission[];
  onLogout: () => void;
  onRefresh: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ submissions, onLogout, onRefresh }) => {
  const chartData = useMemo(() => {
    const dailyCounts: Record<string, number> = {};
    submissions.forEach(s => {
      const date = new Date(s.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyCounts[date] = (dailyCounts[date] || 0) + 1;
    });
    return Object.entries(dailyCounts).map(([date, count]) => ({ date, count }));
  }, [submissions]);

  const handleDelete = async (id: string) => {
    if (confirm('Permanently remove this order from global cloud?')) {
      await storageService.deleteSubmission(id);
      onRefresh();
    }
  };

  const totalRevenue = useMemo(() => {
    return submissions.reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);
  }, [submissions]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-black font-jakarta text-slate-900 tracking-tight">Global Shared Portal</h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-1">Real-time Cross-PC Active</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={onRefresh} className="px-6 py-3 bg-slate-900 text-white rounded-2xl hover:bg-slate-800 transition-all duration-300 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.2)] font-black uppercase text-[10px] active:scale-95">Force Sync</button>
          <button onClick={onLogout} className="px-6 py-3 bg-white border border-slate-200 text-slate-500 rounded-2xl hover:bg-red-50 hover:text-red-600 transition-all duration-300 font-black uppercase text-[10px]">Logout</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-50 p-8 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.05)]">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Order Volume</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#cbd5e1', fontSize: 10}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#cbd5e1', fontSize: 10}} />
                <Tooltip cursor={{fill: '#fef2f2'}} contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="count" fill="#ef4444" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-600 to-rose-700 rounded-[2.5rem] p-8 text-white shadow-[0_30px_60px_-15px_rgba(225,29,72,0.4)] flex flex-col justify-center space-y-4">
          <h4 className="text-red-100 text-[10px] font-black uppercase tracking-[0.4em]">Total Revenue</h4>
          <p className="text-6xl font-black">{totalRevenue.toFixed(2)}</p>
          <span className="text-xs font-bold opacity-60 uppercase tracking-widest">SAR - Cloud Synced</span>
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-50 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-6">Customer</th><th className="px-8 py-6">Order</th><th className="px-8 py-6">Total</th><th className="px-8 py-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {submissions.length === 0 ? (
                <tr><td colSpan={4} className="px-8 py-20 text-center text-slate-300 italic font-medium">Listening for global cloud orders...</td></tr>
              ) : (
                submissions.sort((a, b) => b.timestamp - a.timestamp).map((sub) => (
                  <tr key={sub.id} className="hover:bg-red-50/20 transition-all duration-300">
                    <td className="px-8 py-6"><div className="font-bold text-slate-900">{sub.name}</div><div className="text-xs text-slate-400">{sub.email}</div></td>
                    <td className="px-8 py-6">
                      <div className="flex flex-wrap gap-1">
                        {sub.selectedCards.map((c, i) => (
                          <span key={i} className="px-2 py-1 bg-white border border-slate-100 rounded text-[9px] font-black text-slate-500 uppercase">{c.split(' (')[0]}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-8 py-6 font-black text-slate-900">{sub.totalPrice.toFixed(2)}</td>
                    <td className="px-8 py-6 text-right">
                      <button onClick={() => handleDelete(sub.id)} className="text-slate-300 hover:text-red-600 transition-colors p-2"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

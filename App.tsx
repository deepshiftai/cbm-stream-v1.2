
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Home, 
  Search, 
  Library, 
  Mic2, 
  Menu, 
  LogOut, 
  Settings, 
  BarChart2, 
  UploadCloud, 
  Sparkles,
  PlayCircle,
  X,
  Music,
  Disc,
  Calendar,
  Image as ImageIcon,
  DollarSign,
  PieChart,
  Users,
  FileAudio,
  Check,
  CreditCard,
  CheckCircle,
  Trash2,
  Bell,
  CheckCheck,
  Megaphone,
  ListMusic,
  ShieldAlert,
  Activity,
  UserCog,
  AlertTriangle,
  Ban,
  Crown,
  Heart,
  Plus,
  Share2,
  Zap,
  Coffee,
  Moon,
  Flame,
  Globe,
  Radio,
  Download,
  FileText,
  Database,
  Server,
  Cpu,
  RefreshCw,
  Lock,
  Flag,
  Rss,
  FileUp,
  Edit3,
  CheckSquare,
  XCircle,
  History,
  Layers,
  Filter,
  Mic,
  Podcast
} from 'lucide-react';
import { Track, ViewState, Playlist, RepeatMode, Notification, UserRole } from './types';
import { MOCK_TRACKS, MOCK_PLAYLISTS, CATEGORIES, CREATOR_STATS, MOCK_NOTIFICATIONS, MOCK_USERS, CONTENT_REPORTS } from './constants';
import { PlayerBar } from './components/PlayerBar';
import { generateTrackMetadata, getAIRecommendations } from './services/geminiService';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Cell, PieChart as RePieChart, Pie, Legend, AreaChart, Area } from 'recharts';

// --- SUB-COMPONENTS ---

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: React.ElementType, 
  label: string, 
  active: boolean, 
  onClick: () => void 
}) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-4 w-full px-4 py-3 rounded-lg transition-all duration-200 group ${
      active 
        ? 'bg-gradient-to-r from-emerald-600/20 to-transparent text-emerald-400 border-l-4 border-emerald-500' 
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
    }`}
  >
    <Icon size={22} className={active ? 'text-emerald-400' : 'group-hover:text-white'} />
    <span className="font-medium text-sm md:text-base">{label}</span>
  </button>
);

const TrackCard: React.FC<{ track: Track; onClick: () => void; badge?: string }> = ({ track, onClick, badge }) => (
  <div 
    onClick={onClick}
    className="bg-slate-900/50 hover:bg-slate-800 p-4 rounded-xl cursor-pointer transition-all duration-300 group hover:-translate-y-1 hover:shadow-xl border border-transparent hover:border-slate-700 relative flex-shrink-0 w-full"
  >
    <div className="relative aspect-square mb-4 overflow-hidden rounded-lg">
      <img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <PlayCircle size={48} className="text-white drop-shadow-lg" fill="#10b981" />
      </div>
      {(badge || track.category === 'Radio') && (
        <span className={`absolute top-2 left-2 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg ${track.category === 'Radio' ? 'bg-red-600 animate-pulse' : 'bg-emerald-500'}`}>
          {track.category === 'Radio' ? 'LIVE' : badge}
        </span>
      )}
    </div>
    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 z-10">
        <button 
            className="p-2 bg-black/50 hover:bg-rose-500 rounded-full backdrop-blur-md text-white transition-colors"
            onClick={(e) => { e.stopPropagation(); /* handle like */ }}
            title="Add to Favorites"
        >
            <Heart size={16} />
        </button>
    </div>
    <h3 className="font-bold text-slate-100 truncate">{track.title}</h3>
    <p className="text-slate-400 text-sm truncate">{track.artist}</p>
    <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full mt-2 inline-block">
        {track.category}
    </span>
  </div>
);

// --- ADMIN DASHBOARD ---

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'content' | 'moderation'>('overview');
  const [dateRange, setDateRange] = useState('Today');

  // --- Mock Content Management Data ---
  const [contentItems, setContentItems] = useState([
    ...MOCK_TRACKS.map(t => ({
        ...t, 
        status: 'published', 
        uploadedBy: 'Creator A', 
        date: '2024-05-20',
        version: 1
    })),
    { 
        id: 'p_pending_1', 
        title: 'Future Tech Trends 2025', 
        artist: 'Tech Insider', 
        coverUrl: 'https://picsum.photos/300/300?random=88', 
        audioUrl: '', 
        duration: 2400, 
        category: 'Podcast', 
        plays: 0, 
        status: 'pending', 
        uploadedBy: 'New Podcaster', 
        date: '2024-08-25',
        version: 1
    },
    { 
        id: 'm_flagged_1', 
        title: 'Unauthorized Remix', 
        artist: 'Unknown DJ', 
        coverUrl: 'https://picsum.photos/300/300?random=89', 
        audioUrl: '', 
        duration: 180, 
        category: 'Music', 
        plays: 120, 
        status: 'flagged', 
        uploadedBy: 'User X', 
        date: '2024-08-24',
        version: 1
    }
  ]);

  const [contentFilter, setContentFilter] = useState('all'); // all, published, pending, flagged
  const [contentTypeFilter, setContentTypeFilter] = useState('all'); // all, Music, Podcast...
  const [contentSearch, setContentSearch] = useState('');

  const filteredContent = useMemo(() => {
    return contentItems.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(contentSearch.toLowerCase()) || 
                              item.artist.toLowerCase().includes(contentSearch.toLowerCase());
        const matchesStatus = contentFilter === 'all' || item.status === contentFilter;
        // @ts-ignore
        const matchesType = contentTypeFilter === 'all' || item.category === contentTypeFilter;
        return matchesSearch && matchesStatus && matchesType;
    });
  }, [contentItems, contentSearch, contentFilter, contentTypeFilter]);

  const handleApprove = (id: string) => {
    // @ts-ignore
    setContentItems(prev => prev.map(item => item.id === id ? { ...item, status: 'published' } : item));
  };

  const handleReject = (id: string) => {
    // @ts-ignore
    setContentItems(prev => prev.map(item => item.id === id ? { ...item, status: 'rejected' } : item));
  };
  
  // Mock Data for Analytics
  const TRAFFIC_DATA = [
    { time: '00:00', users: 1200, bandwidth: 45 },
    { time: '04:00', users: 800, bandwidth: 30 },
    { time: '08:00', users: 2500, bandwidth: 65 },
    { time: '12:00', users: 4500, bandwidth: 85 },
    { time: '16:00', users: 3800, bandwidth: 75 },
    { time: '20:00', users: 5200, bandwidth: 90 },
    { time: '23:59', users: 3100, bandwidth: 60 },
  ];

  const USER_GROWTH = [
    { day: 'Mon', newUsers: 145 },
    { day: 'Tue', newUsers: 230 },
    { day: 'Wed', newUsers: 180 },
    { day: 'Thu', newUsers: 290 },
    { day: 'Fri', newUsers: 340 },
    { day: 'Sat', newUsers: 450 },
    { day: 'Sun', newUsers: 510 },
  ];

  const SYSTEM_ALERTS = [
    { id: 1, type: 'critical', message: 'High CPU Load on Server US-East-1', time: '10 mins ago', icon: Cpu },
    { id: 2, type: 'warning', message: 'Payment Gateway Latency Spike', time: '25 mins ago', icon: AlertTriangle },
    { id: 3, type: 'info', message: 'Daily Backup Completed Successfully', time: '2 hours ago', icon: CheckCircle },
  ];

  return (
    <div className="pb-32 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
         <div>
            <h1 className="text-3xl font-bold flex items-center gap-3 text-white">
              <ShieldAlert className="text-rose-500" /> 
              Admin Control Panel
            </h1>
            <div className="flex items-center gap-2 mt-2">
                <span className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-bold uppercase tracking-wider border border-emerald-500/20">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    System Healthy
                </span>
                <span className="text-slate-500 text-sm">Last updated: Just now</span>
            </div>
         </div>

         <div className="flex flex-wrap gap-3">
             <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
                {(['overview', 'users', 'content', 'moderation'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                      activeTab === tab ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
             </div>
             {activeTab === 'overview' && (
               <div className="flex gap-2">
                   <button className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium transition-colors" title="Export CSV">
                       <FileText size={16} /> <span className="hidden sm:inline">CSV</span>
                   </button>
                   <button className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium transition-colors" title="Export PDF">
                       <FileAudio size={16} /> <span className="hidden sm:inline">PDF</span>
                   </button>
                   <button className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium transition-colors" title="Export JSON">
                       <Database size={16} /> <span className="hidden sm:inline">JSON</span>
                   </button>
               </div>
             )}
         </div>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
           {/* KPI Widgets */}
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Users size={64} />
                 </div>
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Users</h4>
                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">+12%</span>
                 </div>
                 <p className="text-3xl font-bold text-white mb-1">42,890</p>
                 <p className="text-slate-500 text-xs">1,240 new this week</p>
              </div>

              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <PlayCircle size={64} />
                 </div>
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Active Streams</h4>
                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">LIVE</span>
                 </div>
                 <p className="text-3xl font-bold text-white mb-1">1,245</p>
                 <p className="text-slate-500 text-xs">Concurrent listeners</p>
              </div>

              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Activity size={64} />
                 </div>
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Server Load</h4>
                    <span className="bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded text-[10px] font-bold">STABLE</span>
                 </div>
                 <p className="text-3xl font-bold text-white mb-1">34%</p>
                 <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2">
                    <div className="bg-blue-500 h-1.5 rounded-full" style={{width: '34%'}}></div>
                 </div>
              </div>

              <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <DollarSign size={64} />
                 </div>
                 <div className="flex items-center justify-between mb-4">
                    <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Revenue</h4>
                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold">+8.4%</span>
                 </div>
                 <p className="text-3xl font-bold text-white mb-1">UGX 178.3M</p>
                 <p className="text-slate-500 text-xs">Last 30 days</p>
              </div>
           </div>

           {/* Main Analytics Section */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Traffic Chart */}
              <div className="lg:col-span-2 bg-slate-900 p-6 rounded-2xl border border-slate-800">
                 <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold flex items-center gap-2">
                        <Activity className="text-blue-500" size={18} /> Network Traffic & Active Users
                    </h3>
                    <div className="flex gap-2">
                        {['Day', 'Week', 'Month'].map(d => (
                            <button key={d} className={`px-2 py-1 text-xs rounded ${dateRange === d ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-white'}`} onClick={() => setDateRange(d)}>
                                {d}
                            </button>
                        ))}
                    </div>
                 </div>
                 <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={TRAFFIC_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                          <defs>
                             <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                             </linearGradient>
                             <linearGradient id="colorBw" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                          <Tooltip 
                            contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}}
                            itemStyle={{fontSize: '12px'}}
                            labelStyle={{color: '#94a3b8', marginBottom: '0.5rem', fontSize: '12px'}}
                          />
                          <Legend wrapperStyle={{paddingTop: '20px'}} />
                          <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorUsers)" name="Active Users" />
                          <Area type="monotone" dataKey="bandwidth" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorBw)" name="Bandwidth (%)" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </div>

              {/* Alerts & Quick Actions */}
              <div className="space-y-6">
                 {/* System Alerts */}
                 <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold flex items-center gap-2 text-sm uppercase tracking-wide text-slate-400">
                            <Bell size={16} /> Recent Alerts
                        </h3>
                        <span className="bg-rose-500/20 text-rose-400 text-[10px] px-2 py-0.5 rounded-full font-bold">1 New</span>
                    </div>
                    <div className="space-y-3">
                        {SYSTEM_ALERTS.map(alert => (
                            <div key={alert.id} className={`p-3 rounded-lg border flex items-start gap-3 ${
                                alert.type === 'critical' ? 'bg-rose-500/5 border-rose-500/20' : 
                                alert.type === 'warning' ? 'bg-amber-500/5 border-amber-500/20' : 
                                'bg-emerald-500/5 border-emerald-500/20'
                            }`}>
                                <alert.icon size={16} className={`mt-0.5 ${
                                    alert.type === 'critical' ? 'text-rose-500' : 
                                    alert.type === 'warning' ? 'text-amber-500' : 
                                    'text-emerald-500'
                                }`} />
                                <div>
                                    <p className="text-sm font-medium text-slate-200 leading-tight">{alert.message}</p>
                                    <p className="text-[10px] text-slate-500 mt-1">{alert.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>

                 {/* Quick Actions */}
                 <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                    <h3 className="font-bold mb-4 text-sm uppercase tracking-wide text-slate-400">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl flex flex-col items-center gap-2 transition-colors border border-slate-700 hover:border-slate-600">
                            <RefreshCw size={20} className="text-blue-400" />
                            <span className="text-xs font-medium text-slate-300">Restart Svcs</span>
                        </button>
                        <button className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl flex flex-col items-center gap-2 transition-colors border border-slate-700 hover:border-slate-600">
                            <Lock size={20} className="text-amber-400" />
                            <span className="text-xs font-medium text-slate-300">Access Logs</span>
                        </button>
                        <button className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl flex flex-col items-center gap-2 transition-colors border border-slate-700 hover:border-slate-600">
                            <Flag size={20} className="text-rose-400" />
                            <span className="text-xs font-medium text-slate-300">Review Flags</span>
                        </button>
                        <button className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl flex flex-col items-center gap-2 transition-colors border border-slate-700 hover:border-slate-600">
                            <Server size={20} className="text-emerald-400" />
                            <span className="text-xs font-medium text-slate-300">DB Backup</span>
                        </button>
                    </div>
                 </div>
              </div>
           </div>
           
           {/* Secondary Metrics Row */}
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
               <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                   <h3 className="font-bold mb-4 flex items-center gap-2"><Users size={18} className="text-emerald-500"/> User Growth</h3>
                   <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={USER_GROWTH}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                                <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b'}} itemStyle={{color: '#fff'}} cursor={{fill: 'rgba(255,255,255,0.05)'}} />
                                <Bar dataKey="newUsers" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                   </div>
               </div>
               
               <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                   <h3 className="font-bold mb-4 flex items-center gap-2"><Globe size={18} className="text-purple-500"/> Regional Traffic</h3>
                   <div className="space-y-4">
                        {[
                            { country: 'United States', percentage: 45, color: 'bg-blue-500' },
                            { country: 'Uganda', percentage: 25, color: 'bg-yellow-500' },
                            { country: 'United Kingdom', percentage: 15, color: 'bg-rose-500' },
                            { country: 'Other', percentage: 15, color: 'bg-slate-600' },
                        ].map((region) => (
                            <div key={region.country}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-300">{region.country}</span>
                                    <span className="text-slate-400">{region.percentage}%</span>
                                </div>
                                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                                    <div className={`${region.color} h-full`} style={{width: `${region.percentage}%`}}></div>
                                </div>
                            </div>
                        ))}
                   </div>
               </div>

               <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                   <h3 className="font-bold mb-4 flex items-center gap-2"><Server size={18} className="text-amber-500"/> System Health</h3>
                   <div className="space-y-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-lg">
                                <Cpu size={24} className="text-blue-400" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-400 font-bold uppercase">CPU Usage</span>
                                    <span className="text-white font-mono">42%</span>
                                </div>
                                <div className="w-full bg-slate-800 h-2 rounded-full">
                                    <div className="bg-blue-500 h-2 rounded-full" style={{width: '42%'}}></div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-lg">
                                <Database size={24} className="text-emerald-400" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-400 font-bold uppercase">Memory Usage</span>
                                    <span className="text-white font-mono">68%</span>
                                </div>
                                <div className="w-full bg-slate-800 h-2 rounded-full">
                                    <div className="bg-emerald-500 h-2 rounded-full" style={{width: '68%'}}></div>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-slate-800 rounded-lg">
                                <UploadCloud size={24} className="text-purple-400" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-slate-400 font-bold uppercase">Storage</span>
                                    <span className="text-white font-mono">1.2 TB / 5 TB</span>
                                </div>
                                <div className="w-full bg-slate-800 h-2 rounded-full">
                                    <div className="bg-purple-500 h-2 rounded-full" style={{width: '24%'}}></div>
                                </div>
                            </div>
                        </div>
                   </div>
               </div>
           </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
           <div className="p-6 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-lg">User Management</h3>
              <input placeholder="Search users..." className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue-500" />
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-400">
                 <thead className="bg-slate-950 text-slate-500 uppercase text-xs">
                    <tr>
                       <th className="px-6 py-3">User</th>
                       <th className="px-6 py-3">Role</th>
                       <th className="px-6 py-3">Status</th>
                       <th className="px-6 py-3">Joined</th>
                       <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-800">
                    {MOCK_USERS.map(user => (
                       <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4 flex items-center gap-3">
                             <img src={user.avatarUrl} className="w-8 h-8 rounded-full" alt="" />
                             <div>
                                <p className="text-white font-medium">{user.name}</p>
                                <p className="text-xs">{user.id}</p>
                             </div>
                          </td>
                          <td className="px-6 py-4">
                             <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize 
                                ${user.role === 'admin' ? 'bg-rose-500/10 text-rose-400' : 
                                  user.role === 'creator' ? 'bg-purple-500/10 text-purple-400' :
                                  user.role === 'premium' ? 'bg-emerald-500/10 text-emerald-400' : 
                                  'bg-slate-700/50 text-slate-300'}`}>
                                {user.role}
                             </span>
                          </td>
                          <td className="px-6 py-4">
                             <span className={`flex items-center gap-1.5 ${user.status === 'active' ? 'text-emerald-400' : 'text-red-400'}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                {user.status}
                             </span>
                          </td>
                          <td className="px-6 py-4">{user.joinedDate}</td>
                          <td className="px-6 py-4 text-right">
                             <button className="text-slate-400 hover:text-white px-2">Edit</button>
                             <button className="text-red-400 hover:text-red-300 px-2">Ban</button>
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </div>
      )}

      {/* --- CONTENT MANAGEMENT TAB --- */}
      {activeTab === 'content' && (
        <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800">
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                        <FileUp size={16} /> Upload New
                    </button>
                    <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-700">
                        <Rss size={16} className="text-orange-400" /> Import RSS
                    </button>
                </div>
                
                <div className="flex flex-1 gap-2 w-full md:w-auto justify-end">
                    <div className="relative flex-1 md:max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input 
                            placeholder="Search by title, artist..." 
                            value={contentSearch}
                            onChange={(e) => setContentSearch(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-sm outline-none focus:border-emerald-500" 
                        />
                    </div>
                    <select 
                        value={contentFilter}
                        onChange={(e) => setContentFilter(e.target.value)}
                        className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none focus:border-emerald-500"
                    >
                        <option value="all">All Status</option>
                        <option value="published">Published</option>
                        <option value="pending">Pending Review</option>
                        <option value="flagged">Flagged</option>
                    </select>
                </div>
            </div>

            {/* Content Table */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="bg-slate-950 text-slate-500 uppercase text-xs">
                            <tr>
                                <th className="px-6 py-3">Content</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Stats</th>
                                <th className="px-6 py-3">Uploaded</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {filteredContent.map(item => (
                                <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4 flex items-center gap-3 max-w-[300px]">
                                        <div className="relative w-10 h-10 flex-shrink-0">
                                            <img src={item.coverUrl} className="w-full h-full rounded object-cover" alt="" />
                                            {item.category === 'Radio' && <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></div>}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-white font-medium truncate">{item.title}</p>
                                            <p className="text-xs truncate">{item.artist}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold flex items-center gap-1 w-fit
                                            ${item.status === 'published' ? 'bg-emerald-500/10 text-emerald-400' : 
                                              item.status === 'pending' ? 'bg-amber-500/10 text-amber-400' :
                                              item.status === 'flagged' ? 'bg-rose-500/10 text-rose-400' :
                                              'bg-slate-700 text-slate-400'}`}>
                                            {item.status === 'published' && <CheckCircle size={10} />}
                                            {item.status === 'pending' && <AlertTriangle size={10} />}
                                            {item.status === 'flagged' && <Flag size={10} />}
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-white text-xs">{item.plays.toLocaleString()} plays</span>
                                            {/* @ts-ignore */}
                                            {item.version > 1 && <span className="text-[10px] text-slate-500 flex items-center gap-0.5"><History size={8} /> v{item.version}</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col text-xs">
                                            {/* @ts-ignore */}
                                            <span className="text-white">{item.uploadedBy}</span>
                                            {/* @ts-ignore */}
                                            <span className="text-slate-500">{item.date}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {item.status === 'pending' && (
                                                <>
                                                    <button onClick={() => handleApprove(item.id)} className="p-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded transition-colors" title="Approve">
                                                        <CheckSquare size={16} />
                                                    </button>
                                                    <button onClick={() => handleReject(item.id)} className="p-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded transition-colors" title="Reject">
                                                        <XCircle size={16} />
                                                    </button>
                                                </>
                                            )}
                                            <button className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors" title="Edit Metadata">
                                                <Edit3 size={16} />
                                            </button>
                                            <button className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-white transition-colors" title="Version History">
                                                <Layers size={16} />
                                            </button>
                                            <button className="p-1.5 hover:bg-rose-900/30 rounded text-slate-400 hover:text-rose-400 transition-colors" title="Delete">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredContent.length === 0 && (
                    <div className="p-8 text-center text-slate-500">
                        <Filter size={32} className="mx-auto mb-2 opacity-50" />
                        <p>No content matches your filters.</p>
                    </div>
                )}
            </div>
        </div>
      )}

      {activeTab === 'moderation' && (
        <div className="space-y-6">
           <div className="bg-amber-900/10 border border-amber-500/20 p-4 rounded-xl flex items-center gap-3">
              <AlertTriangle className="text-amber-500" />
              <div>
                 <h4 className="font-bold text-amber-200">Pending Reports</h4>
                 <p className="text-amber-200/60 text-sm">There are 3 items requiring your attention.</p>
              </div>
           </div>

           <div className="grid gap-4">
              {CONTENT_REPORTS.map(report => (
                 <div key={report.id} className="bg-slate-900 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                       <div className="p-3 bg-slate-800 rounded-lg text-rose-400">
                          <Ban size={20} />
                       </div>
                       <div>
                          <div className="flex items-center gap-2 mb-1">
                             <span className="font-bold text-white capitalize">{report.reason}</span>
                             <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold
                                ${report.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : 
                                  report.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-400' : 
                                  'bg-slate-700 text-slate-400'}`}>
                                {report.status}
                             </span>
                          </div>
                          <p className="text-sm text-slate-400">
                             Reported by <span className="text-white">User {report.reporterId}</span> • Target: <span className="text-white capitalize">{report.targetType} {report.targetId}</span>
                          </p>
                          <p className="text-xs text-slate-500 mt-1">{report.timestamp}</p>
                       </div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                       <button className="flex-1 md:flex-none px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm transition-colors">Dismiss</button>
                       <button className="flex-1 md:flex-none px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition-colors">Take Action</button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}
    </div>
  );
};

// --- PAGES ---

const HomePage = ({ onPlay }: { onPlay: (t: Track, context: Track[]) => void }) => {
  const [activeCat, setActiveCat] = useState('All');
  const [aiRecs, setAiRecs] = useState<{suggestion: string, reasoning: string}[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [activeMood, setActiveMood] = useState<string | null>(null);

  const filteredTracks = useMemo(() => {
    let tracks = MOCK_TRACKS;
    if (activeCat !== 'All') {
      tracks = tracks.filter(t => t.category === activeCat);
    }
    // Mock mood filtering logic
    if (activeMood === 'Chill') return tracks.filter(t => t.duration > 300);
    if (activeMood === 'Workout') return tracks.filter(t => t.category === 'Music');
    if (activeMood === 'Focus') return tracks.filter(t => t.category === 'Podcast' || t.category === 'Education');
    
    return tracks;
  }, [activeCat, activeMood]);

  const newReleases = MOCK_TRACKS.filter((_, i) => i % 2 === 0); // Mock logic for new releases
  const curatedCollections = [
    { title: "Deep Focus", color: "from-blue-600 to-indigo-900", icon: Brain },
    { title: "Workout Energy", color: "from-red-600 to-orange-900", icon: Flame },
    { title: "Sleep Soundscapes", color: "from-purple-600 to-slate-900", icon: Moon },
  ];
  
  const radioStations = MOCK_TRACKS.filter(t => t.category === 'Radio');

  const handleGetRecs = async () => {
    setLoadingRecs(true);
    const history = MOCK_TRACKS.slice(0, 3).map(t => `${t.title} by ${t.artist}`);
    const recs = await getAIRecommendations(history);
    setAiRecs(recs);
    setLoadingRecs(false);
  };

  // Helper component for Icon inside map
  function Brain(props: any) { return <Zap {...props} /> }

  return (
    <div className="pb-32 space-y-10 animate-fade-in">
      
      {/* Mood Explorer */}
      <section>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
           {[{label: 'Chill', icon: Coffee}, {label: 'Workout', icon: Flame}, {label: 'Focus', icon: Zap}, {label: 'Sleep', icon: Moon}].map((mood) => (
              <button 
                key={mood.label}
                onClick={() => setActiveMood(activeMood === mood.label ? null : mood.label)}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all min-w-[120px] border ${
                  activeMood === mood.label 
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
              >
                 <mood.icon size={18} />
                 <span className="font-semibold">{mood.label}</span>
              </button>
           ))}
        </div>
      </section>

      {/* AI Recommendations - Personalized Homefeed */}
      <section className="bg-gradient-to-r from-indigo-900/40 to-purple-900/40 p-6 rounded-2xl border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
           <Sparkles size={120} />
        </div>
        <div className="flex items-center justify-between mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                <Sparkles size={24} />
            </div>
            <div>
                <h2 className="text-xl font-bold text-white">Gemini Picks For You</h2>
                <p className="text-xs text-slate-400">AI-curated based on your listening history</p>
            </div>
          </div>
          <button 
            onClick={handleGetRecs}
            disabled={loadingRecs}
            className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors border border-white/5"
          >
            {loadingRecs ? 'Thinking...' : 'Refresh AI'}
          </button>
        </div>
        
        {aiRecs.length === 0 && !loadingRecs ? (
           <div className="relative z-10">
              <p className="text-slate-300 text-sm mb-4">Tap refresh to see personalized suggestions based on your listening habits.</p>
              <button onClick={handleGetRecs} className="bg-white text-indigo-900 px-4 py-2 rounded-lg text-sm font-bold shadow-lg hover:bg-slate-200 transition-colors">Generate Picks</button>
           </div>
        ) : (
          <div className="space-y-3 relative z-10">
             {loadingRecs ? (
               <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-700 rounded w-1/2"></div>
               </div>
             ) : (
               aiRecs.map((rec, idx) => (
                 <div key={idx} className="bg-slate-950/40 backdrop-blur-sm border border-white/5 p-3 rounded-lg flex flex-col gap-1 hover:bg-slate-950/60 transition-colors cursor-pointer">
                    <span className="font-semibold text-emerald-300 flex items-center gap-2"><Disc size={14}/> {rec.suggestion}</span>
                    <span className="text-xs text-slate-400">{rec.reasoning}</span>
                 </div>
               ))
             )}
          </div>
        )}
      </section>

      {/* Live Radio Stations Section */}
      <section>
         <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
               <Radio size={24} className="text-red-500 animate-pulse" /> Live Radio Stations
            </h2>
         </div>
         <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
            {radioStations.map(track => (
              <div key={track.id} className="min-w-[160px] w-[160px] md:w-[200px]">
                  <TrackCard track={track} onClick={() => onPlay(track, radioStations)} badge="LIVE" />
              </div>
            ))}
         </div>
      </section>

      {/* New Releases Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold tracking-tight">New Releases</h2>
          <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold cursor-pointer hover:text-white">View All</span>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          {newReleases.map(track => (
            <div key={`new-${track.id}`} className="min-w-[160px] w-[160px] md:w-[200px]">
                <TrackCard track={track} onClick={() => onPlay(track, newReleases)} badge="New" />
            </div>
          ))}
        </div>
      </section>

      {/* Curated Collections (Smart Playlists) */}
      <section>
         <h2 className="text-2xl font-bold tracking-tight mb-4">Curated For You</h2>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {curatedCollections.map((col) => (
                <div key={col.title} className={`h-32 rounded-xl bg-gradient-to-br ${col.color} p-6 relative overflow-hidden group cursor-pointer hover:scale-[1.02] transition-transform`}>
                    <div className="absolute right-4 bottom-4 opacity-50 group-hover:opacity-100 group-hover:scale-110 transition-all">
                        <col.icon size={48} />
                    </div>
                    <h3 className="text-xl font-bold relative z-10">{col.title}</h3>
                    <p className="text-white/60 text-xs relative z-10 mt-1">Auto-generated based on activity</p>
                </div>
            ))}
         </div>
      </section>

      {/* Trending / Filtered */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight">
             {activeMood ? `${activeMood} Station` : activeCat === 'All' ? 'Trending Now' : `Top in ${activeCat}`}
          </h2>
          
          {/* Genre Filters */}
          <div className="flex gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  activeCat === cat 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {filteredTracks.slice(0, 10).map(track => (
            <TrackCard key={track.id} track={track} onClick={() => onPlay(track, filteredTracks)} />
          ))}
        </div>
      </section>
    </div>
  );
};

const CreatorStudio = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'upload' | 'monetization' | 'podcasts'>('overview');
  const [prompt, setPrompt] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  
  // Upload State
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  // Cover Art State
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [coverImageError, setCoverImageError] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // Podcasts State
  const [myPodcasts, setMyPodcasts] = useState<{id: string, title: string, desc: string, cover: string}[]>([]);
  const [showPodcastModal, setShowPodcastModal] = useState(false);
  const [newPodcastData, setNewPodcastData] = useState({ title: '', description: '', category: 'Tech', language: 'English', cover: '' });

  // Upload Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Music',
    tags: '',
    episodeNumber: '',
    scheduledDate: '',
    monetization: {
      adsEnabled: true,
      premiumOnly: false,
      allowDonations: false
    }
  });

  const handleFileUpload = () => {
    if (isUploading || uploadedFile) return;
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
        setUploadProgress(prev => {
            if (prev >= 100) {
                clearInterval(interval);
                setIsUploading(false);
                setUploadedFile("my_master_track_v1.mp3");
                return 100;
            }
            return prev + 5;
        });
    }, 150);
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadedFile(null);
    setUploadProgress(0);
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        setCoverImageError("Invalid format. Use JPEG, PNG, or WEBP.");
        return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB
        setCoverImageError("Image too large. Max 5MB.");
        return;
    }

    setCoverImageError(null);
    // Create preview URL
    const url = URL.createObjectURL(file);
    setCoverImage(url);
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoadingAI(true);
    const result = await generateTrackMetadata(prompt);
    setFormData(prev => ({
      ...prev,
      title: result.title,
      description: result.description,
      category: result.category as any,
      tags: result.tags.join(', ')
    }));
    setLoadingAI(false);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMonetizationChange = (field: string) => {
    setFormData(prev => ({
      ...prev,
      monetization: {
        ...prev.monetization,
        // @ts-ignore
        [field]: !prev.monetization[field]
      }
    }));
  };

  const handleCreatePodcast = () => {
    if (!newPodcastData.title) return;
    const newShow = {
      id: `show-${Date.now()}`,
      title: newPodcastData.title,
      desc: newPodcastData.description,
      cover: newPodcastData.cover || `https://picsum.photos/300/300?random=${Date.now()}`
    };
    setMyPodcasts([newShow, ...myPodcasts]);
    setShowPodcastModal(false);
    setNewPodcastData({ title: '', description: '', category: 'Tech', language: 'English', cover: '' });
  };

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="pb-32 max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Create Podcast Modal */}
      {showPodcastModal && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
             <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl p-6 shadow-2xl">
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Mic size={20} className="text-purple-500"/> Start New Podcast
                     </h3>
                     <button onClick={() => setShowPodcastModal(false)}><X className="text-slate-400 hover:text-white" /></button>
                 </div>
                 
                 <div className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-slate-400 mb-1">Podcast Title</label>
                         <input 
                            value={newPodcastData.title}
                            onChange={(e) => setNewPodcastData({...newPodcastData, title: e.target.value})}
                            placeholder="The Morning Show"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-purple-500 transition-colors text-white"
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                         <textarea 
                            value={newPodcastData.description}
                            onChange={(e) => setNewPodcastData({...newPodcastData, description: e.target.value})}
                            placeholder="What is your show about?"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-purple-500 transition-colors min-h-[100px] resize-none text-white"
                         />
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
                            <select 
                                value={newPodcastData.category}
                                onChange={(e) => setNewPodcastData({...newPodcastData, category: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-purple-500 transition-colors text-white"
                            >
                                {['Tech', 'Business', 'Comedy', 'Education', 'True Crime', 'News'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Language</label>
                            <select 
                                value={newPodcastData.language}
                                onChange={(e) => setNewPodcastData({...newPodcastData, language: e.target.value})}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-purple-500 transition-colors text-white"
                            >
                                {['English', 'Spanish', 'French', 'Luganda', 'Swahili'].map(l => <option key={l}>{l}</option>)}
                            </select>
                        </div>
                     </div>
                     
                     <div className="pt-2">
                        <label className="block text-sm font-medium text-slate-400 mb-2">Cover Art (Optional)</label>
                        <div className="border-2 border-dashed border-slate-700 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-slate-800/50 transition-colors cursor-pointer">
                            <ImageIcon size={24} className="text-slate-500 mb-2" />
                            <span className="text-xs text-slate-400">Click to upload image</span>
                        </div>
                     </div>

                     <div className="flex justify-end gap-3 mt-6">
                         <button 
                            onClick={() => setShowPodcastModal(false)}
                            className="px-4 py-2 text-slate-400 hover:text-white font-medium"
                         >
                            Cancel
                         </button>
                         <button 
                            onClick={handleCreatePodcast}
                            disabled={!newPodcastData.title.trim()}
                            className="px-6 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-purple-500/20 transition-all"
                         >
                            Create Show
                         </button>
                     </div>
                 </div>
             </div>
        </div>
      )}

      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
         <div>
            <h1 className="text-3xl font-bold">Creator Studio</h1>
            <p className="text-slate-400 text-sm">Manage your content, analytics, and earnings.</p>
         </div>
         <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
            {(['overview', 'podcasts', 'upload', 'monetization'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                  activeTab === tab ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
         </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-slate-400 text-sm font-medium mb-1">Total Plays</h4>
                  <p className="text-3xl font-bold text-white">{CREATOR_STATS.totalPlays.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-emerald-500/10 rounded-full text-emerald-500"><BarChart2 size={24} /></div>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-slate-400 text-sm font-medium mb-1">Total Followers</h4>
                  <p className="text-3xl font-bold text-white">{CREATOR_STATS.followers.toLocaleString()}</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-full text-blue-500"><Users size={24} /></div>
            </div>
            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-slate-400 text-sm font-medium mb-1">Total Earnings</h4>
                  <p className="text-3xl font-bold text-emerald-400">UGX {(CREATOR_STATS.earnings * 3700).toLocaleString()}</p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-full text-amber-500"><DollarSign size={24} /></div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             {/* Play History */}
             <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-semibold mb-6 flex items-center gap-2">
                  <BarChart2 size={18} className="text-emerald-500"/> Listener Activity (Last 7 Days)
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={CREATOR_STATS.dailyPlays} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#64748b', fontSize: 12}} 
                        tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value} 
                      />
                      <Tooltip 
                        contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} 
                        itemStyle={{color: '#10b981'}}
                        labelStyle={{color: '#94a3b8', marginBottom: '0.5rem'}}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="plays" 
                        stroke="#10b981" 
                        strokeWidth={3} 
                        dot={{r: 4, fill: '#0f172a', stroke: '#10b981', strokeWidth: 2}} 
                        activeDot={{r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2}}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
             </div>

             {/* Audience Insights (Demographics & Locations) */}
             <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                <h3 className="font-semibold mb-6 flex items-center gap-2">
                  <PieChart size={18} className="text-blue-500"/> Audience Insights
                </h3>
                <div className="flex flex-col md:flex-row h-64 w-full items-center gap-4">
                   {/* Demographics Bar Chart */}
                   <div className="w-full md:w-1/2 h-full">
                      <h4 className="text-xs font-medium text-slate-500 mb-2 text-center uppercase tracking-wider">Age Distribution</h4>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={CREATOR_STATS.demographics} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                           <XAxis type="number" hide />
                           <YAxis dataKey="name" type="category" width={40} tick={{fill: '#94a3b8', fontSize: 11}} axisLine={false} tickLine={false} />
                           <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff'}} itemStyle={{color: '#fff'}} />
                           <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20}>
                             {CREATOR_STATS.demographics.map((entry, index) => (
                               <Cell key={`cell-${index}`} fill={['#60a5fa', '#3b82f6', '#2563eb', '#1d4ed8'][index % 4]} />
                             ))}
                           </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                   </div>
                   {/* Locations Pie Chart */}
                   <div className="w-full md:w-1/2 h-full relative">
                      <h4 className="text-xs font-medium text-slate-500 mb-2 text-center uppercase tracking-wider">Top Locations</h4>
                      <ResponsiveContainer width="100%" height="100%">
                         <RePieChart>
                            <Pie 
                              data={CREATOR_STATS.locations} 
                              cx="50%" 
                              cy="50%" 
                              innerRadius={50} 
                              outerRadius={70} 
                              paddingAngle={5} 
                              dataKey="value"
                              nameKey="country"
                            >
                              {CREATOR_STATS.locations.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0)" />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{backgroundColor: '#0f172a', border: '1px solid #1e293b', color: '#fff'}} itemStyle={{color: '#fff'}} />
                            <Legend iconSize={8} wrapperStyle={{fontSize: '11px', color: '#94a3b8'}} layout="vertical" verticalAlign="middle" align="right" />
                         </RePieChart>
                      </ResponsiveContainer>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* PODCASTS TAB */}
      {activeTab === 'podcasts' && (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Podcast className="text-purple-500" /> Your Podcasts
                </h2>
                <button 
                    onClick={() => setShowPodcastModal(true)}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 shadow-lg shadow-purple-500/20 transition-all"
                >
                    <Plus size={18} /> Start New Podcast
                </button>
            </div>

            {myPodcasts.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center">
                    <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
                        <Mic size={40} className="text-slate-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">You haven't started a podcast yet</h3>
                    <p className="text-slate-400 max-w-md mx-auto mb-8">
                        Launch your own show, distribute episodes, and grow your audience with our professional podcasting tools.
                    </p>
                    <button 
                        onClick={() => setShowPodcastModal(true)}
                        className="bg-white text-slate-900 px-6 py-3 rounded-full font-bold hover:bg-slate-200 transition-colors"
                    >
                        Create Your First Show
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Add New Card */}
                    <div 
                        onClick={() => setShowPodcastModal(true)}
                        className="border-2 border-dashed border-slate-700 hover:border-purple-500 hover:bg-slate-800/30 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all min-h-[300px] group"
                    >
                        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Plus size={32} className="text-slate-400 group-hover:text-purple-400" />
                        </div>
                        <p className="font-bold text-slate-300 group-hover:text-white">Create Another Show</p>
                    </div>

                    {/* Podcast Cards */}
                    {myPodcasts.map(podcast => (
                        <div key={podcast.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-600 transition-all group">
                            <div className="aspect-square relative overflow-hidden">
                                <img src={podcast.cover} alt={podcast.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md text-xs font-bold text-white flex items-center gap-1">
                                    <Activity size={12} className="text-emerald-400" /> Active
                                </div>
                            </div>
                            <div className="p-5">
                                <h3 className="font-bold text-lg text-white mb-1 truncate">{podcast.title}</h3>
                                <p className="text-slate-500 text-sm line-clamp-2 mb-4 h-10">{podcast.desc}</p>
                                
                                <div className="flex items-center justify-between pt-4 border-t border-slate-800">
                                    <span className="text-xs text-slate-400 font-medium">0 Episodes</span>
                                    <button 
                                        onClick={() => setActiveTab('upload')}
                                        className="text-xs bg-purple-600/10 text-purple-400 hover:bg-purple-600 hover:text-white px-3 py-1.5 rounded-lg transition-colors font-medium"
                                    >
                                        Manage
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
      )}

      {/* UPLOAD TAB */}
      {activeTab === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Main Form */}
           <div className="lg:col-span-2 space-y-8">
              {/* File Upload Section */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                 <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                   <FileAudio className="text-emerald-500" /> Media Files
                 </h3>
                 <div 
                    onClick={uploadedFile ? undefined : handleFileUpload}
                    className={`border-2 border-dashed ${uploadedFile ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 hover:border-emerald-500/50 hover:bg-slate-800/30'} rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer group relative min-h-[200px]`}
                 >
                    {!isUploading && !uploadedFile && (
                        <>
                            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <UploadCloud size={32} className="text-slate-400 group-hover:text-emerald-400" />
                            </div>
                            <p className="text-white font-medium mb-1">Click to upload audio</p>
                            <p className="text-slate-500 text-xs">MP3, WAV, AAC, M4A (Max 200MB)</p>
                        </>
                    )}

                    {isUploading && (
                        <div className="w-full max-w-sm">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-emerald-400">Uploading...</span>
                                <span className="text-sm font-medium text-white">{uploadProgress}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-emerald-500 transition-all duration-200"
                                    style={{ width: `${uploadProgress}%` }}
                                ></div>
                            </div>
                            <p className="mt-4 text-xs text-slate-500 animate-pulse">Processing audio waveform...</p>
                        </div>
                    )}

                    {uploadedFile && (
                        <div className="flex flex-col items-center w-full animate-fade-in">
                            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle size={32} className="text-emerald-500" />
                            </div>
                            <p className="text-white font-medium mb-1">{uploadedFile}</p>
                            <p className="text-emerald-400 text-xs mb-6">Ready for processing</p>
                            
                            <button 
                                onClick={handleRemoveFile}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 rounded-lg text-xs font-medium text-slate-400 transition-colors"
                            >
                                <Trash2 size={14} /> Remove / Replace
                            </button>
                        </div>
                    )}
                 </div>
              </div>

              {/* Metadata Section */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
                 <div className="flex items-center justify-between">
                   <h3 className="font-bold text-lg flex items-center gap-2"><Mic2 className="text-blue-500"/> Details</h3>
                   <button onClick={() => setPrompt("A generic prompt to toggle AI section")} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                      <Sparkles size={12} /> Use AI Assistant
                   </button>
                 </div>

                 {/* AI Assistant (Collapsible) */}
                 <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
                    <label className="block text-xs font-medium text-slate-400 mb-2">Describe your content for auto-generated metadata</label>
                    <div className="flex gap-2">
                       <input 
                         className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 outline-none"
                         placeholder="e.g., Tech interview about AI ethics..."
                         value={prompt}
                         onChange={(e) => setPrompt(e.target.value)}
                       />
                       <button 
                         onClick={handleGenerate} 
                         disabled={loadingAI || !prompt}
                         className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                       >
                         {loadingAI ? '...' : 'Generate'}
                       </button>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div>
                       <label className="block text-sm font-medium text-slate-400 mb-1">Title</label>
                       <input 
                         type="text" 
                         value={formData.title}
                         onChange={e => handleInputChange('title', e.target.value)}
                         className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                         placeholder="Episode Title"
                       />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="block text-sm font-medium text-slate-400 mb-1">Category</label>
                          <select 
                            value={formData.category}
                            onChange={e => handleInputChange('category', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-emerald-500 outline-none appearance-none"
                          >
                            {['Music', 'Podcast', 'Education', 'Radio', 'Audiobooks', 'Ugandan Music'].map(c => <option key={c}>{c}</option>)}
                          </select>
                       </div>
                       <div>
                          <label className="block text-sm font-medium text-slate-400 mb-1">Episode No. (Optional)</label>
                          <input 
                            type="text" 
                            value={formData.episodeNumber}
                            onChange={e => handleInputChange('episodeNumber', e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                            placeholder="e.g. 42"
                          />
                       </div>
                    </div>

                    <div>
                       <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                       <textarea 
                         value={formData.description}
                         onChange={e => handleInputChange('description', e.target.value)}
                         className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-emerald-500 outline-none min-h-[100px] resize-y"
                         placeholder="Tell listeners what this is about..."
                       />
                    </div>

                    <div>
                       <label className="block text-sm font-medium text-slate-400 mb-1">Tags (comma separated)</label>
                       <input 
                         type="text" 
                         value={formData.tags}
                         onChange={e => handleInputChange('tags', e.target.value)}
                         className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                         placeholder="jazz, interview, tech, startup"
                       />
                    </div>
                 </div>
              </div>

              <div className="flex justify-end pt-4">
                 <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-lg font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100" disabled={!uploadedFile}>
                    Publish Release
                 </button>
              </div>
           </div>

           {/* Sidebar Options */}
           <div className="space-y-6">
              {/* Thumbnail */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                 <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><ImageIcon size={16}/> Cover Art</h3>
                 <input 
                    type="file" 
                    ref={coverInputRef}
                    className="hidden" 
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverUpload}
                 />
                 <div 
                    onClick={() => coverInputRef.current?.click()}
                    className={`aspect-square border-2 border-dashed ${coverImageError ? 'border-red-500' : 'border-slate-700'} rounded-lg flex items-center justify-center cursor-pointer hover:bg-slate-800 transition-colors relative overflow-hidden group`}
                 >
                    {coverImage ? (
                        <>
                           <img src={coverImage} className="absolute inset-0 w-full h-full object-cover" alt="Cover Preview" />
                           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-xs text-white">
                                <UploadCloud size={24} className="mb-1"/>
                                Replace
                           </div>
                        </>
                    ) : (
                        <div className="text-center p-4">
                           <UploadCloud className="mx-auto mb-2 text-slate-400" />
                           <span className="text-xs text-slate-300">Upload Image</span>
                           <p className="text-[10px] text-slate-500 mt-2">JPG, PNG, WEBP (Max 5MB)</p>
                        </div>
                    )}
                 </div>
                 {coverImageError && (
                    <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                        <AlertTriangle size={12} /> {coverImageError}
                    </p>
                 )}
              </div>

              {/* Scheduling */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                 <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Calendar size={16}/> Scheduling</h3>
                 <div className="space-y-3">
                    <label className="text-xs text-slate-400">Release Date & Time</label>
                    <input 
                       type="datetime-local" 
                       value={formData.scheduledDate}
                       onChange={e => handleInputChange('scheduledDate', e.target.value)}
                       className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                    />
                    <p className="text-[10px] text-slate-500">Leave blank to publish immediately.</p>
                 </div>
              </div>

              {/* Monetization */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                 <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><DollarSign size={16}/> Monetization</h3>
                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <span className="text-sm text-slate-300">Enable Ads</span>
                       <button 
                         onClick={() => handleMonetizationChange('adsEnabled')}
                         className={`w-10 h-5 rounded-full transition-colors relative ${formData.monetization.adsEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                       >
                         <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform ${formData.monetization.adsEnabled ? 'left-6' : 'left-1'}`}></div>
                       </button>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-sm text-slate-300">Premium Only</span>
                       <button 
                         onClick={() => handleMonetizationChange('premiumOnly')}
                         className={`w-10 h-5 rounded-full transition-colors relative ${formData.monetization.premiumOnly ? 'bg-emerald-500' : 'bg-slate-700'}`}
                       >
                         <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform ${formData.monetization.premiumOnly ? 'left-6' : 'left-1'}`}></div>
                       </button>
                    </div>
                    <div className="flex items-center justify-between">
                       <span className="text-sm text-slate-300">Allow Donations</span>
                       <button 
                         onClick={() => handleMonetizationChange('allowDonations')}
                         className={`w-10 h-5 rounded-full transition-colors relative ${formData.monetization.allowDonations ? 'bg-emerald-500' : 'bg-slate-700'}`}
                       >
                         <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform ${formData.monetization.allowDonations ? 'left-6' : 'left-1'}`}></div>
                       </button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* MONETIZATION TAB */}
      {activeTab === 'monetization' && (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
               <div className="bg-gradient-to-br from-emerald-900 to-slate-900 p-8 rounded-2xl border border-emerald-500/30">
                  <h3 className="text-emerald-400 font-medium mb-2">Available Balance</h3>
                  <p className="text-5xl font-bold text-white mb-6">UGX 4,590,000</p>
                  <button className="bg-white text-emerald-900 font-bold px-6 py-3 rounded-lg hover:bg-slate-100 transition-colors">
                     Request Payout
                  </button>
               </div>
               
               <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
                  <h3 className="font-bold mb-4">Payout Methods</h3>
                  <div className="space-y-3">
                     <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-700">
                        <div className="flex items-center gap-3">
                           <CreditCard className="text-slate-400" />
                           <div>
                              <p className="font-medium text-sm">Visa ending in 4242</p>
                              <p className="text-xs text-slate-500">Instant Transfer</p>
                           </div>
                        </div>
                        <span className="text-emerald-500 text-xs font-bold bg-emerald-500/10 px-2 py-1 rounded">Active</span>
                     </div>
                     <div className="flex items-center justify-between p-4 bg-slate-950 rounded-xl border border-slate-800 opacity-70 hover:opacity-100 transition-opacity cursor-pointer">
                        <div className="flex items-center gap-3">
                           <div className="w-6 h-6 bg-slate-700 rounded-full flex items-center justify-center text-[10px] font-bold">M</div>
                           <div>
                              <p className="font-medium text-sm">Mobile Money</p>
                              <p className="text-xs text-slate-500">M-Pesa / MTN</p>
                           </div>
                        </div>
                        <span className="text-slate-400 text-xs">Connect</span>
                     </div>
                  </div>
               </div>
            </div>

            <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
               <h3 className="font-bold mb-6">Recent Transactions</h3>
               <div className="space-y-4">
                  {[1,2,3,4,5].map(i => (
                     <div key={i} className="flex items-center justify-between border-b border-slate-800 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500">
                              <DollarSign size={18} />
                           </div>
                           <div>
                              <p className="text-sm font-medium text-white">Ad Revenue - July</p>
                              <p className="text-xs text-slate-500">Aug {10 + i}, 2024</p>
                           </div>
                        </div>
                        <p className="font-mono text-emerald-400">+ UGX 906,500</p>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      )}
    </div>
  );
};

// --- MAIN APP LAYOUT ---

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [userRole, setUserRole] = useState<UserRole>('free');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Audio State
  const [queue, setQueue] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(-1);
  const [isShuffled, setIsShuffled] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Library/Playlist State
  const [myPlaylists, setMyPlaylists] = useState<Playlist[]>(MOCK_PLAYLISTS);
  const [showCreatePlaylistModal, setShowCreatePlaylistModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');
  const [isCollaborative, setIsCollaborative] = useState(false);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleCreatePlaylist = () => {
     if (!newPlaylistName.trim()) return;
     const newPlaylist: Playlist = {
        id: `pl-${Date.now()}`,
        name: newPlaylistName,
        coverUrl: `https://picsum.photos/300/300?random=${Date.now()}`,
        trackCount: 0
     };
     setMyPlaylists([newPlaylist, ...myPlaylists]);
     setShowCreatePlaylistModal(false);
     setNewPlaylistName('');
     setNewPlaylistDesc('');
     setIsCollaborative(false);
  };

  // Close notifications on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search Logic
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return { tracks: [], playlists: [] };
    const q = searchQuery.toLowerCase();
    return {
      tracks: MOCK_TRACKS.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.artist.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      ),
      playlists: MOCK_PLAYLISTS.filter(p => p.name.toLowerCase().includes(q))
    };
  }, [searchQuery]);

  // Close search on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentTrack = currentTrackIndex >= 0 && queue[currentTrackIndex] ? queue[currentTrackIndex] : null;

  const handlePlay = (track: Track, context: Track[] = []) => {
    // If context provided, set as new queue
    if (context.length > 0) {
      setQueue(context);
      const idx = context.findIndex(t => t.id === track.id);
      setCurrentTrackIndex(idx >= 0 ? idx : 0);
    } else {
      // Just play single track, replace queue
      setQueue([track]);
      setCurrentTrackIndex(0);
    }
    // Close search on play
    setIsSearchOpen(false);
  };

  const handleNext = () => {
    if (queue.length === 0) return;

    if (repeatMode === 'one') {
      // Logic handled in player bar for loop, but buttons force skip usually
    }

    if (isShuffled) {
      const randomIdx = Math.floor(Math.random() * queue.length);
      setCurrentTrackIndex(randomIdx);
    } else {
      if (currentTrackIndex < queue.length - 1) {
        setCurrentTrackIndex(prev => prev + 1);
      } else if (repeatMode === 'all') {
        setCurrentTrackIndex(0);
      }
    }
  };

  const handlePrev = () => {
    if (queue.length === 0) return;
    if (currentTrackIndex > 0) {
      setCurrentTrackIndex(prev => prev - 1);
    } else if (repeatMode === 'all') {
      setCurrentTrackIndex(queue.length - 1);
    }
  };

  const toggleShuffle = () => setIsShuffled(!isShuffled);
  
  const toggleRepeat = () => {
    setRepeatMode(current => {
      if (current === 'off') return 'all';
      if (current === 'all') return 'one';
      return 'off';
    });
  };

  // Determine if user has premium features (Admins and Creators get it too for testing)
  const isPremiumUser = ['premium', 'creator', 'admin'].includes(userRole);

  const NavContent = () => (
    <div className="flex flex-col h-full">
       <div className="p-6 mb-2">
         <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-2">
           <img src="https://i.postimg.cc/gjbsLK09/Cbm-Logo-1-(1).png" alt="CBM Stream Logo" className="w-12 h-12 object-contain" />
           CBM Stream
         </h1>
       </div>
       
       <nav className="flex-1 px-4 space-y-2">
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-4">Discover</p>
          <SidebarItem icon={Home} label="Home" active={view === 'home'} onClick={() => { setView('home'); setIsMobileMenuOpen(false); }} />
          <SidebarItem icon={Search} label="Search" active={view === 'search'} onClick={() => { setView('search'); setIsMobileMenuOpen(false); }} />
          <SidebarItem icon={Library} label="Library" active={view === 'library'} onClick={() => { setView('library'); setIsMobileMenuOpen(false); }} />
          
          {(userRole === 'creator' || userRole === 'admin') && (
            <>
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-8">Studio</p>
              <SidebarItem icon={Mic2} label="Creator Studio" active={view === 'creator'} onClick={() => { setView('creator'); setIsMobileMenuOpen(false); }} />
            </>
          )}

          {userRole === 'admin' && (
            <>
              <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-8">Administration</p>
              <SidebarItem icon={ShieldAlert} label="Admin Panel" active={view === 'admin'} onClick={() => { setView('admin'); setIsMobileMenuOpen(false); }} />
            </>
          )}
       </nav>

       <div className="p-4 border-t border-slate-800">
         <button className="flex items-center gap-3 text-slate-400 hover:text-white px-4 py-2 transition-colors">
            <Settings size={18} />
            <span className="text-sm">Settings</span>
         </button>
         <button className="flex items-center gap-3 text-slate-400 hover:text-rose-400 px-4 py-2 transition-colors">
            <LogOut size={18} />
            <span className="text-sm">Log Out</span>
         </button>
       </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Create Playlist Modal */}
      {showCreatePlaylistModal && (
         <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 animate-fade-in backdrop-blur-sm">
             <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl p-6 shadow-2xl">
                 <div className="flex justify-between items-center mb-6">
                     <h3 className="text-xl font-bold text-white">Create New Playlist</h3>
                     <button onClick={() => setShowCreatePlaylistModal(false)}><X className="text-slate-400 hover:text-white" /></button>
                 </div>
                 
                 <div className="space-y-4">
                     <div>
                         <label className="block text-sm font-medium text-slate-400 mb-1">Name</label>
                         <input 
                            value={newPlaylistName}
                            onChange={(e) => setNewPlaylistName(e.target.value)}
                            placeholder="My Awesome Playlist"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-emerald-500 transition-colors"
                            autoFocus
                         />
                     </div>
                     <div>
                         <label className="block text-sm font-medium text-slate-400 mb-1">Description (Optional)</label>
                         <textarea 
                            value={newPlaylistDesc}
                            onChange={(e) => setNewPlaylistDesc(e.target.value)}
                            placeholder="Vibes for the weekend..."
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 outline-none focus:border-emerald-500 transition-colors min-h-[100px] resize-none"
                         />
                     </div>
                     
                     <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
                        <div>
                            <span className="block text-sm font-medium text-white">Collaborative</span>
                            <span className="text-xs text-slate-400">Let friends add tracks</span>
                        </div>
                        <button 
                            onClick={() => setIsCollaborative(!isCollaborative)}
                            className={`w-11 h-6 rounded-full relative transition-colors ${isCollaborative ? 'bg-emerald-500' : 'bg-slate-700'}`}
                        >
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isCollaborative ? 'left-6' : 'left-1'}`}></div>
                        </button>
                     </div>

                     <div className="flex justify-end gap-3 mt-6">
                         <button 
                            onClick={() => setShowCreatePlaylistModal(false)}
                            className="px-4 py-2 text-slate-400 hover:text-white font-medium"
                         >
                            Cancel
                         </button>
                         <button 
                            onClick={handleCreatePlaylist}
                            disabled={!newPlaylistName.trim()}
                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-emerald-500/20 transition-all"
                         >
                            Create Playlist
                         </button>
                     </div>
                 </div>
             </div>
         </div>
      )}

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
           <div className="w-64 h-full bg-slate-900 border-r border-slate-800" onClick={e => e.stopPropagation()}>
              <NavContent />
           </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden md:block flex-shrink-0 z-10">
        <NavContent />
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-4 md:px-8 bg-slate-950/80 backdrop-blur-md z-20 sticky top-0">
           <div className="flex items-center gap-4 flex-1">
              <button className="md:hidden text-slate-400" onClick={() => setIsMobileMenuOpen(true)}>
                 <Menu size={24} />
              </button>
              
              {/* Persistent Search Bar */}
              <div ref={searchContainerRef} className="relative group max-w-md w-full ml-2 md:ml-0 z-50">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 pointer-events-none" size={18} />
                <input 
                  type="text" 
                  placeholder="Search tracks, artists, playlists..." 
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchOpen(true);
                    if(view !== 'search' && e.target.value.length > 0) {
                        // Optional: Switch to search view automatically if preferred
                        // setView('search'); 
                    }
                  }}
                  onFocus={() => setIsSearchOpen(true)}
                  className="bg-slate-900 border border-slate-700 rounded-full py-2 pl-10 pr-10 text-sm w-full focus:w-full transition-all outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 placeholder-slate-500"
                />
                {searchQuery && (
                  <button 
                    onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    <X size={14} />
                  </button>
                )}

                {/* Dropdown Results */}
                {isSearchOpen && searchQuery.trim().length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-3 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in max-h-[70vh] overflow-y-auto">
                    {/* No Results */}
                    {searchResults.tracks.length === 0 && searchResults.playlists.length === 0 && (
                       <div className="p-8 text-center text-slate-500">
                         <Search size={32} className="mx-auto mb-2 opacity-50" />
                         <p>No results found for "{searchQuery}"</p>
                       </div>
                    )}

                    {/* Track Results */}
                    {searchResults.tracks.length > 0 && (
                      <div className="py-2">
                        <h3 className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-950/50">Tracks</h3>
                        {searchResults.tracks.map(track => (
                          <div 
                            key={track.id} 
                            onClick={() => handlePlay(track, searchResults.tracks)}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 cursor-pointer transition-colors group"
                          >
                             <div className="relative w-10 h-10 flex-shrink-0">
                               <img src={track.coverUrl} className="w-full h-full rounded object-cover" alt="" />
                               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded transition-opacity">
                                  <PlayCircle size={16} className="text-white" />
                               </div>
                             </div>
                             <div className="flex-1 min-w-0">
                               <p className="font-medium text-slate-200 truncate group-hover:text-emerald-400 transition-colors">{track.title}</p>
                               <p className="text-xs text-slate-500 truncate">{track.artist}</p>
                             </div>
                             <span className="text-xs text-slate-600 border border-slate-800 px-2 py-0.5 rounded">{track.category}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Playlist Results */}
                    {searchResults.playlists.length > 0 && (
                      <div className="py-2 border-t border-slate-800">
                        <h3 className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-950/50">Playlists</h3>
                         {searchResults.playlists.map(playlist => (
                           <div 
                             key={playlist.id} 
                             onClick={() => { setView('library'); setIsSearchOpen(false); }}
                             className="flex items-center gap-3 px-4 py-3 hover:bg-slate-800 cursor-pointer transition-colors"
                           >
                              <div className="w-10 h-10 bg-slate-800 rounded flex items-center justify-center flex-shrink-0 text-slate-400">
                                <Disc size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-slate-200 truncate">{playlist.name}</p>
                                <p className="text-xs text-slate-500 truncate">{playlist.trackCount} tracks</p>
                              </div>
                           </div>
                         ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
           </div>

           <div className="flex items-center gap-4 hidden md:flex">
              {/* Role Switcher (For Demo) */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg flex items-center px-2 py-1">
                 <span className="text-[10px] text-slate-500 uppercase font-bold mr-2">View As:</span>
                 <select 
                   value={userRole} 
                   onChange={(e) => setUserRole(e.target.value as UserRole)}
                   className="bg-transparent text-xs text-white outline-none font-medium cursor-pointer"
                 >
                   <option value="free">Casual Listener</option>
                   <option value="premium">Premium</option>
                   <option value="creator">Creator</option>
                   <option value="admin">Admin</option>
                 </select>
              </div>

               {/* Notification Bell */}
              <div ref={notificationRef} className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="text-slate-400 hover:text-white transition-colors relative p-2"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-slate-900 animate-pulse"></div>
                  )}
                </button>
                
                {isNotificationsOpen && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in z-50">
                    <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
                       <h3 className="font-bold text-sm">Notifications</h3>
                       {unreadCount > 0 && (
                         <button 
                           onClick={handleMarkAllRead}
                           className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                         >
                           <CheckCheck size={14} /> Mark all read
                         </button>
                       )}
                    </div>
                    <div className="max-h-[60vh] overflow-y-auto">
                       {notifications.length === 0 ? (
                         <div className="p-8 text-center text-slate-500">
                           <p>No notifications yet.</p>
                         </div>
                       ) : (
                         notifications.map(notification => (
                           <div 
                             key={notification.id} 
                             onClick={() => handleMarkAsRead(notification.id)}
                             className={`p-4 border-b border-slate-800 last:border-0 hover:bg-slate-800/50 cursor-pointer transition-colors flex gap-3 ${!notification.read ? 'bg-slate-800/20' : ''}`}
                           >
                              <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                notification.type === 'episode' ? 'bg-purple-500/20 text-purple-400' :
                                notification.type === 'recommendation' ? 'bg-amber-500/20 text-amber-400' :
                                notification.type === 'announcement' ? 'bg-blue-500/20 text-blue-400' :
                                'bg-emerald-500/20 text-emerald-400'
                              }`}>
                                 {notification.type === 'episode' && <PlayCircle size={16} />}
                                 {notification.type === 'recommendation' && <Sparkles size={16} />}
                                 {notification.type === 'announcement' && <Megaphone size={16} />}
                                 {notification.type === 'playlist' && <ListMusic size={16} />}
                              </div>
                              <div className="flex-1">
                                 <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-sm font-medium ${!notification.read ? 'text-white' : 'text-slate-400'}`}>{notification.title}</h4>
                                    {!notification.read && <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5"></div>}
                                 </div>
                                 <p className="text-xs text-slate-500 leading-relaxed mb-2">{notification.message}</p>
                                 <span className="text-[10px] text-slate-600 font-medium">{notification.timestamp}</span>
                              </div>
                           </div>
                         ))
                       )}
                    </div>
                  </div>
                )}
              </div>

              {!isPremiumUser && (
                <button onClick={() => setUserRole('premium')} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors shadow-lg shadow-emerald-500/20 flex items-center gap-1">
                  Upgrade <Crown size={14} fill="currentColor" />
                </button>
              )}
              {isPremiumUser && (
                 <div className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-amber-500/20 to-yellow-600/20 border border-amber-500/50 rounded-full">
                    <Crown size={12} className="text-amber-400" fill="currentColor"/>
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wide">Premium</span>
                 </div>
              )}

              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 border-2 border-slate-800 cursor-pointer">
                 <img src="https://picsum.photos/100/100" className="rounded-full w-full h-full" alt="Profile" />
              </div>
           </div>
        </header>

        {/* Scrollable View Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-8">
           {view === 'home' && <HomePage onPlay={handlePlay} />}
           
           {view === 'search' && (
             <div className="animate-fade-in">
               {!searchQuery ? (
                 <div className="space-y-12">
                     <div className="text-center mt-8 mb-12">
                         <h1 className="text-4xl font-bold mb-4 bg-gradient-to-br from-white to-slate-500 bg-clip-text text-transparent">Find your next favorite</h1>
                         <div className="max-w-xl mx-auto relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input 
                                placeholder="What do you want to listen to?" 
                                className="w-full bg-slate-900 border border-slate-700 rounded-full py-4 pl-12 pr-6 text-lg focus:border-emerald-500 outline-none shadow-xl shadow-black/50"
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoFocus
                            />
                         </div>
                     </div>

                     {/* Browse All Genres Grid */}
                     <section>
                        <h2 className="text-xl font-bold mb-6">Browse All</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {[
                                { name: 'Pop', color: 'bg-pink-600' },
                                { name: 'Hip-Hop', color: 'bg-orange-600' },
                                { name: 'Podcast', color: 'bg-emerald-600' },
                                { name: 'Ugandan Music', color: 'bg-yellow-600' },
                                { name: 'Audiobooks', color: 'bg-cyan-600' },
                                { name: 'Live Events', color: 'bg-purple-600' },
                                { name: 'Made For You', color: 'bg-blue-800' },
                                { name: 'New Releases', color: 'bg-rose-600' },
                                { name: 'Latin', color: 'bg-yellow-600' },
                                { name: 'Educational', color: 'bg-teal-600' },
                                { name: 'Documentary', color: 'bg-stone-600' },
                                { name: 'Comedy', color: 'bg-indigo-600' },
                            ].map((genre) => (
                                <div key={genre.name} className={`${genre.color} h-32 rounded-xl p-4 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform`}>
                                    <h3 className="font-bold text-lg">{genre.name}</h3>
                                    <div className="absolute -right-4 -bottom-2 rotate-[25deg] shadow-lg">
                                        <div className="w-16 h-16 bg-black/20 rounded-lg"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                     </section>
                 </div>
               ) : (
                 <div>
                   <h2 className="text-2xl font-bold mb-6">Search Results for "{searchQuery}"</h2>
                   {searchResults.tracks.length > 0 && (
                      <div className="mb-8">
                        <h3 className="text-lg font-semibold text-slate-400 mb-4">Tracks</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                          {searchResults.tracks.map(track => (
                            <TrackCard key={track.id} track={track} onClick={() => handlePlay(track, searchResults.tracks)} />
                          ))}
                        </div>
                      </div>
                   )}
                   {searchResults.playlists.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-slate-400 mb-4">Playlists</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {searchResults.playlists.map(pl => (
                            <div key={pl.id} className="bg-slate-900 p-4 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer group">
                                <img src={pl.coverUrl} className="w-full aspect-square object-cover rounded-lg mb-3 shadow-md group-hover:shadow-xl transition-all" alt={pl.name} />
                                <h3 className="font-bold truncate">{pl.name}</h3>
                                <p className="text-xs text-slate-500">{pl.trackCount} tracks</p>
                            </div>
                          ))}
                        </div>
                      </div>
                   )}
                   {searchResults.tracks.length === 0 && searchResults.playlists.length === 0 && (
                      <p className="text-slate-500">No matches found.</p>
                   )}
                 </div>
               )}
             </div>
           )}

           {view === 'library' && (
             <div className="pb-32 animate-fade-in">
               <div className="flex items-center justify-between mb-8">
                 <h1 className="text-3xl font-bold">Your Library</h1>
                 <button 
                    onClick={() => setShowCreatePlaylistModal(true)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors shadow-lg shadow-emerald-500/20"
                 >
                    <Plus size={18} /> New Playlist
                 </button>
               </div>

               {/* Smart Collections Section */}
               <section className="mb-10">
                  <h2 className="text-lg font-bold text-slate-300 mb-4 flex items-center gap-2"><Sparkles size={16} className="text-purple-400"/> Smart Collections</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[{name: 'Daily Mix 1', desc: 'Made for you', color: 'from-emerald-800'}, {name: 'On Repeat', desc: 'Songs you love right now', color: 'from-blue-800'}, {name: 'Discovery Weekly', desc: 'New music for you', color: 'from-pink-800'}].map((mix) => (
                        <div key={mix.name} className={`h-24 bg-gradient-to-r ${mix.color} to-slate-900 rounded-xl p-4 flex items-center gap-4 cursor-pointer hover:bg-opacity-80 transition-opacity border border-white/5`}>
                           <div className="w-16 h-16 bg-white/10 rounded flex items-center justify-center">
                               <Music size={24} className="text-white/80" />
                           </div>
                           <div>
                               <h3 className="font-bold text-lg">{mix.name}</h3>
                               <p className="text-xs text-white/60">{mix.desc}</p>
                           </div>
                        </div>
                    ))}
                  </div>
               </section>

               {/* User Playlists */}
               <section>
                 <h2 className="text-lg font-bold text-slate-300 mb-4">My Playlists</h2>
                 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {myPlaylists.map(pl => (
                      <div key={pl.id} className="bg-slate-900 p-4 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer group relative">
                          <div className="relative aspect-square mb-3">
                              <img src={pl.coverUrl} className="w-full h-full object-cover rounded-lg shadow-md group-hover:shadow-xl transition-all" alt={pl.name} />
                              <div className="absolute top-2 right-2 flex gap-1">
                                  {/* Collaborative Badge (Simulated for new playlists) */}
                                  {pl.id.startsWith('pl-') && (
                                     <div className="bg-blue-600 p-1.5 rounded-full text-white" title="Collaborative Playlist">
                                         <Users size={12} />
                                     </div>
                                  )}
                              </div>
                              <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                                  <button className="p-2 bg-black/60 hover:bg-emerald-500 rounded-full text-white backdrop-blur-md transition-colors shadow-lg" onClick={(e) => { e.stopPropagation(); /* Play */ }}>
                                      <PlayCircle size={20} />
                                  </button>
                              </div>
                          </div>
                          
                          <div className="flex justify-between items-start">
                             <div className="flex-1 min-w-0">
                                <h3 className="font-bold truncate">{pl.name}</h3>
                                <p className="text-xs text-slate-500">{pl.trackCount} tracks</p>
                             </div>
                             <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="text-slate-400 hover:text-white p-1" title="Share Playlist">
                                   <Share2 size={14} />
                                </button>
                             </div>
                          </div>
                      </div>
                    ))}
                 </div>
               </section>
             </div>
           )}

           {view === 'creator' && <CreatorStudio />}
           {view === 'admin' && <AdminDashboard />}
        </div>

        {/* Persistent Player */}
        <PlayerBar 
          currentTrack={currentTrack} 
          queue={queue}
          onNext={handleNext}
          onPrev={handlePrev}
          onToggleShuffle={toggleShuffle}
          onToggleRepeat={toggleRepeat}
          isShuffled={isShuffled}
          repeatMode={repeatMode}
          isPremium={isPremiumUser}
        />
      </main>
    </div>
  );
};

export default App;

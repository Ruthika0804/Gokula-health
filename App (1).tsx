/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { 
  Beef, 
  Milk, 
  Syringe, 
  TrendingUp, 
  Plus, 
  ChevronRight,
  Home,
  Menu,
  X,
  AlertCircle,
  LogIn,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO } from 'date-fns';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';
import { Cattle, MilkRecord, Vaccination } from './types';
import { 
  auth, 
  signInWithGoogle, 
  signOut, 
  cattleService, 
  milkService, 
  vaccinationService 
} from './services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

// Component Imports
import CattleList from './components/CattleList';
import MilkDiary from './components/MilkDiary';
import VaccinationSchedule from './components/VaccinationSchedule';

type View = 'dashboard' | 'cattle' | 'milk' | 'vaccinations';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [cattleList, setCattleList] = useState<Cattle[]>([]);
  const [milkRecords, setMilkRecords] = useState<MilkRecord[]>([]);
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u) {
        fetchData();
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchData = async () => {
    const [cattle, milk, vacs] = await Promise.all([
      cattleService.getAll(),
      milkService.getAll(),
      vaccinationService.getAll()
    ]);
    setCattleList(cattle);
    setMilkRecords(milk);
    setVaccinations(vacs);
  };

  // Statistics
  const averageYield = useMemo(() => {
    if (milkRecords.length === 0) return 0;
    const total = milkRecords.reduce((acc, rec) => acc + rec.morningYield + rec.eveningYield, 0);
    return (total / milkRecords.length).toFixed(1);
  }, [milkRecords]);

  const upcomingVaccinations = useMemo(() => {
    return vaccinations.filter(v => v.status === 'pending').length;
  }, [vaccinations]);

  // Handlers
  const handleAddCattle = async (newCow: Omit<Cattle, 'id' | 'createdAt' | 'ownerId'>) => {
    if (!user) return;
    const cowData = {
      ...newCow,
      ownerId: user.uid,
      createdAt: Date.now(),
    };
    await cattleService.add(cowData);
    fetchData();
  };

  const handleDeleteCattle = async (id: string) => {
    await cattleService.delete(id);
    fetchData();
  };

  const handleAddMilkRecord = async (rec: Omit<MilkRecord, 'id' | 'ownerId'>) => {
    if (!user) return;
    await milkService.add({ ...rec, ownerId: user.uid });
    fetchData();
  };

  const handleAddVaccination = async (vac: Omit<Vaccination, 'id' | 'ownerId'>) => {
    if (!user) return;
    await vaccinationService.add({ ...vac, ownerId: user.uid });
    fetchData();
  };

  const handleToggleVaccination = async (id: string) => {
    const v = vaccinations.find(vac => vac.id === id);
    if (!v) return;
    const updates: Partial<Vaccination> = {
      status: v.status === 'pending' ? 'completed' : 'pending',
      completedDate: v.status === 'pending' ? format(new Date(), 'yyyy-MM-dd') : undefined
    };
    await vaccinationService.update(id, updates);
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-emerald-950 font-sans relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full">
           <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-500/20 blur-[120px] animate-pulse" />
           <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-amber-500/10 blur-[150px]" />
        </div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full glass-card p-12 rounded-[4rem] text-center relative z-10 border border-white/40"
        >
          <div className="w-24 h-24 glass rounded-[2.5rem] flex items-center justify-center text-white mx-auto mb-10 shadow-full relative">
            <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 rounded-full" />
            <Beef className="w-12 h-12 relative z-10" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-4 text-emerald-950">Gokula Health</h1>
          <p className="text-emerald-950/50 font-bold mb-12 leading-relaxed uppercase tracking-widest text-[10px]">
            The Digital Health card for cattle
          </p>
          <button 
            onClick={signInWithGoogle}
            className="w-full py-5 bg-emerald-950 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-4 hover:bg-black hover:shadow-2xl transition-all active:scale-95 group shadow-full"
          >
            <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            Login with Secure ID
          </button>
          <p className="mt-10 text-[10px] font-bold text-emerald-900/30 uppercase tracking-[2px]">Trusted by 10k+ Farmers</p>
        </motion.div>
      </div>
    );
  }

  const renderDashboard = () => (
    <div className="space-y-12">
      <header className="flex justify-between items-end mb-4">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Gokula-Health</h1>
          <p className="text-emerald-200/80 font-semibold mt-1">Livestock Digital Health Passport • Sector 42 Rural</p>
        </div>
        <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 hidden md:block">
          <span className="text-white font-bold text-sm tracking-tight">{format(new Date(), 'MMM dd, yyyy')}</span>
        </div>
      </header>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard 
          icon={<Beef className="w-7 h-7 text-white" />}
          label="Total Cattle"
          value={cattleList.length.toString()}
          color="bg-emerald-600 shadow-emerald-500/20"
        />
        <StatCard 
          icon={<Milk className="w-7 h-7 text-white" />}
          label="Avg Daily Yield"
          value={`${averageYield} L`}
          color="bg-blue-600 shadow-blue-500/20"
        />
        <StatCard 
          icon={<Syringe className="w-7 h-7 text-white" />}
          label="Vaccinations Due"
          value={upcomingVaccinations.toString()}
          color="bg-red-600 shadow-red-500/20"
        />
        <StatCard 
          icon={<TrendingUp className="w-7 h-7 text-white" />}
          label="Yield Trend"
          value="+12%"
          color="bg-purple-600 shadow-purple-500/20"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Yield Chart */}
        <div className="lg:col-span-7 glass-card p-10 rounded-[40px] overflow-hidden relative">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-black flex items-center gap-4 text-emerald-950">
              <TrendingUp className="w-7 h-7 text-emerald-600" />
              Milk Diary History
            </h2>
            <div className="flex gap-4">
               <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-600">
                  <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Yield
               </div>
            </div>
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={milkRecords.slice(-7).reverse().sort((a,b) => a.date.localeCompare(b.date))}>
                <defs>
                  <linearGradient id="colorMilk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 11, fontWeight: 800 }}
                  tickFormatter={(val) => format(parseISO(val), 'EEE')}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 11, fontWeight: 800 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '32px', border: '1px solid rgba(255,255,255,0.4)', backdropFilter: 'blur(16px)', background: 'rgba(255,255,255,0.8)', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.1)', padding: '24px' }}
                  itemStyle={{ fontSize: '14px', fontWeight: 'bold', color: '#064e3b' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={(d) => d.morningYield + d.eveningYield} 
                  name="Total Yield"
                  stroke="#10b981" 
                  strokeWidth={5}
                  fillOpacity={1} 
                  fill="url(#colorMilk)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Health Timeline */}
        <div className="lg:col-span-5 bg-white/20 backdrop-blur-md rounded-[40px] p-10 border border-white/20 flex flex-col gap-6 shadow-2xl">
          <h3 className="text-white text-2xl font-black flex items-center gap-4">
            <Syringe className="w-7 h-7" /> Health Timeline
          </h3>
          
          <div className="space-y-6 flex-1 overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar">
            {vaccinations.filter(v => v.status === 'pending').slice(0, 3).map(v => (
              <div 
                key={v.id}
                onClick={() => setCurrentView('vaccinations')}
                className="bg-red-500/20 border border-red-500/40 p-6 rounded-3xl flex items-center gap-6 cursor-pointer hover:bg-red-500/30 transition-all group"
              >
                <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white font-black shadow-lg shadow-red-500/20 group-hover:scale-110 transition-transform">!</div>
                <div>
                  <p className="text-white font-black text-lg tracking-tight leading-tight">{v.type}</p>
                  <p className="text-red-100/70 text-xs font-bold uppercase tracking-widest mt-2">
                    {cattleList.find(c => c.id === v.cattleId)?.name} • {format(parseISO(v.scheduledDate), 'MMM dd')}
                  </p>
                </div>
              </div>
            ))}
            
            {vaccinations.filter(v => v.status === 'completed').slice(0, 3).map(v => (
              <div 
                key={v.id}
                className="bg-white/10 p-6 rounded-3xl flex items-center gap-6 border border-white/5 opacity-80"
              >
                <div className="w-12 h-12 bg-emerald-500/50 rounded-full flex items-center justify-center text-white font-black">✓</div>
                <div>
                  <p className="text-white/90 font-black text-lg tracking-tight leading-tight">{v.type}</p>
                  <p className="text-white/40 text-xs font-bold uppercase tracking-widest mt-2">Completed</p>
                </div>
              </div>
            ))}

            {vaccinations.length === 0 && (
              <div className="text-center py-20 px-6">
                <p className="text-white/40 font-black uppercase tracking-widest text-sm">No health records found</p>
              </div>
            )}
          </div>

          <button 
            onClick={() => setCurrentView('vaccinations')}
            className="w-full bg-white text-emerald-950 font-black py-5 rounded-[2rem] shadow-xl hover:shadow-2xl hover:-translate-y-1 active:scale-95 transition-all text-sm uppercase tracking-widest"
          >
            Manage Health Passport +
          </button>
        </div>
      </div>

      {/* Cattle Passport List */}
      <div className="glass-light p-12 rounded-[48px] relative overflow-hidden">
        <Beef className="absolute -bottom-32 -right-32 w-96 h-96 text-emerald-800/5 rotate-[35deg] -z-0" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-black tracking-tight text-emerald-950">Active Herd</h2>
              <p className="text-emerald-900/40 font-bold uppercase tracking-widest text-[10px] mt-2">Digital Livestock Passports</p>
            </div>
            <button 
              onClick={() => setCurrentView('cattle')}
              className="px-8 py-4 rounded-2xl bg-emerald-950 text-white text-xs font-black uppercase tracking-[0.2em] hover:bg-emerald-800 transition-all active:scale-95 shadow-2xl shadow-emerald-950/20"
            >
              Manage Passports
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {cattleList.slice(0, 4).map(cow => (
              <div 
                key={cow.id} 
                onClick={() => setCurrentView('cattle')}
                className="group p-8 rounded-[40px] bg-white border border-white/50 hover:shadow-2xl transition-all cursor-pointer flex flex-col gap-6"
              >
                <div className="w-24 h-24 rounded-3xl bg-emerald-50 flex items-center justify-center shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500">
                  <Beef className="w-12 h-12 group-hover:scale-110 transition-transform" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0 animate-pulse"></span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Active Passport</span>
                  </div>
                  <h3 className="font-black text-2xl text-emerald-950 tracking-tight mt-1">{cow.name}</h3>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-emerald-50">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tag ID</span>
                    <span className="text-sm font-mono font-bold text-emerald-800">#{cow.earTag}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-slate-900 font-sans selection:bg-emerald-100 relative overflow-hidden">
      {/* Design Accents */}
      <div className="fixed -top-20 -right-20 w-80 h-80 bg-amber-400/10 blur-[100px] rounded-full pointer-events-none z-0"></div>
      <div className="fixed -bottom-20 -left-20 w-80 h-80 bg-emerald-400/10 blur-[100px] rounded-full pointer-events-none z-0"></div>

      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed bottom-8 right-8 z-50">
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-5 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 text-white shadow-2xl active:scale-90 transition-all"
        >
          {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <div className="max-w-[1800px] mx-auto flex h-screen overflow-hidden relative z-10">
        {/* Navigation Sidebar */}
        <nav className={cn(
          "fixed inset-0 z-40 lg:relative lg:z-0 lg:flex w-24 flex-col bg-white/10 backdrop-blur-xl border-r border-white/20 transition-transform duration-500 ease-in-out transform items-center py-12 gap-12",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shadow-lg border border-white/30 shrink-0">
            <Beef className="w-8 h-8 text-white" />
          </div>

          <div className="flex flex-col gap-8">
            <NavIcon 
              active={currentView === 'dashboard'} 
              onClick={() => { setCurrentView('dashboard'); setIsSidebarOpen(false); }}
              icon={<Home className="w-6 h-6" />}
              label="Home"
            />
            <NavIcon 
              active={currentView === 'cattle'} 
              onClick={() => { setCurrentView('cattle'); setIsSidebarOpen(false); }}
              icon={<Beef className="w-6 h-6" />}
              label="Livestock"
            />
            <NavIcon 
              active={currentView === 'milk'} 
              onClick={() => { setCurrentView('milk'); setIsSidebarOpen(false); }}
              icon={<Milk className="w-6 h-6" />}
              label="Milk Diary"
            />
            <NavIcon 
              active={currentView === 'vaccinations'} 
              onClick={() => { setCurrentView('vaccinations'); setIsSidebarOpen(false); }}
              icon={<Syringe className="w-6 h-6" />}
              label="Vaccination"
            />
          </div>

          <div className="mt-auto flex flex-col items-center gap-6">
            <div className="w-12 h-12 rounded-full border-2 border-white/40 overflow-hidden shadow-lg">
              <div className="w-full h-full bg-gradient-to-br from-amber-200 to-orange-300" />
            </div>
            <button 
              onClick={signOut}
              className="p-3 rounded-xl hover:bg-white/10 text-white/40 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-8 md:p-12 lg:p-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentView === 'dashboard' && renderDashboard()}
              {currentView === 'cattle' && <CattleList cattle={cattleList} onAdd={handleAddCattle} onDelete={handleDeleteCattle} />}
              {currentView === 'milk' && <MilkDiary cattle={cattleList} records={milkRecords} onAddRecord={handleAddMilkRecord} />}
              {currentView === 'vaccinations' && (
                <VaccinationSchedule 
                  cattle={cattleList} 
                  vaccinations={vaccinations} 
                  onToggleStatus={handleToggleVaccination}
                  onAddVaccination={handleAddVaccination}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function NavIcon({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button 
      onClick={onClick}
      title={label}
      className={cn(
        "w-16 h-16 rounded-[24px] flex items-center justify-center transition-all duration-500 relative group",
        active 
          ? "glass-card bg-white text-emerald-950 scale-110 shadow-[0_0_30px_rgba(255,255,255,0.2)]" 
          : "text-emerald-100/40 hover:text-white hover:bg-white/5 hover:scale-105"
      )}
    >
      <div className={cn("relative z-10 p-2", active ? "scale-110" : "group-hover:scale-110 transition-transform")}>
        {icon}
      </div>
      {active && (
        <motion.div 
          layoutId="nav-glow"
          className="absolute inset-0 bg-white/10 blur-xl rounded-full -z-0"
        />
      )}
    </button>
  );
}

function StatCard({ icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <div className="bg-white/40 backdrop-blur-lg rounded-[32px] p-8 border border-white/30 shadow-xl flex flex-col justify-between transition-all duration-300 hover:bg-white/50 group">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-950/60">{label}</p>
        <p className="text-4xl font-black text-emerald-950 mt-3 tracking-tighter">{value}</p>
      </div>
      <div className={cn("mt-6 p-4 rounded-2xl bg-white/20 border border-white/30 inline-flex items-center justify-center w-fit group-hover:scale-110 transition-transform", color)}>
        {icon}
      </div>
    </div>
  );
}

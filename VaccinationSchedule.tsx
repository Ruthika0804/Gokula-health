import { useState } from 'react';
import { Syringe, Calendar, CheckCircle2, Clock, AlertTriangle, Plus, ChevronRight, Beef } from 'lucide-react';
import { format, parseISO, isAfter, isBefore, addDays } from 'date-fns';
import { Cattle, Vaccination } from '../types';
import { cn } from '../lib/utils';

interface VaccinationScheduleProps {
  cattle: Cattle[];
  vaccinations: Vaccination[];
  onToggleStatus: (id: string) => void;
  onAddVaccination: (v: Omit<Vaccination, 'id' | 'ownerId'>) => void;
}

export default function VaccinationSchedule({ cattle, vaccinations, onToggleStatus, onAddVaccination }: VaccinationScheduleProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newVac, setNewVac] = useState({
    cattleId: cattle[0]?.id || '',
    type: '',
    scheduledDate: format(new Date(), 'yyyy-MM-dd'),
    status: 'pending' as const,
    notes: '',
  });

  const sortedVaccinations = [...vaccinations].sort((a, b) => 
    a.scheduledDate.localeCompare(b.scheduledDate)
  );

  const pending = sortedVaccinations.filter(v => v.status === 'pending');
  const completed = sortedVaccinations.filter(v => v.status === 'completed');

  const handleSubmit = (e: any) => {
    e.preventDefault();
    onAddVaccination(newVac);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tight">Medical Intelligence</h2>
          <p className="text-emerald-200/60 font-bold uppercase tracking-widest text-[10px] mt-2">Health Passport & Vaccination Logistics</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-white text-emerald-950 rounded-[1.5rem] font-black uppercase tracking-widest text-xs shadow-2xl hover:shadow-white/10 hover:-translate-y-1 transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-5 h-5" />
          Schedule Treatment
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* Upcoming Section */}
          <section>
            <h3 className="text-[10px] font-black uppercase tracking-[3px] text-white/40 mb-6 flex items-center gap-3">
              <Clock className="w-4 h-4" /> Pending Appointments
            </h3>
            <div className="space-y-4">
              {pending.map(v => {
                const cow = cattle.find(c => c.id === v.cattleId);
                const isOverdue = isBefore(parseISO(v.scheduledDate), new Date());

                return (
                  <div key={v.id} className="group glass-light p-6 rounded-[32px] border border-white/20 flex items-center gap-6 hover:shadow-2xl transition-all duration-500 hover:-translate-y-1">
                    <div className={cn(
                      "w-16 h-16 rounded-[24px] flex items-center justify-center shrink-0 shadow-lg",
                      isOverdue ? "bg-red-500 text-white shadow-red-500/20" : "bg-emerald-500 text-white shadow-emerald-500/20"
                    )}>
                      <Syringe className="w-8 h-8" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xl font-black text-emerald-950 truncate tracking-tight">{v.type}</h4>
                      <p className="text-xs text-emerald-900/40 font-bold mt-1">
                        For <span className="text-emerald-950">{cow?.name}</span> • Due {format(parseISO(v.scheduledDate), 'MMM dd, yyyy')}
                      </p>
                    </div>
                    {isOverdue && (
                      <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-red-500 text-white text-[10px] font-black uppercase tracking-wider shadow-lg shadow-red-500/20">
                        <AlertTriangle className="w-3 h-3" /> Overdue
                      </div>
                    )}
                    <button 
                      onClick={() => onToggleStatus(v.id)}
                      className="ml-4 w-14 h-14 rounded-full border-4 border-emerald-900/5 flex items-center justify-center text-emerald-900/10 hover:border-emerald-500 hover:text-emerald-500 transition-all active:scale-95 bg-white/50"
                    >
                      <CheckCircle2 className="w-8 h-8" />
                    </button>
                  </div>
                );
              })}
              {pending.length === 0 && (
                <div className="bg-white/10 backdrop-blur-md border-4 border-dashed border-white/20 rounded-[40px] p-16 text-center">
                  <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-white/40" />
                  </div>
                  <p className="text-white/60 font-black uppercase tracking-widest text-xs">All cattle are up to speed.</p>
                </div>
              )}
            </div>
          </section>

          {/* Completed Section */}
          <section>
            <h3 className="text-[10px] font-black uppercase tracking-[3px] text-white/20 mb-6 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4" /> Historical Registry
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-40">
              {completed.map(v => {
                const cow = cattle.find(c => c.id === v.cattleId);
                return (
                  <div key={v.id} className="glass-light p-5 rounded-3xl border border-white/10 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-950/10 text-emerald-950 flex items-center justify-center shrink-0">
                      <Syringe className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-black text-emerald-950 truncate line-through tracking-tight">{v.type}</h4>
                      <p className="text-[10px] text-emerald-900/40 font-bold">
                         {cow?.name} • Done {v.completedDate ? format(parseISO(v.completedDate), 'MMM dd') : 'N/A'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="space-y-10">
          <div className="bg-emerald-950 p-10 rounded-[48px] text-white shadow-2xl relative overflow-hidden group">
            <Beef className="absolute -top-10 -right-10 w-56 h-56 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-1000" />
            <h3 className="text-2xl font-black tracking-tight mb-4 pr-10">Elite Health Passport</h3>
            <p className="text-emerald-200/60 font-medium text-sm leading-relaxed mb-10">
              Maintaining rigorous health record synchronization increases livestock valuation by up to 25% in digital markets.
            </p>
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] bg-white/10 backdrop-blur-md w-fit px-6 py-3 rounded-full border border-white/10">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Bio-Security Clear
            </div>
          </div>

          <div className="glass-card p-10 rounded-[48px]">
            <h4 className="text-[10px] font-black uppercase tracking-[3px] text-emerald-900/30 mb-8">Bio-Safety Guidelines</h4>
            <ul className="space-y-6">
              <li className="flex gap-4 group">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  <span className="text-xs font-black">01</span>
                </div>
                <div>
                  <h5 className="text-sm font-black text-emerald-950 tracking-tight">Post-Injection Flush</h5>
                  <p className="text-[11px] text-emerald-900/40 font-bold mt-1">Provide unlimited fresh water access after vaccination.</p>
                </div>
              </li>
              <li className="flex gap-4 group">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-600 shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-all">
                  <span className="text-xs font-black">02</span>
                </div>
                <div>
                  <h5 className="text-sm font-black text-emerald-950 tracking-tight">Tag Site Integrity</h5>
                  <p className="text-[11px] text-emerald-900/40 font-bold mt-1">Sanitize ear-tag perimeter daily to prevent secondary infection.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-emerald-950/40 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-lg rounded-[48px] shadow-full overflow-hidden animate-in zoom-in duration-300">
            <div className="p-12">
              <h3 className="text-3xl font-black text-emerald-950 mb-2">Initialize Record</h3>
              <p className="text-emerald-900/50 font-bold mb-10">Medical scheduler for the livestock registry.</p>
              
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Select Registered Asset</label>
                  <select 
                    value={newVac.cattleId}
                    onChange={e => setNewVac({ ...newVac, cattleId: e.target.value })}
                    className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-black text-emerald-950 text-base"
                  >
                    {cattle.map(c => (
                      <option key={c.id} value={c.id} className="text-emerald-950">{c.name} ({c.earTag})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Diagnosis / Vaccine Type</label>
                  <input 
                    required
                    placeholder="e.g. FMD Prophylaxis, Anthrax Shot..."
                    value={newVac.type}
                    onChange={e => setNewVac({ ...newVac, type: e.target.value })}
                    className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-black text-emerald-950"
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Scheduled Protocol Date</label>
                  <input 
                    type="date"
                    required
                    value={newVac.scheduledDate}
                    onChange={e => setNewVac({ ...newVac, scheduledDate: e.target.value })}
                    className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-black text-emerald-950 shadow-inner"
                  />
                </div>

                <div className="pt-10 flex gap-6">
                  <button 
                    type="button" 
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-5 font-black text-xs uppercase tracking-widest text-emerald-900/40 hover:text-emerald-900 transition-colors"
                  >
                    Discard
                  </button>
                  <button 
                    type="submit" 
                    className="flex-1 py-5 bg-emerald-950 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-black hover:shadow-black/10 hover:-translate-y-1 transition-all"
                  >
                    Confirm Protocol
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

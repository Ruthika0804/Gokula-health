import { useState } from 'react';
import { Plus, Search, Beef, MoreVertical, Trash2, Edit2, Camera } from 'lucide-react';
import { Cattle } from '../types';
import { cn } from '../lib/utils';

interface CattleListProps {
  cattle: Cattle[];
  onAdd: (cow: Omit<Cattle, 'id' | 'createdAt' | 'ownerId'>) => void;
  onDelete: (id: string) => void;
}

export default function CattleList({ cattle, onAdd, onDelete }: CattleListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newCow, setNewCow] = useState({
    name: '',
    earTag: '',
    breed: '',
    gender: 'Cow' as const,
    birthDate: '',
  });

  const filteredCattle = cattle.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.earTag.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: any) => {
    e.preventDefault();
    onAdd(newCow);
    setIsAdding(false);
    setNewCow({ name: '', earTag: '', breed: '', gender: 'Cow', birthDate: '' });
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-white tracking-tight">Herd Passports</h2>
          <p className="text-emerald-200/60 font-bold uppercase tracking-widest text-[10px] mt-2">Active Livestock Profiles</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center justify-center gap-3 px-8 py-4 bg-white text-emerald-950 rounded-[1.5rem] font-black uppercase tracking-widest text-xs shadow-2xl hover:shadow-white/10 hover:-translate-y-1 transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-5 h-5" />
          Add New Passport
        </button>
      </div>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/40 w-6 h-6 group-focus-within:text-white transition-colors" />
        <input 
          type="text" 
          placeholder="Search by name or ear tag..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-16 pr-8 py-5 bg-white/10 backdrop-blur-md border border-white/20 rounded-[2rem] text-white placeholder:text-white/30 focus:outline-none focus:ring-4 focus:ring-white/5 focus:border-white/40 transition-all font-medium"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredCattle.map(cow => (
          <div key={cow.id} className="group glass-light rounded-[40px] overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
            <div className="aspect-[16/10] bg-emerald-950/20 relative overflow-hidden">
              {cow.photoUrl ? (
                <img src={cow.photoUrl} alt={cow.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-emerald-900/10">
                  <Beef className="w-24 h-24 rotate-12" />
                </div>
              )}
              <div className="absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 duration-300">
                <button className="p-3 rounded-2xl bg-white/90 backdrop-blur shadow-xl text-emerald-900 hover:bg-white transition-all">
                  <Edit2 className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => onDelete(cow.id)}
                  className="p-3 rounded-2xl bg-white/90 backdrop-blur shadow-xl text-red-600 hover:bg-red-50 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="absolute bottom-6 left-6">
                <span className="px-5 py-2 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase tracking-[2px] shadow-2xl">
                  {cow.breed}
                </span>
              </div>
            </div>
            <div className="p-8 bg-white/80 backdrop-blur-md">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-3xl font-black text-emerald-950 tracking-tighter leading-none">{cow.name}</h3>
                  <p className="text-xs text-emerald-900/40 font-mono font-bold mt-3 tracking-[3px] uppercase">{cow.earTag}</p>
                </div>
                <span className={cn(
                  "px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-inner shrink-0",
                  cow.gender === 'Cow' ? "bg-amber-100/50 text-amber-700" : "bg-blue-100/50 text-blue-700"
                )}>
                  {cow.gender}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-8 pt-6 border-t border-emerald-900/5">
                <div>
                  <p className="text-[10px] font-black text-emerald-900/30 uppercase tracking-[2px]">Birth Date</p>
                  <p className="text-base font-black text-emerald-950 mt-2">{cow.birthDate}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-emerald-900/30 uppercase tracking-[2px]">Health Status</p>
                  <p className="text-base font-black text-emerald-600 mt-2">Verified</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-emerald-950/40 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="glass-card w-full max-w-xl rounded-[48px] shadow-full overflow-hidden animate-in zoom-in duration-300">
            <div className="p-12">
              <h3 className="text-3xl font-black text-emerald-950 mb-2">Register Passport</h3>
              <p className="text-emerald-900/50 font-bold mb-10">Initialize a new digital livestock record.</p>
              
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Cattle Name</label>
                    <input 
                      required
                      value={newCow.name}
                      onChange={e => setNewCow({ ...newCow, name: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-emerald-950"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Ear Tag ID</label>
                    <input 
                      required
                      value={newCow.earTag}
                      onChange={e => setNewCow({ ...newCow, earTag: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-emerald-950"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Breed Selection</label>
                    <select 
                      value={newCow.breed}
                      onChange={e => setNewCow({ ...newCow, breed: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-emerald-950 appearance-none"
                    >
                      <option value="">Select Breed</option>
                      <option value="Gir">Gir</option>
                      <option value="Sahiwal">Sahiwal</option>
                      <option value="Jersey">Jersey</option>
                      <option value="Holstein">Holstein</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Gender</label>
                    <div className="flex gap-4">
                      {['Cow', 'Bull'].map(g => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setNewCow({ ...newCow, gender: g as 'Cow' | 'Bull' })}
                          className={cn(
                            "flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
                            newCow.gender === g 
                              ? "bg-emerald-600 text-white shadow-xl shadow-emerald-500/20" 
                              : "bg-white/50 text-emerald-900/40 border border-white hover:bg-white"
                          )}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                    <label className="text-[11px] font-black uppercase tracking-widest text-emerald-900/40">Birth Date</label>
                    <input 
                      type="date"
                      required
                      value={newCow.birthDate}
                      onChange={e => setNewCow({ ...newCow, birthDate: e.target.value })}
                      className="w-full px-6 py-4 rounded-2xl bg-white/50 border border-white focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-emerald-950 shadow-inner"
                    />
                </div>

                <div className="pt-10 flex gap-6">
                  <button 
                    type="button" 
                    onClick={() => setIsAdding(false)}
                    className="flex-1 py-5 font-black text-xs uppercase tracking-widest text-emerald-900/40 hover:text-emerald-900 transition-colors"
                  >
                    Discard
                  </button>
                  <button 
                    type="submit" 
                    className="flex-[2] py-5 bg-emerald-950 text-white rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl hover:bg-black hover:shadow-black/10 hover:-translate-y-1 transition-all active:scale-95"
                  >
                    Save Passport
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

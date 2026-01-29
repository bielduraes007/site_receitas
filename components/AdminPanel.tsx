
import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { 
  Plus, Search, Edit2, Trash2, Users, ShoppingBag, MessageSquare, 
  Eye, TrendingUp, Star, StickyNote, Calendar, PieChart as PieChartIcon, 
  ShieldCheck, Activity, UserMinus, UserCheck, Settings, CheckCircle, Clock,
  EyeOff, MoreHorizontal
} from 'lucide-react';
import { Recipe, Category, InternalNote, ActivityLog, User } from '../types';
import { COLORS } from '../constants';

interface AdminPanelProps {
  recipes: Recipe[];
  categories: Category[];
  notes: InternalNote[];
  logs: ActivityLog[];
  users: User[];
  onAddNote: (note: Omit<InternalNote, 'id'>) => void;
  onDeleteNote: (id: string) => void;
  onToggleUserStatus: (id: string) => void;
  onToggleRecipeStatus: (id: string) => void;
  onAddRecipe: () => void;
  onEditRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (id: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  recipes, categories, notes, logs, users,
  onAddNote, onDeleteNote, onToggleUserStatus, onToggleRecipeStatus,
  onAddRecipe, onEditRecipe, onDeleteRecipe 
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'recipes' | 'users' | 'notes' | 'logs' | 'settings'>('dashboard');
  const [newNote, setNewNote] = useState({ title: '', content: '' });
  const [searchTerm, setSearchTerm] = useState('');

  // Filter out personal recipes for the admin panel view
  const publicRecipes = recipes.filter(r => !r.isPersonal);

  const stats = [
    { label: 'Receitas Oficiais', value: publicRecipes.length, icon: ShoppingBag, color: 'bg-blue-500' },
    { label: 'Usuários', value: users.length, icon: Users, color: 'bg-green-500' },
    { label: 'Visitas', value: '1.8k', icon: Eye, color: 'bg-orange-500' },
    { label: 'Ações', value: logs.length, icon: Activity, color: 'bg-purple-500' },
  ];

  const chartData = publicRecipes.length > 0 
    ? publicRecipes.slice(0, 10).map(r => ({ name: r.title.substring(0, 10), reviews: r.reviewsCount }))
    : [{ name: 'Sem dados', reviews: 0 }];

  const pieData = [
    { name: 'Publicadas', value: publicRecipes.filter(r => r.status === 'published').length || 0 },
    { name: 'Rascunhos', value: publicRecipes.filter(r => r.status === 'draft').length || 0 },
  ];

  const filteredRecipes = publicRecipes.filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.title.trim() && newNote.content.trim()) {
      onAddNote({
        title: newNote.title,
        content: newNote.content,
        date: new Date().toLocaleDateString('pt-BR')
      });
      setNewNote({ title: '', content: '' });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white dark:bg-zinc-800 p-8 rounded-[2.5rem] shadow-sm border dark:border-zinc-700">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Painel Administrativo</h1>
          <p className="text-zinc-400 text-sm font-medium">Controle total da plataforma.</p>
        </div>
        <div className="flex flex-wrap gap-1.5 p-1 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border dark:border-zinc-700">
          {(['dashboard', 'recipes', 'users', 'notes', 'logs', 'settings'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-white dark:bg-zinc-800 text-olive-600 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              {tab === 'dashboard' ? 'Métricas' : tab === 'recipes' ? 'Receitas' : tab === 'users' ? 'Usuários' : tab === 'notes' ? 'Notas' : tab === 'logs' ? 'Logs' : 'Ajustes'}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-white dark:bg-zinc-800 p-8 rounded-[2rem] shadow-sm border dark:border-zinc-700 group">
                <div className={`p-3 rounded-2xl ${stat.color} text-white mb-4 w-fit shadow-lg transition-transform group-hover:scale-110`}><stat.icon size={24} /></div>
                <h3 className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest">{stat.label}</h3>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-zinc-800 p-8 rounded-[2rem] shadow-sm border dark:border-zinc-700">
              <h3 className="font-bold mb-8 text-sm flex items-center gap-3 uppercase tracking-widest text-zinc-400"><TrendingUp size={20} className="text-olive-600" /> Engajamento Oficial</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#333" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '12px' }} />
                    <Bar dataKey="reviews" fill="#6B8E23" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white dark:bg-zinc-800 p-8 rounded-[2rem] shadow-sm border dark:border-zinc-700 text-center">
              <h3 className="font-bold mb-8 text-sm flex items-center gap-3 uppercase tracking-widest text-zinc-400"><PieChartIcon size={20} className="text-olive-600" /> Status do Catálogo</h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} innerRadius={70} outerRadius={90} paddingAngle={10} dataKey="value">
                      <Cell fill="#6B8E23" />
                      <Cell fill="#8B5E3C" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'recipes' && (
        <div className="bg-white dark:bg-zinc-800 rounded-[2.5rem] shadow-sm border dark:border-zinc-700 overflow-hidden animate-in fade-in duration-300">
          <div className="p-8 border-b dark:border-zinc-700 flex flex-col sm:flex-row items-center justify-between gap-6 bg-zinc-50/50 dark:bg-zinc-900/50">
            <div className="relative w-full sm:w-80">
              <input 
                type="text" 
                placeholder="Buscar receitas oficiais..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-6 py-3.5 rounded-2xl bg-white dark:bg-zinc-800 border-none outline-none font-bold placeholder:text-zinc-300"
              />
              <Search className="absolute left-4 top-4 text-zinc-300" size={18} />
            </div>
            <button onClick={onAddRecipe} className="w-full sm:w-auto bg-olive-600 text-white px-8 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center gap-3 hover:brightness-110 shadow-xl transition-all active:scale-95">
              <Plus size={22} /> Nova Receita Oficial
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-900 text-[10px] text-zinc-400 uppercase font-bold tracking-widest border-b dark:border-zinc-700">
                <tr>
                  <th className="px-8 py-5">Receita</th>
                  <th className="px-8 py-5">Categoria</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-zinc-700">
                {filteredRecipes.length > 0 ? filteredRecipes.map((recipe) => (
                  <tr key={recipe.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40 group transition-all">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <img src={recipe.imageUrl || 'https://via.placeholder.com/150'} alt="" className="w-12 h-12 rounded-xl object-cover" />
                        <span className="font-bold text-lg">{recipe.title}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="px-4 py-1.5 bg-zinc-100 dark:bg-zinc-700 rounded-full text-[10px] font-bold uppercase tracking-widest text-zinc-500">{recipe.category}</span>
                    </td>
                    <td className="px-8 py-6">
                      <button 
                        onClick={() => onToggleRecipeStatus(recipe.id)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase border tracking-widest transition-all ${
                          recipe.status === 'published' 
                            ? 'bg-green-50 text-green-600 border-green-200' 
                            : recipe.status === 'draft'
                            ? 'bg-zinc-50 text-zinc-400 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800'
                            : 'bg-red-50 text-red-600 border-red-200'
                        }`}
                      >
                        {recipe.status === 'published' ? <CheckCircle size={14} /> : recipe.status === 'draft' ? <Clock size={14} /> : <EyeOff size={14} />}
                        {recipe.status === 'published' ? 'Publicada' : recipe.status === 'draft' ? 'Rascunho' : 'Privada'}
                      </button>
                    </td>
                    <td className="px-8 py-6 text-right space-x-2">
                      <button onClick={() => onEditRecipe(recipe)} className="p-2.5 text-zinc-400 hover:text-olive-600 transition-colors"><Edit2 size={20} /></button>
                      <button onClick={() => onDeleteRecipe(recipe.id)} className="p-2.5 text-zinc-400 hover:text-red-500 transition-colors"><Trash2 size={20} /></button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-8 py-20 text-center text-zinc-400 font-bold uppercase tracking-widest text-xs">Nenhuma receita encontrada.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white dark:bg-zinc-800 rounded-[2.5rem] shadow-sm border dark:border-zinc-700 overflow-hidden animate-in fade-in duration-300">
          <div className="p-8 border-b dark:border-zinc-700 flex items-center justify-between">
             <h3 className="font-bold text-sm flex items-center gap-4 uppercase tracking-widest text-zinc-400"><Users size={22} className="text-olive-600" /> Lista de Usuários</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-900 text-[10px] text-zinc-400 uppercase font-bold tracking-widest border-b dark:border-zinc-700">
                <tr>
                  <th className="px-8 py-5">Perfil</th>
                  <th className="px-8 py-5">Atribuição</th>
                  <th className="px-8 py-5">Status</th>
                  <th className="px-8 py-5 text-right">Controle</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-zinc-700">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <img src={u.avatar} alt="" className="w-12 h-12 rounded-full object-cover" />
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white text-lg">{u.name}</p>
                          <p className="text-xs text-zinc-400 font-bold">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${u.role === 'admin' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                         {u.role}
                       </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${u.status === 'inactive' ? 'bg-red-400' : 'bg-green-400'}`}></div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{u.status || 'active'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button onClick={() => onToggleUserStatus(u.id)} className={`p-3 rounded-2xl transition-all ${u.status === 'inactive' ? 'text-green-600 hover:bg-green-50' : 'text-red-500 hover:bg-red-50'}`}>
                        {u.status === 'inactive' ? <UserCheck size={22} /> : <UserMinus size={22} />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-zinc-800 p-8 rounded-[2rem] shadow-sm border dark:border-zinc-700">
              <h3 className="font-bold mb-6 text-sm uppercase tracking-widest text-zinc-400">Nova Nota Privada</h3>
              <form onSubmit={handleNoteSubmit} className="space-y-6">
                <input 
                  type="text" 
                  placeholder="Título..."
                  value={newNote.title}
                  onChange={e => setNewNote({...newNote, title: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border-none outline-none font-bold" 
                />
                <textarea 
                  placeholder="Conteúdo..."
                  value={newNote.content}
                  onChange={e => setNewNote({...newNote, content: e.target.value})}
                  rows={6}
                  className="w-full px-5 py-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900 border-none outline-none font-medium resize-none"
                ></textarea>
                <button type="submit" className="w-full py-5 bg-olive-600 text-white rounded-[2rem] font-bold uppercase tracking-widest text-[10px] shadow-lg">Salvar Nota</button>
              </form>
            </div>
          </div>
          <div className="lg:col-span-2 space-y-4">
            {notes.map(note => (
              <div key={note.id} className="bg-white dark:bg-zinc-800 p-8 rounded-[2.5rem] border dark:border-zinc-700 shadow-sm relative group animate-in slide-in-from-right-4">
                <button onClick={() => onDeleteNote(note.id)} className="absolute top-8 right-8 text-zinc-300 hover:text-red-500 transition-colors"><Trash2 size={20}/></button>
                <h4 className="font-bold text-xl mb-2">{note.title}</h4>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-4 flex items-center gap-2"><Calendar size={12}/> {note.date}</p>
                <p className="text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">{note.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white dark:bg-zinc-800 rounded-[2.5rem] shadow-sm border dark:border-zinc-700 overflow-hidden animate-in fade-in duration-300">
          <div className="p-8 border-b dark:border-zinc-700 flex items-center justify-between">
             <h3 className="font-bold text-sm flex items-center gap-4 uppercase tracking-widest text-zinc-400"><Activity size={22} className="text-olive-600" /> Atividade Recente</h3>
          </div>
          <div className="divide-y dark:divide-zinc-700 overflow-y-auto max-h-[600px]">
            {logs.length > 0 ? logs.map(log => (
              <div key={log.id} className="p-6 flex items-start gap-6 hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                <div className="p-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl text-zinc-400"><Activity size={20} /></div>
                <div>
                  <p className="font-bold text-zinc-800 dark:text-zinc-100">{log.action}</p>
                  <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mt-1">{log.user} • {log.date}</p>
                </div>
              </div>
            )) : (
              <div className="p-20 text-center text-zinc-400">Sem logs registrados.</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-white dark:bg-zinc-800 p-10 rounded-[2.5rem] border dark:border-zinc-700 animate-in fade-in duration-300">
          <h2 className="text-2xl font-bold mb-8 flex items-center gap-4"><Settings className="text-olive-600"/> Ajustes Globais</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-zinc-50 dark:bg-zinc-900 rounded-[2.5rem] flex items-center justify-between border dark:border-zinc-800">
               <div>
                  <h4 className="font-bold">Comentários Ativos</h4>
                  <p className="text-xs text-zinc-400">Permitir discussão pública nas receitas.</p>
               </div>
               <div className="w-14 h-8 bg-olive-600 rounded-full flex items-center px-1 shadow-inner cursor-pointer">
                  <div className="w-6 h-6 bg-white rounded-full translate-x-6"></div>
               </div>
            </div>
            <div className="p-8 bg-zinc-50 dark:bg-zinc-900 rounded-[2.5rem] flex items-center justify-between border dark:border-zinc-800">
               <div>
                  <h4 className="font-bold">Avaliações Ativas</h4>
                  <p className="text-xs text-zinc-400">Permitir que usuários avaliem as receitas.</p>
               </div>
               <div className="w-14 h-8 bg-olive-600 rounded-full flex items-center px-1 shadow-inner cursor-pointer">
                  <div className="w-6 h-6 bg-white rounded-full translate-x-6"></div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;

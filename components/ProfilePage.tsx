
import React, { useState } from 'react';
import { Camera, Trash2, Save, Key, User as UserIcon, LogOut, ChevronLeft, Upload } from 'lucide-react';
import { DEFAULT_AVATAR } from '../constants';
import { User } from '../types';

interface ProfilePageProps {
  user: User;
  onUpdate: (updatedUser: User) => void;
  onLogout: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, onUpdate, onLogout }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    password: '',
    confirmPassword: ''
  });
  const [avatar, setAvatar] = useState(user.avatar);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'As senhas não coincidem.' });
      return;
    }

    onUpdate({
      ...user,
      name: formData.name,
      avatar: avatar
    });
    setMessage({ type: 'success', text: 'Perfil atualizado com sucesso!' });
  };

  return (
    <div className="max-w-2xl mx-auto py-10 animate-in fade-in duration-500">
      <div className="bg-[#1E1E1E] rounded-[2.5rem] border border-[#2A2A2A] overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-[#2A2A2A] flex items-center justify-between bg-zinc-900/40">
           <h2 className="text-xl font-bold">Meu Perfil</h2>
           <button onClick={onLogout} className="text-red-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 hover:bg-red-950/20 px-4 py-2 rounded-xl transition-all">
             <LogOut size={16} /> Sair
           </button>
        </div>

        <form onSubmit={handleSave} className="p-8 sm:p-12 space-y-10">
          {message && (
            <div className={`p-4 rounded-2xl flex items-center gap-3 font-bold text-xs ${message.type === 'success' ? 'bg-green-950/20 text-green-500 border border-green-900' : 'bg-red-950/20 text-red-500 border border-red-900'}`}>
              <span className="w-2 h-2 rounded-full bg-current"></span>
              {message.text}
            </div>
          )}

          <div className="flex flex-col items-center gap-6">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-zinc-800 shadow-2xl bg-zinc-900">
                <img src={avatar || DEFAULT_AVATAR} alt="Avatar" className="w-full h-full object-cover" />
              </div>
              <label className="absolute bottom-0 right-0 p-3 bg-olive-600 rounded-full text-white cursor-pointer shadow-xl hover:scale-110 transition-all border-4 border-[#1E1E1E]">
                <Camera size={18} />
                <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
              </label>
            </div>
            {avatar !== DEFAULT_AVATAR && (
              <button type="button" onClick={() => setAvatar(DEFAULT_AVATAR)} className="text-[10px] font-bold uppercase text-red-500 hover:underline flex items-center gap-1">
                <Trash2 size={12}/> Remover Foto
              </button>
            )}
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Nome de Exibição</label>
              <div className="relative">
                <UserIcon className="absolute left-5 top-4.5 text-zinc-600" size={20} />
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full pl-14 pr-6 py-4.5 rounded-3xl bg-zinc-900 border border-zinc-800 focus:border-olive-500 outline-none font-bold" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">E-mail da Conta</label>
              <input 
                type="email" 
                value={user.email} 
                disabled 
                className="w-full px-6 py-4.5 rounded-3xl bg-zinc-950 text-zinc-600 border border-zinc-900 font-bold cursor-not-allowed" 
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-zinc-800">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Nova Senha</label>
                <input 
                  type="password" 
                  placeholder="********"
                  value={formData.password}
                  onChange={e => setFormData({...formData, password: e.target.value})}
                  className="w-full px-6 py-4 rounded-3xl bg-zinc-900 border border-zinc-800 focus:border-olive-500 outline-none font-bold" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Confirmar</label>
                <input 
                  type="password" 
                  placeholder="********"
                  value={formData.confirmPassword}
                  onChange={e => setFormData({...formData, confirmPassword: e.target.value})}
                  className="w-full px-6 py-4 rounded-3xl bg-zinc-900 border border-zinc-800 focus:border-olive-500 outline-none font-bold" 
                />
              </div>
            </div>
          </div>

          <button type="submit" className="w-full py-5 bg-olive-600 hover:bg-olive-700 text-white rounded-3xl font-bold uppercase tracking-widest text-xs transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3">
            <Save size={20} /> Salvar Alterações
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;

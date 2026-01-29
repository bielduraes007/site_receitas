
import React, { useState, useEffect } from 'react';
import { Menu, X, Heart, LogOut, Home, Grid, Info, LayoutDashboard, Utensils, User as UserIcon, Settings, BookOpen } from 'lucide-react';
import { COLORS } from '../constants';
import { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onNavigate: (page: string) => void;
  currentPage: string;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onNavigate, currentPage, onLogout }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMenuOpen]);

  const menuItems = [
    { id: 'home', label: 'Início', icon: Home },
    { id: 'recipes', label: 'Receitas', icon: Grid },
    { id: 'about', label: 'Sobre', icon: Info },
  ];

  if (user) {
    menuItems.push({ id: 'favorites', label: 'Favoritos', icon: Heart });
    menuItems.push({ id: 'my-recipes', label: 'Suas Receitas', icon: BookOpen });
    if (user.role === 'admin') {
      menuItems.push({ id: 'admin', label: 'Painel ADM', icon: LayoutDashboard });
    }
  }

  const handleMobileNav = (id: string) => {
    onNavigate(id);
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#121212] text-[#F5F5F5]">
      {/* Navbar */}
      <header className="sticky top-0 z-[100] bg-[#121212]/90 backdrop-blur-md shadow-lg border-b border-[#2A2A2A]">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => onNavigate('home')}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center bg-olive-500 transition-transform group-hover:scale-105">
              <Utensils size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">Sabor de Casa</span>
          </div>

          {/* Desktop Nav - Hidden on mobile */}
          <nav className="hidden lg:flex items-center gap-2">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-2 px-5 py-2 rounded-xl transition-all text-xs font-bold uppercase tracking-widest ${
                  currentPage === item.id 
                    ? 'bg-olive-600 text-white shadow-lg' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User / Login Actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <div className="relative group">
                <button className="flex items-center gap-2 p-1.5 bg-zinc-900 rounded-full border border-zinc-800 hover:border-zinc-700 transition-all">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-zinc-800">
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs font-bold text-zinc-300 mr-2 hidden sm:block truncate max-w-[80px]">{user.name.split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 mt-3 w-56 bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform scale-95 group-hover:scale-100 origin-top-right">
                  <div className="p-4 border-b border-zinc-800">
                    <p className="text-sm font-bold text-white">{user.name}</p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">{user.role}</p>
                  </div>
                  <div className="p-2">
                    <button onClick={() => onNavigate('profile')} className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 rounded-xl flex items-center gap-3 transition-colors">
                      <UserIcon size={16} /> Meu Perfil
                    </button>
                    <button onClick={onLogout} className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-950/20 rounded-xl flex items-center gap-3 font-bold transition-colors">
                      <LogOut size={16} /> Sair
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button 
                onClick={() => onNavigate('login')}
                className="hidden lg:block px-6 py-2 rounded-xl bg-olive-600 text-white text-xs font-bold uppercase tracking-widest hover:brightness-110 shadow-xl transition-all active:scale-95"
              >
                Entrar
              </button>
            )}

            {/* Hamburger Toggle - Visible only on Mobile */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 lg:hidden text-zinc-400 hover:bg-zinc-800 rounded-lg transition-colors z-[110]"
              aria-label="Menu"
            >
              {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Sidebar */}
        <div className={`fixed inset-0 z-[105] lg:hidden transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setIsMenuOpen(false)} />
          
          {/* Drawer Content */}
          <div className={`absolute left-0 top-0 h-full w-4/5 max-w-[320px] bg-[#121212] shadow-2xl border-r border-zinc-800 flex flex-col transition-transform duration-300 ease-out transform ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-8 border-b border-zinc-800 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-olive-500">
                <Utensils size={20} className="text-white" />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">Sabor de Casa</span>
            </div>
            
            <div className="flex-1 p-4 flex flex-col gap-2 overflow-y-auto mt-4">
              {menuItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => handleMobileNav(item.id)}
                  className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
                    currentPage === item.id 
                      ? 'bg-olive-600 text-white shadow-xl' 
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <item.icon size={22} className={currentPage === item.id ? 'text-white' : 'text-olive-500'} />
                  <span className="font-bold uppercase tracking-widest text-xs">{item.label}</span>
                </button>
              ))}
            </div>

            {!user && (
              <div className="p-6 border-t border-zinc-800 bg-zinc-900/20">
                <button 
                  onClick={() => handleMobileNav('login')}
                  className="w-full py-4 bg-olive-600 text-white rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl active:scale-95"
                >
                  Fazer Login
                </button>
              </div>
            )}
            
            {user && (
              <div className="p-6 border-t border-zinc-800">
                <button 
                  onClick={() => { onLogout(); setIsMenuOpen(false); }}
                  className="w-full flex items-center justify-center gap-3 py-4 text-red-500 font-bold uppercase tracking-widest text-xs hover:bg-red-950/20 rounded-2xl transition-all"
                >
                  <LogOut size={18} /> Sair da Conta
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 relative">
        <div className="max-w-7xl mx-auto w-full px-4 py-8">
          {children}
        </div>
      </main>

      <footer className="bg-[#0A0A0A] border-t border-[#2A2A2A] py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em]">&copy; {new Date().getFullYear()} Sabor de Casa. Feito com amor.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

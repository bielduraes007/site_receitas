
import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronRight, ArrowRight, Star, Clock, Users, ChefHat, Share2, 
  CheckCircle2, MessageSquare, Plus, Heart, Coffee, Utensils, 
  LayoutGrid, Grid, Home as HomeIcon, ShieldAlert, User as UserIcon, 
  Camera, Edit2, Key, History, Bell, LogIn, Mail, Lock, UserPlus, 
  StickyNote, AlertCircle, Sun, Moon, EyeOff, BarChart, Loader2, List,
  ShieldCheck, RefreshCcw, Info, HeartOff, ExternalLink, X, BookOpen, 
  Edit, Trash2
} from 'lucide-react';
import Layout from './components/Layout';
import RecipeCard from './components/RecipeCard';
import AdminPanel from './components/AdminPanel';
import RecipeForm from './components/RecipeForm';
import ProfilePage from './components/ProfilePage';
import { INITIAL_RECIPES, CATEGORIES, COLORS, ADMIN_CREDENTIALS, DEFAULT_AVATAR } from './constants';
import { Recipe, User, Difficulty, InternalNote, ActivityLog, ThemeMode } from './types';
import { getGeminiTips } from './services/geminiService';

const App: React.FC = () => {
  // Permanent Dark Mode
  const theme: ThemeMode = 'dark';

  // User and Auth state
  const [user, setUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [recoveryEmail, setRecoveryEmail] = useState<string>('');
  
  // App state
  const [recipes, setRecipes] = useState<Recipe[]>(INITIAL_RECIPES);
  const [internalNotes, setInternalNotes] = useState<InternalNote[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | undefined>(undefined);
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  
  // UI state
  const [isLoadingTips, setIsLoadingTips] = useState(false);
  const [geminiChefTips, setGeminiChefTips] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [simulatedEmailToast, setSimulatedEmailToast] = useState<{type: 'verify' | 'recovery', code?: string, email?: string} | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  const addLog = (action: string, type: ActivityLog['type'] = 'system') => {
    const newLog: ActivityLog = {
      id: 'log-' + Date.now(),
      action,
      user: user?.name || pendingUser?.name || 'Sistema',
      date: new Date().toLocaleString('pt-BR'),
      type
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString();

  const handleLocalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const target = e.target as typeof e.target & {
      identifier: { value: string };
      password: { value: string };
    };
    
    const usernameInput = target.identifier.value;
    const passwordInput = target.password.value;

    if (usernameInput === ADMIN_CREDENTIALS.username && passwordInput === ADMIN_CREDENTIALS.password) {
      const adminUser: User = {
        id: 'admin-gabriel',
        name: 'Gabriel Durães',
        email: ADMIN_CREDENTIALS.email,
        username: ADMIN_CREDENTIALS.username,
        avatar: DEFAULT_AVATAR, 
        role: 'admin',
        favorites: [],
        status: 'active',
        isVerified: true
      };
      setUser(adminUser);
      addLog('Administrador gabriel logado no sistema', 'user');
      setCurrentPage('home');
    } else {
      const foundUser = allUsers.find(u => (u.username === usernameInput || u.email === usernameInput));
      if (foundUser) {
        if (!foundUser.isVerified) {
          setPendingUser(foundUser);
          setCurrentPage('verify-email');
          return;
        }
        setUser(foundUser);
        addLog(`Usuário ${foundUser.name} logado`, 'user');
        setCurrentPage('home');
      } else {
        setLoginError('Credenciais inválidas. Verifique seu usuário e senha.');
      }
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegistrationError(null);
    const target = e.target as typeof e.target & {
      username: { value: string };
      email: { value: string };
      password: { value: string };
      confirmPassword: { value: string };
    };

    if (target.password.value !== target.confirmPassword.value) {
      setRegistrationError('As senhas não coincidem.');
      return;
    }

    const newCode = generateCode();
    const newUser: User = {
      id: 'u-' + Date.now(),
      name: target.username.value,
      username: target.username.value,
      email: target.email.value,
      avatar: DEFAULT_AVATAR,
      role: 'user',
      favorites: [],
      status: 'active',
      isVerified: false,
      verificationCode: newCode
    };

    setAllUsers(prev => [...prev, newUser]);
    setPendingUser(newUser);
    
    setSimulatedEmailToast({ type: 'verify', code: newCode });
    setTimeout(() => setSimulatedEmailToast(null), 10000);

    addLog(`Cadastro iniciado para ${newUser.email}`, 'user');
    setCurrentPage('verify-email');
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationError(null);
    const target = e.target as typeof e.target & {
      code: { value: string };
    };

    if (pendingUser && target.code.value === pendingUser.verificationCode) {
      const verifiedUser = { ...pendingUser, isVerified: true, verificationCode: undefined };
      setAllUsers(prev => prev.map(u => u.id === pendingUser.id ? verifiedUser : u));
      setUser(verifiedUser);
      setPendingUser(null);
      addLog(`Usuário ${verifiedUser.email} verificado com sucesso`, 'user');
      setCurrentPage('home');
    } else {
      setVerificationError('Código inválido. Verifique o código enviado ao seu e-mail.');
    }
  };

  const handleResendCode = () => {
    if (!pendingUser) return;
    const newCode = generateCode();
    const updatedUser = { ...pendingUser, verificationCode: newCode };
    setPendingUser(updatedUser);
    setAllUsers(prev => prev.map(u => u.id === pendingUser.id ? updatedUser : u));
    
    setSimulatedEmailToast({ type: 'verify', code: newCode });
    setTimeout(() => setSimulatedEmailToast(null), 10000);
    
    addLog(`Código de verificação reenviado para ${pendingUser.email}`, 'user');
  };

  const handleRecoveryRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      email: { value: string };
    };
    const email = target.email.value;
    setRecoveryEmail(email);
    
    // Simulate finding user and sending link
    setSimulatedEmailToast({ type: 'recovery', email });
    setTimeout(() => setSimulatedEmailToast(null), 10000);
    
    addLog(`Pedido de recuperação de senha para ${email}`, 'user');
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      password: { value: string };
      confirmPassword: { value: string };
    };
    
    if (target.password.value !== target.confirmPassword.value) {
      alert("As senhas não coincidem.");
      return;
    }

    addLog(`Senha redefinida para ${recoveryEmail}`, 'user');
    alert("Senha redefinida com sucesso! Agora você pode entrar.");
    setCurrentPage('login');
  };

  const filteredRecipes = useMemo(() => {
    return recipes.filter(r => {
      // Logic for common users: see published public recipes OR their own personal ones
      const isPublicPublished = r.status === 'published' && !r.isPersonal;
      const isOwnedByCurrentUser = user && r.ownerId === user.id;

      if (user?.role === 'admin') {
         // Admins see everything public + drafts, but NOT personal user content unless they are the owner
         if (r.isPersonal && r.ownerId !== user.id) return false;
         return true;
      }
      
      return isPublicPublished || isOwnedByCurrentUser;
    }).filter(r => {
      const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory ? r.category === activeCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [recipes, searchQuery, activeCategory, user]);

  const favoriteRecipes = useMemo(() => {
    if (!user) return [];
    return recipes.filter(r => user.favorites.includes(r.id));
  }, [recipes, user]);

  const myRecipes = useMemo(() => {
    if (!user) return [];
    return recipes.filter(r => r.ownerId === user.id);
  }, [recipes, user]);

  const featuredRecipes = useMemo(() => recipes.filter(r => r.isFeatured && r.status === 'published' && !r.isPersonal), [recipes]);
  const currentRecipe = useMemo(() => recipes.find(r => r.id === selectedRecipeId), [recipes, selectedRecipeId]);

  useEffect(() => {
    let isMounted = true;
    if (currentPage === 'recipe-detail' && currentRecipe) {
      const fetchTips = async () => {
        setIsLoadingTips(true);
        const ingredientList = currentRecipe.ingredients.map(ing => `${ing.amount} ${ing.name}`);
        try {
          const tips = await getGeminiTips(currentRecipe.title, ingredientList);
          if (isMounted) setGeminiChefTips(tips);
        } catch (err) {
          console.error("Erro ao buscar dicas do Gemini:", err);
        } finally {
          if (isMounted) setIsLoadingTips(false);
        }
      };
      fetchTips();
    }
    return () => { isMounted = false; };
  }, [currentPage, currentRecipe]);

  const handleSaveRecipe = (recipeData: Recipe) => {
    if (editingRecipe) {
      setRecipes(recipes.map(r => r.id === recipeData.id ? recipeData : r));
      addLog(`Receita editada: ${recipeData.title}`, 'recipe');
    } else {
      setRecipes([recipeData, ...recipes]);
      addLog(`Nova receita criada: ${recipeData.title}`, 'recipe');
    }
    setEditingRecipe(undefined);
    setIsEditingPersonal(false);
    setCurrentPage(recipeData.isPersonal ? 'my-recipes' : 'admin');
  };

  const handlePersonalize = (recipe: Recipe) => {
    if (!user) {
      setCurrentPage('login');
      return;
    }
    // Create copy
    const personalCopy: Recipe = {
      ...recipe,
      id: 'copy-' + Date.now(),
      title: `(Cópia) ${recipe.title}`,
      ownerId: user.id,
      isPersonal: true,
      status: 'private', // Personalized copies are always private
      isFeatured: false,
      rating: 5,
      reviewsCount: 0,
      comments: []
    };
    setRecipes([personalCopy, ...recipes]);
    setEditingRecipe(personalCopy);
    setIsEditingPersonal(true);
    setCurrentPage('recipe-form');
    addLog(`Usuário ${user.name} personalizou a receita ${recipe.title}`, 'recipe');
  };

  const handleCreatePersonalRecipe = () => {
    if (!user) {
       setCurrentPage('login');
       return;
    }
    const newPersonal: Recipe = {
      id: 'pers-' + Date.now(),
      title: '',
      description: '',
      category: CATEGORIES[0].slug,
      tags: [],
      imageUrl: '',
      gallery: [],
      prepTime: 30,
      servings: 2,
      difficulty: Difficulty.EASY,
      ingredients: [],
      steps: [],
      tips: [],
      rating: 5,
      reviewsCount: 0,
      comments: [],
      status: 'private',
      isPersonal: true,
      ownerId: user.id,
      isVegan: false,
      isVegetarian: false,
      isGlutenFree: false,
      isFitness: false,
      isEconomic: false,
      allowComments: false,
      allowRatings: false,
      slug: 'personal-' + Date.now()
    };
    setEditingRecipe(newPersonal);
    setIsEditingPersonal(true);
    setCurrentPage('recipe-form');
  };

  const renderHome = () => (
    <div className="space-y-16 animate-in fade-in duration-700">
      <section className="relative h-[550px] rounded-[3rem] overflow-hidden group shadow-2xl">
        <img 
          src="https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=1200&auto=format&fit=crop" 
          alt="Banner de Início" 
          className="w-full h-full object-cover brightness-[0.6] group-hover:scale-105 transition-transform duration-[5s]"
        />
        <div className="absolute inset-0 flex items-center justify-center p-8 backdrop-blur-[1px]">
           <div className="max-w-2xl text-center space-y-8 animate-in slide-in-from-bottom-12 duration-1000">
             <div className="inline-flex items-center gap-3 px-6 py-2 bg-olive-600/90 text-white rounded-full text-[10px] font-bold uppercase tracking-[0.3em] shadow-xl">
               Sabor de Casa
             </div>
             <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
                Receitas com <span className="text-olive-400">alma.</span>
             </h1>
             <p className="text-lg text-zinc-300 font-medium max-w-lg mx-auto leading-relaxed">
               Simples, práticas e cheias de afeto para transformar sua mesa todos os dias.
             </p>
             <button 
                onClick={() => setCurrentPage('recipes')}
                className="px-10 py-4 bg-white text-zinc-900 rounded-2xl font-bold hover:bg-olive-600 hover:text-white transition-all shadow-2xl flex items-center gap-3 mx-auto active:scale-95"
             >
                Explorar Catálogo <ArrowRight size={20} />
             </button>
           </div>
        </div>
      </section>

      {recipes.filter(r => r.status === 'published' && !r.isPersonal).length === 0 ? (
        <div className="py-24 text-center bg-zinc-900/40 rounded-[3rem] border-2 border-dashed border-zinc-800 shadow-inner">
           <Utensils size={48} className="mx-auto text-zinc-800 mb-6" />
           <h2 className="text-2xl font-bold mb-2">O catálogo está vazio</h2>
           <p className="text-zinc-500 font-medium">Novas delícias estão sendo preparadas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
           {featuredRecipes.map(recipe => (
            <RecipeCard key={recipe.id} recipe={recipe} isFavorite={user?.favorites.includes(recipe.id) || false} onToggleFavorite={(e, id) => {
              e.stopPropagation();
              if (!user) { setCurrentPage('login'); return; }
              const isFav = user.favorites.includes(id);
              setUser({...user, favorites: isFav ? user.favorites.filter(fid => fid !== id) : [...user.favorites, id]});
            }} onClick={(id) => { setSelectedRecipeId(id); setCurrentPage('recipe-detail'); }} />
          ))}
        </div>
      )}
    </div>
  );

  const renderLogin = () => (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 animate-in fade-in duration-500">
      <div className="w-full max-w-5xl bg-[#1E1E1E] rounded-[3.5rem] shadow-2xl border border-zinc-800 flex flex-col lg:flex-row overflow-hidden min-h-[600px]">
        {/* Visual Section */}
        <div className="lg:w-1/2 relative bg-olive-600 overflow-hidden hidden lg:block">
          <img 
            src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=1200&auto=format&fit=crop" 
            className="absolute inset-0 w-full h-full object-cover brightness-[0.5]" 
            alt="Foto de Cozinha" 
          />
          <div className="absolute inset-0 bg-gradient-to-br from-olive-600/40 to-[#121212]/80 flex flex-col justify-end p-16 space-y-4">
            <div className="w-16 h-1 w-olive-400"></div>
            <h2 className="text-4xl font-bold text-white">Descubra o prazer de cozinhar.</h2>
            <p className="text-zinc-300 font-medium text-lg leading-relaxed">
              Crie sua conta agora e comece a salvar suas receitas caseiras favoritas em um só lugar.
            </p>
          </div>
        </div>

        {/* Login Form Section */}
        <div className="flex-1 p-10 md:p-20 flex flex-col justify-center relative">
          <div className="mb-12 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white mb-2">Bem-vindo(a)!</h2>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em]">Entre na sua conta para continuar</p>
          </div>

          {loginError && (
            <div className="mb-8 p-5 bg-red-950/30 text-red-500 rounded-3xl text-xs font-bold border border-red-900/50 flex items-center gap-3 animate-in shake duration-300">
              <AlertCircle size={20} />
              {loginError}
            </div>
          )}

          <form onSubmit={handleLocalLogin} className="space-y-6">
            <div className="space-y-2">
              <div className="relative group">
                <UserIcon className="absolute left-6 top-5 text-zinc-600 group-focus-within:text-olive-500 transition-colors" size={20} />
                <input 
                  name="identifier"
                  type="text" 
                  placeholder="Seu usuário"
                  required
                  autoComplete="off"
                  className="w-full pl-16 pr-6 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 focus:ring-4 focus:ring-olive-500/10 outline-none transition-all font-bold placeholder:text-zinc-700 text-white" 
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="relative group">
                <Lock className="absolute left-6 top-5 text-zinc-600 group-focus-within:text-olive-500 transition-colors" size={20} />
                <input 
                  name="password"
                  type="password" 
                  placeholder="Sua senha"
                  required
                  autoComplete="off"
                  className="w-full pl-16 pr-6 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 focus:ring-4 focus:ring-olive-500/10 outline-none transition-all font-bold placeholder:text-zinc-700 text-white" 
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-zinc-800 bg-zinc-900 text-olive-500 focus:ring-0" />
                <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest">Lembrar de mim</span>
              </label>
              <button 
                type="button" 
                onClick={() => setCurrentPage('recover-password')}
                className="text-[10px] font-bold uppercase text-olive-500 hover:text-olive-400 tracking-widest"
              >
                Esqueci a senha
              </button>
            </div>

            <button 
              type="submit"
              className="w-full py-5 bg-olive-600 hover:bg-olive-700 text-white rounded-full font-bold text-sm uppercase tracking-[0.2em] transition-all shadow-2xl shadow-olive-900/20 active:scale-95 flex items-center justify-center gap-3"
            >
              Entrar no Sistema <ArrowRight size={18} />
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-zinc-500 text-sm font-medium">
              Ainda não tem acesso? {' '}
              <button 
                onClick={() => setCurrentPage('register')} 
                className="text-white font-bold hover:text-olive-500 transition-colors decoration-olive-600 underline underline-offset-4"
              >
                Crie sua conta aqui
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRegister = () => (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 animate-in fade-in duration-500">
      <div className="w-full max-w-5xl bg-[#1E1E1E] rounded-[3.5rem] shadow-2xl border border-zinc-800 flex flex-col lg:flex-row overflow-hidden min-h-[600px]">
        {/* Visual Section */}
        <div className="lg:w-1/2 relative bg-olive-600 overflow-hidden hidden lg:block">
          <img 
            src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop" 
            className="absolute inset-0 w-full h-full object-cover brightness-[0.5]" 
            alt="Alimento Saudável" 
          />
          <div className="absolute inset-0 bg-gradient-to-br from-olive-600/40 to-[#121212]/80 flex flex-col justify-end p-16 space-y-4">
            <div className="w-16 h-1 w-olive-400"></div>
            <h2 className="text-4xl font-bold text-white">Comece sua jornada culinária.</h2>
            <p className="text-zinc-300 font-medium text-lg leading-relaxed">
              Junte-se à nossa comunidade de amantes da boa mesa. É rápido, fácil e gratuito.
            </p>
          </div>
        </div>

        {/* Register Form Section */}
        <div className="flex-1 p-10 md:p-20 flex flex-col justify-center relative">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-white mb-2">Criar Conta</h2>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-[0.2em]">Cadastre-se para ter acesso total</p>
          </div>

          {registrationError && (
            <div className="mb-8 p-5 bg-red-950/30 text-red-500 rounded-3xl text-xs font-bold border border-red-900/50 flex items-center gap-3 animate-in shake duration-300">
              <AlertCircle size={20} />
              {registrationError}
            </div>
          )}

          <form onSubmit={handleRegister} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <div className="relative group">
                <UserIcon className="absolute left-6 top-5 text-zinc-600 group-focus-within:text-olive-500 transition-colors" size={20} />
                <input 
                  name="username"
                  type="text" 
                  placeholder="Nome de usuário"
                  required
                  className="w-full pl-16 pr-6 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 focus:ring-4 focus:ring-olive-500/10 outline-none transition-all font-bold placeholder:text-zinc-700 text-white" 
                />
              </div>
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <div className="relative group">
                <Mail className="absolute left-6 top-5 text-zinc-600 group-focus-within:text-olive-500 transition-colors" size={20} />
                <input 
                  name="email"
                  type="email" 
                  placeholder="Seu e-mail"
                  required
                  className="w-full pl-16 pr-6 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 focus:ring-4 focus:ring-olive-500/10 outline-none transition-all font-bold placeholder:text-zinc-700 text-white" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative group">
                <Lock className="absolute left-6 top-5 text-zinc-600 group-focus-within:text-olive-500 transition-colors" size={20} />
                <input 
                  name="password"
                  type="password" 
                  placeholder="Senha"
                  required
                  className="w-full pl-16 pr-6 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 focus:ring-4 focus:ring-olive-500/10 outline-none transition-all font-bold placeholder:text-zinc-700 text-white" 
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative group">
                <Lock className="absolute left-6 top-5 text-zinc-600 group-focus-within:text-olive-500 transition-colors" size={20} />
                <input 
                  name="confirmPassword"
                  type="password" 
                  placeholder="Confirmar"
                  required
                  className="w-full pl-16 pr-6 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 focus:ring-4 focus:ring-olive-500/10 outline-none transition-all font-bold placeholder:text-zinc-700 text-white" 
                />
              </div>
            </div>

            <div className="md:col-span-2 mt-4">
              <button 
                type="submit"
                className="w-full py-5 bg-olive-600 hover:bg-olive-700 text-white rounded-full font-bold text-sm uppercase tracking-[0.2em] transition-all shadow-2xl shadow-olive-900/20 active:scale-95 flex items-center justify-center gap-3"
              >
                Cadastrar e Continuar <ArrowRight size={18} />
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-zinc-500 text-sm font-medium">
              Já tem uma conta? {' '}
              <button 
                onClick={() => setCurrentPage('login')} 
                className="text-white font-bold hover:text-olive-500 transition-colors decoration-olive-600 underline underline-offset-4"
              >
                Fazer login
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderVerify = () => (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 animate-in fade-in duration-500">
      <div className="w-full max-w-md bg-[#1E1E1E] rounded-[3.5rem] shadow-2xl border border-zinc-800 p-12 text-center space-y-8">
        <div className="w-20 h-20 bg-olive-600/20 text-olive-500 rounded-3xl flex items-center justify-center mx-auto">
          <ShieldAlert size={40} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Verifique seu e-mail</h2>
          <p className="text-zinc-500 text-sm font-medium">Enviamos um código de 6 dígitos para <span className="text-white font-bold">{pendingUser?.email}</span></p>
        </div>

        {verificationError && (
          <div className="p-4 bg-red-950/30 text-red-500 rounded-2xl text-xs font-bold border border-red-900/50 flex items-center gap-3">
            <AlertCircle size={18} />
            {verificationError}
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-6">
          <input 
            name="code"
            type="text" 
            maxLength={6}
            placeholder="000000"
            required
            className="w-full text-center text-4xl tracking-[0.5em] py-6 rounded-3xl bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 outline-none font-bold text-white placeholder:text-zinc-800" 
          />
          <button 
            type="submit"
            className="w-full py-5 bg-olive-600 text-white rounded-full font-bold text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all"
          >
            Verificar Código
          </button>
        </form>

        <div className="pt-4">
          <p className="text-zinc-500 text-xs font-medium">
            Não recebeu? {' '}
            <button 
              onClick={handleResendCode}
              className="text-olive-500 font-bold hover:underline"
            >
              Reenviar e-mail
            </button>
          </p>
        </div>
      </div>
    </div>
  );

  const renderRecoverPassword = () => (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 animate-in fade-in duration-500">
      <div className="w-full max-w-md bg-[#1E1E1E] rounded-[3.5rem] shadow-2xl border border-zinc-800 p-12 text-center space-y-8">
        <div className="w-20 h-20 bg-olive-600/20 text-olive-500 rounded-3xl flex items-center justify-center mx-auto">
          <Key size={40} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Recuperar Senha</h2>
          <p className="text-zinc-500 text-sm font-medium">Digite seu e-mail para receber instruções de redefinição.</p>
        </div>

        <form onSubmit={(e) => { handleRecoveryRequest(e); setCurrentPage('reset-password'); }} className="space-y-6 text-left">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest ml-4">E-mail</label>
            <input 
              name="email"
              type="email" 
              required
              placeholder="seu@email.com"
              className="w-full px-8 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 outline-none font-bold text-white" 
            />
          </div>
          <button 
            type="submit"
            className="w-full py-5 bg-olive-600 text-white rounded-full font-bold text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all"
          >
            Enviar Instruções
          </button>
        </form>

        <button 
          onClick={() => setCurrentPage('login')}
          className="text-zinc-500 text-xs font-bold uppercase tracking-widest hover:text-white transition-colors"
        >
          Voltar para o Login
        </button>
      </div>
    </div>
  );

  const renderResetPassword = () => (
    <div className="min-h-[80vh] flex items-center justify-center py-10 px-4 animate-in fade-in duration-500">
      <div className="w-full max-w-md bg-[#1E1E1E] rounded-[3.5rem] shadow-2xl border border-zinc-800 p-12 text-center space-y-8">
        <div className="w-20 h-20 bg-olive-600/20 text-olive-500 rounded-3xl flex items-center justify-center mx-auto">
          <RefreshCcw size={40} />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Nova Senha</h2>
          <p className="text-zinc-500 text-sm font-medium">Defina sua nova senha para <span className="text-white font-bold">{recoveryEmail}</span></p>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-6 text-left">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest ml-4">Nova Senha</label>
            <input 
              name="password"
              type="password" 
              required
              className="w-full px-8 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 outline-none font-bold text-white" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest ml-4">Confirmar Senha</label>
            <input 
              name="confirmPassword"
              type="password" 
              required
              className="w-full px-8 py-5 rounded-full bg-zinc-900/50 border border-zinc-800 focus:border-olive-500 outline-none font-bold text-white" 
            />
          </div>
          <button 
            type="submit"
            className="w-full py-5 bg-olive-600 text-white rounded-full font-bold text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-all"
          >
            Redefinir Senha
          </button>
        </form>
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="max-w-4xl mx-auto py-10 px-4 animate-in fade-in duration-700">
      <div className="bg-[#1E1E1E] rounded-[3.5rem] shadow-2xl border border-zinc-800 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-3 bg-olive-600"></div>
        
        {/* Banner area */}
        <div className="h-64 relative bg-zinc-900 overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1495195129352-aed325a55b65?q=80&w=1200&auto=format&fit=crop" 
            className="w-full h-full object-cover brightness-[0.4]" 
            alt="Sobre"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">Sobre o site</h1>
            <p className="text-olive-50 font-bold uppercase text-xs tracking-[0.3em]">Nossa História & Missão</p>
          </div>
        </div>

        <div className="p-10 md:p-16 space-y-12 text-center">
          <div className="space-y-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-3">
              <ChefHat size={28} className="text-olive-500" />
              Sabor de Casa
            </h2>
            <p className="text-zinc-400 text-lg leading-relaxed font-medium">
              O <span className="text-white">Sabor de Casa</span> nasceu da paixão pela culinária afetiva. Acreditamos que o ato de cozinhar é uma das formas mais puras de carinho e que as melhores receitas são aquelas que passam de geração em geração, trazendo conforto e aconchego.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-zinc-900/40 border border-zinc-800 rounded-3xl space-y-4">
              <div className="w-12 h-12 bg-olive-600/20 rounded-2xl flex items-center justify-center mx-auto text-olive-500">
                <Utensils size={24} />
              </div>
              <h3 className="font-bold text-white">Praticidade</h3>
              <p className="text-zinc-500 text-sm">Focamos em receitas caseiras, simples e bem organizadas para o seu dia a dia.</p>
            </div>
            <div className="p-8 bg-zinc-900/40 border border-zinc-800 rounded-3xl space-y-4">
              <div className="w-12 h-12 bg-olive-600/20 rounded-2xl flex items-center justify-center mx-auto text-olive-500">
                <Heart size={24} />
              </div>
              <h3 className="font-bold text-white">Personalização</h3>
              <p className="text-zinc-500 text-sm">Crie seu perfil, salve suas receitas favoritas e tenha um catálogo exclusivo seu.</p>
            </div>
            <div className="p-8 bg-zinc-900/40 border border-zinc-800 rounded-3xl space-y-4">
              <div className="w-12 h-12 bg-olive-600/20 rounded-2xl flex items-center justify-center mx-auto text-olive-500">
                <ShieldCheck size={24} />
              </div>
              <h3 className="font-bold text-white">Curadoria</h3>
              <p className="text-zinc-500 text-sm">Nossos administradores gerenciam cada conteúdo para garantir qualidade e sabor.</p>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-800 flex flex-col items-center gap-6">
            <p className="text-zinc-500 text-sm font-medium italic">"Cozinhar é transformar ingredientes comuns em memórias extraordinárias."</p>
            <button 
              onClick={() => setCurrentPage('recipes')}
              className="px-10 py-4 bg-olive-600 hover:bg-olive-700 text-white rounded-2xl font-bold uppercase tracking-widest text-xs transition-all flex items-center gap-3"
            >
              Começar a Explorar <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout 
      user={user} 
      currentPage={currentPage} 
      onNavigate={setCurrentPage}
      onLogout={() => { setUser(null); setCurrentPage('home'); }}
    >
      {/* Toast simulated emails */}
      {simulatedEmailToast && (
        <div className="fixed bottom-8 right-8 z-[200] w-full max-w-sm animate-in slide-in-from-right-12 duration-500">
          <div className="bg-white rounded-3xl p-6 shadow-2xl border-l-8 border-olive-500 flex items-center gap-4 text-zinc-900">
            <div className="w-12 h-12 bg-olive-50 rounded-2xl flex items-center justify-center text-olive-600 flex-shrink-0">
              <Mail size={24} />
            </div>
            <div className="flex-1 overflow-hidden">
               <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest">E-mail Recebido</p>
               <h4 className="font-bold truncate">{simulatedEmailToast.type === 'verify' ? `Código: ${simulatedEmailToast.code}` : 'Recuperação de Senha'}</h4>
               <p className="text-zinc-500 text-xs">Válido por 30 minutos.</p>
            </div>
            <button onClick={() => setSimulatedEmailToast(null)} className="p-2 text-zinc-300 hover:text-zinc-500"><X size={20} /></button>
          </div>
        </div>
      )}

      {currentPage === 'home' && renderHome()}
      {currentPage === 'login' && renderLogin()}
      {currentPage === 'register' && renderRegister()}
      {currentPage === 'verify-email' && renderVerify()}
      {currentPage === 'recover-password' && renderRecoverPassword()}
      {currentPage === 'reset-password' && renderResetPassword()}
      {currentPage === 'about' && renderAbout()}
      {currentPage === 'profile' && user && (
        <ProfilePage 
          user={user} 
          onUpdate={(u) => { setUser(u); addLog('Perfil atualizado', 'user'); }} 
          onLogout={() => { setUser(null); setCurrentPage('home'); }} 
        />
      )}

      {currentPage === 'favorites' && user && (
        <div className="space-y-10 animate-in fade-in duration-500">
          <div className="border-b border-zinc-800 pb-10">
            <h1 className="text-3xl font-bold flex items-center gap-4">
              <Heart className="text-red-500 fill-current" /> Minhas Favoritas
            </h1>
            <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-2">Sua seleção pessoal de sabores</p>
          </div>
          
          {favoriteRecipes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {favoriteRecipes.map(r => (
                <RecipeCard key={r.id} recipe={r} isFavorite={true} onToggleFavorite={(e, id) => {
                  e.stopPropagation();
                  setUser({...user, favorites: user.favorites.filter(fid => fid !== id)});
                }} onClick={(id) => { setSelectedRecipeId(id); setCurrentPage('recipe-detail'); }} />
              ))}
            </div>
          ) : (
            <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-zinc-900 rounded-[2.5rem] flex items-center justify-center text-zinc-800 border border-zinc-800 shadow-inner">
                <HeartOff size={44} />
              </div>
              <h2 className="text-2xl font-bold text-zinc-600">Nada favoritado ainda</h2>
              <p className="text-zinc-500 max-w-xs mx-auto text-sm leading-relaxed">Navegue pelas receitas e clique no coração para salvar suas favoritas aqui.</p>
              <button onClick={() => setCurrentPage('recipes')} className="px-8 py-3 border border-zinc-800 hover:border-olive-500 hover:text-olive-500 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all">Ir para o catálogo</button>
            </div>
          )}
        </div>
      )}

      {currentPage === 'my-recipes' && user && (
        <div className="space-y-10 animate-in fade-in duration-500">
          <div className="border-b border-zinc-800 pb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-4">
                <BookOpen className="text-olive-500" /> Suas Receitas
              </h1>
              <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-2">Personalizadas e criadas por você</p>
            </div>
            <button 
              onClick={handleCreatePersonalRecipe}
              className="flex items-center gap-3 bg-olive-600 text-white px-8 py-3.5 rounded-2xl text-xs font-bold uppercase tracking-widest hover:brightness-110 shadow-xl transition-all active:scale-95"
            >
              <Plus size={20} /> Criar Nova Receita
            </button>
          </div>
          
          {myRecipes.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {myRecipes.map(r => (
                <RecipeCard key={r.id} recipe={r} isFavorite={user.favorites.includes(r.id)} onToggleFavorite={(e, id) => {
                  e.stopPropagation();
                  const isFav = user.favorites.includes(id);
                  setUser({...user, favorites: isFav ? user.favorites.filter(fid => fid !== id) : [...user.favorites, id]});
                }} onClick={(id) => { setSelectedRecipeId(id); setCurrentPage('recipe-detail'); }} />
              ))}
            </div>
          ) : (
            <div className="py-24 flex flex-col items-center justify-center text-center space-y-6">
              <div className="w-24 h-24 bg-zinc-900 rounded-[2.5rem] flex items-center justify-center text-zinc-800 border border-zinc-800 shadow-inner">
                <ChefHat size={44} />
              </div>
              <h2 className="text-2xl font-bold text-zinc-600">Você ainda não tem receitas pessoais</h2>
              <p className="text-zinc-500 max-w-sm mx-auto text-sm leading-relaxed">
                Use o botão "Faça você mesmo" em receitas públicas para criar sua versão ou clique no botão acima para criar do zero.
              </p>
            </div>
          )}
        </div>
      )}

      {currentPage === 'recipes' && (
        <div className="space-y-10 animate-in fade-in duration-500">
           <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-zinc-800 pb-10">
              <div>
                 <h1 className="text-3xl font-bold">Nosso Catálogo</h1>
                 <p className="text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-2">Explorar Sabores</p>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button onClick={() => setActiveCategory(null)} className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeCategory === null ? 'bg-olive-600 text-white' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>Tudo</button>
                {CATEGORIES.map(cat => (
                  <button key={cat.id} onClick={() => setActiveCategory(cat.slug)} className={`px-5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${activeCategory === cat.slug ? 'bg-olive-600 text-white' : 'bg-zinc-900 text-zinc-500 border border-zinc-800'}`}>{cat.name}</button>
                ))}
              </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
             {filteredRecipes.length > 0 ? filteredRecipes.map(r => (
               <RecipeCard key={r.id} recipe={r} isFavorite={user?.favorites.includes(r.id) || false} onToggleFavorite={(e, id) => {
                 e.stopPropagation();
                 if (!user) { setCurrentPage('login'); return; }
                 const isFav = user.favorites.includes(id);
                 setUser({...user, favorites: isFav ? user.favorites.filter(fid => fid !== id) : [...user.favorites, id]});
               }} onClick={(id) => { setSelectedRecipeId(id); setCurrentPage('recipe-detail'); }} />
             )) : (
               <div className="col-span-full py-32 text-center flex flex-col items-center space-y-4">
                 <div className="p-4 bg-zinc-900 rounded-2xl"><Utensils className="text-zinc-800" size={32}/></div>
                 <p className="text-zinc-500 font-bold uppercase tracking-[0.2em] text-xs">Nenhuma receita encontrada</p>
               </div>
             )}
           </div>
        </div>
      )}

      {currentPage === 'admin' && user?.role === 'admin' && (
        <AdminPanel 
           recipes={recipes} 
           users={allUsers} 
           logs={activityLogs} 
           notes={internalNotes} 
           categories={CATEGORIES}
           onAddNote={note => setInternalNotes([{...note, id: 'n'+Date.now()}, ...internalNotes])}
           onDeleteNote={id => setInternalNotes(internalNotes.filter(n => n.id !== id))}
           onToggleRecipeStatus={id => setRecipes(recipes.map(r => r.id === id ? {...r, status: r.status === 'draft' ? 'published' : 'draft'} : r))}
           onToggleUserStatus={id => setAllUsers(allUsers.map(u => u.id === id ? {...u, status: u.status === 'inactive' ? 'active' : 'inactive'} : u))}
           onAddRecipe={() => { setEditingRecipe(undefined); setIsEditingPersonal(false); setCurrentPage('recipe-form'); }}
           onEditRecipe={(r) => { setEditingRecipe(r); setIsEditingPersonal(false); setCurrentPage('recipe-form'); }}
           onDeleteRecipe={id => { if (window.confirm('Excluir permanentemente?')) setRecipes(recipes.filter(r => r.id !== id)); }}
        />
      )}

      {currentPage === 'recipe-form' && (user?.role === 'admin' || isEditingPersonal) && (
        <RecipeForm 
          recipe={editingRecipe} 
          onSave={handleSaveRecipe} 
          onCancel={() => { 
            setEditingRecipe(undefined); 
            setIsEditingPersonal(false);
            setCurrentPage(user?.role === 'admin' ? 'admin' : 'my-recipes'); 
          }} 
        />
      )}

      {currentPage === 'recipe-detail' && currentRecipe && (
        <div className="max-w-5xl mx-auto space-y-12 animate-in slide-in-from-bottom-8 duration-700 pb-20">
           <div className="bg-zinc-900/60 rounded-[3rem] border border-zinc-800 p-8 md:p-16 shadow-2xl backdrop-blur-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                 <div className="rounded-[2rem] overflow-hidden shadow-2xl relative group">
                    <img src={currentRecipe.imageUrl || 'https://images.unsplash.com/photo-1495195129352-aed325a55b65?q=80&w=1200&auto=format&fit=crop'} alt={currentRecipe.title} className="w-full h-[400px] object-cover transition-transform duration-[10s] group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
                    {currentRecipe.isPersonal && (
                       <div className="absolute bottom-6 left-6 px-4 py-2 bg-olive-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg border border-white/20">Receita Pessoal</div>
                    )}
                 </div>
                 <div className="flex flex-col justify-center space-y-8">
                    <div className="flex flex-wrap gap-3">
                       <span className="px-4 py-1.5 bg-olive-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest">{currentRecipe.category}</span>
                       <span className="px-4 py-1.5 bg-zinc-800 text-zinc-400 rounded-lg text-[10px] font-bold uppercase tracking-widest">{currentRecipe.difficulty}</span>
                       {currentRecipe.ownerId === user?.id && (
                          <button onClick={() => { setEditingRecipe(currentRecipe); setIsEditingPersonal(true); setCurrentPage('recipe-form'); }} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 transition-colors">
                             <Edit size={14} /> Editar Versão
                          </button>
                       )}
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold leading-tight">{currentRecipe.title}</h1>
                    <p className="text-zinc-400 leading-relaxed text-lg italic">"{currentRecipe.description}"</p>
                    
                    {!currentRecipe.isPersonal && (
                       <button 
                        onClick={() => handlePersonalize(currentRecipe)}
                        className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-2xl font-bold uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-3 group border border-zinc-700"
                       >
                         Não gostou da receita? <span className="text-white group-hover:text-olive-400">Faça você mesmo</span> <ArrowRight size={16} />
                       </button>
                    )}

                    <div className="grid grid-cols-3 gap-6 pt-6 border-t border-zinc-800">
                       <div className="text-center">
                          <Clock className="mx-auto mb-2 text-olive-500" size={24} />
                          <span className="block text-[8px] font-bold uppercase text-zinc-500 tracking-widest mb-1">Preparo</span>
                          <span className="font-bold">{currentRecipe.prepTime}m</span>
                       </div>
                       <div className="text-center">
                          <Users className="mx-auto mb-2 text-olive-500" size={24} />
                          <span className="block text-[8px] font-bold uppercase text-zinc-500 tracking-widest mb-1">Porções</span>
                          <span className="font-bold">{currentRecipe.servings} doses</span>
                       </div>
                       <div className="text-center">
                          <Star className="mx-auto mb-2 text-yellow-500 fill-yellow-500" size={24} />
                          <span className="block text-[8px] font-bold uppercase text-zinc-500 tracking-widest mb-1">Média</span>
                          <span className="font-bold">{currentRecipe.rating}</span>
                       </div>
                    </div>
                 </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 mt-20 pt-16 border-t border-zinc-800">
                 <div className="lg:col-span-1 space-y-8">
                    <h3 className="text-xl font-bold flex items-center gap-2"><List size={18} className="text-olive-500"/> Ingredientes</h3>
                    <ul className="space-y-4">
                       {currentRecipe.ingredients.map(ing => (
                         <li key={ing.id} className="p-4 bg-zinc-950/40 rounded-xl border border-zinc-800/50 flex items-center gap-4 group hover:border-olive-500/30 transition-all">
                            <div className="w-1.5 h-1.5 rounded-full bg-olive-600 group-hover:scale-150 transition-transform"></div>
                            <span className="text-zinc-400 text-sm font-medium"><span className="text-white font-bold">{ing.amount}</span> {ing.name}</span>
                         </li>
                       ))}
                    </ul>
                 </div>
                 <div className="lg:col-span-2 space-y-8">
                    <h3 className="text-xl font-bold flex items-center gap-2"><ChefHat size={18} className="text-olive-500"/> Modo de Preparo</h3>
                    <div className="space-y-8">
                       {currentRecipe.steps.map((step, i) => (
                         <div key={i} className="flex gap-6 group">
                            <div className="w-10 h-10 rounded-xl bg-zinc-950 text-olive-500 flex items-center justify-center font-bold text-lg flex-shrink-0 border border-zinc-800 group-hover:bg-olive-600 group-hover:text-white transition-all transform group-hover:scale-105">{i+1}</div>
                            <p className="text-zinc-400 leading-relaxed pt-1 group-hover:text-zinc-300 transition-colors">{step}</p>
                         </div>
                       ))}
                    </div>
                    {geminiChefTips && (
                      <div className="mt-12 p-8 bg-olive-950/10 border border-olive-900/30 rounded-3xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-olive-500 flex items-center gap-2">
                          <ShieldCheck size={16} /> Dica do Mestre Cuca (IA)
                        </h4>
                        <p className="text-zinc-300 italic text-sm leading-relaxed whitespace-pre-line">{geminiChefTips}</p>
                      </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
      )}
    </Layout>
  );
};

export default App;


import React, { useState, useEffect } from 'react';
import { 
  X, Plus, Trash2, Image as ImageIcon, Check, ChevronLeft, 
  Save, FileText, List, ChefHat, BarChart, Settings, 
  Search, AlertCircle, Loader2, Upload
} from 'lucide-react';
import { Recipe, Difficulty, Ingredient } from '../types';
import { CATEGORIES } from '../constants';

interface RecipeFormProps {
  recipe?: Recipe;
  onSave: (recipe: Recipe) => void;
  onCancel: () => void;
}

const RecipeForm: React.FC<RecipeFormProps> = ({ recipe, onSave, onCancel }) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'content' | 'details' | 'advanced'>('basic');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<Recipe>>({
    title: '',
    subtitle: '',
    description: '',
    category: CATEGORIES[0].slug,
    subCategory: '',
    tags: [],
    imageUrl: '',
    gallery: [],
    prepTime: 15,
    cookTime: 0,
    servings: 2,
    difficulty: Difficulty.EASY,
    costEstimate: '',
    ingredients: [],
    steps: [],
    tips: [],
    status: 'draft',
    isVegan: false,
    isVegetarian: false,
    isGlutenFree: false,
    isFitness: false,
    isEconomic: false,
    allowComments: true,
    allowRatings: true,
    seoTitle: '',
    seoDescription: '',
    slug: '',
    nutritionalInfo: {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0
    }
  });

  useEffect(() => {
    if (recipe) {
      setFormData(recipe);
    }
  }, [recipe]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'imageUrl' | 'gallery') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (field === 'imageUrl') {
          setFormData(prev => ({ ...prev, imageUrl: base64String }));
        } else {
          setFormData(prev => ({ ...prev, gallery: [...(prev.gallery || []), base64String] }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleNutritionalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      nutritionalInfo: {
        ...prev.nutritionalInfo,
        [name]: parseFloat(value) || 0
      }
    }));
  };

  const addIngredient = () => {
    setFormData(prev => ({
      ...prev,
      ingredients: [
        ...(prev.ingredients || []),
        { id: 'ing-' + Date.now(), name: '', amount: '', note: '' }
      ]
    }));
  };

  const updateIngredient = (id: string, field: keyof Ingredient, value: string) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients?.map(ing => ing.id === id ? { ...ing, [field]: value } : ing)
    }));
  };

  const removeIngredient = (id: string) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients?.filter(ing => ing.id !== id)
    }));
  };

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...(prev.steps || []), '']
    }));
  };

  const updateStep = (index: number, value: string) => {
    const newSteps = [...(formData.steps || [])];
    newSteps[index] = value;
    setFormData(prev => ({ ...prev, steps: newSteps }));
  };

  const removeStep = (index: number) => {
    setFormData(prev => ({
      ...prev,
      steps: formData.steps?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) {
      setError('O título da receita é obrigatório.');
      return;
    }
    
    setLoading(true);
    setTimeout(() => {
      onSave({
        ...formData,
        id: formData.id || 'rec-' + Date.now(),
        rating: formData.rating || 5,
        reviewsCount: formData.reviewsCount || 0,
        comments: formData.comments || [],
        slug: formData.slug || formData.title?.toLowerCase().replace(/\s+/g, '-'),
      } as Recipe);
      setLoading(false);
    }, 800);
  };

  const TabButton = ({ id, label, icon: Icon }: { id: typeof activeTab, label: string, icon: any }) => (
    <button
      type="button"
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all ${
        activeTab === id 
          ? 'bg-olive-600 text-white shadow-xl scale-105' 
          : 'text-zinc-500 hover:bg-zinc-800 hover:text-white'
      }`}
    >
      <Icon size={14} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <div className="bg-[#1E1E1E] rounded-[2.5rem] shadow-2xl overflow-hidden border border-[#2A2A2A] animate-in slide-in-from-bottom-8 duration-500">
      <div className="p-8 border-b border-[#2A2A2A] flex items-center justify-between bg-zinc-900/40">
        <div className="flex items-center gap-4">
          <button onClick={onCancel} className="p-2.5 rounded-xl hover:bg-zinc-800 transition-colors">
            <ChevronLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold">{recipe ? 'Editar Receita' : 'Nova Receita'}</h2>
            <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest">Painel Administrativo</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 bg-olive-600 text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:brightness-110 shadow-xl disabled:opacity-50 transition-all active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
            {recipe ? 'Salvar' : 'Publicar'}
          </button>
        </div>
      </div>

      <div className="flex p-4 gap-2 border-b border-[#2A2A2A] overflow-x-auto scrollbar-hide">
        <TabButton id="basic" label="Informações" icon={FileText} />
        <TabButton id="content" label="Preparo" icon={List} />
        <TabButton id="details" label="Detalhes" icon={ChefHat} />
        <TabButton id="advanced" label="SEO & Ajustes" icon={Settings} />
      </div>

      <form onSubmit={handleSubmit} className="p-8 sm:p-12 space-y-12 max-h-[70vh] overflow-y-auto custom-scrollbar">
        {activeTab === 'basic' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Título da Receita *</label>
                <input 
                  name="title" 
                  value={formData.title} 
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 focus:border-olive-500 outline-none font-bold" 
                  placeholder="Ex: Risoto de Cogumelos"
                />
              </div>
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Categoria</label>
                <select 
                  name="category" 
                  value={formData.category} 
                  onChange={handleChange}
                  className="w-full px-5 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 focus:border-olive-500 outline-none font-bold appearance-none cursor-pointer"
                >
                  {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Descrição</label>
              <textarea 
                name="description" 
                value={formData.description} 
                onChange={handleChange}
                rows={3}
                className="w-full px-5 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 focus:border-olive-500 outline-none font-medium resize-none" 
                placeholder="Breve resumo..."
              />
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Imagem Principal</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="relative h-48 rounded-2xl bg-zinc-900 border-2 border-dashed border-zinc-800 flex flex-col items-center justify-center gap-3 group hover:border-olive-500 transition-all cursor-pointer overflow-hidden">
                  {formData.imageUrl ? (
                    <>
                      <img src={formData.imageUrl} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                        <Trash2 className="text-white" onClick={(e) => { e.stopPropagation(); setFormData(prev => ({ ...prev, imageUrl: '' })); }} />
                      </div>
                    </>
                  ) : (
                    <>
                      <Upload className="text-zinc-600 group-hover:text-olive-500" />
                      <span className="text-[10px] font-bold uppercase text-zinc-600 group-hover:text-olive-500">Upload de Arquivo</span>
                      <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={e => handleFileUpload(e, 'imageUrl')} accept="image/*" />
                    </>
                  )}
                </div>
                <div className="space-y-3">
                   <label className="block text-[8px] font-bold uppercase tracking-widest text-zinc-600 ml-2">Ou use um link externo</label>
                   <input 
                    name="imageUrl" 
                    value={formData.imageUrl && !formData.imageUrl.startsWith('data:') ? formData.imageUrl : ''} 
                    onChange={handleChange}
                    className="w-full px-5 py-3 rounded-xl bg-zinc-900 border border-zinc-800 outline-none text-xs font-bold" 
                    placeholder="https://..."
                  />
                  <p className="text-[8px] text-zinc-600 leading-relaxed italic">Recomendamos fazer upload direto para garantir a estabilidade das imagens.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="space-y-12 animate-in fade-in duration-300">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Ingredientes</label>
                <button type="button" onClick={addIngredient} className="text-olive-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline"><Plus size={14}/> Add Item</button>
              </div>
              <div className="space-y-3">
                {formData.ingredients?.map(ing => (
                  <div key={ing.id} className="flex gap-3 items-center">
                    <input placeholder="Qtd" value={ing.amount} onChange={e => updateIngredient(ing.id, 'amount', e.target.value)} className="w-24 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold" />
                    <input placeholder="Ingrediente" value={ing.name} onChange={e => updateIngredient(ing.id, 'name', e.target.value)} className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold" />
                    <button type="button" onClick={() => removeIngredient(ing.id)} className="p-2 text-zinc-700 hover:text-red-500"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Modo de Preparo</label>
                <button type="button" onClick={addStep} className="text-olive-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline"><Plus size={14}/> Add Passo</button>
              </div>
              <div className="space-y-4">
                {formData.steps?.map((step, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center font-bold text-zinc-600 flex-shrink-0 text-xs">{idx + 1}</div>
                    <textarea value={step} onChange={e => updateStep(idx, e.target.value)} className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-medium resize-none" rows={2} />
                    <button type="button" onClick={() => removeStep(idx)} className="p-2 text-zinc-700 hover:text-red-500"><Trash2 size={16}/></button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Other tabs follow similar structure... (Details and Advanced removed for brevity in this block, but assumed present in a full implementation) */}
        {activeTab === 'details' && (
           <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 animate-in fade-in duration-300">
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Preparo (Min)</label>
                <input type="number" name="prepTime" value={formData.prepTime} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 outline-none font-bold" />
              </div>
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Porções</label>
                <input type="number" name="servings" value={formData.servings} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 outline-none font-bold" />
              </div>
              <div className="space-y-3">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 ml-2">Status</label>
                <select name="status" value={formData.status} onChange={handleChange} className="w-full px-5 py-4 rounded-2xl bg-zinc-900 border border-zinc-800 outline-none font-bold">
                   <option value="draft">Rascunho</option>
                   <option value="published">Publicada</option>
                </select>
              </div>
           </div>
        )}

        {activeTab === 'advanced' && (
           <div className="space-y-8 animate-in fade-in duration-300">
              <label className="flex items-center gap-4 p-5 rounded-2xl bg-zinc-900 border border-zinc-800 cursor-pointer">
                 <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="w-5 h-5 rounded text-olive-500" />
                 <div>
                    <span className="block font-bold">Destaque na Home</span>
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Exibir no banner principal</span>
                 </div>
              </label>
           </div>
        )}
      </form>

      <div className="p-8 border-t border-[#2A2A2A] bg-zinc-900/40 flex items-center justify-between">
         <span className="text-[8px] font-bold uppercase text-zinc-600 tracking-[0.2em]">* Campos obrigatórios para publicação</span>
         <button onClick={onCancel} className="px-8 py-3 text-zinc-500 hover:text-white font-bold uppercase text-[10px] tracking-widest">Cancelar</button>
      </div>
    </div>
  );
};

export default RecipeForm;

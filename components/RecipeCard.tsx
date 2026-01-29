
import React from 'react';
import { Clock, Users, Star, Heart, EyeOff, User as UserIcon } from 'lucide-react';
import { Recipe, Difficulty } from '../types';
import { COLORS } from '../constants';

interface RecipeCardProps {
  recipe: Recipe;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent, id: string) => void;
  onClick: (id: string) => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, isFavorite, onToggleFavorite, onClick }) => {
  return (
    <div 
      className="bg-white dark:bg-zinc-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all group cursor-pointer border border-zinc-100 dark:border-zinc-700/50"
      onClick={() => onClick(recipe.id)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={recipe.imageUrl || 'https://images.unsplash.com/photo-1495195129352-aed325a55b65?q=80&w=600&auto=format&fit=crop'} 
          alt={recipe.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {recipe.status === 'draft' && (
             <div className="flex items-center gap-2 px-4 py-1.5 bg-zinc-900/80 text-white rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
                <EyeOff size={14} /> Rascunho
             </div>
          )}
          {recipe.isPersonal && (
             <div className="flex items-center gap-2 px-4 py-1.5 bg-olive-600/90 text-white rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md shadow-lg border border-white/20">
                <UserIcon size={14} /> Receita Pessoal
             </div>
          )}
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(e, recipe.id); }}
          className="absolute top-4 right-4 p-3 rounded-2xl bg-white/90 dark:bg-zinc-900/90 shadow-xl backdrop-blur-md hover:scale-110 transition-transform"
        >
          <Heart size={20} className={isFavorite ? 'fill-red-500 text-red-500' : 'text-zinc-400'} />
        </button>
      </div>
      
      <div className="p-8">
        <div className="flex items-center gap-2 mb-4">
           <span className="px-3 py-1 bg-olive-50 dark:bg-olive-900/20 text-olive-600 dark:text-olive-400 rounded-lg text-[10px] font-bold uppercase tracking-widest">
              {recipe.category}
           </span>
           <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
              {recipe.difficulty}
           </span>
        </div>
        <h3 className="text-xl font-bold mb-3 group-hover:text-olive-600 transition-colors leading-tight">
          {recipe.title}
        </h3>
        <div className="flex items-center gap-4 text-zinc-400 text-sm font-medium">
           <div className="flex items-center gap-1.5"><Clock size={16} className="text-olive-600"/> {recipe.prepTime}m</div>
           <div className="flex items-center gap-1.5"><Users size={16} className="text-olive-600"/> {recipe.servings}</div>
           <div className="flex items-center gap-1.5 ml-auto text-zinc-800 dark:text-zinc-200 font-bold"><Star size={16} className="text-yellow-500 fill-current"/> {recipe.rating}</div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;

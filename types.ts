
export enum Difficulty {
  EASY = 'Fácil',
  MEDIUM = 'Médio',
  HARD = 'Difícil'
}

export interface Ingredient {
  id: string;
  name: string;
  amount: string;
  note?: string;
}

export interface Comment {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  text: string;
  date: string;
  active: boolean;
}

export interface NutritionalInfo {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
}

export interface Recipe {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  category: string;
  subCategory?: string;
  tags: string[];
  imageUrl: string;
  gallery: string[];
  prepTime: number; // in minutes
  cookTime?: number;
  servings: number;
  difficulty: Difficulty;
  costEstimate?: string;
  ingredients: Ingredient[];
  steps: string[];
  tips: string[];
  rating: number;
  reviewsCount: number;
  isFeatured?: boolean;
  comments: Comment[];
  status: 'draft' | 'published' | 'private';
  nutritionalInfo?: NutritionalInfo;
  isVegan: boolean;
  isVegetarian: boolean;
  isGlutenFree: boolean;
  isFitness: boolean;
  isEconomic: boolean;
  allowComments: boolean;
  allowRatings: boolean;
  seoTitle?: string;
  seoDescription?: string;
  slug: string;
  publishDate?: string;
  ownerId?: string; // ID of the user who owns this recipe if personal
  isPersonal?: boolean; // Flag to indicate it's a private copy or user-created
}

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  avatar: string; // Base64 or URL
  role: 'user' | 'admin';
  favorites: string[]; // Recipe IDs
  viewHistory?: string[]; // Recipe IDs
  status?: 'active' | 'inactive';
  isVerified?: boolean;
  verificationCode?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  slug: string;
}

export interface InternalNote {
  id: string;
  title: string;
  content: string;
  date: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  user: string;
  date: string;
  type: 'recipe' | 'user' | 'comment' | 'system';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  read: boolean;
}

export type ThemeMode = 'dark';

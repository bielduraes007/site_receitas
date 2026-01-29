
import { Category, Recipe } from './types';

export const COLORS = {
  primary: '#121212', // Background
  secondary: '#6B8E23', // Olive Green
  accent: '#8B5E3C', // Soft Brown
  white: '#F5F5F5',
  surface: '#1E1E1E',
  border: '#2A2A2A'
};

export const ADMIN_CREDENTIALS = {
  username: 'gabriel',
  password: 'moraes178',
  email: 'moraes178@sabordecasa.com'
};

// Minimalist black and white humanoid avatar (Base64 SVG)
export const DEFAULT_AVATAR = "data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgMjQgMjQiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEyIDExQzEzLjY1NjkgMTEgMTUgOS42NTY4NSAxNSA4QzE1IDYuMzQzMTUgMTMuNjU2OSA1IDEyIDVDMTAuMzQzMSA1IDkgNi4zNDMxNSA5IDhDOSA5LjY1Njg1IDEwLjM0MzEgMTEgMTIgMTVaTTEyIDEzQzkuMzI5OTYgMTMgNCAxNC4zNCA0IDE3VjE5SDIwVjE3QzIwIDE0LjM0IDE0LjY3IDEzIDEyIDEzWiIgZmlsbD0id2hpdGUiLz48L3N2Zz4=";

export const CATEGORIES: Category[] = [
  { id: '1', name: 'Café da manhã', slug: 'cafe-da-manha', icon: 'Coffee' },
  { id: '2', name: 'Almoço', slug: 'almoco', icon: 'Utensils' },
  { id: '3', name: 'Jantar', slug: 'jantar', icon: 'Moon' },
  { id: '4', name: 'Sobremesas', slug: 'sobremesas', icon: 'IceCream' },
  { id: '5', name: 'Lanches', slug: 'lanches', icon: 'Zap' },
  { id: '6', name: 'Receitas rápidas', slug: 'rapidas', icon: 'Zap' },
  { id: '7', name: 'Veganas', slug: 'veganas', icon: 'Leaf' },
  { id: '8', name: 'Fitness', slug: 'fitness', icon: 'Target' },
  { id: '9', name: 'Econômicas', slug: 'economicas', icon: 'Wallet' },
];

export const INITIAL_RECIPES: Recipe[] = [];

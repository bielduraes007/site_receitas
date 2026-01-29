
import { GoogleGenAI } from "@google/genai";

// Fix: Strictly following the @google/genai SDK guidelines for initialization and API key usage
export const getGeminiTips = async (recipeTitle: string, ingredients: string[]) => {
  try {
    // Fix: Initialize GoogleGenAI with process.env.API_KEY directly inside the function
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Sou um mestre cuca. Com base na receita "${recipeTitle}" e nos ingredientes ${ingredients.join(", ")}, me dê 3 dicas curtas e valiosas de chef para que essa receita fique perfeita. Responda apenas as dicas em formato de lista simples.`,
    });

    // Fix: Access .text property directly (not a method) from the response
    return response.text || "Dica de chef: Use sempre ingredientes frescos para um melhor sabor!";
  } catch (error) {
    console.error("Erro ao consultar Gemini:", error);
    return "Mantenha o fogo médio para um cozimento uniforme.";
  }
};

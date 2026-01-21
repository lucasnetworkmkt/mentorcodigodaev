
import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

// --- CHAVES DE API DIRETAS ---
// Usando as chaves fornecidas especificamente para garantir funcionamento
const KEYS = {
    TEXT: "AIzaSyBX3prHIBxzrfNbExUQSf6-kvdIbiQM3T0",  // A1
    VOICE: "AIzaSyCBOQRta1-O1Uttwkl40umIvVGyHcQHb1g", // B1
    MAPS: "AIzaSyBNIvn9PFzGA_B3NhDFtalLzORmvNIJpjI"   // C1
};

// --- SERVIÇO DE VOZ ---
export const getVoiceApiKey = async (): Promise<string> => {
  return KEYS.VOICE;
};

// --- SERVIÇO DE CHAT (TEXTO) ---
export const generateTextResponse = async (history: {role: string, parts: {text: string}[]}[], userMessage: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: KEYS.TEXT });
    
    // Filtra histórico para evitar erros de formato
    const validHistory = history.filter(h => h.parts && h.parts[0]?.text);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: [
        ...validHistory,
        { role: 'user', parts: [{ text: userMessage }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 1.0, // Criatividade alta para personalidade forte
        // Configuração de segurança permissiva para evitar bloqueios no estilo "Mentor agressivo"
        safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        ]
      }
    });

    if (response.text) {
        return response.text;
    }
    
    // Fallback se o modelo recusar gerar texto mas não der erro de rede
    return "O Mentor está avaliando seu silêncio. Seja mais direto.";

  } catch (error: any) {
    console.error("Erro no Chat:", error);
    throw new Error("Falha na comunicação com o Mentor. Tente novamente.");
  }
};

// --- SERVIÇO DE MAPAS MENTAIS ---
export const generateMentalMapStructure = async (topic: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: KEYS.MAPS });

    const prompt = `
      Crie um MAPA MENTAL ESTRUTURADO em formato de ÁRVORE DE TEXTO (ASCII/Tree Style) sobre: "${topic}".
      REGRAS VISUAIS:
      - Use caracteres ASCII para conectar: ├──, └──, │.
      - Não use Markdown code blocks (\`\`\`), apenas o texto puro.
      - Seja hierárquico, direto e focado em EXECUÇÃO.
      - Limite a 3 níveis de profundidade.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [{ text: prompt }] },
      config: {
        safetySettings: [
            { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
            { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
        ]
      }
    });

    return response.text || "Erro ao gerar mapa.";
  } catch (error) {
    console.error("Erro nos Mapas:", error);
    return "Sistema de mapeamento indisponível no momento.";
  }
};

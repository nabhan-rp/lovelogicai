import { GoogleGenAI, Tool } from "@google/genai";
import { AppSettings, INITIAL_SYSTEM_INSTRUCTION } from '../types';

let genAI: GoogleGenAI | null = null;

const getGenAI = () => {
  if (!genAI) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API Key not found");
      throw new Error("API Key not found");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
};

export const generateRomanceAnalysis = async (
  prompt: string,
  settings: AppSettings,
  chatHistory: { role: string; parts: { text: string }[] }[] = []
) => {
  const ai = getGenAI();
  
  // Mapping logic:
  // 'fast' (Gemma/Lite) -> gemini-flash-lite-latest (Lowest cost, high speed)
  // 'smart' (Gemini Pro) -> gemini-3-pro-preview (Reasoning, complex tasks)
  
  let modelName = 'gemini-flash-lite-latest'; 
  
  if (settings.modelType === 'smart') {
    modelName = 'gemini-3-pro-preview';
  } else {
    // fast mode - using Flash Lite as "Gemma" equivalent for efficiency
    modelName = 'gemini-flash-lite-latest';
  }

  const tools: Tool[] = [];
  // Only add search tool if the model supports it (Gemini 3 series) and user enabled it
  if (settings.useWebSearch && modelName.includes('gemini-3')) {
    tools.push({ googleSearch: {} });
  }

  let systemInstruction = INITIAL_SYSTEM_INSTRUCTION;
  
  // Inject Language instruction
  const langInstruction = settings.language === 'id' 
    ? " [LANGUAGE: INDONESIAN]. Use Indonesian mixed with English technical terms." 
    : " [LANGUAGE: ENGLISH].";
  
  systemInstruction += langInstruction;

  // Inject Gender Specific Logic
  if (settings.targetGender === 'Male') {
    systemInstruction += "\n[TARGET: MALE]. Focus analysis on ACTIONS, LOGIC, and DIRECT SIGNALS. Men often withdraw (Cave Mode/High Latency) to process stress, not necessarily ghosting. Look for solution-oriented responses.";
  } else if (settings.targetGender === 'Female') {
    systemInstruction += "\n[TARGET: FEMALE]. Focus analysis on SUBTEXT, EMOTIONAL CONNECTION, and DETAILS. Women often communicate via 'Encryption' (hints). High Latency might mean 'testing' or 'upset'. Look for empathy-seeking.";
  } else {
    systemInstruction += "\n[TARGET: NEUTRAL/GENERAL]. Focus purely on input/output logic without gender assumptions.";
  }

  if (settings.useDeepSeekPersona) {
    systemInstruction += "\n[MODE: DEEPSEEK]\nAdopt a ruthless, highly logical, and critical tone. Focus on efficiency and harsh truths. Output structured analysis.";
  }

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: [
        ...chatHistory.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: msg.parts
        })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: systemInstruction,
        tools: tools.length > 0 ? tools : undefined,
      }
    });

    const text = response.text || "No response generated.";
    
    // Extract grounding chunks for citations if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks
      ?.filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri
      })) || [];

    // Deduplicate sources
    const uniqueSources = Array.from(new Map(sources.map((item: any) => [item.uri, item])).values());

    return { text, sources: uniqueSources as { title: string; uri: string }[] };

  } catch (error) {
    console.error("GenAI Error:", error);
    return { 
      text: "Error: Connection lost. " + (error instanceof Error ? error.message : "Unknown error"), 
      sources: [] 
    };
  }
};
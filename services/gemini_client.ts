
import { GoogleGenAI, Type } from "@google/genai";
import { REASONING_MODEL, EMBEDDING_MODEL } from "../constants";
import { ProcessingResult, MemoryRecord } from "../types";

// Fix: Initialize GoogleGenAI strictly using process.env.API_KEY as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const BACKEND_URL = (import.meta as any).env?.VITE_API_BASE || 'https://api.mindshake.ai/api';

const getAuthHeaders = () => {
  const token = localStorage.getItem('migsak_jwt');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const processMemory = async (text: string, base64Image?: string): Promise<ProcessingResult> => {
  try {
    const response = await fetch(`${BACKEND_URL}/memories`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({ 
        original_text: text, 
        masked_text: text,
        image: base64Image 
      })
    });
    
    if (response.ok) {
      const data = await response.json();
      return {
        title: data.title,
        summary: data.summary,
        importance: data.importance,
        category: data.category as any,
        entities: data.entities,
        privacyRisks: data.privacy_alerts
      };
    }
  } catch (err) {
    console.warn("Secure backend proxy failed, falling back to client-side logic.");
  }

  try {
    const prompt = `Analyze this intelligence fragment for archival in the MindShake vault.
    Content: ${text}
    
    Extract a concise title, a technical summary, an importance score (1-10), a classification category, and key entities.
    Identify any potential privacy risks or PII leaks.`;

    const contents: any = { parts: [{ text: prompt }] };
    if (base64Image) {
      contents.parts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Image
        }
      });
    }

    // Fix: Use generateContent on ai.models with correct response schema config.
    const response = await ai.models.generateContent({
      model: REASONING_MODEL,
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            importance: { type: Type.NUMBER },
            category: { type: Type.STRING },
            entities: { 
              type: Type.ARRAY, 
              items: { 
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  type: { type: Type.STRING },
                  relevance: { type: Type.NUMBER }
                },
                required: ["name", "type", "relevance"]
              }
            },
            privacy_alerts: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "summary", "importance", "category", "entities", "privacy_alerts"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
      title: data.title || "Neural Capture",
      summary: data.summary || "Summary generation failed.",
      importance: data.importance || 5,
      category: data.category as any,
      entities: data.entities || [],
      privacyRisks: data.privacy_alerts || []
    };
  } catch (err) {
    console.error("Client-side memory processing failed:", err);
    return {
      title: "Neural Capture",
      summary: "Cloud sync and local analysis failed. Local capture only.",
      importance: 5,
      category: "Intel" as any,
      entities: [],
      privacyRisks: ["System Processing Error"]
    };
  }
};

export const getEmbedding = async (text: string, isQuery: boolean = true): Promise<number[]> => {
  try {
    // Fix: Use batchEmbedContents directly from ai.models.
    const response = await (ai.models as any).batchEmbedContents({
      model: EMBEDDING_MODEL,
      requests: [{
        model: EMBEDDING_MODEL,
        content: { parts: [{ text: text.substring(0, 1500) }] },
        taskType: isQuery ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT"
      }]
    });
    return response.embeddings?.[0]?.values || [];
  } catch (error) {
    console.error("Embedding generation failed:", error);
    return [];
  }
};

export const expandQuery = async (query: string): Promise<{ expandedQuery: string, concepts: string[], reasoning: string }> => {
  const prompt = `Expand the following search query for optimal semantic retrieval from an intelligence vault.
  Query: ${query}
  
  Provide:
  1. An expanded version of the query with synonyms and related technical context.
  2. A list of key concepts or entities to boost keyword matching.
  3. A brief reasoning of the expansion strategy used.`;

  try {
    const response = await ai.models.generateContent({
      model: REASONING_MODEL,
      contents: { parts: [{ text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            expandedQuery: { type: Type.STRING },
            concepts: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            reasoning: { type: Type.STRING }
          },
          required: ["expandedQuery", "concepts", "reasoning"]
        }
      }
    });
    
    const data = JSON.parse(response.text || "{}");
    return {
      expandedQuery: data.expandedQuery || query,
      concepts: data.concepts || [],
      reasoning: data.reasoning || "Standard semantic mapping."
    };
  } catch (error) {
    console.error("Query expansion failed:", error);
    return {
      expandedQuery: query,
      concepts: [],
      reasoning: "Expansion engine offline."
    };
  }
};

export const synthesizeAnswer = async (query: string, context: MemoryRecord[]): Promise<{ answer: string, thoughts: string[] }> => {
  if (context.length === 0) return { answer: "No matching intelligence clusters found in vault.", thoughts: ["Scan failed: 0 results."] };
  
  const ctxData = context.map(m => `[RE_ID: ${m.id}] ${m.title}: ${m.summary}`).join('\n');
  const prompt = `Contextual Retrieval Synthesis. 
  Query: ${query}
  Vault Content:
  ${ctxData}
  
  Synthesize a direct, high-confidence answer based on the provided vault content. Use Google Search grounding for any missing real-time context.`;

  try {
    // Fix: Call generateContent on ai.models and handle search grounding results correctly.
    const response = await ai.models.generateContent({
      model: REASONING_MODEL,
      contents: { parts: [{ text: prompt }] },
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingBudget: 2000 }
      }
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webLinks = groundingChunks
      .filter((chunk: any) => chunk.web)
      .map((chunk: any) => `[${chunk.web.title}](${chunk.web.uri})`);
    
    // Fix: Extract text from GenerateContentResponse using the .text property.
    let finalAnswer = response.text || "Synthesis inconclusive.";
    if (webLinks.length > 0) {
      finalAnswer += `\n\n**External Verification:**\n${webLinks.join('\n')}`;
    }

    return { 
      answer: finalAnswer, 
      thoughts: [`Cross-referenced ${context.length} records`]
    };
  } catch (error) {
    console.error("Synthesis error:", error);
    return { answer: "Neural synthesis error.", thoughts: ["Check connectivity."] };
  }
};

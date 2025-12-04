import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ArchitectureAnalysis } from "../types";

// Helper to get API key
const getApiKey = () => process.env.API_KEY || '';

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    executiveSummary: {
      type: Type.STRING,
      description: "A high-level summary of the architecture and main findings.",
    },
    technicalAnalysis: {
      type: Type.STRING,
      description: "Detailed technical critique of the architecture regarding security, performance, and reliability.",
    },
    currentEstimatedCost: {
      type: Type.NUMBER,
      description: "Estimated monthly cost in USD of the current architecture based on standard on-demand pricing.",
    },
    optimizedEstimatedCost: {
      type: Type.NUMBER,
      description: "Estimated monthly cost in USD after applying optimizations.",
    },
    costBreakdown: {
      type: Type.ARRAY,
      description: "Breakdown of costs by category.",
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          current: { type: Type.NUMBER },
          optimized: { type: Type.NUMBER },
        },
        required: ["category", "current", "optimized"],
      },
    },
    recommendations: {
      type: Type.ARRAY,
      description: "List of specific, actionable steps to optimize the architecture.",
      items: { type: Type.STRING },
    },
    cspComparison: {
      type: Type.ARRAY,
      description: "Comparison of the 3 major cloud providers for this specific workload.",
      items: {
        type: Type.OBJECT,
        properties: {
          provider: { type: Type.STRING, enum: ["AWS", "Azure", "GCP"] },
          estimatedCost: { type: Type.NUMBER, description: "Monthly cost estimate on this provider." },
          performanceScore: { type: Type.NUMBER, description: "Score from 1-10 based on service maturity for this workload." },
          reliabilityScore: { type: Type.NUMBER, description: "Score from 1-10 based on SLA and availability features." },
          recommendedServices: { type: Type.ARRAY, items: { type: Type.STRING } },
          pros: { type: Type.ARRAY, items: { type: Type.STRING } },
          cons: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["provider", "estimatedCost", "performanceScore", "reliabilityScore", "recommendedServices", "pros", "cons"],
      },
    },
    optimizedArchitectureDescription: {
      type: Type.STRING,
      description: "A comprehensive description of the proposed optimized architecture (the 'To-Be' state).",
    },
    migrationSteps: {
      type: Type.ARRAY,
      description: "Step-by-step plan to migrate from current to optimized state.",
      items: { type: Type.STRING }
    }
  },
  required: [
    "executiveSummary",
    "technicalAnalysis",
    "currentEstimatedCost",
    "optimizedEstimatedCost",
    "costBreakdown",
    "recommendations",
    "cspComparison",
    "optimizedArchitectureDescription",
    "migrationSteps"
  ],
};

export const analyzeArchitecture = async (
  textDescription: string,
  imageBase64?: string,
  mimeType?: string
): Promise<ArchitectureAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });

  const systemInstruction = `
    You are a Principal Cloud Architect and FinOps Expert. 
    Your goal is to analyze architecture diagrams and descriptions to optimize for cost, performance, security, and reliability. 
    
    TASK:
    1. Analyze the input (diagram/text) to understand the current workload.
    2. Identify inefficiencies (over-provisioning, wrong service choice, architectural bottlenecks).
    3. **CSP Comparison**: Compare AWS, Azure, and GCP for this specific workload. Estimate costs based on your knowledge of current pricing models (On-Demand vs. Savings Plans/Spot). Rate them on performance and reliability.
    4. **Optimization**: Propose a concrete "To-Be" optimized architecture.
    5. **Migration**: Provide steps to move from Current to Optimized.
    
    PRICING KNOWLEDGE:
    Use your internal knowledge base of cloud pricing (approximate current rates). Assume region is US-East (N. Virginia) or equivalent unless specified.
    
    OUTPUT:
    Strict JSON format matching the schema.
  `;

  const prompt = `
    Analyze this cloud architecture. 
    Context: ${textDescription}
    ${imageBase64 ? "An architecture diagram is attached." : "No diagram provided, rely on the description."}
    
    Please provide a detailed comparison between AWS, Azure, and GCP for this specific use case, including estimated costs and specific service recommendations for each.
  `;

  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64 && mimeType) {
    parts.push({
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", 
      contents: { parts },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        thinkingConfig: { thinkingBudget: 4096 } 
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from Gemini");
    
    return JSON.parse(jsonText) as ArchitectureAnalysis;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const chatWithArchitect = async (history: {role: string, parts: {text: string}[]}[], message: string) => {
   const ai = new GoogleGenAI({ apiKey: getApiKey() });
   const chat = ai.chats.create({
     model: "gemini-2.5-flash", 
     history: history,
     config: {
       systemInstruction: "You are a helpful Cloud Architect assistant. Answer questions about the previously analyzed architecture, explain cloud concepts, and help with implementation details. Keep answers concise.",
     }
   });

   const result = await chat.sendMessage({ message });
   return result.text;
}
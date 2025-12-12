import { GoogleGenAI } from "@google/genai";
import { ClimateReport, GroundingSource } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getClimateInsights = async (location: string): Promise<ClimateReport> => {
  try {
    const prompt = `
      Generate a concise but informative report for a user living in ${location}.
      
      1. Provide a summary of recent air quality trends in this area.
      2. Provide a summary of rising temperature trends or recent heat events in this area.
      3. List 3 key recent news events related to climate change or environmental efforts in ${location}.
      4. Using Google Maps, identify 3 specific parks, nature reserves, or botanical gardens in or near ${location} where the user might find trees to appreciate.
      
      Format the output clearly with headings.
    `;

    // We use both googleSearch (for news/AQI) and googleMaps (for places)
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [
          { googleSearch: {} },
          { googleMaps: {} }
        ],
        toolConfig: {
            // We don't have exact lat/lng for the *query* context easily here without geocoding the string first,
            // so we rely on the text location entity extraction by the model.
        }
      },
    });

    const text = response.text || "Unable to generate report at this time.";
    
    // Extract grounding chunks for display
    const groundingLinks: GroundingSource[] = [];

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const chunks = candidates[0].groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web) {
            groundingLinks.push({
              title: chunk.web.title || "Web Source",
              uri: chunk.web.uri,
            });
          }
          if (chunk.maps) {
             groundingLinks.push({
                title: chunk.maps.title || "Map Location",
                uri: chunk.maps.uri || `https://www.google.com/maps/place/?q=place_id:${chunk.maps.placeId}`
             })
          }
        });
      }
    }

    return {
      text,
      groundingLinks: Array.from(new Set(groundingLinks.map(l => JSON.stringify(l)))).map(s => JSON.parse(s)), // Dedupe
      timestamp: new Date().toISOString(),
    };

  } catch (error) {
    console.error("Error fetching climate insights:", error);
    throw new Error("Failed to load environmental report.");
  }
};

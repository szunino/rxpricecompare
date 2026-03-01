import { GoogleGenAI, Type } from "@google/genai";
import { SearchResponse, PriceResult, MedicationOptions, MedicationSelection } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

// Helper to reverse geocode lat/long to a Zip Code using Gemini
const resolveZipCode = async (lat: number, lng: number): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: `Identify the 5-digit ZIP Code for latitude ${lat}, longitude ${lng}. Return ONLY the 5-digit zip code number (e.g. 90210). Do not write anything else.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: { latitude: lat, longitude: lng }
          }
        }
      }
    });
    const text = response.text?.trim();
    // Validate it looks like a zip code
    if (text && /^\d{5}$/.test(text)) {
      return text;
    }
    return "";
  } catch (error) {
    console.warn("Failed to resolve zip code", error);
    return "";
  }
};

export const getMedicationOptions = async (query: string): Promise<MedicationOptions> => {
  const prompt = `
    Identify the medication matching the search query "${query}".
    Return a JSON object containing:
    1. "officialName": The standard generic name of the drug (e.g., "Atorvastatin Calcium").
    2. "description": A short 1-sentence description of what it treats.
    3. "forms": An array of common forms (e.g., "Tablet", "Capsule", "Cream", "Solution").
    4. "dosages": An array of common dosage strengths (e.g., "10mg", "20mg", "500mg", "5%").
    5. "quantities": An array of common dispense quantities as numbers (e.g., 30, 60, 90).

    Ensure the lists only contain COMMONLY available options for this specific medication.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            officialName: { type: Type.STRING },
            description: { type: Type.STRING },
            forms: { type: Type.ARRAY, items: { type: Type.STRING } },
            dosages: { type: Type.ARRAY, items: { type: Type.STRING } },
            quantities: { type: Type.ARRAY, items: { type: Type.NUMBER } },
          },
          required: ["officialName", "description", "forms", "dosages", "quantities"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as MedicationOptions;
  } catch (error) {
    console.error("Error fetching medication options:", error);
    throw new Error("Could not identify medication. Please check the spelling and try again.");
  }
};

const getFallbackUrl = (provider: string, drugName: string): string => {
  const encoded = encodeURIComponent(drugName);
  const kebab = drugName.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  switch (provider.toLowerCase()) {
    case 'goodrx':
      return `https://www.goodrx.com/${kebab}`;
    case 'costplus drugs':
      return `https://costplusdrugs.com/medications/${kebab}`;
    case 'amazon pharmacy':
      return `https://pharmacy.amazon.com/s?k=${encoded}`;
    case 'dirx':
      return `https://www.dirxhealth.com/search?q=${encoded}`;
    case 'honeybee health':
      return `https://honeybeehealth.com/search?q=${encoded}`;
    case 'scriptco':
      return `https://www.scriptco.com/pharmacy/search?q=${encoded}`;
    case 'healthwarehouse':
      return `https://www.healthwarehouse.com/search/?q=${encoded}`;
    default:
      return `https://www.google.com/search?q=${encoded}+price+at+${encodeURIComponent(provider)}`;
  }
};

// Helper to perform a search for a subset of providers
const searchProviderBatch = async (
  selection: MedicationSelection, 
  providers: string[],
  zipCode?: string
): Promise<PriceResult[]> => {
  
  // Custom Logic for Amazon Pharmacy to get "Price without insurance"
  const isAmazonBatch = providers.some(p => p.includes("Amazon"));
  
  let searchInstructions = "";
  
  if (isAmazonBatch) {
    searchInstructions = `
      - TARGET: Amazon Pharmacy
      - SEARCH QUERY: site:pharmacy.amazon.com "${selection.name}" "${selection.dosage}" price
      - SEARCH QUERY 2: "Amazon Pharmacy" "${selection.name}" price without insurance
      - ANALYSIS RULES: 
        1. Ignore "Average insurance price" or "Estimated insurance price".
        2. Look for "Prime member price", "Price without insurance", or just the plain dollar amount listed as the price.
        3. If you see a range (e.g. $5 - $15), pick the lower bound as the potential Prime price.
    `;
  } else {
    searchInstructions = providers.map(p => {
      if (p.includes("GoodRx") && zipCode) {
        // Enriched GoodRx search with user's Zip Code
        return `- TARGET: GoodRx
                 SEARCH QUERY: GoodRx "${selection.name}" "${selection.dosage}" price in ${zipCode}
                 NOTE: GoodRx prices vary by location. Look for the price at major pharmacies (CVS, Walgreens, etc) in ${zipCode}. Use the lowest coupon price found.`;
      }
      if (p.includes("DiRx")) {
        return `- TARGET: DiRx
                 SEARCH QUERY: site:dirxhealth.com "${selection.name}" "${selection.dosage}" price
                 NOTE: Look for text like "$XX.XX" near the dosage configuration.`;
      }
      if (p.includes("ScriptCo")) {
        return `- TARGET: ScriptCo
                 SEARCH QUERY: site:scriptco.com "${selection.name}" "${selection.dosage}" price
                 NOTE: ScriptCo is wholesale. Look for the low wholesale price.`;
      }
      if (p.includes("Honeybee")) {
        return `- TARGET: Honeybee Health
                 SEARCH QUERY: site:honeybeehealth.com "${selection.name}" "${selection.dosage}" "${selection.quantity}" price
                 NOTE: Look for the specific price for this quantity.`;
      }
      // General fallback
      return `- TARGET: ${p}
               SEARCH QUERY: "${p}" "${selection.name}" "${selection.dosage}" price`;
    }).join("\n");
  }

  const prompt = `
    Find the specific cash price for "${selection.name}" at these providers: ${providers.join(", ")}.
    
    Configuration:
    - Form: ${selection.form}
    - Dosage: ${selection.dosage}
    - Quantity: ${selection.quantity} count
    ${zipCode ? `- User Location Zip Code: ${zipCode} (Use this for GoodRx queries)` : ''}
    
    SEARCH STRATEGY:
    ${searchInstructions}
    
    EXTRACTION RULES:
    1. EXTRACT EXACT NUMBERS. Look for $ signs.
    2. Amazon: MUST distinguish between "Insurance Price" (Ignore) and "Price without insurance" (Keep). If vague, assume the lower "Prime" price is the cash price.
    3. DiRx/Honeybee: Prices are often hidden on sub-pages. The search snippet might contain the price for the specific dosage requested.
    4. Pro-rating: If the found price is for 90 count but user wants 30, divide by 3. If found is for 30 and user wants 90, multiply by 3.
    
    Return a JSON object with this structure inside a markdown block:
    {
      "results": [
        {
          "provider": "Exact Provider Name from list",
          "price": number (found price, or null),
          "shipping": number (estimated shipping or 0),
          "details": "e.g. Prime Price, 30-day supply, coupon at Walgreens (90210), etc.",
          "url": "URL found in search"
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    if (!text) return [];

    const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch && jsonMatch[1]) {
      const parsed = JSON.parse(jsonMatch[1]);
      return parsed.results || [];
    }
    return [];
  } catch (e) {
    console.warn("Batch search failed", e);
    return [];
  }
}

export const searchMedicationPrices = async (selection: MedicationSelection): Promise<SearchResponse> => {
  // Resolve location to zip code if available
  let zipCode: string | undefined;
  if (selection.userLocation) {
    zipCode = await resolveZipCode(selection.userLocation.latitude, selection.userLocation.longitude);
  }

  // Batches separated by difficulty/method
  const batch1 = ["GoodRx", "CostPlus Drugs"];
  const batch2 = ["Amazon Pharmacy"];
  const batch3 = ["DiRx", "Honeybee Health"];
  const batch4 = ["ScriptCo", "HealthWarehouse"];

  try {
    // Run searches in parallel
    const [results1, results2, results3, results4] = await Promise.all([
      searchProviderBatch(selection, batch1, zipCode),
      searchProviderBatch(selection, batch2, zipCode), // Zip doesn't affect Amazon much, but passed for consistency
      searchProviderBatch(selection, batch3, zipCode),
      searchProviderBatch(selection, batch4, zipCode)
    ]);

    const rawResults = [...results1, ...results2, ...results3, ...results4];
    
    const requiredProviders = [
      ...batch1, ...batch2, ...batch3, ...batch4
    ];

    const normalizedResults: PriceResult[] = requiredProviders.map(reqProvider => {
      // Fuzzy match provider name
      const found = rawResults.find(r => 
        r.provider.toLowerCase().includes(reqProvider.toLowerCase().split(' ')[0]) ||
        (reqProvider === "CostPlus Drugs" && r.provider.toLowerCase().includes("cuban"))
      );

      // Determine URL: Use AI provided URL if valid, otherwise fallback
      let url = found?.url;
      // Strict URL Validation
      const isGoodUrl = url && url !== "null" && url.length > 15 && url.startsWith("http");
      
      // Amazon often returns google tracking links or generic homepages. Force strict fallback if suspicious.
      if (!isGoodUrl || (reqProvider.includes("Amazon") && url?.includes("google"))) {
         url = getFallbackUrl(reqProvider, selection.name);
      } else if (reqProvider.includes("DiRx") || reqProvider.includes("Honeybee")) {
         // Even if AI finds a link, if it's not the specific product page, it might be dead.
         // However, the search fallback is safer than a bad direct link. 
         // If the AI found a deep link (has slashes after domain), keep it.
         if (!url?.split('.com/')[1] || url.length < 30) {
            url = getFallbackUrl(reqProvider, selection.name);
         }
      }

      // Calculate total
      let price = found?.price ?? null;
      let shipping = found?.shipping ?? null;
      
      let total: number | null = null;
      if (price !== null) {
        total = price + (shipping || 0);
      }

      const available = price !== null && price > 0;

      return {
        provider: reqProvider,
        price: price,
        shipping: shipping,
        total: total,
        currency: "USD",
        details: found?.details || (available ? "Price found" : "Price check required"),
        url: url,
        available: true 
      };
    });

    return {
      medication: `${selection.name} ${selection.dosage} ${selection.form}`,
      description: `Price comparison for ${selection.quantity} count${zipCode ? ` near ${zipCode}` : ''}`,
      results: normalizedResults
    };

  } catch (error) {
    console.error("Gemini Search Error:", error);
    throw error;
  }
};
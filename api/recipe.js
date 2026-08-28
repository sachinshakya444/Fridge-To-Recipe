import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const recipeSchema = {
  type: "object",
  properties: {
    title: { type: "string" },
    servings: { type: "number" },
    ingredients: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          quantity: { type: "string" }
        },
        required: ["name", "quantity"]
      }
    },
    steps: {
      type: "array",
      items: { type: "string" }
    }
  },
  required: ["title", "servings", "ingredients", "steps"]
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { ingredients } = req.body;

  if (!ingredients || typeof ingredients !== "string" || ingredients.trim() === "") {
    return res.status(400).json({ error: "Ingredients text is required" });
  }

  let text;

  // Outer try/catch: handles Gemini API call failing (network, rate limit, timeout, key invalid)
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-3.6-flash",
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: recipeSchema
      }
    });

    const prompt = `Given these ingredients: ${ingredients}, suggest one recipe that uses them.`;
    const result = await model.generateContent(prompt);
    text = result.response.text();
  } catch (err) {
    console.error("Gemini API error:", err);
    return res.status(500).json({ error: "Failed to reach AI service. Please try again." });
  }

  // Inner try/catch: handles Gemini returning malformed JSON (rare, but schema doesn't guarantee 100%)
  let parsedRecipe;
  try {
    parsedRecipe = JSON.parse(text);
  } catch (parseErr) {
    console.error("JSON parse failed:", parseErr, "Raw text:", text);
    return res.status(502).json({ error: "AI returned invalid data. Please try again." });
  }

  // Shape validation: handles Gemini returning valid JSON but wrong/incomplete structure
  if (
    !parsedRecipe.title ||
    !Array.isArray(parsedRecipe.ingredients) ||
    !Array.isArray(parsedRecipe.steps)
  ) {
    return res.status(502).json({ error: "AI response missing required fields. Please try again." });
  }

  return res.status(200).json({ recipe: parsedRecipe });
}
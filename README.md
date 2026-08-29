# Fridge to Recipe

A small React app that takes a list of ingredients and generates a structured, 
interactive recipe using Google's Gemini AI — not a chatbot, the AI returns 
structured JSON that the app parses into an interactive card with a servings 
scaler and checklist steps.

## Setup

1. Clone the repo: `git clone https://github.com/sachinshakya444/Fridge-To-Recipe`
2. Install dependencies: `npm install`
3. Get a free Gemini API key from https://aistudio.google.com/apikey
4. Create a `.env` file in the root with:
   GEMINI_API_KEY=your_key_here
5. Install Vercel CLI globally: `npm install -g vercel`
6. Run locally: `npm start` (runs `vercel dev` under the hood)
7. Open `http://localhost:3000`

## How It Works

- User types a free-form list of ingredients into a textarea
- On submit, the frontend calls a Vercel serverless function (`/api/recipe`)
- The backend calls Gemini with a JSON schema (`responseSchema`) that forces 
  structured output: title, servings, ingredients (name + quantity), and steps
- The backend parses and validates the JSON before sending it to the frontend
- The frontend renders it as an interactive card: servings can be scaled up/down 
  (ingredient quantities scale proportionally), and each step has a checkbox

## AI Usage Note

I used Claude to help design the error-handling architecture 
(separating API-call failures, JSON parse failures, and shape-validation 
failures into distinct try/catch blocks), the race-condition protection 
pattern using useRef, and the servings-scaling regex logic. I wrote and 
understood every line, and modified the code to fit my own structure/naming 
as I built it.

## Known Limitations

- Servings scaling uses a regex to extract the leading number from quantity 
  strings (e.g. "3 large" → scales the 3). Non-numeric quantities like "a pinch" 
  or "to taste" don't scale.
- No input validation on ingredient text — nonsense input (e.g. random characters) 
  will still produce a recipe-shaped response from the AI, since the schema 
  forces a structured output regardless of input quality.
- No session persistence — refreshing the page loses the current recipe.

# Fridge to Recipe

**Live demo:** https://fridgetorecipe-lac.vercel.app/

A small React app that takes a list of ingredients and generates a structured, 
interactive recipe using Google's Gemini AI — not a chatbot, the AI returns 
structured JSON that the app parses into an interactive card with a servings 
scaler and checklist steps.

## Time Spent

8-9 hours
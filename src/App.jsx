import { useState, useRef } from "react";
import RecipeCard from "./RecipeCard";
import "./App.css";

function App() {
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [recipe, setRecipe] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState("");
  const requestIdRef = useRef(0);

  const handleSubmit = async () => {
    const currentRequestId = ++requestIdRef.current;

    setStatus("loading");
    setErrorMessage("");
    setRecipe(null);

    try {
      const response = await fetch("/api/recipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ingredients: ingredientsInput }),
      });

      const data = await response.json();

      if (currentRequestId !== requestIdRef.current) return;

      if (!response.ok) {
        setStatus("error");
        setErrorMessage(data.error || "Something went wrong. Please try again.");
        return;
      }

      setRecipe(data.recipe);
      setStatus("success");
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      console.error("Fetch failed:", err);
      setStatus("error");
      setErrorMessage("Network error. Check your connection and try again.");
    }
  };

  return (
  <div className="app">
  <div className="eyebrow">AI Recipe Generator</div>
    <h1>Fridge to Recipe</h1>

    <textarea
      value={ingredientsInput}
      onChange={(e) => setIngredientsInput(e.target.value)}
      placeholder="e.g. eggs, tomato, onion, cheese"
      rows={3}
    />
    <button
      onClick={handleSubmit}
      disabled={status === "loading" || ingredientsInput.trim() === ""}
    >
      {status === "loading" ? "Cooking up ideas..." : "Get Recipe"}
    </button>

    {status === "loading" && (
      <p className="loading-text">Generating your recipe...</p>
    )}

    {status === "error" && (
      <div className="error-box">
        <p>{errorMessage}</p>
        <button onClick={handleSubmit}>Retry</button>
      </div>
    )}

    {status === "idle" && (
      <p className="empty-text">Enter ingredients above to get a recipe.</p>
    )}

    {status === "success" && recipe && (
      <RecipeCard recipe={recipe} />
    )}
  </div>
);
}

export default App;
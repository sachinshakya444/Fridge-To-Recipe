import { useState } from "react";

function RecipeCard({ recipe }) {
  const [servings, setServings] = useState(recipe.servings || 1);
  const [checkedSteps, setCheckedSteps] = useState({});

  const scale = servings / (recipe.servings || 1);

  const toggleStep = (index) => {
    setCheckedSteps((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const scaleQuantity = (quantity) => {
    // quantity is a free-text string like "3 large" or "1/2 small" — try to scale the leading number
    const match = quantity.match(/^(\d+\.?\d*)(.*)$/);
    if (!match) return quantity; // can't parse a number, return as-is
    const num = parseFloat(match[1]);
    const rest = match[2];
    const scaled = (num * scale).toFixed(2).replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
    return `${scaled}${rest}`;
  };

  return (
    <div className="recipe-card">
      <h2>{recipe.title}</h2>

      <div className="servings-control">
        <label>Servings: </label>
        <button onClick={() => setServings((s) => Math.max(1, s - 1))}>−</button>
        <span>{servings}</span>
        <button onClick={() => setServings((s) => s + 1)}>+</button>
      </div>

      <h3>Ingredients</h3>
      <ul className="ingredients-list">
        {recipe.ingredients.map((ing, i) => (
          <li key={i}>
            {ing.name} — {scaleQuantity(ing.quantity)}
          </li>
        ))}
      </ul>

      <h3>Steps</h3>
      <ol className="steps-list">
        {recipe.steps.map((step, i) => (
          <li key={i}>
            <label className={checkedSteps[i] ? "checked" : ""}>
              <input
                type="checkbox"
                checked={!!checkedSteps[i]}
                onChange={() => toggleStep(i)}
              />
              {step}
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default RecipeCard;

import { useEffect, useState } from "react";

function Nutrition({ userData, onNavigate }) {
  const [plan, setPlan] = useState(null);
  const [customGoals, setCustomGoals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [activeMenu, setActiveMenu] = useState(null);
  const [editingFood, setEditingFood] = useState(null);
  const [editFoodName, setEditFoodName] = useState("");
  const [editPortion, setEditPortion] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Food tracking states
  const [foodLogs, setFoodLogs] = useState([]);
  const [dailyTotals, setDailyTotals] = useState({
  calories: 0,
  protein: 0,
  carbs: 0,
  fats: 0,
});

const [foodName, setFoodName] = useState("");
const [portion, setPortion] = useState("");

const [estimate, setEstimate] = useState(null);
const [estimating, setEstimating] = useState(false);
const [savingFood, setSavingFood] = useState(false);
const [foodError, setFoodError] = useState("");

  const API_URL = "http://127.0.0.1:8000";

  const estimateFood = async () => {
  if (!foodName.trim() || !portion.trim()) {
    setFoodError("Please enter food name and portion.");
    return;
  }

  setEstimating(true);
  setFoodError("");
  setEstimate(null);

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/nutrition/estimate-food`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        food_name: foodName,
        portion: portion,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Food estimation failed.");
    }

    setEstimate(data.estimate);
  } catch (err) {
    setFoodError(err.message);
  } finally {
    setEstimating(false);
  }
};

const saveFood = async () => {
  if (!estimate) return;

  setSavingFood(true);
  setFoodError("");

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/nutrition/food-log`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
  ...estimate,
  portion: `${estimate.portion} grams`,
}),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not save food.");
    }

    setEstimate(null);
    setFoodName("");
    setPortion("");

    await getTodayFoodLogs();
  } catch (err) {
    setFoodError(err.message);
  } finally {
    setSavingFood(false);
  }
};

  const getNutritionPlan = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/nutrition/plan`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to load nutrition plan");
      }

      setPlan(data.plan);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getTodayFoodLogs = async () => {
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/nutrition/food-log/today`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to load food logs");
    }

    setFoodLogs(data.foods || []);
    setDailyTotals(data.totals || {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
    });
  } catch (err) {
    setFoodError(err.message);
  }
};


const updateFood = async () => {
  if (!editingFood || !editFoodName.trim() || !editPortion.trim()) {
    setFoodError("Please enter food name and portion.");
    return;
  }

  setActionLoading(true);
  setFoodError("");

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/nutrition/food-log/${editingFood.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          food_name: editFoodName.trim(),
          portion: editPortion.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not update food.");
    }

    setEditingFood(null);
    setActiveMenu(null);
    await getTodayFoodLogs();
  } catch (err) {
    setFoodError(err.message);
  } finally {
    setActionLoading(false);
  }
};

const deleteFood = async (foodId) => {
  if (!window.confirm("Are you sure you want to remove this food?")) return;

  setActionLoading(true);
  setFoodError("");

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      `${API_URL}/nutrition/food-log/${foodId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Could not remove food.");
    }

    setActiveMenu(null);
    await getTodayFoodLogs();
  } catch (err) {
    setFoodError(err.message);
  } finally {
    setActionLoading(false);
  }
};


  const generatePlan = async () => {
    setGenerating(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/nutrition/generate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Nutrition generation failed");
      }
      

      setPlan(data.plan);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  useEffect(() => {
    getNutritionPlan();
    getTodayFoodLogs();
  }, []);

  useEffect(() => {
  const fetchCustomGoals = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/nutrition/goals",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok && data.goals) {
        setCustomGoals(data.goals);
      }
    } catch (error) {
      console.error("Error fetching custom goals:", error);
    }
  };

  fetchCustomGoals();
}, []);

  return (
    <div className="nutrition-page">
      <header className="nutrition-header">
        <span>GOZENIN AI / NUTRITION</span>
        <h1>Your Nutrition <em>Dashboard.</em></h1>
        <p>
          Personalized nutrition guidance based on your fitness goals
          and dietary preferences.
        </p>

        <button onClick={() => onNavigate("dashboard")}>
          ← Back to Dashboard
        </button>
      </header>

      <div className="nutrition-targets">
              <h3>Daily Nutrition Targets</h3>

              <div className="nutrition-stats">
                <div>
                  <strong>{customGoals?.calories ?? plan?.daily_targets?.calories ?? 0}</strong>
                  <span>Calories (kcal)</span>
                </div>

                <div>
                  <strong>{customGoals?.protein ?? plan?.daily_targets?.protein ?? 0}g</strong>
                  <span>Protein</span>
                </div>

                <div>
                  <strong>{customGoals?.carbs ?? plan?.daily_targets?.carbs ?? 0}g</strong>
                  <span>Carbohydrates</span>
                </div>

                <div>
                  <strong>{customGoals?.fats ?? plan?.daily_targets?.fats ?? 0}g</strong>
                  <span>Fats</span>
                </div>
              </div>
            </div>

      <section className="nutrition-content">
        <h2>Nutrition Planner</h2>
        <div className="food-tracker">
  <h3>AI Food Nutrition Estimator</h3>
  <p>Enter a food item and portion to estimate its nutrition.</p>

  <input
    type="text"
    placeholder="Food name (e.g. Paneer)"
    value={foodName}
    onChange={(e) => setFoodName(e.target.value)}
  />

  <input
    type="text"
    placeholder="Portion (e.g. 100 grams)"
    value={portion}
    onChange={(e) => setPortion(e.target.value)}
  />

  <button onClick={estimateFood} disabled={estimating}>
    {estimating ? "Estimating..." : "Estimate Nutrition"}
  </button>

  {foodError && <p className="nutrition-error">{foodError}</p>}

  {estimate && (
    <div className="food-estimate">
      <h4>{estimate.food_name}</h4>
      <p>Portion: {estimate.portion}</p>
      <p>Calories: {estimate.calories} kcal</p>
      <p>Protein: {estimate.protein}g</p>
      <p>Carbs: {estimate.carbs}g</p>
      <p>Fats: {estimate.fats}g</p>
      <button onClick={saveFood} disabled={savingFood}>
  {savingFood ? "Saving..." : "Save Food"}
</button>
    </div>
  )}
</div>

        {loading && <p>Loading your nutrition plan...</p>}

        {error && <p className="nutrition-error">{error}</p>}

        {!loading && !plan && (
          <div className="nutrition-empty">
            <h3>Your nutrition plan is waiting.</h3>
            <p>Generate a personalized meal plan using Groq AI.</p>

            <button onClick={generatePlan} disabled={generating}>
              {generating ? "Generating Plan..." : "Generate My Nutrition Plan"}
            </button>
          </div>
        )}

        {plan && (
          <>

          <div className="food-tracking-box">
            <div className="food-tracking-summary">
  <h3>Today's Food Tracking</h3>

  <div className="nutrition-stats">
    <div>
      <strong>{dailyTotals.calories}</strong>
      <span>Calories consumed</span>
    </div>

    <div>
      <strong>{dailyTotals.protein}g</strong>
      <span>Protein consumed</span>
    </div>

    <div>
      <strong>{dailyTotals.carbs}g</strong>
      <span>Carbs consumed</span>
    </div>

    <div>
      <strong>{dailyTotals.fats}g</strong>
      <span>Fats consumed</span>
    </div>
  </div>

  <h4>Foods Logged Today</h4>

  
{foodLogs.length === 0 ? (
  <p>No food logged today yet.</p>
) : (
  foodLogs.map((food) => (
    <div className="food-log-item" key={food.id}>
      <strong>{food.food_name}</strong>
      <span>{food.portion}</span>
      <span>{food.calories} kcal</span>

      <div className="food-menu-wrapper">
        <button
          className="food-menu-button"
          onClick={() =>
            setActiveMenu(activeMenu === food.id ? null : food.id)
          }
          disabled={actionLoading}
        >
          ⋮
        </button>

        {activeMenu === food.id && (
          <div className="food-menu">
            <button
              onClick={() => {
                setEditingFood(food);
                setEditFoodName(food.food_name);
                setEditPortion(food.portion);
                setActiveMenu(null);
              }}
            >
              Update Food
            </button>

            <button
              onClick={() => deleteFood(food.id)}
              disabled={actionLoading}
            >
              Remove Food
            </button>
          </div>
        )}
      </div>
    </div>
  ))
)}

</div>
</div>

            
        <div className="meal-plan-box">
            <div className="nutrition-meals">
              <h3>Your Personalized Meal Plan</h3>

              {plan.meals.map((meal, index) => (
                <div className="nutrition-meal-card" key={index}>
                  <span>{meal.meal_type}</span>
                  <h4>{meal.name}</h4>

                  <ul>
                    {meal.foods.map((food, foodIndex) => (
                      <li key={foodIndex}>{food}</li>
                    ))}
                  </ul>

                  <div className="meal-macros">
                    <span>{meal.calories} kcal</span>
                    <span>Protein: {meal.protein}g</span>
                    <span>Carbs: {meal.carbs}g</span>
                    <span>Fats: {meal.fats}g</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="nutrition-generate-btn"
              onClick={generatePlan}
              disabled={generating}
            >
              {generating ? "Generating..." : "Generate New Plan"}
            </button>
              </div>
</>
)}
</section>

{editingFood && (
  <div className="food-modal-overlay">
    <div className="food-modal">
      <h3>Update Food</h3>
      <p>Change the food name or portion size.</p>

      <label>Food Name</label>
      <input
        type="text"
        value={editFoodName}
        onChange={(e) => setEditFoodName(e.target.value)}
        placeholder="Enter food name"
      />

      <label>Portion</label>
      <input
        type="text"
        value={editPortion}
        onChange={(e) => setEditPortion(e.target.value)}
        placeholder="e.g. 100 grams"
      />

      <div className="food-modal-actions">
        <button
          onClick={() => setEditingFood(null)}
          disabled={actionLoading}
        >
          Cancel
        </button>

        <button
          onClick={updateFood}
          disabled={actionLoading}
        >
          {actionLoading ? "Updating..." : "Save Changes"}
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default Nutrition;

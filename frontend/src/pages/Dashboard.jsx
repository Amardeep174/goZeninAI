import { useEffect, useState } from "react";

function Dashboard({ userData, onNavigate }) {
  const name = userData?.name || "Athlete";

  const profile = userData?.onboarding || {};

  const [weeklyWorkout, setWeeklyWorkout] = useState(null);
  const [workoutLoading, setWorkoutLoading] = useState(true);
  const [workoutError, setWorkoutError] = useState("");
  const [aiCoachMessage, setAiCoachMessage] = useState("");
  const [aiCoachLoading, setAiCoachLoading] = useState(false);
  const [nutritionData, setNutritionData] = useState(null);
  const [nutritionTargets, setNutritionTargets] = useState(null);

  const [showGoalsModal, setShowGoalsModal] = useState(false);

const [customGoals, setCustomGoals] = useState({
  calories: 2200,
  protein: 100,
  carbs: 280,
  fats: 70,
});

const [savingGoals, setSavingGoals] = useState(false);
const [goalsMessage, setGoalsMessage] = useState("");

  useEffect(() => {
  const fetchWorkout = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/workouts/weekly",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load workout.");
      }

      const data = await response.json();
      setWeeklyWorkout(data.workout?.weekly_plan || null);
    } catch (error) {
      setWorkoutError(error.message);
    } finally {
      setWorkoutLoading(false);
    }
  };

  fetchWorkout();
}, []);

useEffect(() => {
  const fetchNutrition = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/nutrition/food-log/today",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load nutrition data");
      }

      const data = await response.json();
      setNutritionData(data);
    } catch (error) {
      console.error("Nutrition loading error:", error);
    }
  };

  fetchNutrition();
}, []);

useEffect(() => {
  const fetchNutritionGoals = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch("http://127.0.0.1:8000/nutrition/goals", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.goals) {
        setCustomGoals(data.goals);
      }
    } catch (error) {
      console.error("Error fetching nutrition goals:", error);
    }
  };

  fetchNutritionGoals();
}, []);

useEffect(() => {
  const fetchNutritionTargets = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/nutrition/plan",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load nutrition targets");
      }

      const data = await response.json();
      setNutritionTargets(data.plan?.daily_targets || null);
    } catch (error) {
      console.error("Nutrition targets error:", error);
    }
  };

  fetchNutritionTargets();
}, []);

  const weight = Number(profile.weight) || 0;
  const height = Number(profile.height) || 0;
  const bmi = weight && height
    ? (weight / ((height / 100) ** 2)).toFixed(1)
    : "--";

  const goal = profile.goal || "Not set";
  const diet = profile.diet || "Not set";
  const level = profile.level || "beginner";
  const firstName = name.split(" ")[0];

  const currentHour = new Date().getHours();

const greeting =
  currentHour < 12
    ? "Good morning"
    : currentHour < 17
    ? "Good afternoon"
    : "Good evening";

  const today = new Date().toLocaleDateString("en-US", {
  weekday: "long",
});

const todayWorkout = weeklyWorkout?.find(
  (day) => day.day === today
);

const completedExercises =
  todayWorkout?.exercises?.filter((exercise) => exercise.completed).length || 0;

const totalExercises = todayWorkout?.exercises?.length || 0;

const workoutPercentage = totalExercises
  ? Math.round((completedExercises / totalExercises) * 100)
  : 0;
  
  const remainingExercises = totalExercises - completedExercises;

const activityDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
].map((day) => {
  const dayPlan = weeklyWorkout?.find(
    (item) => item.day === day
  );

  const exercises = dayPlan?.exercises || [];

  const completed = exercises.filter(
    (exercise) => exercise.completed
  ).length;

  const percentage = exercises.length
    ? Math.round((completed / exercises.length) * 100)
    : 0;

  return {
    day: day.charAt(0),
    percentage,
  };
});

const totalWeeklyExercises = weeklyWorkout?.reduce(
  (total, day) => total + (day.exercises?.length || 0),
  0
) || 0;

const completedWeeklyExercises = weeklyWorkout?.reduce(
  (total, day) =>
    total +
    (day.exercises?.filter((exercise) => exercise.completed).length || 0),
  0
) || 0;

const weeklyActivityPercentage = totalWeeklyExercises
  ? Math.round(
      (completedWeeklyExercises / totalWeeklyExercises) * 100
    )
  : 0;


  useEffect(() => {
  if (workoutLoading || !todayWorkout) return;

  const generateCoachMessage = async () => {
    setAiCoachLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/chat/daily-coach",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            day: today,
            workout: todayWorkout,
            selectedMuscles: profile.weeklySplit?.[today] || [],
            completedExercises,
            totalExercises,
            remainingExercises,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "AI Coach unavailable");
      }

      setAiCoachMessage(data.message);
    } catch (error) {
      console.error("AI Coach error:", error);
      setAiCoachMessage("");
    } finally {
      setAiCoachLoading(false);
    }
  };

  generateCoachMessage();
}, [
  todayWorkout,
  workoutLoading,
  completedExercises,
  totalExercises,
]);

const coachDailyMessage = (() => {
  if (workoutLoading) {
    return "Your AI Coach is preparing today's fitness guidance...";
  }

  if (workoutError || !todayWorkout) {
    return "Let's get your workout plan ready. Stay consistent with your fitness journey!";
  }

  if (todayWorkout.is_rest_day) {
    return "Today is your recovery day! Rest, hydrate, eat well and allow your muscles to recover. 🌿";
  }

  if (totalExercises > 0 && completedExercises === totalExercises) {
    return "Amazing work! You've completed every exercise today. Recover well and keep building consistency! 🔥";
  }

  if (completedExercises > 0) {
    return `Great progress! You've completed ${completedExercises} of ${totalExercises} exercises. ${remainingExercises} more to go. Keep pushing with proper form! 💪`;
  }

  return `Today's workout: ${todayWorkout.title}. Start with a proper warm-up, focus on your form and give every exercise your best effort! 💪`;
})();

const coachMessage = (() => {
  const fitnessGoal = goal.toLowerCase();
  const dietPreference = diet.toLowerCase();

  let advice = "";

  if (fitnessGoal.includes("muscle") || fitnessGoal.includes("gain")) {
    advice = "Stay consistent with your strength training and eat enough protein to support muscle growth.";
  } else if (fitnessGoal.includes("fat") || fitnessGoal.includes("loss")) {
    advice = "Focus on consistent workouts, balanced meals and gradual progress.";
  } else if (fitnessGoal.includes("fitness") || fitnessGoal.includes("health")) {
    advice = "Build consistency with your workouts and give your body enough time to recover.";
  } else {
    advice = "Keep following your routine and focus on improving a little every day.";
  }

  if (dietPreference.includes("veg")) {
    advice += " Include protein-rich vegetarian foods such as paneer, dal, soy and beans.";
  }

  return advice;
})();


const saveGoals = async () => {
  setSavingGoals(true);
  setGoalsMessage("");

  try {
    const token = localStorage.getItem("token");

    const response = await fetch("http://127.0.0.1:8000/nutrition/goals", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        calories: Number(customGoals.calories),
        protein: Number(customGoals.protein),
        carbs: Number(customGoals.carbs),
        fats: Number(customGoals.fats),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Failed to save goals.");
    }

    setCustomGoals(data.goals);
    setGoalsMessage("Nutrition goals saved successfully!");
    setShowGoalsModal(false);
  } catch (error) {
    setGoalsMessage(error.message);
  } finally {
    setSavingGoals(false);
  }
};


  return (
    <div className="dashboard-page">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        <div className="dashboard-logo">
          <div className="logo-icon">⚡</div>
          <span>
            goZenin<span>AI</span>
          </span>
        </div>

        <div className="sidebar-menu">

          <button
            className="sidebar-item active"
            onClick={() => onNavigate("dashboard")}
          >
            <span>⌂</span>
            Dashboard
          </button>

          <button
            className="sidebar-item"
            onClick={() => onNavigate("workouts")}
          >
            <span>🏋️</span>
            Workouts
          </button>

          <button
  className="sidebar-item"
  onClick={() => onNavigate("exercises")}
>
  <span>💪</span>
  Exercises
</button>

          <button
            className="sidebar-item"
            onClick={() => onNavigate("nutrition")}
          >
            <span>🥗</span>
            Nutrition
          </button>

          <button
            className="sidebar-item"
            onClick={() => onNavigate("ai-coach")}
          >
            <span>✦</span>
            AI Coach
          </button>

          <button
            className="sidebar-item"
            onClick={() => onNavigate("progress")}
          >
            <span>📈</span>
            Progress
          </button>

        </div>

        <div className="sidebar-bottom">

         <button
  type="button"
  className="sidebar-item"
  onClick={() => {
    console.log("Settings clicked");
    onNavigate("settings");
  }}
>
  <span>⚙</span>
  Settings
</button>

          <div className="sidebar-profile">
            <div className="profile-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{name}</strong>
              <small>My Profile</small>
            </div>
          </div>

        </div>

      </aside>

      {/* MAIN */}
      <main className="dashboard-main">

        {/* TOPBAR */}
        <header className="dashboard-header">

          <div>
            <span className="dashboard-date">
  {new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).toUpperCase()}
</span>

            <h1>
              {greeting}, <span>{name}</span> 👋
            </h1>
          </div>

          <div className="header-actions">

            <button className="notification-btn">
              🔔
              <i></i>
            </button>

            <div className="header-avatar">
              {name.charAt(0).toUpperCase()}
            </div>

          </div>

        </header>

        {/* STATS */}
        <section className="dashboard-stats">

          
<div className="dashboard-stat-card">
  <div className="stat-top">
    <span>⚖️</span>
    <small>BODY WEIGHT</small>
  </div>
  <strong>{weight ? `${weight} kg` : "--"}</strong>
  <p>Your current weight</p>
</div>

<div className="dashboard-stat-card">
  <div className="stat-top">
    <span>📏</span>
    <small>HEIGHT</small>
  </div>
  <strong>{height ? `${height} cm` : "--"}</strong>
  <p>Your saved height</p>
</div>

<div className="dashboard-stat-card">
  <div className="stat-top">
    <span>📊</span>
    <small>BMI</small>
  </div>
  <strong>{bmi}</strong>
  <p>Body Mass Index</p>
</div>

<div className="dashboard-stat-card highlight">
  <div className="stat-top">
    <span>🎯</span>
    <small>FITNESS GOAL</small>
  </div>
  <strong>{goal.replaceAll("_", " ")}</strong>
  <p>{diet} diet</p>
</div>


        </section>

        {/* CONTENT GRID */}
        <section className="dashboard-grid">

          {/* WORKOUT */}
          <div className="dashboard-panel workout-panel">

            <div className="panel-heading">
              <div>
                <span>TODAY'S WORKOUT</span>
                <h2>
                  {workoutLoading
                   ? "Loading workout..."
                   : workoutError
                   ? "Workout unavailable"
                   : todayWorkout?.is_rest_day
                   ? "Rest Day"
                   : todayWorkout?.title || "No Workout Found"}
                </h2>
              </div>

              
            </div>

            <div className="workout-progress">
              <div>
                <span>Progress</span>
                <strong>
                  {completedExercises} / {totalExercises} exercises
                </strong>
              </div>

              <div className="large-progress">
                <div style={{ width: `${workoutPercentage}%` }}></div>
              </div>
            </div>

            <div className="workout-exercises">

              {workoutLoading ? (
  <p>Loading exercises...</p>
) : workoutError ? (
  <p>{workoutError}</p>
) : todayWorkout?.is_rest_day ? (
  <p>Today is your recovery day. Rest and recover! 🌿</p>
) : todayWorkout?.exercises?.length ? (
  todayWorkout.exercises.map((exercise, index) => (
    <div
      className={`dashboard-exercise ${
        exercise.completed ? "completed" : ""
      }`}
      key={`${exercise.name}-${index}`}
    >
      <div className="exercise-number">
        {exercise.completed ? "✓" : index + 1}
      </div>

      <div>
        <strong>{exercise.name}</strong>
        <small>
          {exercise.sets} sets × {exercise.reps} reps
        </small>
      </div>

      <span>{exercise.completed ? "DONE" : ""}</span>
    </div>
  ))
) : (
  <p>No workout available for today.</p>
)}

            </div>

            <button
  className="dashboard-primary-btn"
  onClick={() => onNavigate("workout-session")}
>
  Continue Workout →
</button>

          </div>

          {/* AI COACH */}
          <div className="dashboard-panel coach-panel">

            <div className="coach-header">
              <div className="coach-icon">✦</div>

              <div>
                <span>YOUR AI COACH</span>
                <h2>goZenin</h2>
              </div>

              <div className="online-dot"></div>
            </div>

            
<div className="coach-message">
  

  

  <p>
  {aiCoachLoading
    ? "Your AI Coach is preparing personalized advice..."
    : aiCoachMessage || coachDailyMessage}
</p>

  <p>
    Your current training level is <strong>{level}</strong>.
    Keep showing up and building consistency!
  </p>
</div>


            <button
              className="coach-btn"
              onClick={() => onNavigate("ai-coach")}
            >
              Talk to your coach →
            </button>

          </div>

          {/* WEEKLY PROGRESS */}
          <div className="dashboard-panel weekly-panel">

            <div className="panel-heading">
              <div>
                <span>THIS WEEK</span>
                <h2>Activity</h2>
              </div>

              <span className="weekly-score">
  {weeklyActivityPercentage}%
</span>
            </div>

            <div className="week-chart">

              {activityDays.map(({ day, percentage }, index) => (

                <div className="chart-day" key={index}>

                  <div className="chart-bar">
                    <div
                      style={{ height: `${percentage}%` }}
                    ></div>
                  </div>

                  <small>{day}</small>

                </div>

              ))}

            </div>

          </div>

          {/* NUTRITION */}
          <div className="dashboard-panel nutrition-panel">

            <div className="panel-heading">
              <div>
                <span>NUTRITION</span>
                <h2>Today's intake</h2>
              </div>

              <span className="calorie-number">
  {Math.round(nutritionData?.totals?.calories || 0).toLocaleString()} kcal
</span>
            </div>

            
<div className="nutrition-bars">
  {[
    {
      name: "Protein",
      consumed: nutritionData?.totals?.protein || 0,
      target: nutritionTargets?.protein || 0,
    },
    {
      name: "Carbs",
      consumed: nutritionData?.totals?.carbs || 0,
      target: nutritionTargets?.carbs || 0,
    },
    {
      name: "Fats",
      consumed: nutritionData?.totals?.fats || 0,
      target: nutritionTargets?.fats || 0,
    },
  ].map((item) => {
    const percentage = item.target
      ? Math.round((item.consumed / item.target) * 100)
      : 0;

    return (
      <div key={item.name}>
        <div>
          <span>{item.name}</span>
          <strong>{percentage}%</strong>
        </div>

        <div className="nutrition-bar">
          <div
            style={{
              width: `${Math.min(percentage, 100)}%`,
            }}
          ></div>
        </div>
      </div>
    );
  })}
</div>

<div className="nutrition-actions">
            <button
              className="text-btn"
              onClick={() => onNavigate("nutrition")}
            >
              View nutrition plan →
            </button>
            <button
  className="text-btn"
  onClick={() => {
    setGoalsMessage("");
    setShowGoalsModal(true);
  }}
>
  Set Daily Goals
</button> 
</div>

          </div>

        </section>

      </main>
      {showGoalsModal && (
  <div className="goals-modal-overlay">
    <div className="goals-modal">
      <h2>Set Daily Nutrition Goals</h2>
      <p>Customize your daily nutrition targets.</p>

      {[
        { name: "calories", label: "Calories (kcal)" },
        { name: "protein", label: "Protein (g)" },
        { name: "carbs", label: "Carbs (g)" },
        { name: "fats", label: "Fats (g)" },
      ].map((item) => (
        <div className="goal-input-group" key={item.name}>
          <label>{item.label}</label>
          <input
            type="number"
            min="0"
            value={customGoals[item.name]}
            onChange={(e) =>
              setCustomGoals({
                ...customGoals,
                [item.name]: e.target.value,
              })
            }
          />
        </div>
      ))}

      {goalsMessage && <p>{goalsMessage}</p>}

      <div className="goals-modal-actions">
        <button onClick={() => setShowGoalsModal(false)}>
          Cancel
        </button>

        <button onClick={saveGoals} disabled={savingGoals}>
          {savingGoals ? "Saving..." : "Save Goals"}
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default Dashboard;
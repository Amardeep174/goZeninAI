
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function Workouts({ onNavigate }) {
  const [preferences, setPreferences] = useState({
    equipment: "Dumbbells",
    duration: "60 minutes",
    focus: "Muscle gain",
    additional_notes: "",
  });

  const [workout, setWorkout] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateWorkout = async () => {
    setLoading(true);
    setError("");
    setWorkout("");

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        "http://127.0.0.1:8000/workouts/generate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ preferences }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Workout generation failed");
      }

      setWorkout(data.workout);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="workouts-page">

    <button
      className="workout-back-btn"
      onClick={() => onNavigate("dashboard")}
    >
      ← Back to Dashboard
    </button>

    <h1>AI Workout Generator</h1>
      <p>Generate a workout plan tailored to your fitness profile.</p>

      <div className="workout-form">
        <label>Available Equipment</label>
        <select
          value={preferences.equipment}
          onChange={(e) =>
            setPreferences({
              ...preferences,
              equipment: e.target.value,
            })
          }
        >
          <option>Dumbbells</option>
          <option>Gym equipment</option>
          <option>Bodyweight only</option>
          <option>Resistance bands</option>
        </select>

        <label>Workout Duration</label>
        <select
          value={preferences.duration}
          onChange={(e) =>
            setPreferences({
              ...preferences,
              duration: e.target.value,
            })
          }
        >
          <option>30 minutes</option>
          <option>45 minutes</option>
          <option>60 minutes</option>
          <option>90 minutes</option>
        </select>

        <label>Fitness Focus</label>
        <select
          value={preferences.focus}
          onChange={(e) =>
            setPreferences({
              ...preferences,
              focus: e.target.value,
            })
          }
        >
          <option>Muscle gain</option>
          <option>Weight loss</option>
          <option>Strength</option>
          <option>General fitness</option>
        </select>

        <label>Additional Preferences</label>
        <textarea
          placeholder="Example: Avoid heavy squats..."
          value={preferences.additional_notes}
          onChange={(e) =>
            setPreferences({
              ...preferences,
              additional_notes: e.target.value,
            })
          }
        />

        <button onClick={generateWorkout} disabled={loading}>
          {loading ? "Generating..." : "Generate My Workout"}
        </button>
      </div>

      {error && <p className="workout-error">{error}</p>}

      {workout && (
  <div className="workout-result">
    <h2>Your Personalized Workout</h2>

    
<div className="workout-markdown">
  {workout?.weekly_plan?.map((day, index) => (
    <div className="workout-day-card" key={index}>
      <div className="workout-day-heading">
        <span>{day.day}</span>
        <h3>{day.title}</h3>
      </div>

      {day.is_rest_day ? (
        <p>Rest and recovery day.</p>
      ) : (
        <>
          <div className="workout-warmup">
            <h4>Warm-up</h4>
            <ul>
              {day.warmup?.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          <h4>Exercises</h4>
          <div className="workout-exercise-list">
            <div className="workout-exercise-header">
  <span>Exercise</span>
  <span>Sets</span>
  <span>Reps</span>
  <span>Rest</span>
</div>
            {day.exercises?.map((exercise, i) => (
              
<div className="workout-exercise-card" key={i}>
  <span className="exercise-name">{exercise.name}</span>
  <span>{exercise.sets}</span>
  <span>{exercise.reps}</span>
  <span>{exercise.rest_seconds}s</span>
</div>

            ))}
          </div>
        </>
      )}
    </div>
  ))}
</div>

  </div>
)}
    </div>
  );
}

export default Workouts;

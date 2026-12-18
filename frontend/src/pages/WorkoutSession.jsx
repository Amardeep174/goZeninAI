
import { useEffect, useState } from "react";

function WorkoutSession({ onBack, userData }) {
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    const loadWorkout = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/workouts/weekly",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || "Could not load workout.");
        }

        const todayPlan = data.workout?.weekly_plan?.find(
          (item) => item.day.toLowerCase() === today.toLowerCase()
        );

        if (!todayPlan) {
          throw new Error("Today's workout was not found.");
        }

        setWorkout(todayPlan);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadWorkout();
  }, []);

  const toggleExercise = async (index, completed) => {
    const updatedExercises = workout.exercises.map((exercise, i) =>
      i === index ? { ...exercise, completed } : exercise
    );

    setWorkout({ ...workout, exercises: updatedExercises });
    setSaving(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/workouts/complete-exercise",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            day: workout.day,
            exercise_index: index,
            completed,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Could not save progress.");
      }
    } catch (err) {
      setWorkout({ ...workout, exercises: workout.exercises });
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const completedCount =
    workout?.exercises?.filter((exercise) => exercise.completed).length || 0;

  const totalCount = workout?.exercises?.length || 0;

  const allCompleted = totalCount > 0 && completedCount === totalCount;

  const finishWorkout = () => {
    if (allCompleted) {
      onBack();
    }
  };

  if (loading) {
    return <div className="workout-session-page">Loading your workout...</div>;
  }

  if (error || !workout) {
    return (
      <div className="workout-session-page">
        <p>{error || "Workout not available."}</p>
        <button onClick={onBack}>Back to Dashboard</button>
      </div>
    );
  }

  if (workout.is_rest_day) {
    return (
      <div className="workout-session-page">
        <h1>Recovery Day 🌿</h1>
        <p>Today is your scheduled rest day. Let your body recover.</p>
        <button onClick={onBack}>Back to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="workout-session-page">
      <header className="session-header">
        <button onClick={onBack}>← Dashboard</button>
        <span>goZeninAI WORKOUT SESSION</span>
      </header>

      <main className="session-content">
        <span className="session-label">TODAY'S PERSONALIZED WORKOUT</span>
        <h1>{workout.title}</h1>
        <p>
          {workout.day} · {completedCount} of {totalCount} exercises completed
        </p>

        <div className="session-progress">
          <div
            style={{
              width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%`,
            }}
          />
        </div>

        <section className="session-card">
          <h2>Warm-up</h2>
          {workout.warmup?.map((item, index) => (
            <p key={index}>• {item}</p>
          ))}
        </section>

        <section className="session-card">
          <h2>Your Exercises</h2>

          {workout.exercises.map((exercise, index) => (
            <label
              className={`session-exercise ${
                exercise.completed ? "completed" : ""
              }`}
              key={`${exercise.name}-${index}`}
            >
              <input
                type="checkbox"
                checked={Boolean(exercise.completed)}
                onChange={(event) =>
                  toggleExercise(index, event.target.checked)
                }
              />

              <div>
                <strong>{exercise.name}</strong>
                <small>
                  {exercise.sets} sets × {exercise.reps} reps ·{" "}
                  {exercise.rest_seconds} sec rest
                </small>
              </div>

              <span>{exercise.completed ? "DONE" : "PENDING"}</span>
            </label>
          ))}

          {saving && <p>Saving your progress...</p>}
        </section>

        <section className="session-card">
          <h2>Cooldown</h2>
          {workout.cooldown?.map((item, index) => (
            <p key={index}>• {item}</p>
          ))}
        </section>

        {allCompleted && (
          <div className="session-success">
            🎉 All workout done! Excellent work!
          </div>
        )}

        <button
          className="session-finish-btn"
          onClick={finishWorkout}
          disabled={!allCompleted || saving}
        >
          {allCompleted ? "Done — Back to Dashboard" : "Complete all exercises first"}
        </button>
      </main>
    </div>
  );
}

export default WorkoutSession;

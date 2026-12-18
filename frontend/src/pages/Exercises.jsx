
import { useEffect, useMemo, useState } from "react";
import "./Exercises.css";

const DATA_URL = "/exercise-assets/exercises.json";
const IMAGE_URL = "/exercise-assets/";

const formatText = (value = "") =>
  value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getMuscle = (exercise) =>
  (exercise.primary_muscles || [])
    .map(formatText)
    .join(", ") || formatText(exercise.body_part);

const getEquipment = (exercise) =>
  exercise.equipment
    ? formatText(exercise.equipment)
    : "Bodyweight";

function Exercises({ onNavigate }) {
  const [exercises, setExercises] = useState([]);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(DATA_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load exercises.");
        return response.json();
      })
      .then((data) => setExercises(data.exercises || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const muscles = useMemo(() => {
    const allMuscles = exercises.flatMap((exercise) =>
      exercise.primary_muscles || []
    );

    return [
      "All",
      ...new Set(allMuscles.map(formatText)),
    ].sort((a, b) => a === "All" ? -1 : b === "All" ? 1 : a.localeCompare(b));
  }, [exercises]);

  const normalizedSearch = submittedSearch.toLowerCase().trim();

  const filteredExercises = exercises.filter((exercise) => {
    const searchableText = [
      exercise.name_en,
      exercise.body_part,
      exercise.equipment,
      ...(exercise.primary_muscles || []),
      ...(exercise.secondary_muscles || []),
    ].join(" ").toLowerCase();

    const matchesSearch = searchableText.includes(normalizedSearch);

    const matchesMuscle =
      selectedMuscle === "All" ||
      (exercise.primary_muscles || []).some(
        (muscle) => formatText(muscle) === selectedMuscle
      );

    return matchesSearch && matchesMuscle;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setSubmittedSearch(search.trim());
  };

  return (
    <div className="exercises-page">
      <button className="back-btn" onClick={() => onNavigate("dashboard")}>
        ← Back to Dashboard
      </button>

      <div className="exercises-header">
        <span>EXERCISE LIBRARY</span>
        <h1>Explore Exercises</h1>
        <p>Discover exercises and learn how to perform them correctly.</p>
      </div>

      <form className="exercise-search-form" onSubmit={handleSearch}>
        <input
          className="exercise-search"
          type="search"
          placeholder="Search exercises, muscles or equipment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div className="muscle-filters">
        {muscles.map((muscle) => (
          <button
            key={muscle}
            className={selectedMuscle === muscle ? "active" : ""}
            onClick={() => setSelectedMuscle(muscle)}
          >
            {muscle}
          </button>
        ))}
      </div>

      <div className="exercise-results">
        <h2>
          {loading ? "Loading exercises..." : `${filteredExercises.length} Exercises Found`}
        </h2>

        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="exercise-grid">
            {filteredExercises.map((exercise) => {
              const image = exercise.images?.flat?.main ||
                exercise.images?.flat?.start ||
                exercise.images?.flat?.peak;

              return (
                <div className="exercise-card" key={exercise.id}>
                  {image && (
                    <img
                      src={`${IMAGE_URL}${image}`}
                      alt={exercise.name_en}
                      loading="lazy"
                    />
                  )}
                  <h3>{exercise.name_en}</h3>
                  <p>Target muscle: {getMuscle(exercise)}</p>
                  <p>Equipment: {getEquipment(exercise)}</p>
                  <span>{formatText(exercise.difficulty)}</span>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !error && filteredExercises.length === 0 && (
          <p>No exercises found. Try another search.</p>
        )}
      </div>
    </div>
  );
}

export default Exercises;

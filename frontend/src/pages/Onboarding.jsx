import { useState } from "react";

function Onboarding({ onComplete, onBack }) {
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    age: "",
    height: "",
    weight: "",
    goal: "",
    level: "",
    days: "",
    location: "",
    diet: "",
  });

  const updateData = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const nextStep = async () => {
  if (step < 4) {
    setStep(step + 1);
    return;
  }

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(
      "http://localhost:5000/api/auth/onboarding",
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to save onboarding data");
    }

    console.log("Onboarding saved:", data);

    // Continue to dashboard
    onComplete(formData);
  } catch (error) {
    console.error("Onboarding error:", error);
    alert(error.message);
  }
};

  const previousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onBack();
    }
  };

  return (
    <div className="onboarding-page">

      {/* TOP BAR */}
      <div className="onboarding-top">

        <div className="logo">
          <div className="logo-icon">⚡</div>
          <span>
            goZenin<span className="logo-accent">AI</span>
          </span>
        </div>

        <div className="step-counter">
          STEP {step} OF 4
        </div>

      </div>

      {/* PROGRESS */}
      <div className="onboarding-progress">
        <div
          className="onboarding-progress-fill"
          style={{ width: `${step * 25}%` }}
        ></div>
      </div>

      {/* CONTENT */}
      <div className="onboarding-container">

        {/* STEP 1 */}
        {step === 1 && (
          <div className="onboarding-content">

            <div className="onboarding-heading">
              <span>LET'S GET TO KNOW YOU</span>

              <h1>
                Start with the
                <em> basics.</em>
              </h1>

              <p>
                We'll use this information to understand
                your body and create a plan that's right for you.
              </p>
            </div>

            <div className="input-grid">

              <div className="onboarding-field">
                <label>Age</label>
                <input
                  type="number"
                  placeholder="e.g. 21"
                  value={formData.age}
                  onChange={(e) =>
                    updateData("age", e.target.value)
                  }
                />
              </div>

              <div className="onboarding-field">
                <label>Height (cm)</label>
                <input
                  type="number"
                  placeholder="e.g. 175"
                  value={formData.height}
                  onChange={(e) =>
                    updateData("height", e.target.value)
                  }
                />
              </div>

              <div className="onboarding-field full">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  placeholder="e.g. 70"
                  value={formData.weight}
                  onChange={(e) =>
                    updateData("weight", e.target.value)
                  }
                />
              </div>

            </div>

          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="onboarding-content">

            <div className="onboarding-heading">
              <span>DEFINE YOUR MISSION</span>

              <h1>
                What are you
                <em> chasing?</em>
              </h1>

              <p>
                Choose the goal that matters most to you right now.
              </p>
            </div>

            <div className="choice-grid">

              {[
                ["lose", "🔥", "Lose Weight", "Burn fat and get leaner"],
                ["muscle", "💪", "Build Muscle", "Increase muscle mass"],
                ["strength", "🏋️", "Build Strength", "Get stronger and powerful"],
                ["fitness", "⚡", "Improve Fitness", "Build overall fitness"],
                ["endurance", "🏃", "Improve Endurance", "Run, move and perform better"],
                ["maintain", "🎯", "Maintain", "Stay healthy and consistent"],
              ].map(([value, icon, title, description]) => (

                <button
                  key={value}
                  className={`choice-card ${
                    formData.goal === value ? "selected" : ""
                  }`}
                  onClick={() => updateData("goal", value)}
                >
                  <div className="choice-icon">{icon}</div>

                  <div>
                    <strong>{title}</strong>
                    <small>{description}</small>
                  </div>

                  {formData.goal === value && (
                    <span className="selected-check">✓</span>
                  )}

                </button>

              ))}

            </div>

          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="onboarding-content">

            <div className="onboarding-heading">
              <span>YOUR TRAINING</span>

              <h1>
                Let's build your
                <em> routine.</em>
              </h1>

              <p>
                Tell us how you like to train so your workouts
                fit your lifestyle.
              </p>
            </div>

            <label className="section-label">
              FITNESS LEVEL
            </label>

            <div className="level-grid">

              {[
                ["beginner", "🌱", "Beginner"],
                ["intermediate", "🔥", "Intermediate"],
                ["advanced", "⚔️", "Advanced"],
              ].map(([value, icon, title]) => (

                <button
                  key={value}
                  className={`level-card ${
                    formData.level === value ? "selected" : ""
                  }`}
                  onClick={() => updateData("level", value)}
                >
                  <span>{icon}</span>
                  <strong>{title}</strong>

                  {formData.level === value && (
                    <b>✓</b>
                  )}
                </button>

              ))}

            </div>

            <label className="section-label">
              DAYS PER WEEK
            </label>

            <div className="days-grid">

              {[2, 3, 4, 5, 6].map((day) => (

                <button
                  key={day}
                  className={
                    formData.days === day
                      ? "day-btn selected"
                      : "day-btn"
                  }
                  onClick={() => updateData("days", day)}
                >
                  {day}
                </button>

              ))}

            </div>

            <label className="section-label">
              WHERE DO YOU TRAIN?
            </label>

            <div className="location-grid">

              {[
                ["gym", "🏢", "Gym"],
                ["home", "🏠", "Home"],
                ["both", "🔄", "Both"],
              ].map(([value, icon, title]) => (

                <button
                  key={value}
                  className={`location-card ${
                    formData.location === value ? "selected" : ""
                  }`}
                  onClick={() =>
                    updateData("location", value)
                  }
                >
                  <span>{icon}</span>
                  <strong>{title}</strong>
                </button>

              ))}

            </div>

          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="onboarding-content">

            <div className="onboarding-heading">
              <span>YOUR NUTRITION</span>

              <h1>
                Fuel your
                <em> progress.</em>
              </h1>

              <p>
                Your nutrition recommendations will be adapted
                to your preferences.
              </p>
            </div>

            <label className="section-label">
              DIET PREFERENCE
            </label>

            <div className="diet-grid">

              {[
                ["balanced", "🍽️", "Balanced"],
                ["vegetarian", "🥬", "Vegetarian"],
                ["vegan", "🌱", "Vegan"],
                ["high-protein", "🥩", "High Protein"],
              ].map(([value, icon, title]) => (

                <button
                  key={value}
                  className={`diet-card ${
                    formData.diet === value ? "selected" : ""
                  }`}
                  onClick={() => updateData("diet", value)}
                >
                  <span>{icon}</span>
                  <strong>{title}</strong>

                  {formData.diet === value && (
                    <b>✓</b>
                  )}
                </button>

              ))}

            </div>

            <div className="ai-preview">

              <div className="ai-preview-icon">
                ✦
              </div>

              <div>
                <strong>
                  Your AI coach is ready.
                </strong>

                <p>
                  We'll use your answers to create
                  a personalized fitness strategy.
                </p>
              </div>

            </div>

          </div>
        )}

        {/* BOTTOM CONTROLS */}
        <div className="onboarding-controls">

          <button
            className="onboarding-back"
            onClick={previousStep}
          >
            ← Back
          </button>

          <button
            className="onboarding-next"
            onClick={nextStep}
          >
            {step === 4
              ? "Build My Plan"
              : "Continue →"}
          </button>

        </div>

      </div>

    </div>
  );
}

export default Onboarding;
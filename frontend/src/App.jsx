
import { useState } from "react";
import "./App.css";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Workouts from "./pages/Workouts";
import AIChatPage from "./pages/AIChatPage";
import WorkoutSession from "./pages/WorkoutSession";
import Nutrition from "./pages/Nutrition";
import Exercises from "./pages/Exercises";

function App() {
  const [page, setPage] = useState("home");
  console.log("Current page:", page);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userData, setUserData] = useState({});

  if (page === "signup") {
  return (
    <Signup
      onBack={() => setPage("home")}
      onLogin={() => setPage("login")}
      onContinue={(data) => {
        setUserData(data);
        setPage("onboarding");
      }}
      onGoogleLogin={async (user) => {
        try {
          const token = localStorage.getItem("token");

          const response = await fetch("http://127.0.0.1:8000/auth/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Unable to load your profile");
          }

          const profile = await response.json();

          const updatedUser = {
  ...user,
  ...profile,
};

setUserData(updatedUser);

const onboarding = updatedUser.onboarding || {};

if (Object.keys(onboarding).length === 0) {
  setPage("onboarding");
} else {
  setPage("dashboard");
}
        } catch (error) {
          console.error("Google profile loading error:", error);
          alert(error.message);
        }
      }}
    />
  );

}
if (page === "login") {
  return (
    <Login
      onBack={() => setPage("home")}
      onSignup={() => setPage("signup")}
      onContinue={(data) => {
  setUserData(data);
  setPage("onboarding");
}}
      onLogin={async (user) => {
        try {
          const token = localStorage.getItem("token");

          const response = await fetch("http://127.0.0.1:8000/auth/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Unable to load your profile");
          }

          const profile = await response.json();

          
const updatedUser = {
  ...user,
  ...profile,
};

setUserData(updatedUser);

const onboarding = updatedUser.onboarding || {};

const requiredFields = [
  "age",
  "height",
  "weight",
  "goal",
  "level",
  "days",
  "location",
  "diet",
];

const isOnboardingComplete = requiredFields.every(
  (field) =>
    onboarding[field] !== undefined &&
    onboarding[field] !== null &&
    onboarding[field] !== ""
);

if (isOnboardingComplete) {
  setPage("dashboard");
} else {
  setPage("onboarding");
}

        } catch (error) {
          console.error("Profile loading error:", error);
          alert(error.message);
        }
      }}
    />
  );
}
if (page === "dashboard") {
  return (
    <Dashboard
      userData={userData}
      onNavigate={(destination) => setPage(destination)}
    />
  );
}

if (page === "workout-session") {
  return (
    <WorkoutSession
      userData={userData}
      onBack={() => setPage("dashboard")}
    />
  );
}

if (page === "settings") {
  return (
    <Settings
      onNavigate={(destination) => setPage(destination)}
      onNameUpdated={(newName, newAge) => {
  setUserData((previousData) => ({
    ...previousData,
    name: newName,
    onboarding: {
      ...previousData.onboarding,
      age: newAge,
    },
  }));
}}
      onLogout={() => {
        localStorage.removeItem("token");
        setUserData({});
        setPage("login");
      }}
    />
  );
}
if (page === "workouts") {
  return (
    <Workouts
      onNavigate={(destination) => setPage(destination)}
    />
  );
}

if (page === "nutrition") {
  return (
    <Nutrition
      userData={userData}
      onNavigate={(destination) => setPage(destination)}
    />
  );
}

if (page === "exercises") {
  return (
    <Exercises
      onNavigate={(destination) => setPage(destination)}
    />
  );
}

if (page === "ai-coach") {
  return (
    <AIChatPage
      userData={userData}
      onNavigate={(destination) => setPage(destination)}
    />
  );
}

if (page === "onboarding") {
  return (
    <Onboarding
      initialData={userData.onboarding || userData}
      onBack={() =>
        setPage(userData.id ? "settings" : "signup")
      }
      onComplete={(data) => {
        setUserData((previousData) => ({
          ...previousData,
          onboarding: data,
        }));

        setPage("dashboard");
      }}
    />
  );
}

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          <div className="logo-icon">⚡</div>
          <span>goZenin <span className="logo-accent">AI</span></span>
        </div>

        <div className={`nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <button
  className="login-btn"
  onClick={() => setPage("login")}
>
  Log in
</button>
          <button
  className="signup-btn"
  onClick={() => setPage("signup")}
>
  Get Started
</button>
        </div>

        <button
          className="menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">

          <div className="badge">
            <span className="pulse"></span>
            AI-POWERED FITNESS COACH
          </div>

          <h1>
            Become the
            <br />
            <span>strongest version</span>
            <br />
            of yourself.
          </h1>

          <p className="hero-text">
            Your personal AI fitness and nutrition coach.
            Get intelligent workout plans, personalized nutrition,
            and continuous guidance built around your goals.
          </p>

          <div className="hero-buttons">
            <button
  className="primary-btn"
  onClick={() => setPage("signup")}
>
  Start Your Journey
  <span>→</span>
</button>

            <button className="secondary-btn">
              Explore Features
            </button>
          </div>

          <div className="trust">
            <div className="avatars">
              <div>💪</div>
              <div>🏃</div>
              <div>🔥</div>
              <div>⚡</div>
            </div>

            <div>
              <strong>10,000+</strong>
              <span> people building better habits</span>
            </div>
          </div>

        </div>

        {/* HERO CARD */}
        <div className="hero-visual">

          <div className="glow"></div>

          <div className="dashboard-card">

            <div className="card-header">
              <div>
                <span className="small-label">TODAY'S PLAN</span>
                <h3>Full Body Strength</h3>
              </div>

              <div className="streak">
                🔥 12
              </div>
            </div>

            <div className="progress-section">
              <div className="progress-info">
                <span>Daily Progress</span>
                <strong>72%</strong>
              </div>

              <div className="progress-bar">
                <div className="progress-fill"></div>
              </div>
            </div>

            <div className="stats">

              <div className="stat">
                <span className="stat-icon">🏋️</span>
                <div>
                  <strong>6</strong>
                  <small>Exercises</small>
                </div>
              </div>

              <div className="stat">
                <span className="stat-icon">🔥</span>
                <div>
                  <strong>420</strong>
                  <small>Calories</small>
                </div>
              </div>

              <div className="stat">
                <span className="stat-icon">⏱️</span>
                <div>
                  <strong>48</strong>
                  <small>Minutes</small>
                </div>
              </div>

            </div>

            <div className="exercise-list">

              <div className="exercise done">
                <span>✓</span>
                <div>
                  <strong>Barbell Squat</strong>
                  <small>4 × 8 reps</small>
                </div>
              </div>

              <div className="exercise">
                <span>2</span>
                <div>
                  <strong>Bench Press</strong>
                  <small>4 × 10 reps</small>
                </div>
              </div>

              <div className="exercise">
                <span>3</span>
                <div>
                  <strong>Pull Ups</strong>
                  <small>3 × 8 reps</small>
                </div>
              </div>

            </div>

          </div>

          <button
  className="ai-chat-toggle"
  onClick={() =>
    setPage(localStorage.getItem("token") ? "ai-coach" : "login")
  }
>
  ✦ <span>AI Coach</span>
</button>

        </div>
      </section>

      {/* FEATURES */}
      <section className="features" id="features">

        <div className="section-heading">
          <span>BUILT FOR YOUR GOALS</span>
          <h2>Everything you need to <em>transform.</em></h2>
          <p>
            One intelligent platform for training, nutrition,
            progress, and accountability.
          </p>
        </div>

        <div className="feature-grid">

          <div
  className="feature-card large"
  onClick={() =>
    setPage(localStorage.getItem("token") ? "ai-coach" : "login")
  }
  style={{ cursor: "pointer" }}
>
            <div className="feature-number">01</div>
            <div className="feature-icon">🤖</div>
            <h3>AI Personal Coach</h3>
            <p>
              Get personalized guidance that adapts to your
              fitness level, goals, schedule, and progress.
            </p>
            <div className="feature-link">
              Meet your coach →
            </div>
          </div>

          <div className="feature-card">
            <div className="feature-number">02</div>
            <div className="feature-icon">🏋️</div>
            <h3>Smart Workouts</h3>
            <p>
              Dynamic workout plans designed specifically for you.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-number">03</div>
            <div className="feature-icon">🥗</div>
            <h3>AI Nutrition</h3>
            <p>
              Personalized meals and nutrition recommendations
              based on your body and goals.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-number">04</div>
            <div className="feature-icon">📈</div>
            <h3>Track Progress</h3>
            <p>
              See your performance, habits, calories and
              transformation over time.
            </p>
          </div>

        </div>

      </section>

      {/* HOW IT WORKS */}
      <section className="how" id="how">

        <div className="section-heading">
          <span>HOW IT WORKS</span>
          <h2>Your journey starts <em>here.</em></h2>
        </div>

        <div className="steps">

          <div className="step">
            <div className="step-number">01</div>
            <h3>Tell us about you</h3>
            <p>
              Enter your goals, fitness level, body information,
              preferences, and lifestyle.
            </p>
          </div>

          <div className="step-line"></div>

          <div className="step">
            <div className="step-number">02</div>
            <h3>AI builds your plan</h3>
            <p>
              Our AI creates a personalized training and
              nutrition strategy for you.
            </p>
          </div>

          <div className="step-line"></div>

          <div className="step">
            <div className="step-number">03</div>
            <h3>Train & transform</h3>
            <p>
              Follow your plan, track your progress, and let
              your AI coach adapt along the way.
            </p>
          </div>

        </div>

      </section>

      {/* CTA */}
      <section className="cta" id="about">
        <div>
          <span>READY TO BEGIN?</span>
          <h2>
            Stop waiting.
            <br />
            <em>Start forging.</em>
          </h2>
        </div>

        <button className="primary-btn">
          Build My Plan <span>→</span>
        </button>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="logo">
          <div className="logo-icon">⚡</div>
          <span>goZenin <span className="logo-accent">AI</span></span>
        </div>

        <p>
          AI-powered fitness & nutrition coaching.
        </p>

        <span className="copyright">
          © 2026 goZenin AI
        </span>
      </footer>

    </div>
  );
}

export default App;
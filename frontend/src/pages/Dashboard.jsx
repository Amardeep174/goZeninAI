function Dashboard({ userData, onNavigate }) {
  const name = userData?.name || "Athlete";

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
            onClick={() => onNavigate("nutrition")}
          >
            <span>🥗</span>
            Nutrition
          </button>

          <button
            className="sidebar-item"
            onClick={() => onNavigate("coach")}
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

          <button className="sidebar-item">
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
              MONDAY, SEPTEMBER 14
            </span>

            <h1>
              Good morning, <span>{name}</span> 👋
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
              <span>🔥</span>
              <small>TODAY</small>
            </div>

            <strong>1,840</strong>
            <p>Calories remaining</p>

            <div className="mini-progress">
              <div style={{ width: "68%" }}></div>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span>🥩</span>
              <small>PROTEIN</small>
            </div>

            <strong>128g</strong>
            <p>of 160g goal</p>

            <div className="mini-progress">
              <div style={{ width: "80%" }}></div>
            </div>
          </div>

          <div className="dashboard-stat-card">
            <div className="stat-top">
              <span>💧</span>
              <small>WATER</small>
            </div>

            <strong>1.8L</strong>
            <p>of 2.5L goal</p>

            <div className="mini-progress">
              <div style={{ width: "72%" }}></div>
            </div>
          </div>

          <div className="dashboard-stat-card highlight">
            <div className="stat-top">
              <span>🔥</span>
              <small>STREAK</small>
            </div>

            <strong>12 days</strong>
            <p>Keep the momentum!</p>

            <div className="streak-dots">
              ● ● ● ● ● ● ●
            </div>
          </div>

        </section>

        {/* CONTENT GRID */}
        <section className="dashboard-grid">

          {/* WORKOUT */}
          <div className="dashboard-panel workout-panel">

            <div className="panel-heading">
              <div>
                <span>TODAY'S WORKOUT</span>
                <h2>Full Body Strength</h2>
              </div>

              <span className="panel-badge">
                48 MIN
              </span>
            </div>

            <div className="workout-progress">
              <div>
                <span>Progress</span>
                <strong>2 / 6 exercises</strong>
              </div>

              <div className="large-progress">
                <div style={{ width: "33%" }}></div>
              </div>
            </div>

            <div className="workout-exercises">

              <div className="dashboard-exercise completed">
                <div className="exercise-check">✓</div>

                <div>
                  <strong>Barbell Squat</strong>
                  <small>4 sets × 8 reps</small>
                </div>

                <span>DONE</span>
              </div>

              <div className="dashboard-exercise completed">
                <div className="exercise-check">✓</div>

                <div>
                  <strong>Bench Press</strong>
                  <small>4 sets × 10 reps</small>
                </div>

                <span>DONE</span>
              </div>

              <div className="dashboard-exercise">
                <div className="exercise-number">3</div>

                <div>
                  <strong>Pull Ups</strong>
                  <small>3 sets × 8 reps</small>
                </div>

                <span>NEXT</span>
              </div>

              <div className="dashboard-exercise">
                <div className="exercise-number">4</div>

                <div>
                  <strong>Romanian Deadlift</strong>
                  <small>3 sets × 10 reps</small>
                </div>
              </div>

            </div>

            <button className="dashboard-primary-btn">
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
                You're doing great, {name.split(" ")[0]}.
                You've completed 2 exercises already.
              </p>

              <p>
                Your next exercise is <strong>Pull Ups</strong>.
                Focus on controlled reps and full range of motion.
              </p>
            </div>

            <button
              className="coach-btn"
              onClick={() => onNavigate("coach")}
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
                82%
              </span>
            </div>

            <div className="week-chart">

              {[
                ["M", 80],
                ["T", 100],
                ["W", 60],
                ["T", 90],
                ["F", 35],
                ["S", 0],
                ["S", 0],
              ].map(([day, height], index) => (

                <div className="chart-day" key={index}>

                  <div className="chart-bar">
                    <div
                      style={{ height: `${height}%` }}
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
                1,240 kcal
              </span>
            </div>

            <div className="nutrition-bars">

              <div>
                <div>
                  <span>Protein</span>
                  <strong>78%</strong>
                </div>

                <div className="nutrition-bar">
                  <div style={{ width: "78%" }}></div>
                </div>
              </div>

              <div>
                <div>
                  <span>Carbs</span>
                  <strong>62%</strong>
                </div>

                <div className="nutrition-bar">
                  <div style={{ width: "62%" }}></div>
                </div>
              </div>

              <div>
                <div>
                  <span>Fats</span>
                  <strong>54%</strong>
                </div>

                <div className="nutrition-bar">
                  <div style={{ width: "54%" }}></div>
                </div>
              </div>

            </div>

            <button
              className="text-btn"
              onClick={() => onNavigate("nutrition")}
            >
              View nutrition plan →
            </button>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;
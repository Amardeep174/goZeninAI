import { useState } from "react";

function Signup({ onBack, onLogin, onContinue }) {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = async () => {
  setError("");
  setLoading(true);

  try {
    const response = await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Registration failed");
    }

    // Save login token
    localStorage.setItem("token", data.token);

    // Continue to onboarding
    onContinue({
      name: data.user.name,
      email: data.user.email,
    });
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="auth-page">

      <button className="back-btn" onClick={onBack}>
        ← Back
      </button>

      <div className="auth-container">

        <div className="auth-brand">
          <div className="logo-icon">⚡</div>
          <span>goZenin<span>AI</span></span>
        </div>

        <div className="auth-header">
          <h1>Build your foundation.</h1>
          <p>
            Create your account and let AI build a fitness
            plan around you.
          </p>
        </div>

        <button className="google-btn">
          <span className="google-icon">G</span>
          Continue with Google
        </button>

        <div className="divider">
          <span>OR</span>
        </div>

        <form>

          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label>Password</label>

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <div className="terms">
            <input type="checkbox" />
            <span>
              I agree to the Terms of Service and Privacy Policy.
            </span>
          </div>

          
          {error && (
  <p style={{ color: "#ff5555", marginBottom: "12px" }}>
    {error}
  </p>
)}
<button
  type="button"
  className="create-account-btn"
  onClick={handleSignup}
  disabled={loading}
>
  {loading ? "Creating Account..." : "Create Account →"}
</button>

        </form>

        <p className="auth-switch">
          Already have an account?
          <button onClick={onLogin}>Log in</button>
        </p>

      </div>

      <div className="auth-decoration decoration-one"></div>
      <div className="auth-decoration decoration-two"></div>

    </div>
  );
}

export default Signup;
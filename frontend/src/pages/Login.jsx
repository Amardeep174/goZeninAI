import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";


function Login({ onBack, onSignup, onLogin, onContinue }) {

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

    const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Save JWT token
      localStorage.setItem("token", data.token);

      // Send user information to App.jsx
      onLogin(data.user);

    } catch (error) {
      console.error("Login error:", error);
      setError(error.message || "Unable to login");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (response) => {
  setError("");
  setLoading(true);

  try {
    const result = await fetch("http://127.0.0.1:8000/auth/google", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        credential: response.credential,
        mode: "login",
      }),
    });

    const data = await result.json();

    if (!result.ok) {
      throw new Error(data.detail || "Google login failed");
    }

    localStorage.setItem("token", data.token);

if (data.is_new_user) {
  onContinue({
    name: data.user.name,
    email: data.user.email,
  });
} else {
  onLogin(data.user);
}
  } catch (error) {
    console.error("Google login error:", error);
    setError(error.message || "Unable to login with Google");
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

        {/* BRAND */}
        <div className="auth-brand">
          <div className="logo-icon">⚡</div>

          <span>
            goZenin<span>AI</span>
          </span>
        </div>

        {/* HEADER */}
        <div className="auth-header">
          <h1>Welcome back.</h1>

          <p>
            Log in to continue your fitness journey
            with your AI coach.
          </p>
        </div>

        {/* GOOGLE */}
        <div className="google-login-wrapper">
  <GoogleLogin
    onSuccess={handleGoogleSuccess}
    onError={() => setError("Google login failed. Please try again.")}
    theme="filled_black"
    shape="rectangular"
    text="continue_with"
    width="100%"
  />
</div>

        {/* DIVIDER */}
        <div className="divider">
          <span>OR</span>
        </div>

        {/* FORM */}
        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <input
             type="email"
             placeholder="you@example.com"
             value={email}
             onChange={(e) => setEmail(e.target.value)}
           />

          <div className="password-label">

            <label>Password</label>

            <button
              type="button"
              className="forgot-btn"
            >
              Forgot password?
            </button>

          </div>

          <div className="password-wrapper">

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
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
          {error && (
  <p style={{ color: "#ff5555", marginBottom: "12px" }}>
    {error}
  </p>
)}

          <button
  type="submit"
  className="create-account-btn"
  disabled={loading}
>
  {loading ? "Logging in..." : "Log In →"}
</button>

        </form>

        {/* SIGN UP */}
        <p className="auth-switch">
          Don't have an account?

          <button onClick={onSignup}>
            Create one
          </button>
        </p>

      </div>

      <div className="auth-decoration decoration-one"></div>
      <div className="auth-decoration decoration-two"></div>

    </div>
  );
}

export default Login;
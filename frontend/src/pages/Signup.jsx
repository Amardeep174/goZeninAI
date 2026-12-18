import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

function Signup({ onBack, onLogin, onContinue, onGoogleLogin }) {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [otp, setOtp] = useState("");
  const [verificationStep, setVerificationStep] = useState(false);
  const [success, setSuccess] = useState("");

  
const handleSignup = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  if (!name.trim() || !email.trim() || !password) {
    setError("Please fill in all fields.");
    return;
  }

  if (password.length < 8) {
    setError("Password must be at least 8 characters.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("http://127.0.0.1:8000/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Registration failed.");
    }

    setVerificationStep(true);
    setSuccess("Verification code sent to your email!");

  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
};

const handleVerifyEmail = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  if (!/^\d{6}$/.test(otp)) {
    setError("Please enter a valid 6-digit code.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch("http://127.0.0.1:8000/auth/verify-email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        otp,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Email verification failed.");
    }

    localStorage.setItem("token", data.token);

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


const handleGoogleSuccess = async (response) => {
  setError("");
  setLoading(true);

  try {
    const result = await fetch("http://127.0.0.1:8000/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
  credential: response.credential,
  mode: "signup",
}),
    });

    const data = await result.json();

    if (!result.ok) {
      throw new Error(data.detail || "Google authentication failed");
    }

    localStorage.setItem("token", data.token);

    
if (data.is_new_user) {
  localStorage.setItem("token", data.token);

  onContinue({
    name: data.user.name,
    email: data.user.email,
  });
} else {
  alert("This email already has an account. Please log in.");
}

  } catch (error) {
    console.error("Google signup error:", error);
    setError(error.message || "Google authentication failed");
  } finally {
    setLoading(false);
  }
};


  return (
    <>
    {verificationStep ? (
    <div className="auth-page">
    <button className="back-btn" onClick={() => setVerificationStep(false)}>
      ← Back
    </button>

    <div className="auth-container">
      <div className="auth-brand">
        <div className="logo-icon">⚡</div>
        <span>goZenin<span>AI</span></span>
      </div>

      <div className="auth-header">
        <h1>Verify your email.</h1>
        <p>We've sent a 6-digit verification code to {email}.</p>
      </div>

      <form onSubmit={handleVerifyEmail}>
        <label>Verification Code</label>

        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          placeholder="Enter 6-digit code"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
        />
                {error && (
          <p style={{ color: "#ff5555" }}>{error}</p>
        )}

        {success && (
          <p style={{ color: "#c0ff29" }}>{success}</p>
        )}

        <button
          type="submit"
          className="create-account-btn"
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify Email →"}
        </button>
      </form>
    </div>
  </div>
  
) : (

       
    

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

        
<div className="google-login-wrapper">
  <GoogleLogin
    onSuccess={handleGoogleSuccess}
    onError={() => setError("Google signup failed. Please try again.")}
    theme="filled_black"
    shape="rectangular"
    text="continue_with"
    width="100%"
  />
</div>


        <div className="divider">
          <span>OR</span>
        </div>

        <form onSubmit={handleSignup}>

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
  type="submit"
  className="create-account-btn"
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
    )}
    </>
  );
}

export default Signup;

import { useEffect, useState } from "react";

function Settings({ onNavigate, onNameUpdated, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [securityOpen, setSecurityOpen] = useState(false);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/auth/me", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!response.ok) throw new Error("Unable to load profile.");

        const data = await response.json();
        setName(data.name || "");
        setAge(data.onboarding?.age?.toString() || "");
      } catch (error) {
        setProfileMessage(error.message);
      }
    };

    loadProfile();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMessage("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/auth/update-profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ name, age: Number(age) }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Profile update failed.");

      onNameUpdated(data.name, data.age);
      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMessage("");

    if (newPassword !== confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Password change failed.");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password changed successfully!");
    } catch (error) {
      setPasswordMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      onLogout();
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-dashboard">

        <div className="settings-header">
          <div>
            <span className="settings-eyebrow">GOZENINAI ACCOUNT</span>
            <h1>Settings</h1>
            <p>Manage your account and fitness preferences.</p>
          </div>

          <button
            className="settings-back-btn"
            onClick={() => onNavigate("dashboard")}
          >
            ← Dashboard
          </button>
        </div>

        <div className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-icon">👤</span>
            <div>
              <h2>Update Your Profile</h2>
              <p>Update your name and personal details.</p>
            </div>
          </div>

          <button
            className="settings-action-btn"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            {profileOpen ? "Close Profile" : "Edit Profile"}
            <span>{profileOpen ? "↑" : "→"}</span>
          </button>

          {profileOpen && (
            <form className="settings-edit-form" onSubmit={handleProfileUpdate}>
              <label htmlFor="profile-name">Your Name</label>
              <input
                id="profile-name"
                className="settings-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />

              <label htmlFor="profile-age">Your Age</label>
              <input
                id="profile-age"
                className="settings-name-input"
                type="number"
                min="13"
                max="100"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="Enter your age"
                required
              />

              <button
                type="submit"
                className="settings-save-btn"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Profile →"}
              </button>

              {profileMessage && (
                <p className="settings-message">{profileMessage}</p>
              )}
            </form>
          )}
        </div>

        <div className="settings-section">
          <div className="settings-section-heading">
            <span className="settings-icon">🏋️</span>
            <div>
              <h2>Fitness Preferences</h2>
              <p>Manage your fitness goals and training preferences.</p>
            </div>
          </div>

          <button
            className="settings-action-btn"
            onClick={() => onNavigate("onboarding")}
          >
            Edit Fitness Profile <span>→</span>
          </button>
        </div>

        <div className="settings-section settings-account-section">
          <div className="settings-section-heading">
            <span className="settings-icon">🔒</span>
            <div>
              <h2>Account & Security</h2>
              <p>Change your account password securely.</p>
            </div>
          </div>

          <button
            className="settings-action-btn"
            onClick={() => setSecurityOpen(!securityOpen)}
          >
            {securityOpen ? "Close Security" : "Change Password"}
            <span>{securityOpen ? "↑" : "→"}</span>
          </button>

          {securityOpen && (
            <form className="settings-edit-form" onSubmit={handlePasswordChange}>
              <label htmlFor="current-password">Current Password</label>
              <div className="password-input-wrapper">
  <input
    id="current-password"
    className="settings-name-input"
    type={showCurrentPassword ? "text" : "password"}
    value={currentPassword}
    onChange={(e) => setCurrentPassword(e.target.value)}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
  >
    {showCurrentPassword ? "🙈" : "👁"}
  </button>
</div>

              <label htmlFor="new-password">New Password</label>
              <div className="password-input-wrapper">
  <input
    id="new-password"
    className="settings-name-input"
    type={showNewPassword ? "text" : "password"}
    minLength={8}
    value={newPassword}
    onChange={(e) => setNewPassword(e.target.value)}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowNewPassword(!showNewPassword)}
  >
    {showNewPassword ? "🙈" : "👁"}
  </button>
</div>

              <label htmlFor="confirm-password">Confirm New Password</label>
              <div className="password-input-wrapper">
  <input
    id="confirm-password"
    className="settings-name-input"
    type={showConfirmPassword ? "text" : "password"}
    value={confirmPassword}
    onChange={(e) => setConfirmPassword(e.target.value)}
    required
  />

  <button
    type="button"
    className="password-toggle"
    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
  >
    {showConfirmPassword ? "🙈" : "👁"}
  </button>
</div>

              <button
                type="submit"
                className="settings-save-btn"
                disabled={loading}
              >
                {loading ? "Updating..." : "Update Password →"}
              </button>

              {passwordMessage && (
                <p className="settings-message">{passwordMessage}</p>
              )}
            </form>
          )}

          
        </div>

        <div className="settings-logout-area">
            <button
              className="settings-logout-btn"
              onClick={handleLogout}
            >
              ↪ Log Out
            </button>
          </div>

        <div className="settings-footer">
          <span>goZeninAI</span>
          <span>AI Fitness & Nutrition Coach · Version 1.0</span>
        </div>

      </div>
    </div>
  );
}

export default Settings;

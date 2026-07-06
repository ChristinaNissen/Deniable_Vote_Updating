import React, { useEffect, useState } from "react";
import Footer from "./Footer.js";
import "./Login.css";
import "./Voting-system.css";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import ProcessBar from "./ProcessBar.js";
import { saveFailedCredentialAttempt, validateVotingCredentials } from "../API/Voter";

const Login = ({ setIsLoggedIn }) => {
  const [userID, setUserID] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userIDError, setUserIDError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [failedLoginAttempts, setFailedLoginAttempts] = useState(0);
  const [showRegularPasswordModal, setShowRegularPasswordModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleContinueToThematicStep = async () => {
    try {
      setShowRegularPasswordModal(false);
      setUserIDError("");
      setPasswordError("");
      setPassword("");
      setShowPassword(false);
      setIsLoggedIn(true);
      navigate("/voting");
    } catch (error) {
      console.error("Continue to voting error:", error);
      setPasswordError("Unable to continue. Please try again.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setUserIDError("");
    setPasswordError("");

    let hasError = false;

    if (!userID.trim()) {
      setUserIDError("Please enter your user ID");
      hasError = true;
    }

    if (!password.trim()) {
      setPasswordError("Please enter your password");
      hasError = true;
    }

    if (hasError) {
      setIsLoading(false);
      return;
    }

    try {
      const { studyUserIDMatches, regularMatches } = await validateVotingCredentials(userID, password);

      if (!studyUserIDMatches || !regularMatches) {
        const nextFailedLoginAttempts = failedLoginAttempts + 1;
        setFailedLoginAttempts(nextFailedLoginAttempts);
        await saveFailedCredentialAttempt(userID, password);
        //await saveFailedCredentialAttempt2(userID, password);
        setUserIDError("");
        setPassword("");
        setShowPassword(false);

        if (nextFailedLoginAttempts >= 3) {
          setPasswordError("");
          setShowRegularPasswordModal(true);
        } else {
          setPasswordError("Invalid user ID or password.");
        }

        return;
      }

      setFailedLoginAttempts(0);
      setIsLoggedIn(true);
      navigate("/voting");
    } catch (error) {
      console.error("Credential validation error:", error);
      setPasswordError("Invalid user ID or password.");
      setPassword("");
      setShowPassword(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <main className="welcome-main login-main">
        <ProcessBar steps={["Login", "Voting", "Confirmation"]} currentStep={1} />
        <h1 className="login-title">Login to your account</h1>
        <div className="text-main login-text">
          Please enter your details below to access the online voting system.
        </div>
        <div className="login-card">
          <form onSubmit={handleSubmit} className="login-form" autoComplete="off">
            <label htmlFor="userID">User ID</label>
            <input
              id="userID"
              name="no-autofill-userid"
              type="text"
              placeholder="Enter user ID"
              value={userID}
              onChange={(e) => setUserID(e.target.value)}
              className="login-input"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {userIDError && <div className="login-error">{userIDError}</div>}

            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
            <input
              id="password"
              name="no-autofill-password"
              className="login-input"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="new-password"
            />
            <span
              className="password-toggle"
              onClick={() => setShowPassword(v => !v)}
              tabIndex={0}
              role="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
            {passwordError && <div className="login-error">{passwordError}</div>}

            <button type="submit" className="button button-login" disabled={isLoading}>
              {isLoading ? (
                <div className="spinner-container">
                  <div className="spinner"></div>
                  <span>Logging in...</span>
                </div>
              ) : (
                "Login"
              )}
            </button>
          </form>
        </div>
      </main>
      {showRegularPasswordModal && (
        <div className="login-study-modal-backdrop">
          <div className="login-study-modal">
            <h2>Study instruction</h2>
            <p>
              Your credentials could not be confirmed. For this study, you can still continue to the vote casting. In a real voting system, this would not be possible.
            </p>
            <div className="login-study-modal-actions">
              <button
                type="button"
                className="login-study-modal-button"
                onClick={handleContinueToThematicStep}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Login;

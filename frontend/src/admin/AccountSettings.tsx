import { isAxiosError } from "axios";
import { useState, type SubmitEvent } from "react";
import { changePassword } from "../api/admin";

export function AccountSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      setSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 400) {
        setError("Current password is incorrect.");
      } else {
        setError("Could not change password. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>Account settings</h1>
      <form className="card" style={{ maxWidth: 420 }} onSubmit={handleSubmit}>
        <h3 style={{ marginTop: 0 }}>Change password</h3>
        <div className="form-field">
          <label htmlFor="current_password">Current password</label>
          <input
            id="current_password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor="new_password">New password</label>
          <input
            id="new_password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>
        <div className="form-field">
          <label htmlFor="confirm_password">Confirm new password</label>
          <input
            id="confirm_password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>
        {error && <p style={{ color: "#b3261e", marginTop: -8 }}>{error}</p>}
        {success && <p style={{ color: "#2c4272", marginTop: -8 }}>Password changed.</p>}
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Saving…" : "Change password"}
        </button>
      </form>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";

import FormField from "../components/FormField.jsx";
import LoadStatus from "../components/LoadStatus.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { THEME_OPTIONS } from "../constants/themeOptions.js";
import { useCampus } from "../context/useCampus.js";
import styles from "./ProfilePage.module.css";

/*
  Profile & Settings.

  The left card shows the saved profile; the form on the right edits the
  student's details and chooses the theme. Saving sends PUT /profile through
  the shared context, which also applies the new theme.
*/
export default function ProfilePage() {
  const { profile, isLoading, loadError, reload } = useCampus();

  return (
    <>
      <PageHeader
        title="Profile & Settings"
        subtitle="Your student details and preferences."
      />

      <LoadStatus isLoading={isLoading} error={loadError} onRetry={reload}>
        {profile ? (
          <div className={styles.columns}>
            <ProfileSummary profile={profile} />
            <ProfileForm profile={profile} />
          </div>
        ) : (
          <p className={styles.empty}>No profile information is available.</p>
        )}
      </LoadStatus>
    </>
  );
}

/* ---------- Read-only summary card ---------- */

function ProfileSummary({ profile }) {
  const themeLabel =
    THEME_OPTIONS.find((option) => option.value === profile.theme)?.label ??
    "Light";

  return (
    <section className={styles.summary} aria-label="Profile summary">
      <div className={styles.avatar} aria-hidden="true">
        {initialsOf(profile.name)}
      </div>
      <h2>{profile.name}</h2>
      <p className={styles.email}>{profile.email}</p>

      <dl className={styles.details}>
        <div>
          <dt>University</dt>
          <dd>{profile.university || "Not set"}</dd>
        </div>
        <div>
          <dt>Major</dt>
          <dd>{profile.major || "Not set"}</dd>
        </div>
        <div>
          <dt>Year</dt>
          <dd>{profile.year || "Not set"}</dd>
        </div>
        <div>
          <dt>Theme</dt>
          <dd>{themeLabel}</dd>
        </div>
      </dl>
    </section>
  );
}

/* ---------- Editable form ---------- */

function ProfileForm({ profile }) {
  const { saveProfile, showNotice } = useCampus();

  const [formValues, setFormValues] = useState(() => ({
    name: profile.name,
    email: profile.email,
    university: profile.university ?? "",
    major: profile.major ?? "",
    year: profile.year ?? "",
    theme: profile.theme,
  }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Automatic focus on the first field when the form opens (useRef bonus).
  const nameInputRef = useRef(null);
  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormValues((current) => ({ ...current, [name]: value }));
    // Changing a field clears its error message.
    setFieldErrors((current) => ({ ...current, [name]: "" }));
  }

  function findValidationErrors() {
    const errors = {};

    if (!formValues.name.trim()) {
      errors.name = "Your name is required.";
    }

    if (!formValues.email.trim()) {
      errors.email = "Your email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errors.email = "Enter a valid email address, like name@university.edu.";
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const errors = findValidationErrors();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) return;

    const payload = {
      name: formValues.name.trim(),
      email: formValues.email.trim(),
      university: formValues.university.trim(),
      major: formValues.major.trim(),
      year: formValues.year.trim(),
      theme: formValues.theme,
    };

    setIsSaving(true);
    setSubmitError("");

    try {
      await saveProfile(payload);
      showNotice("Profile and settings were saved.");
    } catch (error) {
      // The API refused the save (for example a validation message).
      setSubmitError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {submitError && (
        <p className={styles.formError} role="alert">
          Could not save your profile: {submitError}
        </p>
      )}

      <FormField
        htmlFor="profile-name"
        label="Full name"
        error={fieldErrors.name}
      >
        <input
          id="profile-name"
          name="name"
          type="text"
          ref={nameInputRef}
          value={formValues.name}
          onChange={handleChange}
          autoComplete="name"
          placeholder="e.g. Mariam Hassan"
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "profile-name-error" : undefined}
        />
      </FormField>

      <div className={styles.row}>
        <FormField
          htmlFor="profile-email"
          label="Email"
          error={fieldErrors.email}
        >
          <input
            id="profile-email"
            name="email"
            type="email"
            value={formValues.email}
            onChange={handleChange}
            autoComplete="email"
            placeholder="name@university.edu"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={
              fieldErrors.email ? "profile-email-error" : undefined
            }
          />
        </FormField>

        <FormField htmlFor="profile-university" label="University">
          <input
            id="profile-university"
            name="university"
            type="text"
            value={formValues.university}
            onChange={handleChange}
            placeholder="e.g. Menoufia University"
          />
        </FormField>
      </div>

      <div className={styles.row}>
        <FormField htmlFor="profile-major" label="Major">
          <input
            id="profile-major"
            name="major"
            type="text"
            value={formValues.major}
            onChange={handleChange}
            placeholder="e.g. Computer Science"
          />
        </FormField>

        <FormField htmlFor="profile-year" label="Year">
          <input
            id="profile-year"
            name="year"
            type="text"
            value={formValues.year}
            onChange={handleChange}
            placeholder="e.g. Third year"
          />
        </FormField>
      </div>

      <fieldset className={styles.themeFieldset}>
        <legend>Theme</legend>
        <div className={styles.themeOptions}>
          {THEME_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`${styles.themeOption} ${
                formValues.theme === option.value ? styles.selected : ""
              }`}
            >
              <input
                type="radio"
                name="theme"
                value={option.value}
                checked={formValues.theme === option.value}
                onChange={handleChange}
              />
              <span>
                <span className={styles.themeLabel}>{option.label}</span>
                <span className={styles.themeDescription}>
                  {option.description}
                </span>
              </span>
            </label>
          ))}
        </div>
        <p className={styles.hint}>
          The theme is applied when you press Save changes.
        </p>
      </fieldset>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

/* ---------- Small helpers ---------- */

// "Mariam Hassan" -> "MH"
function initialsOf(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

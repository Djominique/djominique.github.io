import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { register } from "../api/authApi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage("Vul een geldig e-mailadres in.");
      return;
    }

    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      setErrorMessage(
        "Gebruik minimaal 6 tekens met een hoofdletter, kleine letter, cijfer en speciaal teken.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      await register(email.trim(), password);
      setPassword("");
      setSuccessMessage(
        "Registratie gelukt. Je account heeft de rol Gast. Je kunt nu inloggen.",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Registreren is niet gelukt.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Navbar page="auth" />
      <main>
        <section>
          <h1>Registreren</h1>
          <form onSubmit={handleSubmit}>
            <fieldset>
              <legend>Account aanmaken</legend>
              <label htmlFor="register-email">E-mailadres</label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <label htmlFor="register-password">Wachtwoord</label>
              <input
                id="register-password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <p>
                Gebruik minimaal 6 tekens, een hoofdletter, een kleine letter,
                een cijfer en een speciaal teken.
              </p>
              {errorMessage && <p role="alert">{errorMessage}</p>}
              {successMessage && <p role="status">{successMessage}</p>}
              <button
                type="submit"
                className="btn-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Bezig met registreren..." : "Registreren"}
              </button>
            </fieldset>
          </form>
          <p>
            Heb je al een account? <Link to="/login">Inloggen</Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default RegisterPage;

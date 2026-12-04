import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/authApi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await login(email.trim(), password);
      const user = await refreshUser();

      if (!user) {
        setErrorMessage("Inloggen is niet gelukt. Controleer je gegevens.");
        return;
      }

      navigate("/");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Inloggen is niet gelukt.",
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
          <h1>Inloggen</h1>
          <form onSubmit={handleSubmit}>
            <fieldset>
              <legend>Inloggen</legend>
              <label htmlFor="login-email">E-mailadres</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <label htmlFor="login-password">Wachtwoord</label>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {errorMessage && <p role="alert">{errorMessage}</p>}
              <button
                type="submit"
                className="btn-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Bezig met inloggen..." : "Inloggen"}
              </button>
            </fieldset>
          </form>
          <p>
            Nog geen account? <Link to="/register">Registreren</Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default LoginPage;

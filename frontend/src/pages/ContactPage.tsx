import { useState, type FormEvent } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

type ContactValues = {
  name: string;
  email: string;
  message: string;
};

type ContactErrors = Partial<ContactValues>;

const emptyValues: ContactValues = {
  name: "",
  email: "",
  message: "",
};

function ContactPage() {
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [formStatus, setFormStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: ContactErrors = {};
    if (!values.name.trim()) {
      nextErrors.name = "Vul je naam in.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Vul een geldig e-mailadres in.";
    }
    if (!values.message.trim()) {
      nextErrors.message = "Vul een bericht in.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setFormStatus("Bedankt! Je bericht is verstuurd.");
      setValues(emptyValues);
    } else {
      setFormStatus("Controleer de gemarkeerde velden hierboven.");
    }
  }

  return (
    <>
      <Navbar page="contact" />
      <main>
        <section>
          <h1>Contact</h1>
          <p>
            Ben je recruiter, mede-student of gewoon nieuwsgierig naar een van
            mijn projecten? Neem gerust contact op, bijvoorbeeld voor een
            stageplek, een samenwerking, of als je vragen hebt over hoe ik iets
            heb aangepakt.
          </p>
          <form id="contact-form" noValidate onSubmit={handleSubmit}>
            <fieldset>
              <legend>Stuur een bericht</legend>
              <label htmlFor="naam">Naam</label>
              <input
                type="text"
                id="naam"
                name="naam"
                required
                aria-describedby="naam-error"
                value={values.name}
                onChange={(event) =>
                  setValues({ ...values, name: event.target.value })
                }
              />
              <span id="naam-error" className="error-message">
                {errors.name}
              </span>

              <label htmlFor="email">E-mailadres</label>
              <input
                type="email"
                id="email"
                name="email"
                required
                aria-describedby="email-error"
                value={values.email}
                onChange={(event) =>
                  setValues({ ...values, email: event.target.value })
                }
              />
              <span id="email-error" className="error-message">
                {errors.email}
              </span>

              <label htmlFor="bericht">Bericht</label>
              <textarea
                id="bericht"
                name="bericht"
                rows={1}
                required
                aria-describedby="bericht-error"
                value={values.message}
                onChange={(event) =>
                  setValues({ ...values, message: event.target.value })
                }
              />
              <span id="bericht-error" className="error-message">
                {errors.message}
              </span>
              <button type="submit" className="btn-submit">
                Versturen
              </button>
            </fieldset>
          </form>
          <p id="form-status" role="status" aria-live="polite">
            {formStatus}
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default ContactPage;

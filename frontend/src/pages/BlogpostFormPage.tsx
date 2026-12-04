import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  BlogpostsApiError,
  createBlogpost,
  getBlogpostById,
  updateBlogpost,
  type BlogpostInput,
} from "../api/blogpostsApi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

const emptyBlogpost: BlogpostInput = {
  titel: "",
  inhoud: "",
  publicatiedatum: "",
};

function BlogpostFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const isEditing = id !== undefined;
  const blogpostId = Number(id);
  const canEdit =
    user?.roles.includes("Editor") === true ||
    user?.roles.includes("Admin") === true;
  const [values, setValues] = useState<BlogpostInput>(emptyBlogpost);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [blogpostExists, setBlogpostExists] = useState(!isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    if (!id) {
      setIsLoading(false);
      setBlogpostExists(true);
      return () => {
        isActive = false;
        controller.abort();
      };
    }

    setIsLoading(true);
    setBlogpostExists(false);
    setErrorMessage("");

    if (!Number.isInteger(blogpostId) || blogpostId < 1) {
      setErrorMessage("Deze blogpost bestaat niet.");
      setIsLoading(false);
      return () => {
        isActive = false;
        controller.abort();
      };
    }

    async function loadBlogpost() {
      try {
        const blogpost = await getBlogpostById(
          blogpostId,
          controller.signal,
        );
        if (isActive) {
          setValues({
            titel: blogpost.titel,
            inhoud: blogpost.inhoud,
            publicatiedatum: blogpost.publicatiedatum.slice(0, 10),
          });
          setBlogpostExists(true);
        }
      } catch (error) {
        if (isActive && !controller.signal.aborted) {
          setErrorMessage(
            error instanceof BlogpostsApiError && error.status === 404
              ? "Deze blogpost bestaat niet."
              : error instanceof Error
                ? error.message
                : "Blogpost kon niet worden opgehaald.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadBlogpost();
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [id, blogpostId]);

  function updateField(field: keyof BlogpostInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (Object.values(values).some((value) => !value.trim())) {
      setErrorMessage("Vul alle verplichte velden in.");
      return;
    }

    if (!canEdit) {
      setErrorMessage("Alleen een Editor of Admin mag blogposts wijzigen.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing) {
        await updateBlogpost(blogpostId, values);
        navigate(`/blogposts/${blogpostId}`, {
          state: { successMessage: "Blogpost bijgewerkt." },
        });
      } else {
        const blogpost = await createBlogpost(values);
        navigate(`/blogposts/${blogpost.id}`, {
          state: { successMessage: "Blogpost toegevoegd." },
        });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Blogpost kon niet worden opgeslagen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Navbar page="blog" />
      <main>
        <section>
          <h1>{isEditing ? "Blogpost wijzigen" : "Blogpost toevoegen"}</h1>
          {authLoading ? (
            <p role="status">Aanmeldstatus controleren...</p>
          ) : !canEdit ? (
            <p role="alert">
              Je hebt een Editor- of Admin-rol nodig om blogposts te wijzigen.
            </p>
          ) : isEditing && isLoading ? (
            <p role="status">Blogpost laden...</p>
          ) : isEditing && !blogpostExists ? (
            <p role="alert">{errorMessage}</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <fieldset disabled={isSubmitting}>
                <legend>
                  {isEditing ? "Blogpostgegevens wijzigen" : "Nieuwe blogpost"}
                </legend>
                <label htmlFor="blogpost-title">Titel</label>
                <input
                  id="blogpost-title"
                  value={values.titel}
                  onChange={(event) => updateField("titel", event.target.value)}
                  required
                />

                <label htmlFor="blogpost-content">Inhoud</label>
                <textarea
                  id="blogpost-content"
                  rows={6}
                  value={values.inhoud}
                  onChange={(event) => updateField("inhoud", event.target.value)}
                  required
                />

                <label htmlFor="blogpost-date">Publicatiedatum</label>
                <input
                  id="blogpost-date"
                  type="date"
                  value={values.publicatiedatum}
                  onChange={(event) =>
                    updateField("publicatiedatum", event.target.value)
                  }
                  required
                />

                {errorMessage && <p role="alert">{errorMessage}</p>}
                <button type="submit" className="btn-submit">
                  {isSubmitting
                    ? "Bezig met opslaan..."
                    : isEditing
                      ? "Wijzigingen opslaan"
                      : "Blogpost toevoegen"}
                </button>
                <Link
                  className="manage-link"
                  to={isEditing ? `/blogposts/${blogpostId}` : "/blogposts"}
                >
                  Annuleren
                </Link>
              </fieldset>
            </form>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default BlogpostFormPage;

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  BlogpostsApiError,
  deleteBlogpost,
  getBlogpostById,
  type Blogpost,
} from "../api/blogpostsApi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function BlogpostDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const successMessage = (
    location.state as { successMessage?: string } | null
  )?.successMessage;
  const { user } = useAuth();
  const canEdit =
    user?.roles.includes("Editor") === true ||
    user?.roles.includes("Admin") === true;
  const canDelete = user?.roles.includes("Admin") === true;
  const [blogpost, setBlogpost] = useState<Blogpost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const blogpostId = Number(id);

    setBlogpost(null);
    setErrorMessage("");
    setIsLoading(true);

    if (!id || !Number.isInteger(blogpostId) || blogpostId < 1) {
      setErrorMessage("Deze blogpost bestaat niet.");
      setIsLoading(false);
      return () => controller.abort();
    }

    async function loadBlogpost() {
      try {
        const data = await getBlogpostById(blogpostId, controller.signal);
        if (!controller.signal.aborted) {
          setBlogpost(data);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (error instanceof BlogpostsApiError && error.status === 404) {
          setErrorMessage("Deze blogpost bestaat niet.");
        } else {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Blogpost kon niet worden opgehaald.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadBlogpost();
    return () => controller.abort();
  }, [id]);

  async function handleDelete() {
    if (
      !blogpost ||
      !window.confirm("Weet je zeker dat je deze blogpost wilt verwijderen?")
    ) {
      return;
    }

    setErrorMessage("");
    setIsDeleting(true);

    try {
      await deleteBlogpost(blogpost.id);
      navigate("/blogposts", {
        state: { successMessage: "Blogpost verwijderd." },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Blogpost kon niet worden verwijderd.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Navbar page="blog" />
      <main>
        <section>
          <h1>Blogpost</h1>
          {successMessage && <p role="status">{successMessage}</p>}
          {isLoading ? (
            <p role="status">Blogpost laden...</p>
          ) : errorMessage ? (
            <p role="alert">{errorMessage}</p>
          ) : blogpost ? (
            <article>
              <h2>{blogpost.titel}</h2>
              <p>ID: {blogpost.id}</p>
              <time dateTime={blogpost.publicatiedatum}>
                {new Date(blogpost.publicatiedatum).toLocaleDateString(
                  "nl-NL",
                  { day: "numeric", month: "long", year: "numeric" },
                )}
              </time>
              <p>{blogpost.inhoud}</p>
              {canEdit && (
                <Link
                  className="manage-link"
                  to={`/blogposts/${blogpost.id}/edit`}
                >
                  Blogpost wijzigen
                </Link>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="btn-submit"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                >
                  {isDeleting
                    ? "Bezig met verwijderen..."
                    : "Blogpost verwijderen"}
                </button>
              )}
              {errorMessage && <p role="alert">{errorMessage}</p>}
            </article>
          ) : null}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default BlogpostDetailPage;

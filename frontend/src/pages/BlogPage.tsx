import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { getBlogposts, type Blogpost } from "../api/blogpostsApi";
import { useAuth } from "../context/AuthContext";

function BlogPage() {
  const { user } = useAuth();
  const location = useLocation();
  const successMessage = (
    location.state as { successMessage?: string } | null
  )?.successMessage;
  const canEdit =
    user?.roles.includes("Editor") === true ||
    user?.roles.includes("Admin") === true;
  const [blogposts, setBlogposts] = useState<Blogpost[]>([]);
  const [hiddenPostIds, setHiddenPostIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadBlogposts() {
      try {
        const data = await getBlogposts();
        if (isActive) {
          setBlogposts(data);
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Blogposts konden niet worden opgehaald.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadBlogposts();

    return () => {
      isActive = false;
    };
  }, []);

  function togglePost(id: number) {
    setHiddenPostIds((current) =>
      current.includes(id)
        ? current.filter((postId) => postId !== id)
        : [...current, id],
    );
  }

  return (
    <>
      <Navbar page="blog" />
      <main>
        <section>
          <h1>Blog</h1>
          <p>Korte stukken over mijn projecten, ideeën en ervaringen.</p>
          {successMessage && <p role="status">{successMessage}</p>}
          {canEdit && (
            <Link className="manage-link" to="/blogposts/new">
              Blogpost toevoegen
            </Link>
          )}
        </section>
        <section>
          {isLoading ? (
            <p role="status">Blogposts laden...</p>
          ) : errorMessage ? (
            <p role="alert">{errorMessage}</p>
          ) : blogposts.length === 0 ? (
            <p>Er zijn nog geen blogposts.</p>
          ) : (
            blogposts.map((post) => {
              const isHidden = hiddenPostIds.includes(post.id);
              const publishedDate = new Date(post.publicatiedatum);

              return (
                <article key={post.id}>
                  <time dateTime={post.publicatiedatum}>
                    {publishedDate.toLocaleDateString("nl-NL", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  <h2>
                    <Link
                      className="detail-link"
                      to={`/blogposts/${post.id}`}
                    >
                      {post.titel}
                    </Link>
                  </h2>
                  <button
                    className="toggle-btn"
                    aria-expanded={!isHidden}
                    aria-controls={`post-${post.id}`}
                    onClick={() => togglePost(post.id)}
                  >
                    {isHidden ? "Lees meer" : "Verberg"}
                  </button>
                  <p id={`post-${post.id}`} hidden={isHidden}>
                    {post.inhoud}
                  </p>
                </article>
              );
            })
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default BlogPage;

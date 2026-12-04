import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { getProjects, type Project } from "../api/projectsApi";
import { useAuth } from "../context/AuthContext";

function ProjectsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const successMessage = (
    location.state as { successMessage?: string } | null
  )?.successMessage;
  const canEdit =
    user?.roles.includes("Editor") === true ||
    user?.roles.includes("Admin") === true;
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("alle");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadProjects() {
      try {
        const data = await getProjects();
        if (isActive) {
          setProjects(data);
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Projecten konden niet worden opgehaald.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProjects();

    return () => {
      isActive = false;
    };
  }, []);

  const categories = Array.from(
    new Set(projects.map((project) => project.categorie)),
  );
  const visibleProjects =
    selectedCategory === "alle"
      ? projects
      : projects.filter((project) => project.categorie === selectedCategory);

  return (
    <>
      <Navbar page="projects" />
      <main>
        <section id="projecten">
          <h1>Projecten</h1>
          {successMessage && <p role="status">{successMessage}</p>}
          {canEdit && (
            <Link className="manage-link" to="/projects/new">
              Project toevoegen
            </Link>
          )}
          <label htmlFor="category-filter">Filter op categorie</label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="alle">Alle categorieën</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {isLoading ? (
            <p role="status">Projecten laden...</p>
          ) : errorMessage ? (
            <p role="alert">{errorMessage}</p>
          ) : projects.length === 0 ? (
            <p>Er zijn nog geen projecten.</p>
          ) : visibleProjects.length === 0 ? (
            <p>Geen projecten in deze categorie.</p>
          ) : (
            visibleProjects.map((project) => (
              <article key={project.id}>
                <h2>
                  <Link className="detail-link" to={`/projects/${project.id}`}>
                    {project.titel}
                  </Link>
                </h2>
                <p>{project.beschrijving}</p>
              </article>
            ))
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default ProjectsPage;

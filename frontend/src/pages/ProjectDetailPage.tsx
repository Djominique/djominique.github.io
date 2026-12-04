import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  deleteProject,
  ProjectsApiError,
  getProjectById,
  type Project,
} from "../api/projectsApi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

function ProjectDetailPage() {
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
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const projectId = Number(id);

    setProject(null);
    setErrorMessage("");
    setIsLoading(true);

    if (!id || !Number.isInteger(projectId) || projectId < 1) {
      setErrorMessage("Dit project bestaat niet.");
      setIsLoading(false);
      return () => controller.abort();
    }

    async function loadProject() {
      try {
        const data = await getProjectById(projectId, controller.signal);
        if (!controller.signal.aborted) {
          setProject(data);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (error instanceof ProjectsApiError && error.status === 404) {
          setErrorMessage("Dit project bestaat niet.");
        } else {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Project kon niet worden opgehaald.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProject();
    return () => controller.abort();
  }, [id]);

  async function handleDelete() {
    if (!project || !window.confirm("Weet je zeker dat je dit project wilt verwijderen?")) {
      return;
    }

    setErrorMessage("");
    setIsDeleting(true);

    try {
      await deleteProject(project.id);
      navigate("/projects", {
        state: { successMessage: "Project verwijderd." },
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Project kon niet worden verwijderd.",
      );
      setIsDeleting(false);
    }
  }

  return (
    <>
      <Navbar page="projects" />
      <main>
        <section>
          <h1>Project</h1>
          {successMessage && <p role="status">{successMessage}</p>}
          {isLoading ? (
            <p role="status">Project laden...</p>
          ) : errorMessage ? (
            <p role="alert">{errorMessage}</p>
          ) : project ? (
            <article>
              <h2>{project.titel}</h2>
              <p>ID: {project.id}</p>
              <p>{project.beschrijving}</p>
              <p>Categorie: {project.categorie}</p>
              <p>
                GitHub:{" "}
                <a href={project.gitHubUrl}>{project.gitHubUrl}</a>
              </p>
              <p>
                Datum:{" "}
                <time dateTime={project.datum}>
                  {new Date(project.datum).toLocaleDateString("nl-NL")}
                </time>
              </p>
              {canEdit && (
                <Link
                  className="manage-link"
                  to={`/projects/${project.id}/edit`}
                >
                  Project wijzigen
                </Link>
              )}
              {canDelete && (
                <button
                  type="button"
                  className="btn-submit"
                  disabled={isDeleting}
                  onClick={() => void handleDelete()}
                >
                  {isDeleting ? "Bezig met verwijderen..." : "Project verwijderen"}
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

export default ProjectDetailPage;

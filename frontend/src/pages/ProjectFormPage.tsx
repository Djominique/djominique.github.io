import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  createProject,
  getProjectById,
  ProjectsApiError,
  updateProject,
  type ProjectInput,
} from "../api/projectsApi";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

const emptyProject: ProjectInput = {
  titel: "",
  beschrijving: "",
  categorie: "",
  gitHubUrl: "",
  datum: "",
};

function ProjectFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const isEditing = id !== undefined;
  const projectId = Number(id);
  const canEdit =
    user?.roles.includes("Editor") === true ||
    user?.roles.includes("Admin") === true;
  const [values, setValues] = useState<ProjectInput>(emptyProject);
  const [isLoading, setIsLoading] = useState(isEditing);
  const [projectExists, setProjectExists] = useState(!isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    if (!id) {
      setIsLoading(false);
      setProjectExists(true);
      return () => {
        isActive = false;
        controller.abort();
      };
    }

    setIsLoading(true);
    setProjectExists(false);
    setErrorMessage("");

    if (!Number.isInteger(projectId) || projectId < 1) {
      setErrorMessage("Dit project bestaat niet.");
      setIsLoading(false);
      return () => {
        isActive = false;
        controller.abort();
      };
    }

    async function loadProject() {
      try {
        const project = await getProjectById(projectId, controller.signal);
        if (isActive) {
          setValues({
            titel: project.titel,
            beschrijving: project.beschrijving,
            categorie: project.categorie,
            gitHubUrl: project.gitHubUrl,
            datum: project.datum.slice(0, 10),
          });
          setProjectExists(true);
        }
      } catch (error) {
        if (isActive && !controller.signal.aborted) {
          setErrorMessage(
            error instanceof ProjectsApiError && error.status === 404
              ? "Dit project bestaat niet."
              : error instanceof Error
                ? error.message
                : "Project kon niet worden opgehaald.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadProject();
    return () => {
      isActive = false;
      controller.abort();
    };
  }, [id, projectId]);

  function updateField(field: keyof ProjectInput, value: string) {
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
      setErrorMessage("Alleen een Editor of Admin mag projecten wijzigen.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing) {
        await updateProject(projectId, values);
        navigate(`/projects/${projectId}`, {
          state: { successMessage: "Project bijgewerkt." },
        });
      } else {
        const project = await createProject(values);
        navigate(`/projects/${project.id}`, {
          state: { successMessage: "Project toegevoegd." },
        });
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Project kon niet worden opgeslagen.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <Navbar page="projects" />
      <main>
        <section>
          <h1>{isEditing ? "Project wijzigen" : "Project toevoegen"}</h1>
          {authLoading ? (
            <p role="status">Aanmeldstatus controleren...</p>
          ) : !canEdit ? (
            <p role="alert">
              Je hebt een Editor- of Admin-rol nodig om projecten te wijzigen.
            </p>
          ) : isEditing && isLoading ? (
            <p role="status">Project laden...</p>
          ) : isEditing && !projectExists ? (
            <p role="alert">{errorMessage}</p>
          ) : (
            <form onSubmit={handleSubmit}>
              <fieldset disabled={isSubmitting}>
                <legend>
                  {isEditing ? "Projectgegevens wijzigen" : "Nieuw project"}
                </legend>
                <label htmlFor="project-title">Titel</label>
                <input
                  id="project-title"
                  value={values.titel}
                  onChange={(event) => updateField("titel", event.target.value)}
                  required
                />

                <label htmlFor="project-description">Beschrijving</label>
                <textarea
                  id="project-description"
                  rows={4}
                  value={values.beschrijving}
                  onChange={(event) =>
                    updateField("beschrijving", event.target.value)
                  }
                  required
                />

                <label htmlFor="project-category">Categorie</label>
                <input
                  id="project-category"
                  value={values.categorie}
                  onChange={(event) =>
                    updateField("categorie", event.target.value)
                  }
                  required
                />

                <label htmlFor="project-github">GitHubUrl</label>
                <input
                  id="project-github"
                  type="url"
                  value={values.gitHubUrl}
                  onChange={(event) =>
                    updateField("gitHubUrl", event.target.value)
                  }
                  required
                />

                <label htmlFor="project-date">Datum</label>
                <input
                  id="project-date"
                  type="date"
                  value={values.datum}
                  onChange={(event) => updateField("datum", event.target.value)}
                  required
                />

                {errorMessage && <p role="alert">{errorMessage}</p>}
                <button type="submit" className="btn-submit">
                  {isSubmitting
                    ? "Bezig met opslaan..."
                    : isEditing
                      ? "Wijzigingen opslaan"
                      : "Project toevoegen"}
                </button>
                <Link
                  className="manage-link"
                  to={isEditing ? `/projects/${projectId}` : "/projects"}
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

export default ProjectFormPage;

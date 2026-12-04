export interface Project {
  id: number;
  titel: string;
  beschrijving: string;
  categorie: string;
  gitHubUrl: string;
  datum: string;
}

export interface ProjectInput {
  titel: string;
  beschrijving: string;
  categorie: string;
  gitHubUrl: string;
  datum: string;
}

export class ProjectsApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ProjectsApiError";
  }
}

function getWriteErrorMessage(status: number, action: string): string {
  if (status === 400) {
    return "Ongeldige invoer. Controleer de verplichte velden en GitHub-URL.";
  }
  if (status === 401) {
    return "Je bent niet ingelogd. Log opnieuw in.";
  }
  if (status === 403) {
    return `Je hebt geen rechten om dit project te ${action}.`;
  }
  if (status === 404) {
    return "Dit project bestaat niet meer.";
  }

  return `Project ${action} mislukt (HTTP ${status}).`;
}

async function getProjectsResponse(
  path: string,
  signal?: AbortSignal,
): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(path, { signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw error;
    }

    throw new Error(
      "De projecten-API is niet bereikbaar. Controleer of de backend draait.",
    );
  }

  if (!response.ok) {
    throw new ProjectsApiError(
      `Projecten ophalen mislukt (HTTP ${response.status}).`,
      response.status,
    );
  }

  return response;
}

async function sendProjectWriteRequest(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  project?: ProjectInput,
): Promise<Response> {
  const options: RequestInit = {
    method,
    credentials: "include",
  };

  if (project) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(project);
  }

  let response: Response;

  try {
    response = await fetch(path, options);
  } catch {
    throw new Error(
      "De projecten-API is niet bereikbaar. Controleer of de backend draait.",
    );
  }

  if (!response.ok) {
    const action = method === "POST"
      ? "toevoegen"
      : method === "PUT"
        ? "wijzigen"
        : "verwijderen";
    throw new ProjectsApiError(
      getWriteErrorMessage(response.status, action),
      response.status,
    );
  }

  return response;
}

export async function getProjects(): Promise<Project[]> {
  const response = await getProjectsResponse("/api/Projects");
  const projects: Project[] = await response.json();
  return projects;
}

export async function getProjectById(
  id: number,
  signal?: AbortSignal,
): Promise<Project> {
  const response = await getProjectsResponse(`/api/Projects/${id}`, signal);
  const project: Project = await response.json();
  return project;
}

export async function createProject(project: ProjectInput): Promise<Project> {
  const response = await sendProjectWriteRequest(
    "/api/Projects",
    "POST",
    project,
  );
  const createdProject: Project = await response.json();
  return createdProject;
}

export async function updateProject(
  id: number,
  project: ProjectInput,
): Promise<void> {
  await sendProjectWriteRequest(`/api/Projects/${id}`, "PUT", project);
}

export async function deleteProject(id: number): Promise<void> {
  await sendProjectWriteRequest(`/api/Projects/${id}`, "DELETE");
}

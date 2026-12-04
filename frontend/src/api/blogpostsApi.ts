export interface Blogpost {
  id: number;
  titel: string;
  inhoud: string;
  publicatiedatum: string;
}

export interface BlogpostInput {
  titel: string;
  inhoud: string;
  publicatiedatum: string;
}

export class BlogpostsApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "BlogpostsApiError";
  }
}

function getWriteErrorMessage(status: number, action: string): string {
  if (status === 400) {
    return "Ongeldige invoer. Controleer of alle verplichte velden zijn ingevuld.";
  }
  if (status === 401) {
    return "Je bent niet ingelogd. Log opnieuw in.";
  }
  if (status === 403) {
    return `Je hebt geen rechten om deze blogpost te ${action}.`;
  }
  if (status === 404) {
    return "Deze blogpost bestaat niet meer.";
  }

  return `Blogpost ${action} mislukt (HTTP ${status}).`;
}

async function getBlogpostsResponse(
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
      "De blogpost-API is niet bereikbaar. Controleer of de backend draait.",
    );
  }

  if (!response.ok) {
    throw new BlogpostsApiError(
      `Blogposts ophalen mislukt (HTTP ${response.status}).`,
      response.status,
    );
  }

  return response;
}

async function sendBlogpostWriteRequest(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  blogpost?: BlogpostInput,
): Promise<Response> {
  const options: RequestInit = {
    method,
    credentials: "include",
  };

  if (blogpost) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(blogpost);
  }

  let response: Response;

  try {
    response = await fetch(path, options);
  } catch {
    throw new Error(
      "De blogpost-API is niet bereikbaar. Controleer of de backend draait.",
    );
  }

  if (!response.ok) {
    const action = method === "POST"
      ? "toevoegen"
      : method === "PUT"
        ? "wijzigen"
        : "verwijderen";
    throw new BlogpostsApiError(
      getWriteErrorMessage(response.status, action),
      response.status,
    );
  }

  return response;
}

export async function getBlogposts(): Promise<Blogpost[]> {
  const response = await getBlogpostsResponse("/api/Blogposts");
  const blogposts: Blogpost[] = await response.json();
  return blogposts;
}

export async function getBlogpostById(
  id: number,
  signal?: AbortSignal,
): Promise<Blogpost> {
  const response = await getBlogpostsResponse(`/api/Blogposts/${id}`, signal);
  const blogpost: Blogpost = await response.json();
  return blogpost;
}

export async function createBlogpost(
  blogpost: BlogpostInput,
): Promise<Blogpost> {
  const response = await sendBlogpostWriteRequest(
    "/api/Blogposts",
    "POST",
    blogpost,
  );
  const createdBlogpost: Blogpost = await response.json();
  return createdBlogpost;
}

export async function updateBlogpost(
  id: number,
  blogpost: BlogpostInput,
): Promise<void> {
  await sendBlogpostWriteRequest(
    `/api/Blogposts/${id}`,
    "PUT",
    blogpost,
  );
}

export async function deleteBlogpost(id: number): Promise<void> {
  await sendBlogpostWriteRequest(`/api/Blogposts/${id}`, "DELETE");
}

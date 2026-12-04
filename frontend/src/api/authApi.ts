export interface AuthUser {
  email: string;
  roles: string[];
}

async function sendRequest(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  try {
    return await fetch(path, {
      ...options,
      credentials: "include",
    });
  } catch {
    throw new Error(
      "De API is niet bereikbaar. Controleer of de backend draait.",
    );
  }
}

function getRequestError(response: Response, action: string): Error {
  if (response.status === 401) {
    return new Error("E-mailadres of wachtwoord is onjuist.");
  }

  if (response.status === 400) {
    if (action === "Registreren") {
      return new Error(
        "Registreren mislukt. Controleer of het e-mailadres nog niet bestaat en het wachtwoord aan de eisen voldoet.",
      );
    }

    return new Error(
      `${action} mislukt. Controleer het e-mailadres en wachtwoord.`,
    );
  }

  return new Error(`${action} mislukt (HTTP ${response.status}).`);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await sendRequest("/auth/me");

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Gebruikersstatus ophalen mislukt (HTTP ${response.status}).`,
    );
  }

  const user: AuthUser = await response.json();
  return user;
}

export async function register(email: string, password: string): Promise<void> {
  const response = await sendRequest("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw getRequestError(response, "Registreren");
  }
}

export async function login(email: string, password: string): Promise<void> {
  const response = await sendRequest("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw getRequestError(response, "Inloggen");
  }
}

export async function logout(): Promise<void> {
  const response = await sendRequest("/auth/logout", {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`Uitloggen mislukt (HTTP ${response.status}).`);
  }
}

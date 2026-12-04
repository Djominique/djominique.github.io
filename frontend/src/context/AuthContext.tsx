import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentUser,
  logout as logoutRequest,
  type AuthUser,
} from "../api/authApi";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  errorMessage: string;
  refreshUser: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Er is een onverwachte fout opgetreden.";
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function checkUser() {
      try {
        const currentUser = await getCurrentUser();
        if (isActive) {
          setUser(currentUser);
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void checkUser();

    return () => {
      isActive = false;
    };
  }, []);

  async function refreshUser(): Promise<AuthUser | null> {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      setErrorMessage(getErrorMessage(error));
      throw error;
    } finally {
      setIsLoading(false);
    }
  }

  async function logout(): Promise<void> {
    setErrorMessage("");

    try {
      await logoutRequest();
      setUser(null);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, errorMessage, refreshUser, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth moet binnen AuthProvider worden gebruikt.");
  }

  return context;
}

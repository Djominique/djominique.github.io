import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type PageName = "home" | "projects" | "blog" | "contact" | "auth";

type NavbarProps = {
  page: PageName;
};

const pageLinks: Record<PageName, { label: string; path: string }[]> = {
  home: [
    { label: "Projecten", path: "/projects" },
    { label: "Blog", path: "/blogposts" },
    { label: "Contact", path: "/contact" },
  ],
  projects: [
    { label: "Home", path: "/" },
    { label: "Blog", path: "/blogposts" },
    { label: "Contact", path: "/contact" },
  ],
  blog: [
    { label: "Home", path: "/" },
    { label: "Projecten", path: "/projects" },
    { label: "Contact", path: "/contact" },
  ],
  contact: [
    { label: "Home", path: "/" },
    { label: "Projecten", path: "/projects" },
    { label: "Blog", path: "/blogposts" },
  ],
  auth: [
    { label: "Home", path: "/" },
    { label: "Projecten", path: "/projects" },
    { label: "Blog", path: "/blogposts" },
    { label: "Contact", path: "/contact" },
  ],
};

function Navbar({ page }: NavbarProps) {
  const { user, isLoading, errorMessage, logout } = useAuth();

  return (
    <header>
      {pageLinks[page].map((link) => (
        <Link className="nav-link" key={link.path} to={link.path}>
          {link.label}
        </Link>
      ))}
      {isLoading ? (
        <span className="nav-auth-status">Aanmeldstatus laden...</span>
      ) : user ? (
        <>
          <span className="nav-auth-status">
            {user.email} ({user.roles.join(", ")})
          </span>
          <button type="button" onClick={() => void logout()}>
            Uitloggen
          </button>
        </>
      ) : (
        <>
          <Link className="nav-link" to="/login">
            Inloggen
          </Link>
          <Link className="nav-link" to="/register">
            Registreren
          </Link>
        </>
      )}
      {errorMessage && (
        <span className="nav-auth-error" role="alert">
          {errorMessage}
        </span>
      )}
    </header>
  );
}

export default Navbar;

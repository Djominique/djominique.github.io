import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import BlogPage from "./pages/BlogPage";
import BlogpostDetailPage from "./pages/BlogpostDetailPage";
import ContactPage from "./pages/ContactPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import BlogpostFormPage from "./pages/BlogpostFormPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";
import ProjectFormPage from "./pages/ProjectFormPage";
import ProjectsPage from "./pages/ProjectsPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    const pageTitles: Record<string, string> = {
      "/": "whoami",
      "/projects": "Projecten",
      "/projecten": "Projecten",
      "/blogposts": "Blog",
      "/blog": "Blog",
      "/contact": "Contact",
      "/login": "Inloggen",
      "/register": "Registreren",
      "/projects/new": "Project toevoegen",
      "/blogposts/new": "Blogpost toevoegen",
    };

    document.title =
      pageTitles[pathname] ??
      (pathname.startsWith("/projects/")
        ? "Projectdetails"
        : pathname.startsWith("/blogposts/")
          ? "Blogdetails"
          : pathname === "/"
            ? "whoami"
            : "Pagina niet gevonden");
  }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route
        path="/projects/new"
        element={<ProjectFormPage key={pathname} />}
      />
      <Route
        path="/projects/:id/edit"
        element={<ProjectFormPage key={pathname} />}
      />
      <Route
        path="/projects/:id"
        element={<ProjectDetailPage key={pathname} />}
      />
      <Route path="/blogposts" element={<BlogPage />} />
      <Route
        path="/blogposts/new"
        element={<BlogpostFormPage key={pathname} />}
      />
      <Route
        path="/blogposts/:id/edit"
        element={<BlogpostFormPage key={pathname} />}
      />
      <Route
        path="/blogposts/:id"
        element={<BlogpostDetailPage key={pathname} />}
      />
      <Route path="/projecten" element={<ProjectsPage />} />
      <Route path="/blog" element={<BlogPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;

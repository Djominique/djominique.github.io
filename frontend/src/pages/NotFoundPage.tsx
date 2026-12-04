import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

function NotFoundPage() {
  return (
    <>
      <Navbar page="home" />
      <main>
        <section>
          <h1>Pagina niet gevonden</h1>
          <p>De pagina die je zoekt bestaat niet.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default NotFoundPage;

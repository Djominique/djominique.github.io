import { useEffect, useState } from "react";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

function HomePage() {
  const [weatherStatus, setWeatherStatus] = useState("");

  useEffect(() => {
    let active = true;

    function showWeather() {
      setWeatherStatus("Locatie ophalen...");

      if (!navigator.geolocation) {
        setWeatherStatus("Locatie wordt niet ondersteund door je browser.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (!active) {
            return;
          }

          setWeatherStatus("Weer ophalen...");

          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`,
            );

            if (!response.ok) {
              throw new Error("API niet bereikbaar");
            }

            const data: {
              current_weather: { temperature: number };
            } = await response.json();

            if (active) {
              setWeatherStatus(
                `${data.current_weather.temperature}°C bij jou in de buurt`,
              );
            }
          } catch {
            if (active) {
              setWeatherStatus("Weer kon niet worden geladen.");
            }
          }
        },
        () => {
          if (active) {
            setWeatherStatus(
              "Geen toestemming voor locatie — weer kan niet worden getoond.",
            );
          }
        },
      );
    }

    showWeather();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Navbar page="home" />
      <section>
        <h1>Who Am I? – Mijn Portfolio</h1>
      </section>
      <main className="about-layout">
        <aside className="profile-card">
          <h2>Basis</h2>
          <p>Den Haag, Nederland</p>
          <h2>Rollen</h2>
          <p>Student</p>
          <h2>Focus</h2>
          <p>Java, html, css</p>
          <h2>Werkwijze</h2>
          <p>Onderzoeken · ontwerpen · bouwen · testen</p>
          <h2>Weer</h2>
          <p>{weatherStatus}</p>
        </aside>
        <section className="article-list">
          <article>
            <h2>Wie ben ik?</h2>
            <p>
              Ik ben Dominique, 20 jaar oud, en woon in Den Haag. Ik studeer
              multilayer webapplication, met een focus op HTML, CSS en
              javascript. Naast mijn studie werk ik parttime, wat me leert om
              structuur aan te brengen en met deadlines om te gaan.
            </p>
          </article>
          <article>
            <h2>Waar ik mee bezig ben</h2>
            <p>
              Op dit moment werk ik aan projecten zoals mijn portfolio en
              databases, waarin ik me verdiep in verschillende programmeertalen
              en UML. Ik vind het vooral leuk om te werken aan mijn portfolio
              en mijn creativiteit te uiten in de vorm van een website. Ik ben
              altijd op zoek naar nieuwe uitdagingen en manieren om mijn
              vaardigheden te verbeteren.
            </p>
          </article>
          <article>
            <h2>Buiten het programmeren</h2>
            <p>
              Ik vind het leuk om te gamen, tijd door te brengen met vrienden,
              en naar de sportschool te gaan.
            </p>
          </article>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default HomePage;

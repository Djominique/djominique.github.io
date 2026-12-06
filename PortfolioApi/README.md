# Portfolio API – WPFW

Dit project is mijn portfolio voor het vak Webprogrammeren Frameworks (WPFW) aan De Haagse Hogeschool.

Het portfolio bestaat uit een React-frontend, een ASP.NET Core Web API en een SQL Server-database. Bezoekers kunnen projecten en blogposts bekijken. Gebruikers met de juiste rechten kunnen projecten en blogposts toevoegen, wijzigen en verwijderen.

**Naam:** Dominique Roosen  
**Studentnummer:** 25082000  
**Repository:** https://github.com/Djominique/djominique.github.io  
**Branch:** `feature/opdracht-6-docker-azure`

## 1. Beschrijving

De backend is gebouwd met ASP.NET Core Web API en maakt gebruik van Controllers, Services, Entity Framework Core en SQL Server.

De frontend is gebouwd met React, TypeScript en Vite.

De applicatie ondersteunt:
- Publieke overzichten en detailpagina's voor projecten en blogposts.
- Registratie van nieuwe gebruikers met de rol Gast.
- Inloggen en uitloggen.
- CRUD-functionaliteit voor projecten en blogposts.
- Authenticatie en autorisatie op basis van gebruikersrollen.
- Automatische backendtests en een frontendbuild.

### Gebruikte technologieën

| Onderdeel | Technologie |
|---|---|
| Frontend | React 19, TypeScript en Vite |
| Backend | C# en .NET 10 |
| Backend-framework | ASP.NET Core Web API |
| Database | Microsoft SQL Server |
| ORM | Entity Framework Core |
| Authenticatie | ASP.NET Core Identity |
| Backendtests | xUnit en WebApplicationFactory |
| Versiebeheer | Git en GitHub |

## 2. Projectstructuur

De belangrijkste mappen zijn:

```text
djominique.github.io/
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   └── package.json
│
├── PortfolioApi/
│   ├── Controllers/
│   ├── Services/
│   ├── Models/
│   ├── DTOs/
│   ├── Data/
│   └── Program.cs
│
└── PortfolioApi.Tests/
```

De backend is verdeeld in verschillende onderdelen:

- **Controllers:** ontvangen HTTP-verzoeken en bepalen welke actie moet worden uitgevoerd.
- **Services:** bevatten de logica voor projecten en blogposts.
- **Models:** beschrijven de database-entiteiten.
- **DTOs:** bepalen welke gegevens de API ontvangt en teruggeeft.
- **Data:** bevat de DbContext, migraties en DbSeeder.
- **PortfolioApi.Tests:** bevat de automatische backendtests.

De React-frontend gebruikt pagina's, componenten en aparte bestanden voor de API-communicatie.

## 3. Benodigdheden

Om de applicatie lokaal te draaien, zijn de volgende programma's nodig:

- .NET 10 SDK
- Node.js en npm (Node.js 22 aanbevolen)
- Microsoft SQL Server, bijvoorbeeld SQL Server Express
- SQL Server Management Studio (optioneel)
- Git
- Visual Studio Code of een andere code-editor

Controleer of .NET en Node.js geïnstalleerd zijn:

```powershell
dotnet --version
node --version
npm --version
```

## 4. Repository downloaden

Clone de repository:

```powershell
git clone https://github.com/Djominique/djominique.github.io.git
cd djominique.github.io
```

Schakel over naar de branch waarop deze uitwerking staat:

```powershell
git switch feature/opdracht-6-docker-azure
```

## 5. Database instellen

De applicatie gebruikt twee databases:

| Database | Doel |
|---|---|
| `PortfolioDb` | Normale opslag van projecten, blogposts en gebruikers |
| `PortfolioTestDb` | Aparte database voor integratietests |

De testdatabase staat los van de normale database. Hierdoor kunnen tests gegevens wijzigen en verwijderen zonder de normale portfolio-gegevens te beïnvloeden.

### 5.1 SQL Server starten

Zorg ervoor dat SQL Server is geïnstalleerd en dat de SQL Server-service draait.

Gebruik bijvoorbeeld SQL Server Express.

Bij mijn eigen lokale configuratie is de servernaam:

```text
DESKTOP-UC9ROU3\SQLEXPRESS
```

Op een andere computer moet deze servernaam worden vervangen door de naam van de eigen SQL Server-instantie.

### 5.2 Databaseverbinding instellen

De normale connectionstring wordt ingesteld via:

```text
ConnectionStrings:DefaultConnection
```

In `PortfolioApi/appsettings.json` staat mijn lokale configuratie:

```text
Server=DESKTOP-UC9ROU3\SQLEXPRESS;Database=PortfolioDb;Trusted_Connection=True;TrustServerCertificate=True
```

Voor een andere lokale SQL Server-installatie kan de connectionstring bijvoorbeeld worden ingesteld via .NET User Secrets.

Open een terminal in `PortfolioApi`:

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost\SQLEXPRESS;Database=PortfolioDb;Trusted_Connection=True;TrustServerCertificate=True"
```

Vervang `localhost\SQLEXPRESS` als je SQL Server een andere naam heeft.

### 5.3 Database en migraties

De database gebruikt Entity Framework Core-migraties.

Bij het starten van de API worden bestaande migraties automatisch uitgevoerd via `Database.MigrateAsync()`.

Hiervoor moet SQL Server bereikbaar zijn en moet de gebruikte databasegebruiker voldoende rechten hebben.

Migraties kunnen ook handmatig worden uitgevoerd:

```powershell
dotnet ef database update
```

Voer dit commando uit vanuit de map `PortfolioApi`, met de EF Core-tools geïnstalleerd.

## 6. Gebruikersrollen en testaccounts

De API gebruikt ASP.NET Core Identity voor registratie, inloggen en gebruikersrollen.

Er zijn drie rollen:

| Rol | Projecten en blogposts bekijken | Toevoegen | Wijzigen | Verwijderen |
|---|---|---|---|---|
| Gast | Ja | Nee | Nee | Nee |
| Editor | Ja | Ja | Ja | Nee |
| Admin | Ja | Ja | Ja | Ja |

De rollen worden bij het starten van de API aangemaakt door `DbSeeder.cs` als ze nog niet bestaan.

### 6.1 Gast registreren

Nieuwe gebruikers kunnen zich via de registratiepagina aanmelden:

```text
http://localhost:5173/register
```

Een nieuw account krijgt automatisch de rol **Gast**.

Publieke registratie kan niet worden gebruikt om jezelf de rol Editor of Admin te geven.

### 6.2 Admin en Editor instellen

De DbSeeder kan automatisch een Admin-account en een Editor-account aanmaken.

De e-mailadressen zijn:

| Rol | E-mailadres |
|---|---|
| Admin | `admin@portfolio.test` |
| Editor | `editor@portfolio.test` |

De wachtwoorden worden niet in de broncode opgeslagen. Voor lokale ontwikkeling worden hiervoor .NET User Secrets gebruikt.

Open een terminal in `PortfolioApi` en voer uit:

```powershell
dotnet user-secrets set "SeedUsers:AdminPassword" "KiesHierEenSterkAdminWachtwoord!123"
dotnet user-secrets set "SeedUsers:EditorPassword" "KiesHierEenSterkEditorWachtwoord!123"
```

Vervang de voorbeeldwachtwoorden door eigen sterke wachtwoorden.

De Admin-gebruiker moet bij de eerste keer opstarten kunnen worden aangemaakt. Daarom is het belangrijk om het Admin-wachtwoord in te stellen voordat je de API voor het eerst start.

Als de accounts al bestaan, verandert de DbSeeder hun wachtwoorden niet automatisch.

## 7. Backend starten met dotnet run

Open een terminal in de hoofdmap van de repository en voer uit:

```powershell
cd PortfolioApi
dotnet restore
dotnet run --launch-profile http
```

De API draait dan op:

```text
http://localhost:5140
```

Swagger is tijdens lokale ontwikkeling beschikbaar via:

```text
http://localhost:5140/swagger
```

In Swagger kun je de verschillende endpoints bekijken en testen.

Laat de terminal openstaan zolang je de backend wilt gebruiken.

## 8. Frontend starten met npm run dev

Open een tweede terminal in de hoofdmap van de repository.

Voer uit:

```powershell
cd frontend
npm install
npm run dev
```

De frontend is vervolgens normaal gesproken bereikbaar via:

```text
http://localhost:5173
```

De exacte URL wordt in de Vite-terminal weergegeven.

De API moet ook draaien, anders kan React geen gegevens uit de database ophalen.

## 9. Lokale koppeling tussen React en de API

Tijdens het ontwikkelen draait de frontend op poort 5173 en de backend op poort 5140.

In `frontend/vite.config.ts` staat een proxy ingesteld:

```typescript
const apiTarget = "http://localhost:5140";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": apiTarget,
      "/auth": apiTarget,
    },
  },
});
```

Hierdoor worden verzoeken vanuit React automatisch doorgestuurd naar de backend.

Bijvoorbeeld:

1. De gebruiker opent de projectenpagina.
2. React verstuurt een GET-verzoek naar `/api/Projects`.
3. De Vite-proxy stuurt dit door naar `http://localhost:5140/api/Projects`.
4. De ASP.NET Core Controller ontvangt het verzoek.
5. De Service haalt via Entity Framework Core de projecten uit SQL Server op.
6. De API stuurt de gegevens terug als JSON.
7. React toont de projecten op de pagina.

Bij POST-, PUT- en DELETE-verzoeken werkt dit op dezelfde manier, maar wordt er ook iets gewijzigd in de database.

Voor beveiligde verzoeken verstuurt de frontend de aanmeldcookies met `credentials: "include"`.

ASP.NET Core Identity herkent de gebruiker. De API controleert vervolgens of de gebruiker voldoende rechten heeft voor de gevraagde actie.

## 10. API-endpoints

### Projecten

| Methode | Endpoint | Doel |
|---|---|---|
| GET | `/api/Projects` | Alle projecten ophalen |
| GET | `/api/Projects/{id}` | Eén project ophalen |
| POST | `/api/Projects` | Project toevoegen |
| PUT | `/api/Projects/{id}` | Project wijzigen |
| DELETE | `/api/Projects/{id}` | Project verwijderen |

### Blogposts

| Methode | Endpoint | Doel |
|---|---|---|
| GET | `/api/Blogposts` | Alle blogposts ophalen |
| GET | `/api/Blogposts/{id}` | Eén blogpost ophalen |
| POST | `/api/Blogposts` | Blogpost toevoegen |
| PUT | `/api/Blogposts/{id}` | Blogpost wijzigen |
| DELETE | `/api/Blogposts/{id}` | Blogpost verwijderen |

### Authenticatie

| Methode | Endpoint | Doel |
|---|---|---|
| POST | `/auth/register` | Nieuwe Gast registreren |
| POST | `/auth/login` | Inloggen |
| GET | `/auth/me` | Ingelogde gebruiker ophalen |
| POST | `/auth/logout` | Uitloggen |

## 11. Authenticatie en autorisatie

De backend gebruikt ASP.NET Core Identity.

Tijdens het inloggen wordt een authenticatiecookie aangemaakt. Bij volgende verzoeken kan de API hiermee herkennen welke gebruiker is ingelogd.

De rechten worden gecontroleerd met twee autorisatiepolicies:

**CanEditPortfolio**

Deze policy staat POST- en PUT-verzoeken toe voor Editor en Admin.

**CanDeletePortfolio**

Deze policy staat DELETE-verzoeken alleen toe voor Admin.

GET-verzoeken voor projecten en blogposts zijn openbaar.

### HTTP 401 en HTTP 403

De API maakt onderscheid tussen twee situaties:

- **401 Unauthorized:** de gebruiker is niet ingelogd.
- **403 Forbidden:** de gebruiker is wel ingelogd, maar heeft onvoldoende rechten.

Een Gast kan bijvoorbeeld geen project toevoegen. Een Editor kan wel een project toevoegen, maar niet verwijderen.

## 12. Validatie en foutafhandeling

De backend gebruikt DTOs om inkomende gegevens te controleren.

Verplichte velden kunnen worden gecontroleerd met `[Required]`. URL-velden kunnen worden gecontroleerd met `[Url]`.

De frontend toont meldingen wanneer een verzoek mislukt.

De belangrijkste HTTP-statuscodes zijn:

| Statuscode | Betekenis |
|---|---|
| 200 OK | Verzoek geslaagd |
| 201 Created | Nieuw object aangemaakt |
| 204 No Content | Wijziging of verwijdering geslaagd |
| 400 Bad Request | Ongeldige invoer |
| 401 Unauthorized | Niet ingelogd |
| 403 Forbidden | Onvoldoende rechten |
| 404 Not Found | Gegevens bestaan niet |

## 13. Frontendbuild uitvoeren

Voor WPFW Opdracht 5 moet worden aangetoond dat de React-frontend zonder buildfouten kan worden gebouwd.

Open een terminal in de map `frontend`.

Voer uit:

```powershell
npm run build
```

Dit commando voert twee controles uit:

1. TypeScript controleert de code met `tsc --noEmit`.
2. Vite bouwt de frontend met `vite build`.

Wanneer het commando succesvol wordt uitgevoerd, worden de productiegeschikte frontendbestanden aangemaakt in de map `dist`.

De terminaluitvoer van deze build wordt opgenomen in het bewijsdocument voor opdracht 5.

## 14. Backendtests uitvoeren

De automatische backendtests staan in `PortfolioApi.Tests`.

Hiervoor worden xUnit en `WebApplicationFactory` gebruikt.

De tests gebruiken een aparte SQL Server-database:

```text
PortfolioTestDb
```

### 14.1 Testdatabase instellen

De tests gebruiken standaard de lokale testverbinding die in `CustomWebApplicationFactory.cs` is ingesteld.

Deze verwijst naar mijn lokale SQL Server-instantie.

Op een andere computer kan de testverbinding worden ingesteld met de omgevingsvariabele `PORTFOLIO_TEST_CONNECTION`.

Bijvoorbeeld in PowerShell:

```powershell
$env:PORTFOLIO_TEST_CONNECTION = "Server=localhost\SQLEXPRESS;Database=PortfolioTestDb;Trusted_Connection=True;TrustServerCertificate=True"
```

De gebruikte database moet `PortfolioTestDb` heten. De testconfiguratie controleert dit om te voorkomen dat tests per ongeluk de normale database gebruiken.

Zorg ervoor dat SQL Server draait en dat de gebruikte gebruiker voldoende rechten heeft om de database en tabellen aan te maken of bij te werken.

### 14.2 Tests uitvoeren

Open een terminal in de hoofdmap van de repository:

```powershell
dotnet test PortfolioApi.Tests/PortfolioApi.Tests.csproj
```

De tests starten een testversie van de API en sturen HTTP-verzoeken naar de endpoints.

### 14.3 Wat wordt getest?

De bestaande backendtests controleren onder andere:

- CRUD-routes voor projecten en blogposts.
- Registratie met de rol Gast.
- Inloggen met geldige en ongeldige gegevens.
- Openbare GET-verzoeken.
- HTTP 401 bij niet-ingelogde schrijfacties.
- HTTP 403 bij onvoldoende gebruikersrechten.
- Rechten van Editor en Admin.
- HTTP 404 bij onbekende ID's.
- HTTP 400 bij ongeldige invoer.
- Opslaan, wijzigen en verwijderen van gegevens.

De tests zijn opgebouwd volgens Arrange, Act en Assert.

De daadwerkelijke uitvoer van `dotnet test` wordt opgenomen in het bewijsdocument voor opdracht 5.

## 15. Veelvoorkomende problemen

### React kan geen gegevens ophalen

Controleer of de API draait op `http://localhost:5140` en of de Vite-proxy correct is ingesteld.

### De databaseverbinding werkt niet

Controleer of SQL Server draait en of de servernaam in de connectionstring klopt.

### De Admin- of Editor-gebruiker kan niet worden aangemaakt

Controleer of de wachtwoorden via .NET User Secrets zijn ingesteld en voldoen aan de wachtwoordeisen van ASP.NET Core Identity.

### De API geeft HTTP 401

Controleer of de gebruiker is ingelogd en een geldige aanmeldsessie heeft.

### De API geeft HTTP 403

Controleer of de gebruiker de juiste rol heeft voor de gevraagde actie.

### De backendtests mislukken

Controleer of SQL Server beschikbaar is en of de verbinding naar `PortfolioTestDb` verwijst.

## 16. Testbewijs voor WPFW Opdracht 5

Voor de opdracht worden de volgende onderdelen aangetoond in een apart PDF-document:

- Publieke projecten- en blogpostlijsten en detailpagina's.
- Een onbekend ID, lege lijst of foutmelding.
- Registratie, inloggen, herladen en uitloggen.
- HTTP 401 zonder login en HTTP 403 als Gast.
- POST, PUT en DELETE vanuit React voor projecten en blogposts.
- Geslaagde schrijfacties als Editor en Admin.
- Een eenvoudig schema van de samenwerking tussen React, API en database.
- De uitvoer van `npm run build`.
- De uitvoer van `dotnet test`.

## 17. Repository

De broncode staat op GitHub:

https://github.com/Djominique/djominique.github.io

De uitwerking van deze opdracht staat op de branch:

`feature/opdracht-6-docker-azure`

## Docker Compose

Naast de normale lokale ontwikkelomgeving kan de applicatie met Docker Compose worden gestart.

Maak in de hoofdmap een `.env`-bestand aan op basis van `.env.example` en vervang de voorbeeldwaarden door sterke wachtwoorden.

Start de drie containers met:

```bash
docker compose up --build -d
```

Hiermee worden de frontend, API en SQL Server gestart. De frontend is bereikbaar via `http://localhost:8081`.

De API gebruikt Entity Framework Core om bij het opstarten de benodigde databasemigraties uit te voeren. Daarna worden de rollen Gast, Editor en Admin beschikbaar gemaakt en kunnen de ingestelde Admin- en Editor-testgebruikers worden aangemaakt.

Controleren of alle containers draaien:

```bash
docker compose ps
```

Containers stoppen zonder het databasevolume te verwijderen:

```bash
docker compose down
```

De databasegegevens blijven behouden in het Docker-volume `portfolio_db_data`. Gebruik geen `docker compose down -v` wanneer deze gegevens bewaard moeten blijven.

## Opnieuw publiceren naar Azure

De applicatie wordt automatisch gepubliceerd met GitHub Actions.

De workflow staat in `.github/workflows/deploy.yml`.

Voor een nieuwe publicatie:

1. Pas de code aan in VS Code.
2. Controleer of de wijzigingen werken.
3. Commit de wijzigingen.
4. Push naar de branch `feature/opdracht-6-docker-azure`.
5. Controleer onder GitHub Actions of de workflow succesvol is uitgevoerd.

De workflow voert backendtests uit, bouwt de frontend en Dockerimages, publiceert de images naar Azure Container Registry en werkt de Azure Container Apps bij.

Azure-instellingen en wachtwoorden worden via beveiligde configuratie en GitHub Actions-variabelen of -geheimen beschikbaar gemaakt.

De Azure SQL-database staat los van de containers. Hierdoor blijven projecten, blogposts en gebruikers behouden bij een nieuwe deployment.
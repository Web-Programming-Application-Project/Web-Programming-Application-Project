# Findmovie

Findmovie on verkkopalvelu elokuvaharrastajille ja heidän porukoilleen. Siellä voi selata ja hakea elokuvia, antaa niille arvosanoja ja arvosteluja, koota listoja ja jakaa ne linkillä. Elokuvatiedot tulevat TMDB:stä.

URL: https://findmovie.help

Azuren URL: https://elokuvaprojekti-erbycydffkdfbzat.swedencentral-01.azurewebsites.net

Projektin dokumentit ovat kansiossa `docs/`.

## Projektin eteneminen

Kaaviossa näkyy scrumiin lisättyjen avointen ja valmiiden tehtävien määrä.

![Scrum](docs/Scrum.png)

## Teknologiat

| alue | Käytetty                                                         |
| --- | ---                                                               |
| Frontend | React 19, Vite 7, React Router 7, Bootstrap 5                |
| Backend | Node.js 24, Express 5                                         |
| Tietokanta | PostgreSQL 18                                              |
| Kirjautuminen | JWT httpOnly-evästeessä, argon2, CSRF-token             |
| HTTP-asiakas | axios (frontend ja TMDB-kutsut)                          |
| Validointi ja suojaus | validator, express-rate-limit                   |
| Ulkoiset palvelut | TMDB API, Azure Communication Services (sähköposti) |
| Testaus | Vitest, Supertest, Playwright                                 |
| Työkalut | ESLint, Docker Compose, Nix                                  |
| Julkaisu | GitHub Actions, Azure Web App                                |

## Rakenne

```
├── api/
│   ├── controllers/     pyyntöjen käsittely ja validointi
│   ├── middleware/      kirjautuminen, CSRF, virheet
│   ├── models/          SQL-kyselyt
│   ├── routes/          reitit
│   ├── services/        TMDB ja sähköposti
│   ├── utils/
│   ├── app.js           Express-sovellus
│   ├── index.js         palvelimen käynnistys
│   └── init.sql         tietokannan skeema
├── src/
│   ├── components/      yhteiset komponentit
│   ├── pages/           sivut
│   ├── services/        datahookit
│   ├── api.js           HTTP-asiakas
│   └── App.jsx          reititys
├── tests/
│   ├── api/             yksikkötestit
│   ├── integration/     testit oikeaa tietokantaa vasten
│   └── e2e/             Playwright-testit
├── docs/                määrittelyt, definition of done jne
├── .github/workflows/   julkaisu Azureen
├── docker-compose.yml
├── docker-compose.test.yml
└── shell.nix
```

## Ajaminen

Tarvitset Dockerin tai Nixin. Jos haluat ajaa kaiken käsin, tarvitset myös Node:n ja PostgreSQL:n.

### Aloitus

```
git clone https://github.com/Web-Programming-Application-Project/Web-Programming-Application-Project.git
cd Web-Programming-Application-Project
cp .env.example .env
```

Muokkaa .env ja aseta:

`TMDB_KEY`, oma TMDB API avain.
`JWT_SECRET`, mikä tahansa pitkä satunnainen merkkijono.

`ACS_CONNECTION_STRING` ei ole pakollinen. Jos se puuttuu, salasanan palautuslinkki tulostuu backendin logiin eikä lähde sähköpostiin.

### Docker

```
docker compose up --build --force-recreate
```

Sovellus avautuu osoitteeseen http://localhost:5173. API on portissa 3000 ja tietokanta portissa 5432.

Käynnistyksessä luodaan myös testikäyttäjä `.env` tiedoston `TEST_USER_*` arvoilla.

### Nix

```
nix-shell
npm ci
dev
```

Nix-shell käynnistää PostgreSQL:n kansioon `.pgdata/` ja lataa skeeman. Komento `dev` ajaa frontendin ja backendin samaan aikaan.

### Käsin

Luo PostgreSQL-tietokanta ja aja siihen `api/init.sql`. Laita `.env` tiedostoon tietokannan `DB_*` asetukset (`DB_HOST=localhost`) ja käynnistä kaksi palvelua omissa terminaaleissaan:

```
npm install
npm run dev:api
npm run dev:web
```

Vite välittää `/api` pyynnöt osoitteeseen `http://localhost:3000`.

### Tuotantoversio

```
npm run build
npm start
```

Express tarjoaa rakennetun frontendin ja API:n samasta palvelimesta.

## Testaus

| Komento | Mitä tekee            |
| --- | ---                       |
| `npm test` | ajaa yksikkötestit |
| `npm run test:integration`      | ajaa integraatiotestit, tietokannan pitää olla käynnissä |
| `npm run test:e2e`              | ajaa Playwright-testit, sovelluksen pitää olla käynnissä portissa 5173 |
| `npm run lint`                  | ajaa ESLintin |
| `npm run check`                 | ajaa yksikkötestit ja sen jälkeen linttauksen korjauksineen |

Kaikki testit kerralla konteissa:

```
docker compose -f docker-compose.test.yml up --build --exit-code-from tester tester
docker compose -f docker-compose.test.yml --profile test down
```

## Julkaisu

Kun koodi menee `main` haaraan, GitHub Actions rakentaa sovelluksen, ajaa yksikkötestit ja julkaisee sen Azureen. Työnkulku on tiedostossa `.github/workflows/main_elokuvaprojekti.yml`.

## Dokumentit

- [Vaatimusmäärittely](docs/Vaatimusmäärittely.md)
- [Tekninen määrittely](docs/tekninenmäärittely.md)
- [Definition of done](docs/definition-of-done.md)
- [Testaus](docs/testaus.md)

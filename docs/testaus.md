# Testausohje: Elokuvaharrastajien yhteisöpalvelu

**Versio:** 1.0
**Päivämäärä:** 15.12.2026
**Laatija:** Projektiryhmä SG 8
**Tila:** Käytössä.

Tämä ohje kertoo, miten testit on jaettu, miten ne toimivat ja miten ne ajetaan.

---

## 1. Testitasot

| Taso | Työkalu | Sijainti | Tietokanta |
| --- | --- | --- | --- |
| Yksikkö- ja API-testit | Vitest + Supertest | `tests/api/` | Ei, riippuvuudet mockataan |
| Integraatiotestit | Vitest + Supertest | `tests/integration/` | Kyllä |
| E2E-testit | Playwright | `tests/e2e/` | Kyllä, koko järjestelmä |

Testit noudattavat testipyramidia: nopeita yksikkötestejä on eniten, hitaita E2E-testejä vähiten. Linttaus hoidetaan ESLintillä.

---

## 2. Rakenne

```text
tests/
├─ api/              # mallit, controllerit, middlewaret, reitit, TMDB
├─ integration/      # API + oikea PostgreSQL
└─ e2e/              # selaintestit
```

Vitestin testit ovat `*.test.js` ja Playwrightin `*.spec.js`. Kuvaukset ovat englanniksi, lyhyet kommentit suomeksi.

---

## 3. Miten testit toimivat

**API-testit** eivät käytä tietokantaa. Mallit, TMDB ja sähköpostipalvelu korvataan `vi.mock()`-kutsulla, ja mockit nollataan ennen jokaista testiä. Supertest lähettää pyynnöt oikealle Express-sovellukselle. CSRF-token luetaan evästeestä ja lähetetään `X-CSRF-Token`-otsikossa.

**Integraatiotestit** käyttävät oikeaa tietokantaa ja sulkevat yhteyden lopuksi `pool.end()`-kutsulla.

**E2E-testit** ajavat oikeaa sovellusta selaimessa. Jokainen testi luo uniikin käyttäjän, jotta toistettu ajo ei törmää vanhaan dataan. Testi odottaa, että CSRF-eväste on asetettu ennen lomakkeen lähettämistä.

---

## 4. Ajaminen

| Komento | Mitä ajaa |
| --- | --- |
| `npm test` | `tests/api` |
| `npm run test:integration` | `tests/integration`, vaatii PostgreSQL:n |
| `npm run test:e2e` | `tests/e2e`, vaatii käynnissä olevan sovelluksen |
| `npm run lint` | ESLint |
| `npm run check` | Testit ja linttaus |

Yksittäinen testi:

```bash
npx vitest run tests/api/models/List.test.js
npx playwright test tests/e2e/auth.spec.js
```

Koko paketti Dockerilla:

```bash
docker compose -f docker-compose.test.yml up --build --exit-code-from tester tester && docker compose -f docker-compose.test.yml --profile test down
```

Tester ajaa linttauksen, Vitestin ja Playwrightin. `eslint --fix` voi muokata tiedostoja, joten tarkista `git diff` ajon jälkeen. Jos `npm.ps1` on estetty, käytä `npm.cmd`-komentoa.

---

## 5. Testidata

- `api/init.sql` luo taulut ja lisää `test`-tauluun kolme riviä. Se ajetaan vain, kun tietokannan volume luodaan ensimmäisen kerran.
- `api/seedTestUser.js` luo kehitystestikäyttäjän `TEST_USER_*`-muuttujista. Tuotannossa käyttäjää ei luoda.
- E2E-testien käyttäjät jäävät tietokantaan, mutta eivät haittaa uusia ajoja.
- `docker compose down -v` tyhjentää tietokannan ja pakottaa `init.sql`:n ajamisen uudelleen.

---

## 6. Huomioitavaa

- Rekisteröinnin rate limit on 20 pyyntöä tunnissa per IP. Monta E2E-ajoa peräkkäin voi palauttaa `429`; backendin uudelleenkäynnistys nollaa laskurin.
- Jos tietokannasta puuttuu taulu (esim. `users`), volume on vanha. Nopein korjaus on `docker compose down -v`, mutta se poistaa datan.
- GitHub Actions ajaa vain `npm test` -testit. Integraatio- ja E2E-testit ajetaan Dockerilla erikseen.
- Frontendille ei ole vielä komponenttitestejä, ja integraatiotestejä on vain yhdelle reitille (`GET /api/tests`).

---

## 7. Uuden testin lisääminen

- **API-testi:** laita testi oikeaan hakemistoon `tests/api/`-kansion alle, nimeä `*.test.js` ja mockaa ulkoiset riippuvuudet.
- **Integraatiotesti:** käytä oikeaa tietokantaa, luo uniikki data ja sulje yhteydet lopuksi.
- **E2E-testi:** käytä käyttäjän näkökulmaa (`getByRole`, `getByLabel`) ja odota CSRF-evästettä ennen lomaketta.
- Testaa onnistunut polku ja ainakin yksi virhe- tai käyttöoikeustilanne.

---

## 8. Versiohistoria

| Versio | Päivä | Muutos |
| --- | --- | --- |
| 1.0 | 15.12.2026 | Ensimmäinen versio |

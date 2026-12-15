# Vaatimusmäärittely: Elokuvaharrastajien yhteisöpalvelu

**Versio:** 0.2
**Päivämäärä:** 15.12.2026  
**Laatija:** Projektiryhmä SG 8  
**Tila:** Päivitetty vastaamaan projektin nykytilaa.

## 1. Tausta ja tavoite

Asiakas on elokuvaharrastajien porukka. Elokuvista keskustellaan ja suosituksia jaetaan nykyisin WhatsApp-ryhmissä, mutta se ei toimi hyvin:

- Elokuvia on tarjolla paljon (suoratoistopalvelut, teatterit), mutta hyviä elokuvia on vähän ja suositukset unohtuvat.
- Kuukausia vanhoja suosituksia ja reaktioita on vaikea hakea WhatsApp-viesteistä.
- Excel-taulukot ja vastaavat on kokeiltu, mutta niitä ei jakseta ylläpitää.
- Harrastajat asuvat eri paikkakunnilla ja heillä on perheet ja vähän aikaa, joten yhteinen elokuvaharrastus tarvitsee helpon verkkotyökalun.

**Tuote:** Verkkopalvelu elokuvaharrastajille ja heidän porukoilleen (kaveriporukat, kerhot). Palvelussa löydetään elokuvia, keskustellaan niistä ja tallennetaan suosikit.

**Tavoite:** Käyttäjä löytää helposti uutta katsottavaa, voi perustaa ryhmän tai liittyä siihen, arvostella elokuvia ja koota toive- ja suosikkilistoja. Palvelun arvo on henkilökohtaisuudessa: kaverin neljä tähteä painaa enemmän kuin tuhannen tuntemattoman arvio.

**Rajaus tuotteen luonteesta:**

- Palvelu **ei ole suoratoistopalvelu** eikä siinä esitetä elokuvia (ei esitysoikeuksia).
- Palvelu **ei ole IMDb- tai Letterboxd-kopio**. Painopiste on yhteisöllisyydessä, ei yleisessä arvostelutietokannassa.
- Palvelu on käyttäjille ilmainen. Maksullisia lisäpalveluita (esim. kerhoille, yhteistyö teattereiden kanssa) voidaan harkita myöhemmin, jos mukaan saadaan isompia tahoja.
- Käyttö on selainpohjaista, palvelun pitää toimia hyvin puhelimella.
- Palvelun on tarkoitus kasvaa orgaanisesti: yksi perustaa ryhmän, muut liittyvät ja tieto leviää suusta suuhun. Palvelu otetaan käyttöön siten, että asiakkaan oma porukka voi alkaa testata sitä heti.

**Onnistumisen mittarit (ehdotus, sovittava asiakkaan kanssa):**

- Asiakkaan oma testiporukka ottaa palvelun käyttöön ja pystyy tekemään ryhmän, lisäämään elokuvia ja arvosteluja ilman ohjeistusta.
- Elokuvan voi löytää haulla alle sekunnissa (ks. NFR-01).
- Projektien esitykset 16.12.2026.

## 2. Käyttäjät ja roolit

| Rooli                       | Tarve                                                             | Oikeudet                                                                                                                            |
| --------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Vierailija (ei kirjautunut) | Tutustua palveluun ja löytää elokuvia ilman rekisteröitymispakkoa | Selata ja hakea elokuvia, lukea julkisia arvosteluja, avata jaettuja listalinkkejä, nähdä julkiset ryhmät                           |
| Rekisteröitynyt käyttäjä    | Arvostella elokuvia, koota listoja ja osallistua ryhmiin          | Vierailijan oikeuksien lisäksi arvostella, hallita omia listoja ja profiilia, luoda ryhmiä, pyytää liittymistä ryhmiin              |
| Ryhmän jäsen                | Jakaa elokuvia ja arvosteluja oman porukan kanssa                 | Rekisteröityneen käyttäjän oikeuksien lisäksi lisätä elokuvia ryhmän sivulle ja nähdä ryhmän sisältö                                |
| Ryhmän ylläpitäjä           | Hallita omaa ryhmäänsä                                            | Jäsenen oikeuksien lisäksi hyväksyä jäseniä, poistaa jäseniä, muokata ryhmän tietoja, nimetä lisää ylläpitäjiä ja siirtää oikeuksia |
| Sivuston ylläpitäjä (admin) | Valvoa koko palvelua                                              | Laajuus sovitaan myöhemmin. Ei kuulu ensimmäiseen versioon.                                                                         |

**Huomioita:**

- Rekisteröitymiseen tarvitaan vain nimimerkki, sähköposti ja salasana. Muita henkilötietoja ei tässä vaiheessa kerätä.
- Arvosteluissa näytetään käyttäjän valitsema nimimerkki, ei oikeaa nimeä.
- Ryhmän ylläpitäjä -rooli koskee vain omaa ryhmää. Koko sivuston laajuinen ylläpitäjä on myöhempi jatkokehitysidea.
- Käyttäjälle ei toteuteta erillistä kaverilistaa. Ryhmät ja yhteisöt toimivat sosiaalisena rakenteena.

## 3. Käyttötilanteet

**Käyttötilanne A: uusi käyttäjä tutustuu**

1. Vierailija avaa palvelun ja näkee etusivulla ajankohtaisia elokuvia. Rekisteröitymistä tai kirjautumisikkunaa ei pakoteta.
2. Hän hakee elokuvaa, esimerkiksi suodattamalla 1980-luvun toimintaelokuvat.
3. Hän avaa elokuvan sivun, näkee julisteen, kuvauksen, perustiedot ja mahdollisen trailerin sekä lukee julkisia arvosteluja.

**Käyttötilanne B: porukka aloittaa**

1. Käyttäjä rekisteröityy (nimimerkki, sähköposti, salasana) ja luo ryhmän _Perjantain elokuvakerho_.
2. Ystävät löytävät ryhmän ja lähettävät liittymispyynnön. Ylläpitäjä hyväksyy heidät.
3. Jäsen osallistuu ryhmän keskusteluun, luo ryhmälle listan ja lisää elokuvan listalle sekä antaa sille arvostelun.
4. Toinen jäsen näkee arvostelun nimimerkillä ja ajankohdalla varustettuna.

**Käyttötilanne C: lista kaverille**

1. Käyttäjä lisää elokuvia toivelistalleen ja suosikkilistalleen.
2. Hän jakaa suosikkilistan linkkinä kaverille.
3. Kaveri avaa linkin ilman käyttäjätiliä ja näkee listan.

## 4. Toiminnalliset vaatimukset

Jokaisella vaatimuksella on yksilöllinen tunniste. Prioriteetit:

- **Must** = välttämätön ensimmäisen käyttökelpoisen version (MVP) kannalta.
- **Should** = tärkeä, mutta voidaan lykätä MVP:n jälkeen.
- **Could** = mahdollinen lisäominaisuus, ei korkea prioriteetti.

Asiakkaan ja tiimin yhteisesti sovittavat Must-vaatimukset ovat MVP:n sisältö.


### 4.1 Elokuvien selaus ja haku

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-01 | Etusivulla näytetään ajankohtaisia elokuvia. Käyttäjä pääsee selaamaan elokuvia heti ilman rekisteröitymispakkoa tai kirjautumisikkunaa. | Must | Toteutettu |
| FR-02 | Elokuvia voi hakea nimellä. Haku löytää elokuvan, vaikka nimeä ei kirjoittaisi täysin oikein. | Must | Toteutettu |
| FR-03 | Elokuvia voi hakea näyttelijän nimellä. | Must | Toteutettu |
| FR-04 | Elokuvia voi suodattaa genren mukaan. | Must | Toteutettu |
| FR-05 | Suodattimia voi yhdistää, esimerkiksi vuosikymmen ja genre ("kasari action"), jotta käyttäjä löytää uutta myös tuntemansa ulkopuolelta. | Should | Toteutettu |
| FR-06 | Elokuvan sivulla näytetään juliste, kuvaus ja perustiedot (nimi, julkaisuvuosi, kesto, ohjaaja, näyttelijät, genre, ikäraja) kuten esim. Finkinon sivuilla. | Must | Toteutettu |
| FR-07 | Elokuvatiedot haetaan TMDB-tietokannasta. Palvelu ei rakenna omaa elokuvatietokantaa. | Must | Toteutettu |
| FR-08 | Elokuvan sivulla näytetään traileri, jos sellainen on saatavilla. | Could | Toteutettu |
| FR-09 | Elokuvan sivulla ja haun yhteydessä ehdotetaan samankaltaisia elokuvia, jotta palvelu auttaa löytämään uutta katsottavaa. | Should | Ei toteutettu |
| FR-10 | Elokuvan sivulla näytetään teatterinäytösajat rajatuilla paikkakunnilla (aluksi esim. Oulu, Tampere, Helsinki), jos tiedot ovat saatavilla kohtuullisin ehdoin. | Should | Ei toteutettu |
| FR-11 | Näytösaikatuki laajennetaan useammalle paikkakunnalle (tavoitteena koko Suomi, myös pienemmät paikkakunnat). | Could | Ei toteutettu |
| FR-12 | Näytösajoissa voi suodattaa teatterin ominaisuuden mukaan (esim. IMAX). | Could | Ei toteutettu |

### 4.2 Käyttäjätili

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-13 | Käyttäjä voi rekisteröityä antamalla nimimerkin, sähköpostiosoitteen ja salasanan. | Must | Toteutettu |
| FR-14 | Käyttäjä voi kirjautua sisään ja ulos. | Must | Toteutettu |
| FR-15 | Käyttäjä voi palauttaa unohtuneen salasanan sähköpostitse (esim. palautuslinkki tai -koodi). | Must | Toteutettu |
| FR-16 | Käyttäjä voi poistaa oman käyttäjätilinsä. Tilin poistaminen poistaa myös käyttäjän arvostelut ja muut hänen tallentamansa tiedot. | Must | Toteutettu |
| FR-17 | Käyttäjä voi muokata profiiliaan ja vaihtaa salasanansa. Nimimerkkiä ei voi vaihtaa. Muita henkilötietoja ei tallenneta. | Should | Toteutettu |
| FR-18 | Käyttäjä voi ottaa käyttöön kaksivaiheisen tunnistautumisen (authenticator-sovellus). | Should | Ei toteutettu |
| FR-19 | Profiiliin voi liittää tunnisteita, kuten lempigenren. Toimintatapa ja käyttö suosituksissa on vielä suunnittelematta. | Could | Ei toteutettu |

### 4.3 Ryhmät

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-20 | Rekisteröitynyt käyttäjä voi luoda ryhmän ja nimetä sen. Luoja on ryhmän ylläpitäjä. | Must | Toteutettu |
| FR-21 | Ryhmään ei pääse kuka tahansa. Käyttäjä lähettää liittymispyynnön ryhmän sivulla ja ryhmän ylläpitäjä hyväksyy tai hylkää sen. | Must | Toteutettu |
| FR-22 | Ryhmän ylläpitäjä voi valita, onko ryhmä julkinen (näkyy palvelussa) vai yksityinen. | Should | Toteutettu |
| FR-23 | Julkiset ryhmät ovat löydettävissä palvelun kautta, jotta käyttäjä voi löytää uusia porukoita. | Should | Toteutettu |
| FR-24 | Ryhmä voidaan asettaa kaikille avoimeksi, jolloin liittyminen ei vaadi hyväksyntää. | Could | Ei toteutettu |
| FR-25 | Ryhmän ylläpitäjä voi kutsua käyttäjiä kutsulinkillä. | Could | Ei toteutettu |
| FR-26 | Jäsen voi poistua ryhmästä. | Must | Toteutettu |
| FR-27 | Ryhmän ylläpitäjä voi poistaa jäseniä ryhmästä. | Must | Toteutettu |
| FR-28 | Ryhmällä voi olla useita ylläpitäjiä ja ylläpitäjän oikeuksia voi siirtää. | Should | Toteutettu |
| FR-29 | Ryhmän sivulla on ryhmän omat elokuvat, joita ryhmän jäsenet voivat lisätä. | Must | Toteutettu ryhmälistoina.  |
| FR-30 | Ryhmän sivulla näkyy jäsenten määrä. | Should | Toteutettu |
| FR-31 | Samassa ryhmässä olevat jäsenet näkevät toistensa muita ryhmiä vain, jos ne ovat julkisia. Yksityiset ryhmät eivät näy. | Could | Ei toteutettu |
| FR-32 | Ryhmällä on oma keskustelu (chat), jolla WhatsApp-ryhmän keskustelu voidaan korvata. | Should | Toteutettu |

### 4.4 Arvostelut

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-33 | Arvostelun tekeminen vaatii kirjautumisen. Anonyymejä arvosteluja ei ole. | Must | Toteutettu |
| FR-34 | Käyttäjä voi antaa elokuvalle tähtiarvosanan 1–5. Tähdet voi antaa ilman kirjallista arvostelua. | Must | Toteutettu |
| FR-35 | Tähtien lisäksi käyttäjä voi kirjoittaa lyhyen vapaan kommentin. | Must | Toteutettu |
| FR-36 | Arvostelussa näytetään kirjoittajan nimimerkki (ei oikeaa nimeä) ja arvostelun tekoajankohta. | Must | Toteutettu |
| FR-37 | Julkisia arvosteluja voi lukea ilman kirjautumista. | Must | Toteutettu |
| FR-38 | Arvostelun kirjoittaja valitsee arvostelun näkyvyyden: vain ryhmälle tai julkinen. | Must | Toteutettu. |
| FR-39 | Käyttäjä voi muokata ja poistaa omia arvostelujaan. Alkuperäinen ajankohta säilyy ja muokkaus merkitään. | Should | Osittain: Muokkaus tallentamaa arvostelun uudelleen ja alkuperäinen timestamp säilyy,  muokkausmerkintää ja poistoa ei ole. |
| FR-40 | Pitkät arvostelut tiivistetään listanäkymässä ja loppuosa avataan "Lue lisää" -painikkeella. Sopiva pituus selvitetään kokeilemalla. | Should | Ei toteutettu |
| FR-41 | Sama käyttäjä voi arvioida saman elokuvan useita kertoja (esim. uudelleenkatselu). Ratkaisu tarkentuu avoimessa kysymyksessä Q-02. | Could | Ei toteutettu |
| FR-42 | Käyttäjä voi lisätä toisen henkilön suosikikseen, jolloin tämän arvostelut näkyvät käyttäjälle aina listan kärjessä. | Could | Ei toteutettu |

### 4.5 Listat

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-43 | Käyttäjällä on toivelista: elokuvat, jotka hän haluaa katsoa ja joita ei ole vielä katsottu. | Must | Käyttäjä voi luoda vapaasti nimettäviä listoja. Kiinteää toivelistaa ei ole. |
| FR-44 | Käyttäjällä on suosikkilista: elokuvat, jotka hän on katsonut ja joita hän suosittelee. | Must | Käyttäjä voi luoda vapaasti nimettäviä listoja. Kiinteää suosikkilistaa ei ole. |
| FR-45 | Käyttäjä voi jakaa listansa linkkinä. Linkin avaaminen ei vaadi käyttäjätiliä. | Should | Toteutettu |
| FR-46 | Lista voi olla piilotettu, jolloin se on nähtävissä vain linkin kautta. | Could | Ei toteutettu |

### 4.6 Suositukset

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-47 | Palvelu ehdottaa elokuvia käyttäjän historian perusteella. Suositukset eivät jumitu yhteen tyyliin (esim. pelkkiä Stallone-elokuvia katsova saa ehdotuksia myös muista elokuvista). | Could | Ei toteutettu |
| FR-48 | Käyttäjä voi poistaa ehdotuksen omasta suosituslistastaan. | Could | Ei toteutettu |

### 4.7 Ylläpito ja data

| ID | Vaatimus | Prioriteetti | Tila |
| --- | --- | --- | --- |
| FR-49 | Sivuston ylläpitäjä (admin) -käyttäjä, jolla on koko palvelun laajuiset oikeudet. Roolit ja laajuus sovitaan myöhemmin. | Could | Ei toteutettu |
| FR-50 | Palvelu voi koostaa tilastoa siitä, mistä elokuvista käyttäjät pitävät. Yksittäisiä henkilötietoja ei myydä eikä luovuteta. | Could | Ei toteutettu |

### 4.8 Tarkemmat hyväksymiskriteerit: FR-21 (liittymispyyntö)

- **Tilanne:** kirjautunut käyttäjä, joka ei kuulu ryhmään. **Kun:** hän painaa ryhmän sivulla _Pyydä liittymistä_. **Niin:** pyyntö tallentuu ja ryhmän ylläpitäjä näkee sen.
- **Kun:** ylläpitäjä hyväksyy pyynnön. **Niin:** käyttäjästä tulee ryhmän jäsen ja hän näkee ryhmän sisällön.
- **Kun:** ylläpitäjä hylkää pyynnön. **Niin:** käyttäjä ei näe ryhmän yksityistä sisältöä.
- **Kun:** ryhmään kuulumaton käyttäjä yrittää avata ryhmän sisällön suoralla osoitteella. **Niin:** kirjautumaton käyttäjä saa yksityisestä ryhmästä 404-vastauksen. Kirjautunut ei-jäsen näkee vain ryhmän julkiset perustiedot ja voi pyytää liittymistä, mutta ei näe jäseniä, viestejä eikä listoja.

### 4.9 Tarkemmat hyväksymiskriteerit: FR-33–FR-38 (arvostelu)

- Kirjautumaton käyttäjä ei voi tallentaa arvostelua, mutta voi lukea julkisia arvosteluja.
- Käyttäjä voi tallentaa pelkän tähtiarvosanan ilman tekstiä.
- Tallennetussa arvostelussa näkyvät nimimerkki, tähdet, mahdollinen teksti ja tekoajankohta.
- Arvostelun näkyvyydeksi valittu _ryhmä_ ei näy ryhmän ulkopuolisille eikä julkisessa arvostelulistassa. Näkyvyys voi olla myös _yksityinen_, jolloin arvostelu näkyy vain kirjoittajalle.
- Arvostelun muokkaaminen säilyttää alkuperäisen ajankohdan, mutta erillistä muokkausmerkintää ei toistaiseksi ole.
- Elokuvakorteilla näytetään julkisten ja käyttäjän ryhmien arvostelujen keskiarvot.

### 4.10 Tarkemmat hyväksymiskriteerit: FR-45 (listan jakaminen)

- Käyttäjä voi kopioida listalle linkin.
- Linkin avaava kirjautumaton henkilö näkee listan elokuvat, mutta ei voi muokata listaa.
- Jaetussa näkymässä ei palauteta listan omistajan henkilötietoja.

## 5. Ei-toiminnalliset vaatimukset

Numeeriset rajat ovat **tavoitteita**, jotka sovitaan asiakkaan kanssa ja testataan.

| ID | Vaatimus | Prioriteetti | Todentaminen | Tila |
| --- | --- | --- | --- | --- |
| NFR-01 | Palvelu on nopea. Haku ja sivujen avautuminen kestävät tavoitteena alle 1 sekunnin tavallisessa käytössä. | Must | Suorituskykytesti | Osittain |
| NFR-02 | Palvelu toimii selaimella sekä tietokoneella että puhelimella (360–430 pikselin levyinen näyttö) ilman vaakasuuntaista vieritystä. | Must | Käyttöliittymätesti | Toteutettu |
| NFR-03 | Ulkoasu on asiallinen, nykyaikainen ja luotettavan oloinen, eli näyttää "oikealta" palvelulta. Käyttöliittymä on toteutettu Bootstrapilla ja omilla tyyleillä. | Must | Asiakkaan hyväksyntä | Osittain |
| NFR-04 | Salasanat tallennetaan vain turvallisella yksisuuntaisella salasanatiivisteellä. | Must | Toteutuksen ja tietokannan tarkistus | Toteutettu |
| NFR-05 | Käyttäjä ei voi hakea tai muuttaa toisen käyttäjän tietoja eikä nähdä ryhmän yksityistä sisältöä ilman roolinsa mukaista oikeutta. | Must | API:n käyttöoikeustestit | Toteutettu |
| NFR-06 | Palvelua käytetään tuotantoympäristössä HTTPS-yhteydellä. | Must | Julkaistun osoitteen tarkistus | Toteutettu |
| NFR-07 | Tietoja kerätään vain tarpeellinen vähimmäismäärä (nimimerkki, sähköposti). Yksittäisiä henkilötietoja ei myydä. | Must | Tietomallin ja toteutuksen katselmus | Toteutettu |
| NFR-08 | Ennen todellisten käyttäjien käyttöönottoa palvelussa on käyttöehdot ja tietosuojaseloste. Asiakas ei tunne vaatimuksia, joten tiimi selvittää tarpeet. | Must | Dokumentin ja palvelun tarkistus | Toteutettu. |
| NFR-09 | Ulkoisten tietolähteiden (esim. TMDB, näytösaikatiedot) lisenssiehtoja ja mainintavaatimuksia noudatetaan. | Must | Lisenssiehtojen tarkistus | Toteutettu |
| NFR-10 | Palvelun kieli on aluksi suomi. Tekstit toteutetaan niin, että englanti ja ruotsi voidaan lisätä myöhemmin. | Should | Toteutuksen katselmus | Osittain |
| NFR-11 | Elokuvatietojen hakeminen on eriytetty omaan rajapintakerrokseen, jotta tietolähteen voi tarvittaessa vaihtaa. | Should | Toteutuksen katselmus | Toteutettu |
| NFR-12 | Kaksivaiheinen tunnistautuminen (ks. FR-18) tukee yleisiä authenticator-sovelluksia. | Should | Toiminnallinen testi | Ei toteutettu. |


## 6. Tiedot ja toteutettu tietomalli

Sovellus tallentaa tällä hetkellä seuraavat tiedot:

- **users:** tunniste, nimimerkki, sähköposti ja salasanatiiviste. Nimimerkistä on lisäksi `lower(username)`-yksilöivä indeksi.
- **groups:** tunniste, nimi, omistaja, julkisuus (`is_public`) ja luontiaika.
- **group_members:** ryhmä, käyttäjä, rooli (`admin`/`member`) ja liittymisaika. Yksi jäsenyys per ryhmä ja käyttäjä.
- **group_join_requests:** tunniste, ryhmä, käyttäjä, tila (`pending`/`approved`/`rejected`) ja luontiaika. Yksi pyyntö per ryhmä ja käyttäjä.
- **group_messages:** tunniste, ryhmä, käyttäjä, viestin sisältö ja luontiaika.
- **movies:** vain TMDB-tunniste (`tmdb_id`). Muut elokuvatiedot haetaan TMDB:stä.
- **lists:** tunniste, omistaja, nimi, jakolinkin tunniste (`share_token`), piilotus (`is_hidden`), luontiaika ja valinnainen ryhmä (`group_id`).
- **list_items:** tunniste, lista, elokuva ja lisäysaika. Sama elokuva voi olla listalla vain kerran.
- **ratings:** käyttäjä, elokuva, tähdet (1–5), näkyvyys (`private`/`group`/`public`), vapaaehtoinen arvosteluteksti ja luontiaika. Yksi arvostelu per käyttäjä ja elokuva.
- **rating_groups:** arvostelun ja ryhmän välinen yhteys, kun näkyvyys on `group`.

**Toteutuksen huomioita:**

- Erillistä `password_reset_tokens`-taulua ei ole; salasanan palautus käyttää allekirjoitettua JWT-tokenia.
- Käyttäjän poisto poistaa `ON DELETE CASCADE` -säännöillä myös hänen omistamansa ryhmät, jäsenyydet, liittymispyynnöt, viestit, listat, arvostelut ja `rating_groups`-rivit. Omistettujen ryhmien poistuminen voi vaikuttaa muihin jäseniin, joten asia on syytä päättää erikseen (ks. Q-15).
- Ryhmän listoja voivat katsella ja muokata kyseisen ryhmän jäsenet, vaikka listan omistaja olisi joku muu.

Tarkempi ER-kaavio on teknisessä määrittelyssä. Käyttäjän poistaminen poistaa myös hänen arvostelunsa ja listansa (FR-16).

## 7. Projektin rajaus

**Ensimmäiseen julkaisuun (MVP) sisältyvät kaikki Must-vaatimukset:** elokuvien selaus ja haku ilman rekisteröitymistä, elokuvan tiedot ulkoisesta lähteestä, rekisteröityminen ja kirjautuminen (myös salasanan palautus ja tilin poisto), ryhmien luonti ja hallinta (liittymispyyntö, jäsenten poisto, ryhmän elokuvat), tähtiarvostelut ja lyhyet kommentit näkyvyysvalinnalla sekä toive- ja suosikkilista. Palvelun toimivuus puhelimella ja julkaisu Azureen kuuluvat valmiin tuotteen vaatimuksiin.

**MVP:n jälkeen (Should), tärkeysjärjestyksessä kun työmäärä tarkentuu:** ryhmäkeskustelu, näytösajat (Oulu, Tampere, Helsinki), samankaltaisten elokuvien ehdotukset, traileri, suodattimien yhdistäminen, listojen jakaminen linkillä, kaksivaiheinen tunnistautuminen, julkiset ryhmät ja ryhmähaku, useat ylläpitäjät, arvostelujen muokkaus ja tiivistys sekä profiilin muokkaus.

**Mahdolliset lisäominaisuudet (Could):** suositukset katseluhistorian perusteella, laajempi paikkakuntakattavuus, teatterisuodattimet, avoimet ryhmät, kutsulinkit, piilotetut listat, profiilitunnisteet, sivuston ylläpitäjä sekä aggregoitu tilastointi.

**Ei toteuteta (asiakkaan rajaus):**

- Suoratoisto tai elokuvien esittäminen.
- Arvostelujen tuonti tai näyttäminen muilta alustoilta (IMDb, Letterboxd tms.), ainakaan alkuun.
- Tykkäystoiminto arvosteluille.
- Käyttäjän oma analytiikkanäkymä.
- Erillinen kaverilista ryhmien ulkopuolella.
- Elokuvien lisääminen käyttäjän toimesta, jos niitä ei löydy ulkoisesta tietolähteestä (tweet-tyyppinen arvostelu).
- Maksulliset ominaisuudet ja yhteistyö teattereiden kanssa.
- Mobiilisovellus sovelluskauppaan.

Rajaus ja Must-prioriteetit hyväksytetään asiakkaalla. Niitä voidaan muuttaa, kun toteutuksen työmäärä tarkentuu.

## 8. Toteutusjärjestys ja viikkosuunnitelma

| Viikko | Tavoite ja näytettävä tulos                                                                                                   |
| ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 1      | Vaatimukset, tietokantasuunnitelma, käyttöliittymäluonnos, backlog ja ensimmäinen Azure-julkaisu hyväksyttyyn pohjaan |
| 2      | TMDB integraatio, Docker testaus ymäpistö, Käyttäjätilit |
| 3      | Listat |
| 4      | Listojen jatkaminen, Etusivun parantelu, Hakukenttä ja hakutulokset. |
| 5      | Listojen jako, Ryhmät |
| 6      | Ryhmien jatkaminen, listat. |
| 7      | Arvostelut |
| 8      | Viimeistely, dokumentit, ja loppuesitys |


## 9. Asiakkaan linjaukset, avoimet kysymykset ja oletukset

### 9.1 Sovitut linjaukset (26.10. kysymys–vastaus)

| Aihe                         | Linjaus                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| Hinnoittelu                  | Palvelu on käyttäjille ilmainen. Maksua voidaan periä myöhemmin isommilta tahoilta.                       |
| Ryhmään liittyminen          | Liittymispyyntö ylläpitäjälle. Kaikille avoin vaihtoehto mahdollinen myöhemmin.                           |
| Tähdet ilman tekstiä         | Sallittu.                                                                                                 |
| Arvostelun aikaleima         | Säilyy kommentin yhteydessä.                                                                              |
| Arvostelujen muokkaus        | Hyvä ominaisuus. Sama elokuva voisi olla arvioitavissa useammin (tarkentuu).                              |
| Arvostelut muilta alustoilta | Ei alkuun.                                                                                                |
| Tykkäystoiminto              | Ei.                                                                                                       |
| Ryhmän ylläpito              | Useita ylläpitäjiä ja oikeuksien siirto sallitaan.                                                        |
| Käyttäjän poisto             | Sallitaan ja samalla poistetaan käyttäjän arvostelut.                                                     |
| Rekisteröitymistiedot        | Nimimerkki ja sähköposti. Muita tietoja ei alussa.                                                        |
| Profiili                     | Salasanaa voi vaihtaa, nimimerkkiä ei. Muita tietoja ei tallenneta.                                       |
| Salasanan palautus           | Toteutetaan.                                                                                              |
| Paikkakunnat (näytösajat)    | Aluksi rajattu määrä (Oulu, Tampere, Helsinki), lisää myöhemmin. Jos tietoja ei saa ilmaiseksi, lykätään. |
| Lisenssimaininnat            | Mainitaan, jos TMDB tai muu lähde sitä vaatii.                                                            |
| Ryhmien näkyvyys             | Jos ryhmä ei ole julkinen, se ei näy muillekaan jäsenten profiilien kautta.                               |
| Tietosuoja                   | Asiakas ei tiedä käytäntöjä. Ryhmä selvittää itse.                                                        |
| Suositukset                  | Ei korkea prioriteetti. Algoritmin ei pidä jumittua yhteen tyyliin.                                       |
| Ikäraja käyttäjille          | Ei välttämättä. Mietitään myöhemmin (erityisesti chatin osalta).                                          |

### 9.2 Avoimet kysymykset

| ID   | Kysymys / selvitettävä asia                                                                                                                    | Vastuu        | Tila  |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ----- |
| Q-01 | Mikä on arvostelun enimmäispituus ja milloin tekstiä tiivistetään? Haittaako erittäin pitkä arvostelu? Selvitetään teknisesti ja kokeilemalla. | Projektiryhmä | Avoin |
| Q-02 | Voiko sama käyttäjä jättää useita arvosteluja samasta elokuvasta vai pelkästään muokata yhtä?                                                  | Asiakas       | Avoin |
| Q-03 | Kuuluuko ryhmäkeskustelu (chat) ensimmäiseen versioon? Se on yksi WhatsApp-korvauksen ydin, mutta työmäärä on suuri. Ikärajan tarve?           | Asiakas       | Avoin |
| Q-04 | Mistä näytösaikatiedot saadaan (esim. Finkino) ja onko käyttö ilmaista? Mitkä paikkakunnat ovat ensimmäisessä vaiheessa?                       | Projektiryhmä | Avoin |
| Q-05 | Saako muiden käyttäjien listoja arvostella tai jakaa edelleen?                                                                                 | Asiakas       | Avoin |
| Q-06 | Mitkä muut ryhmät jäsen voi nähdä samassa ryhmässä olevilta: vain julkiset vai jokin muu rajaus?                                               | Asiakas       | Avoin |
| Q-07 | Mitä tietosuojaselosteessa ja käyttöehdoissa on oltava? Tarvitaanko GDPR-toimia (esim. tietojen vienti käyttäjälle)?                           | Projektiryhmä | Avoin |
| Q-08 | Näytetäänkö elokuvan sivulla, missä suoratoistopalvelussa elokuva on katsottavissa?                                                            | Asiakas       | Avoin |
| Q-09 | Miten elokuvatietokannan kattavuus riittää? Mitä tehdään, jos elokuvaa ei löydy ja täytyisikö tietolähdettä vaihtaa?                           | Projektiryhmä | Avoin |
| Q-10 | Miten profiilin tunnisteet (lempigenre) ja katselutietoon perustuvat suositukset toimisivat?                                                   | Asiakas       | Avoin |
| Q-11 | Sovitaanko onnistumisen mittarit ja MVP:n sisältö (Must-vaatimukset) asiakastapaamisessa 30.10.?                                               | Koko tiimi    | Avoin |

**Oletukset, jotka pitää varmistaa:**

- Ensimmäinen versio toimii selaimella eikä erillistä mobiilisovellusta tehdä.
- Elokuvatiedot haetaan TMDB:stä ilman omaa elokuvatietokantaa.
- Käyttäjätiliä ei tarvita selaamiseen, hakuun eikä julkisten arvostelujen ja jaettujen listojen lukemiseen.
- Sähköpostiviestejä käytetään alussa vain salasanan palautukseen.
- Ryhmäkeskustelu ja näytösajat eivät ole MVP:n välttämätön osa ennen kuin asiakas toisin päättää (Q-03, Q-04).

## 10. Hyväksyntä ja muutosten hallinta

Vaatimusmäärittely käydään asiakkaan kanssa läpi **ennen varsinaisen toteutuksen etenemistä**. Hyväksynnässä tarkistetaan erityisesti tavoitteet, ensimmäisen version rajaus, Must-vaatimukset ja avoimet kysymykset.

| Kenttä                 | Arvo                      |
| ---------------------- | ------------------------- |
| Asiakkaan edustaja     | _________________________ |
| Hyväksytty versio      | _________________________ |
| Hyväksynnän päivämäärä | _________________________ |
| Mahdolliset ehdot      | _________________________ |

Muutokset kirjataan dokumentin versiohistoriaan ja GitHubin backlogiin. Asiakas ja tiimi arvioivat yhdessä niiden vaikutuksen aikatauluun ja prioriteetteihin.

## 11. Versiohistoria

| Versio | Päivä      | Muutos                      |
| ------ | ---------- | --------------------------- |
| 0.1    | 29.10.2026 | Alustava vaatimusmäärittely |
| 0.2    | 15.12.2026 | Päivitetty vastaamaan projektin nykytilaa. |

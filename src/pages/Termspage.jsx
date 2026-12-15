const SECTIONS = [
  {
    title: '1. Palvelu',
    text: 'Findmovie on elokuvaharrastajien verkkopalvelu. Voit selata ja hakea elokuvia, antaa arvosanoja ja arvosteluja, koota listoja sekä keskustella ryhmissä. Elokuvatiedot tulevat TMDB:stä. Palvelu ei esitä elokuvia.'
  },
  {
    title: '2. Käyttäjätili',
    text: 'Anna rekisteröityessäsi oikeat tiedot ja pidä salasanasi turvassa. Vastaat kaikesta tililläsi tapahtuvasta toiminnasta. Tili on henkilökohtainen.'
  },
  {
    title: '3. Sallittu käyttö',
    text: 'Älä julkaise laitonta, loukkaavaa tai muiden yksityisyyttä loukkaavaa sisältöä. Älä häiritse palvelua, kerää tietoja automaattisesti tai käytä toisten tilejä luvatta.'
  },
  {
    title: '4. Oma sisältö',
    text: 'Arvostelusi, listasi ja viestisi ovat sinun. Vastaat itse niiden sisällöstä. Valitset arvostelun näkyvyyden: yksityinen, ryhmille tai julkinen. Jakamasi lista näkyy kaikille, joilla on jakolinkki.'
  },
  {
    title: '5. Tietosuoja',
    text: 'Käsittelemme henkilötietojasi vain palvelun toiminnan kannalta tarpeellisessa laajuudessa. Lisätietoja löydät tietosuojaselosteesta.'
  },
  {
    title: '6. Ryhmät',
    text: 'Ryhmän ylläpitäjä voi hyväksyä ja poistaa jäseniä, nimetä uusia ylläpitäjiä sekä poistaa ryhmän. Ryhmän poistaminen poistaa myös sen listat ja keskustelun. Voit poistua ryhmästä itse.'
  },
  {
    title: '7. Palvelun saatavuus ja vastuu',
    text: 'Palvelu tarjotaan sellaisenaan, emmekä takaa sen keskeytyksetöntä toimintaa. Emme vastaa käyttäjien julkaisemasta sisällöstä emmekä ulkoisten palveluiden, kuten TMDB:n, katkoksista. Voimme rajoittaa käyttöä, jos näitä ehtoja rikotaan.'
  },
  {
    title: '8. Tilin poisto',
    text: 'Voit poistaa tilisi omalta tilisivultasi. Tilin poisto poistaa myös arvostelusi, listasi ja ryhmäjäsenyytesi.'
  },
  {
    title: '9. Muutokset ja yhteystiedot',
    text: 'Voimme päivittää näitä ehtoja. Jatkamalla palvelun käyttöä hyväksyt päivitetyt ehdot. Palveluun sovelletaan Suomen lakia. Kysymykset: email@findmovie.help.'
  }
]

function TermsSection({ title, text }) {
  return (
    <section>
      <h2 className="h5 mt-4">{title}</h2>
      <p>{text}</p>
    </section>
  )
}

export default function Termspage() {
  return (
    <div className="container py-4">
      <h1 className="h3 mb-2">Käyttöehdot</h1>
      <p className="text-muted small mb-3">Päivitetty 15.12.2026</p>

      <p>
        Tervetuloa Findmovie-palveluun. Käyttämällä palvelua hyväksyt nämä ehdot.
      </p>

      {SECTIONS.map((section) => (
        <TermsSection key={section.title} {...section} />
      ))}
    </div>
  )
}

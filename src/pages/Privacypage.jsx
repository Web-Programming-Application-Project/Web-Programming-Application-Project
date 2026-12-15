export default function Privacypage() {
  return (
    <div className="container py-4">
      <h1 className="h3 mb-3">Tietosuojaseloste</h1>

      <h2 className="h5 mt-4">Mitä tietoja keräämme</h2>
      <p>
        Rekisteröityessä tallennamme käyttäjänimen, sähköpostiosoitteen ja salasanan tiivisteen.
        Salasanaa ei tallenneta selkokielisenä. Lisäksi tallennamme antamasi arvosanat ja
        arvostelut, listasi, ryhmäjäsenyytesi ja ryhmäkeskustelun viestit.
      </p>

      <h2 className="h5 mt-4">Kuka näkee tietosi</h2>
      <p>
        Arvostelun näkyvyyden valitset itse: yksityinen, valituille ryhmille tai julkinen.
        Julkisissa arvosteluissa ja ryhmissä näkyy käyttäjänimesi, ei sähköpostiosoitteesi.
        Jaettu lista näkyy kaikille, joilla on listan linkki.
      </p>

      <h2 className="h5 mt-4">Evästeet</h2>
      <p>
        Käytämme kahta palvelun toiminnalle välttämätöntä evästettä: kirjautumisen
        (voimassa 30 minuuttia) ja lomakkeiden suojauksen (CSRF). Emme käytä seuranta-
        tai mainosevästeitä.
      </p>

      <h2 className="h5 mt-4">Ulkopuoliset palvelut</h2>
      <ul>
        <li>TMDB: elokuvatiedot ja julisteet</li>
        <li>YouTube (youtube-nocookie.com): traileri latautuu vasta, kun painat toistoa</li>
        <li>Microsoft Azure: palvelun ylläpito ja salasanan palautusviestit</li>
      </ul>
      <p>Tietojasi ei myydä eikä luovuteta muille.</p>

      <h2 className="h5 mt-4">Oikeutesi</h2>
      <p>
        Voit poistaa tilisi ja kaikki siihen liittyvät tiedot omalta tilisivulta.
        Pyynnöt tietojesi saamiseksi tai korjaamiseksi voit lähettää osoitteeseen{' '}
        <a href="mailto:email@findmovie.help">email@findmovie.help</a>.
      </p>
    </div>
  )
}

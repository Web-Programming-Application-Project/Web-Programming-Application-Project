const LICENSE_URLS = {
  MIT: 'https://opensource.org/license/MIT',
  'BSD-2-Clause': 'https://opensource.org/license/bsd-2-clause'
}

const LIBRARIES = [
  { name: 'React', version: '19.1.1', license: 'MIT', url: 'https://github.com/facebook/react' },
  { name: 'React Router', version: '7.18.5', license: 'MIT', url: 'https://github.com/remix-run/react-router' },
  { name: 'Bootstrap', version: '5.3.8', license: 'MIT', url: 'https://github.com/twbs/bootstrap' },
  { name: 'Bootstrap Icons', version: '1.13.2', license: 'MIT', url: 'https://github.com/twbs/icons' },
  { name: 'axios', version: '1.20.0', license: 'MIT', url: 'https://github.com/axios/axios' },
  { name: 'Express', version: '5.2.1', license: 'MIT', url: 'https://github.com/expressjs/express' },
  { name: 'cors', version: '2.8.6', license: 'MIT', url: 'https://github.com/expressjs/cors' },
  { name: 'cookie-parser', version: '1.4.7', license: 'MIT', url: 'https://github.com/expressjs/cookie-parser' },
  { name: 'express-rate-limit', version: '8.7.4', license: 'MIT', url: 'https://github.com/express-rate-limit/express-rate-limit' },
  { name: 'jsonwebtoken', version: '9.0.3', license: 'MIT', url: 'https://github.com/auth0/node-jsonwebtoken' },
  { name: 'argon2', version: '0.45.2', license: 'MIT', url: 'https://github.com/ranisalt/node-argon2' },
  { name: 'node-postgres (pg)', version: '8.23.0', license: 'MIT', url: 'https://github.com/brianc/node-postgres' },
  { name: 'validator.js', version: '13.15.35', license: 'MIT', url: 'https://github.com/validatorjs/validator.js' },
  { name: 'dotenv', version: '17.4.2', license: 'BSD-2-Clause', url: 'https://github.com/motdotla/dotenv' },
  { name: 'Azure Communication Email', version: '1.1.0', license: 'MIT', url: 'https://github.com/Azure/azure-sdk-for-js' }
]

export default function Licensespage() {
  return (
    <div className="container py-4">
      <h1 className="h3 mb-3">Avoimen lähdekoodin kirjastot</h1>
      <p className="text-muted">Findmovie on rakennettu seuraavilla avoimen lähdekoodin kirjastoilla.</p>

      <div className="table-responsive mb-4">
        <table className="table table-sm align-middle">
          <thead>
            <tr>
              <th>Kirjasto</th>
              <th>Versio</th>
              <th>Lisenssi</th>
            </tr>
          </thead>
          <tbody>
            {LIBRARIES.map((library) => (
              <tr key={library.name}>
                <td>
                  <a href={library.url} target="_blank" rel="noopener noreferrer">{library.name}</a>
                </td>
                <td>{library.version}</td>
                <td>
                  <a href={LICENSE_URLS[library.license]} target="_blank" rel="noopener noreferrer">
                    {library.license}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="h5">Elokuvatiedot</h2>
      <p className="mb-0">
        This product uses the TMDB API but is not endorsed or certified by{' '}
        <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer">TMDB</a>.
      </p>
    </div>
  )
}

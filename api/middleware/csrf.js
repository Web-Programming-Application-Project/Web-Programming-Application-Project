import crypto from 'node:crypto'

// csrf suojaus double submit cookie methodilla:
// serveri asettaa satunnaisen tokenin evästeeseen (luettavissa frontille)
// ja vaatii saman tokenin X-CSRF-Token otsikossa kaikissa muutoksissa tekevissä pyynnöissä.

const CSRF_COOKIE = 'csrf_token'
const CSRF_HEADER = 'x-csrf-token'
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

// tämä siistii osoitteen, siitä otetaan vain se osa joka kertoo mihin
// sivustolla mennään.
const toOrigin = (value) => {
  try {
    const origin = new URL(value).origin
    return origin === 'null' ? null : origin
  } catch {
    return null
  }
}

const getConfiguredOrigins = () => {
  const values = [process.env.CSRF_ALLOWED_ORIGINS, process.env.APP_BASE_URL]
    .filter(Boolean)
    .flatMap((value) => value.split(','))
    .map((value) => toOrigin(value.trim()))
    .filter(Boolean)

  return new Set(values)
}

const isTrustedOrigin = (req) => {
  const requestOrigin = req.get('origin')
  const referer = req.get('referer')

  let sourceOrigin
  try {
    if (requestOrigin) {
      sourceOrigin = new URL(requestOrigin).origin
    } else if (referer) {
      sourceOrigin = new URL(referer).origin
    } else {

      return true
    }
  } catch {
    return false
  }

  if (getConfiguredOrigins().has(sourceOrigin)) return true

  // toinen tapa sallia
  return sourceOrigin === `${req.protocol}://${req.get('host')}`
}

const createToken = () => crypto.randomBytes(32).toString('base64url')

// Vertaa aikaturvallisesti, arvoja ei voi arvata vertailun keston perusteella
const tokensMatch = (headerToken, cookieToken) => {
  if (typeof headerToken !== 'string' || typeof cookieToken !== 'string') return false
  const a = Buffer.from(headerToken)
  const b = Buffer.from(cookieToken)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

const csrfProtection = (req, res, next) => {
  // aseta token kaikille pyynnöille jos sitä ei vielä ole
  if (!req.cookies?.[CSRF_COOKIE]) {
    const token = createToken()
    res.cookie(CSRF_COOKIE, token, {
      httpOnly: false, // frontend lukee tämän ja lähettää otsikossa
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    })
    req.cookies = { ...req.cookies, [CSRF_COOKIE]: token }
  }

  // Turvalliset HTTP methodit eivät tarvitse tarkistusta
  if (SAFE_METHODS.has(req.method)) return next()

  if (!isTrustedOrigin(req))
    return res.status(403).json({ error: 'Pyynnön alkuperää ei hyväksytä' })

  const headerToken = req.get(CSRF_HEADER)
  if (!tokensMatch(headerToken, req.cookies[CSRF_COOKIE]))
    return res.status(403).json({ error: 'CSRF-tarkistus epäonnistui' })

  next()
}

export default csrfProtection

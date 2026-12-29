import config from '../kiem.config.json'

const languages = {
  nl: {
    name: 'Nederlands', home: 'thuis', section: 'steden', title: 'Een dag aan het water',
    intro: 'Korte wandelingen langs het water in België. Kies een stad en neem de tijd.',
    skip: 'Naar de inhoud', switcher: 'Taal', back: 'Alle steden', date: 'Volgende wandeling',
    price: 'Per persoon', duration: 'Duur', min: 'minuten', footer: 'Fictieve wandelgids voor België',
    unavailable: 'Deze wandeling is nog niet beschikbaar in alle talen.'
  },
  fr: {
    name: 'Français', home: 'accueil', section: 'villes', title: 'Au fil de l’eau',
    intro: 'Petites promenades au bord de l’eau en Belgique. Choisissez une ville et prenez votre temps.',
    skip: 'Aller au contenu', switcher: 'Langue', back: 'Toutes les villes', date: 'Prochaine promenade',
    price: 'Par personne', duration: 'Durée', min: 'minutes', footer: 'Guide fictif de promenades en Belgique',
    unavailable: 'Cette promenade n’est pas encore disponible dans toutes les langues.'
  },
  en: {
    name: 'English', home: 'home', section: 'cities', title: 'A day by the water',
    intro: 'Short walks along the water in Belgium. Pick a city and take your time.',
    skip: 'Skip to content', switcher: 'Language', back: 'All cities', date: 'Next walk',
    price: 'Per person', duration: 'Duration', min: 'minutes', footer: 'Fictional walking guide to Belgium',
    unavailable: 'This walk is not yet available in all languages.'
  }
}

type Language = keyof typeof languages
type Edition = { slug: string, title: string, intro: string, story: string }
type Trip = {
  id: string, date: string, price: number, minutes: number,
  editions: Partial<Record<Language, Edition>>
}

// A stable trip ID connects translations. Every URL segment can change.
const trips: Trip[] = [
  {
    id: 'gent', date: '2027-05-09', price: 12.5, minutes: 75,
    editions: {
      nl: {
        slug: 'gent', title: 'Gent', intro: 'Van de Graslei tot de oude haven.',
        story: 'Begin op de Sint-Michielsbrug en tel de torens. Wandel langs de Korenlei en kies aan het water een gevel om te tekenen. Kijk op de terugweg hoe het licht op dezelfde stenen valt.'
      },
      fr: {
        slug: 'gand', title: 'Gand', intro: 'Du quai aux Herbes au vieux port.',
        story: 'Partez du pont Saint-Michel et comptez les tours. Longez le quai aux Blés et choisissez une façade à dessiner. Au retour, observez la lumière sur les mêmes pierres.'
      },
      en: {
        slug: 'ghent', title: 'Ghent', intro: 'From the Graslei to the old harbour.',
        story: 'Start on Saint Michael’s Bridge and count the towers. Walk down the Korenlei and pick a waterfront façade to sketch. On the way back, watch how the light catches the same stones.'
      }
    }
  },
  {
    id: 'brugge', date: '2027-06-12', price: 8, minutes: 60,
    // The French edition is still being written. It has no route or language link yet.
    editions: {
      nl: {
        slug: 'brugge', title: 'Brugge', intro: 'Bruggen en weerspiegelingen bij valavond.',
        story: 'Vertrek op de Burg en wandel langs de vismarkt naar de Rozenhoedkaai. Wacht tot de laatste bootjes voorbij zijn en de gevels opnieuw zichtbaar worden in het water.'
      },
      en: {
        slug: 'bruges', title: 'Bruges', intro: 'Bridges and reflections at dusk.',
        story: 'Leave Burg Square and walk past the fish market to the Rozenhoedkaai. Wait for the last boats to pass and the reflections of the houses to settle in the water.'
      }
    }
  }
]

const locales = Object.keys(languages) as Language[]
const homes = locales.map(lang => ({ lang, home: languages[lang].home }))
const places = trips.flatMap(trip => locales.flatMap(lang => {
  const edition = trip.editions[lang]
  if (!edition) return []
  const section = languages[lang].section
  return [{ lang, section, slug: edition.slug, trip, edition, href: '/' + lang + '/' + section + '/' + edition.slug + '/' }]
}))

function home(lang: Language) {
  return '/' + lang + '/' + languages[lang].home + '/'
}

function link(lang: Language, href: string, current?: Language) {
  return {
    lang, href, url: new URL(href, config.site).href, label: languages[lang].name,
    active: current === lang ? 'page' : 'false'
  }
}

function page(lang: Language, href: string, title: string, description: string, image: string, links: ReturnType<typeof link>[]) {
  return {
    lang, labels: languages[lang], links, home: home(lang),
    title: title + ' · Day Return · ' + languages[lang].name, description,
    url: new URL(href, config.site).href, image: new URL(image, config.site).href
  }
}

export function landing() {
  const links = locales.map(lang => link(lang, home(lang)))
  return { meta: page('en', '/', 'Belgium', 'Choose your language for a walk in Belgium.', '/gent.svg', links) }
}

export function homePaths() {
  return homes
}

export function overview(params: Record<string, string>) {
  const match = homes.find(entry => entry.lang === params.lang && entry.home === params.home)
  if (!match) throw Error('Unknown language or home')
  const { lang } = match
  const labels = languages[lang]
  return {
    meta: page(lang, home(lang), labels.title, labels.intro, '/gent.svg',
      locales.map(key => link(key, home(key), lang))),
    root: new URL("/", config.site).href,
    cards: places.filter(item => item.lang === lang).map(({ trip, href, edition }) => ({
      ...edition, href, image: '/' + trip.id + '.svg', duration: trip.minutes + ' ' + labels.min
    }))
  }
}

export function cityPaths() {
  return places.map(({ lang, section, slug }) => ({ lang, section, slug }))
}

export function city(params: Record<string, string>) {
  const found = places.find(x => x.lang === params.lang && x.section === params.section && x.slug === params.slug)
  if (!found) throw Error('Unknown edition')
  const { lang, trip, edition, href } = found
  const links = places.filter(item => item.trip.id === trip.id).map(item => link(item.lang, item.href, lang))
  const locale = lang === 'en' ? 'en-GB' : lang + '-BE'
  const image = '/' + trip.id + '.svg'
  return {
    meta: page(lang, href, edition.title, edition.intro, image, links), edition, image,
    partial: links.length !== locales.length, minutes: trip.minutes, date: trip.date,
    when: new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(trip.date)),
    cost: new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(trip.price)
  }
}

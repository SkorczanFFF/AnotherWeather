import { plural } from "@yaw/weather/lang";
import type { WebText } from "./en";

export const fi: WebText = {
  loading: {
    first: "Haetaan säätietoja",
    place: (place) => `Ladataan: ${place}`,
    location: "Ladataan sijaintiasi",
    units: (symbol) => `Vaihdetaan yksikköön ${symbol}`,
    language: "Vaihdetaan kieltä",
    map: "Ladataan karttaa",
  },
  errors: {
    notFound: "Kaupunkia ei löytynyt. Tarkista nimi ja yritä uudelleen.",
    unavailable: "Sääpalvelu ei ole tilapäisesti käytettävissä.",
    network: "Verkkovirhe. Tarkista yhteys.",
  },
  navbar: {
    search: "Hae kaupunkia…",
    searchLabel: "Hae kaupunkia",
    searching: "Haetaan…",
    submit: "Hae",
    map: "Valitse sijainti kartalta",
    units: "Yksiköt",
    language: "Kieli",
  },
  toasts: {
    invalidCity: "Anna kelvollinen kaupungin nimi.",
    noGeolocation: "Selain ei tue paikannusta.",
    denied: "Sijaintilupa evättiin. Salli se selaimen asetuksissa.",
    unavailable: "Sijainti ei ole käytettävissä. Yritä uudelleen.",
    timedOut: "Sijainnin hakeminen kesti liian kauan. Yritä uudelleen.",
    failed: "Sijaintia ei saatu.",
  },
  hero: {
    feels: "Tuntuu",
    high: "Ylin",
    low: "Alin",
  },
  stats: {
    wind: "Tuuli",
    humidity: "Kosteus",
    pressure: "Ilmanpaine",
    uv: "UV-indeksi",
    uvLevels: {
      low: "heikko",
      moderate: "kohtal.",
      high: "voimakas",
      veryHigh: "hyvin voim.",
      extreme: "äärimmäinen",
    },
    visibility: "Näkyvyys",
    cloud: "Pilvisyys",
    precip: "Sade",
    dewPoint: "Kastepiste",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Auringonnousu", sunset: "Auringonlasku" },
  hourly: {
    title: (hours) => plural("fi", hours, { one: "Seuraava tunti", other: `Seuraavat ${hours} tuntia` }),
    temperature: "Lämpötila",
  },
  weekly: {
    label: (days) => `${days} päivän ennuste`,
    precip: "Sade",
    wind: "Tuuli",
    uvMax: "UV maks.",
  },
  footer: {
    updated: (time) => `Open-Meteo · Päivitetty ${time}`,
    refresh: "Päivitä sää",
    source: "Näytä lähdekoodi GitHubissa",
    coords: (lat, lon) => `Lev. ${lat} · Pit. ${lon}`,
  },
  map: {
    label: "Valitse sijainti kartalta",
    closePanel: "Sulje karttapaneeli",
    title: "Valitse sijainti",
    selected: "Valittu",
    hint: "Valitse napsauttamalla karttaa",
    confirm: "Käytä tätä sijaintia",
  },
};

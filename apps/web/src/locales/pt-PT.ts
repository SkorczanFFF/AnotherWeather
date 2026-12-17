import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const ptPT: WebText = {
  loading: {
    first: "A obter o tempo",
    place: (place) => `A carregar ${place}`,
    location: "A carregar a sua localização",
    units: (symbol) => `A mudar para ${symbol}`,
    language: "A mudar o idioma",
    map: "A carregar o mapa",
  },
  errors: {
    notFound: "Cidade não encontrada. Verifique o nome e tente novamente.",
    unavailable: "O serviço meteorológico está temporariamente indisponível.",
    network: "Erro de rede. Verifique a sua ligação.",
  },
  navbar: {
    search: "Pesquisar cidade…",
    searchLabel: "Pesquisar cidade",
    searching: "A pesquisar…",
    submit: "Pesquisar",
    clear: "Limpar",
    map: "Escolher local no mapa",
    tab: "Extensão: o céu num novo separador",
  },
  toasts: {
    invalidCity: "Introduza um nome de cidade válido.",
  },
  hero: {
    high: "Máx.",
    low: "Mín.",
  },
  stats: {
    pressure: "Pressão",
    uv: "Índice UV",
    uvLevels: { low: "baixo", moderate: "moderado", high: "elevado", veryHigh: "muito elevado", extreme: "extremo" },
    visibility: "Visibilidade",
    cloud: "Nebulosidade",
    precip: "Precip.",
    dewPoint: "Ponto de orvalho",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Nascer do sol", sunset: "Pôr do sol" },
  hourly: {
    title: (hours) => plural("pt-PT", hours, { one: "Próxima hora", other: `Próximas ${hours} horas` }),
    temperature: "Temperatura",
  },
  weekly: {
    label: (days) => `Previsão a ${days} ${plural("pt-PT", days, { one: "dia", other: "dias" })}`,
    precip: "Precip.",
    uvMax: "UV máx.",
  },
  footer: {
    updated: (time) => `Open-Meteo · Atualizado: ${time}`,
    refresh: "Atualizar o tempo",
    source: "Ver código-fonte no GitHub",
    coords: (lat, lon) => `Lat. ${lat} · Long. ${lon}`,
  },
  map: {
    label: "Escolha um local no mapa",
    closePanel: "Fechar o painel do mapa",
    title: "Escolher local",
    selected: "Selecionado",
    hint: "Clique no mapa para escolher",
    confirm: "Usar este local",
  },
  settings: {
    glassHint: "Quanto do céu se vê através dos cartões e dos painéis.",
    qualityHint: "Auto baixa a qualidade quando a fluidez cai.",
  },
};

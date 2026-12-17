import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const ptBR: WebText = {
  loading: {
    first: "Carregando a previsão",
    place: (place) => `Carregando ${place}`,
    location: "Carregando sua localização",
    units: (symbol) => `Mudando para ${symbol}`,
    language: "Mudando o idioma",
    map: "Carregando o mapa",
  },
  errors: {
    notFound: "Cidade não encontrada. Verifique o nome e tente de novo.",
    unavailable: "O serviço de previsão do tempo está temporariamente indisponível.",
    network: "Erro de rede. Verifique sua conexão.",
  },
  navbar: {
    search: "Pesquisar cidade…",
    searchLabel: "Pesquisar cidade",
    searching: "Pesquisando…",
    submit: "Pesquisar",
    clear: "Limpar",
    map: "Escolher local no mapa",
    tab: "Extensão: o céu em uma nova aba",
  },
  toasts: {
    invalidCity: "Digite um nome de cidade válido.",
  },
  hero: {
    high: "Máx.",
    low: "Mín.",
  },
  stats: {
    pressure: "Pressão",
    uv: "Índice UV",
    uvLevels: { low: "baixo", moderate: "moderado", high: "alto", veryHigh: "muito alto", extreme: "extremo" },
    visibility: "Visibilidade",
    cloud: "Nebulosidade",
    precip: "Precip.",
    dewPoint: "Ponto de orvalho",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Nascer do sol", sunset: "Pôr do sol" },
  hourly: {
    title: (hours) => plural("pt-BR", hours, { one: "Próxima hora", other: `Próximas ${hours} horas` }),
    temperature: "Temperatura",
  },
  weekly: {
    label: (days) => `Previsão para ${days} ${plural("pt-BR", days, { one: "dia", other: "dias" })}`,
    precip: "Precip.",
    uvMax: "UV máx.",
  },
  footer: {
    updated: (time) => `Open-Meteo · Atualizado: ${time}`,
    refresh: "Atualizar a previsão",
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
    glassHint: "Quanto do céu aparece através dos cartões e dos painéis.",
    qualityHint: "Auto reduz a qualidade quando a fluidez cai.",
  },
};

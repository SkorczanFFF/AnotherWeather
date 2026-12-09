import { plural } from "@yaw/weather/lang";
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
    useLocation: "Usar minha localização",
    locating: "Localizando…",
    search: "Pesquisar cidade…",
    searchLabel: "Pesquisar cidade",
    searching: "Pesquisando…",
    submit: "Pesquisar",
    map: "Escolher local no mapa",
    units: "Unidades",
    language: "Idioma",
  },
  toasts: {
    invalidCity: "Digite um nome de cidade válido.",
    noGeolocation: "Seu navegador não é compatível com geolocalização.",
    denied: "Permissão de localização negada. Ative-a nas configurações do navegador.",
    unavailable: "Localização indisponível. Tente de novo.",
    timedOut: "A solicitação de localização expirou. Tente de novo.",
    failed: "Não foi possível obter a localização.",
  },
  hero: {
    feels: "Sensação",
    high: "Máx.",
    low: "Mín.",
  },
  stats: {
    wind: "Vento",
    humidity: "Umidade",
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
    wind: "Vento",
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
};

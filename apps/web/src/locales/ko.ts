import type { WebText } from "./en";

export const ko: WebText = {
  loading: {
    first: "날씨를 가져오는 중",
    place: (place) => `${place} 불러오는 중`,
    location: "내 위치 불러오는 중",
    units: (symbol) => `${symbol} 단위로 전환 중`,
    language: "언어 전환 중",
    map: "지도 불러오는 중",
  },
  errors: {
    notFound: "도시를 찾을 수 없습니다. 이름을 확인하고 다시 시도하세요.",
    unavailable: "날씨 서비스를 일시적으로 사용할 수 없습니다.",
    network: "네트워크 오류입니다. 연결을 확인하세요.",
  },
  navbar: {
    search: "도시 검색…",
    searchLabel: "도시 검색",
    searching: "검색 중…",
    submit: "검색",
    clear: "지우기",
    map: "지도에서 위치 선택",
    tab: "확장 프로그램: 새 탭에 하늘을",
  },
  toasts: {
    invalidCity: "올바른 도시 이름을 입력하세요.",
  },
  hero: {
    high: "최고",
    low: "최저",
  },
  stats: {
    pressure: "기압",
    uv: "자외선 지수",
    uvLevels: { low: "낮음", moderate: "보통", high: "높음", veryHigh: "매우 높음", extreme: "위험" },
    visibility: "가시거리",
    cloud: "운량",
    precip: "강수량",
    dewPoint: "이슬점",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "일출", sunset: "일몰" },
  hourly: {
    title: (hours) => `향후 ${hours}시간`,
    temperature: "기온",
  },
  weekly: {
    label: (days) => `${days}일 예보`,
    precip: "강수량",
    uvMax: "최대 UV",
  },
  footer: {
    updated: (time) => `Open-Meteo · ${time} 업데이트`,
    refresh: "날씨 새로고침",
    source: "GitHub에서 소스 보기",
    coords: (lat, lon) => `위도 ${lat} · 경도 ${lon}`,
  },
  map: {
    label: "지도에서 위치 선택",
    closePanel: "지도 패널 닫기",
    title: "위치 선택",
    selected: "선택됨",
    hint: "지도를 클릭하여 선택",
    confirm: "이 위치 사용",
  },
  settings: {
    glassHint: "카드와 패널 너머로 보이는 하늘의 양입니다.",
    qualityHint: "‘자동’은 프레임이 떨어지면 품질을 낮춥니다.",
  },
};

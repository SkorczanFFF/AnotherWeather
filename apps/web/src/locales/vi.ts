import type { WebText } from "./en";

export const vi: WebText = {
  loading: {
    first: "Đang tải thời tiết",
    place: (place) => `Đang tải ${place}`,
    location: "Đang tải vị trí của bạn",
    units: (symbol) => `Đang chuyển sang ${symbol}`,
    language: "Đang đổi ngôn ngữ",
    map: "Đang tải bản đồ",
  },
  errors: {
    notFound: "Không tìm thấy thành phố. Hãy kiểm tra tên và thử lại.",
    unavailable: "Dịch vụ thời tiết tạm thời không khả dụng.",
    network: "Lỗi mạng. Hãy kiểm tra kết nối của bạn.",
  },
  navbar: {
    search: "Tìm thành phố…",
    searchLabel: "Tìm thành phố",
    searching: "Đang tìm…",
    submit: "Tìm kiếm",
    clear: "Xóa",
    map: "Chọn vị trí trên bản đồ",
    tab: "Tiện ích: bầu trời trong thẻ mới",
  },
  toasts: {
    invalidCity: "Hãy nhập tên thành phố hợp lệ.",
  },
  hero: {
    high: "Cao nhất",
    low: "Thấp nhất",
  },
  stats: {
    pressure: "Áp suất",
    uv: "Chỉ số UV",
    uvLevels: { low: "thấp", moderate: "trung bình", high: "cao", veryHigh: "rất cao", extreme: "cực cao" },
    visibility: "Tầm nhìn",
    cloud: "Lượng mây",
    precip: "Lượng mưa",
    dewPoint: "Điểm sương",
  },
  units: { hPa: "hPa", km: "km" },
  sun: { sunrise: "Mặt trời mọc", sunset: "Mặt trời lặn" },
  hourly: {
    title: (hours) => `${hours} giờ tới`,
    temperature: "Nhiệt độ",
  },
  weekly: {
    label: (days) => `Dự báo ${days} ngày`,
    precip: "Lượng mưa",
    uvMax: "UV tối đa",
  },
  footer: {
    updated: (time) => `Open-Meteo · Cập nhật lúc ${time}`,
    refresh: "Làm mới thời tiết",
    source: "Xem mã nguồn trên GitHub",
    coords: (lat, lon) => `Vĩ độ ${lat} · Kinh độ ${lon}`,
  },
  map: {
    label: "Chọn vị trí trên bản đồ",
    closePanel: "Đóng bảng bản đồ",
    title: "Chọn vị trí",
    selected: "Đã chọn",
    hint: "Nhấp vào bản đồ để chọn",
    confirm: "Dùng vị trí này",
  },
  settings: {
    glassHint: "Mức độ bầu trời nhìn thấy qua các thẻ và bảng.",
    qualityHint: "Tự động giảm một mức khi tốc độ khung hình giảm.",
  },
};

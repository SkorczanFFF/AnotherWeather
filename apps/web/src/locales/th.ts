import type { WebText } from "./en";

export const th: WebText = {
  loading: {
    first: "กำลังโหลดสภาพอากาศ",
    place: (place) => `กำลังโหลด ${place}`,
    location: "กำลังโหลดตำแหน่งของคุณ",
    units: (symbol) => `กำลังเปลี่ยนเป็น ${symbol}`,
    language: "กำลังเปลี่ยนภาษา",
    map: "กำลังโหลดแผนที่",
  },
  errors: {
    notFound: "ไม่พบเมือง โปรดตรวจสอบชื่อแล้วลองอีกครั้ง",
    unavailable: "บริการสภาพอากาศไม่พร้อมใช้งานชั่วคราว",
    network: "เครือข่ายขัดข้อง โปรดตรวจสอบการเชื่อมต่อ",
  },
  navbar: {
    search: "ค้นหาเมือง…",
    searchLabel: "ค้นหาเมือง",
    searching: "กำลังค้นหา…",
    submit: "ค้นหา",
    clear: "ล้าง",
    map: "เลือกตำแหน่งจากแผนที่",
    tab: "ส่วนขยาย: ท้องฟ้าในแท็บใหม่",
  },
  toasts: {
    invalidCity: "โปรดป้อนชื่อเมืองที่ถูกต้อง",
  },
  hero: {
    high: "สูงสุด",
    low: "ต่ำสุด",
  },
  stats: {
    pressure: "ความกดอากาศ",
    uv: "ดัชนี UV",
    uvLevels: { low: "ต่ำ", moderate: "ปานกลาง", high: "สูง", veryHigh: "สูงมาก", extreme: "อันตราย" },
    visibility: "ทัศนวิสัย",
    cloud: "ปริมาณเมฆ",
    precip: "ปริมาณฝน",
    dewPoint: "จุดน้ำค้าง",
  },
  units: { hPa: "hPa", km: "กม." },
  sun: { sunrise: "พระอาทิตย์ขึ้น", sunset: "พระอาทิตย์ตก" },
  hourly: {
    title: (hours) => `${hours} ชั่วโมงข้างหน้า`,
    temperature: "อุณหภูมิ",
  },
  weekly: {
    label: (days) => `พยากรณ์ ${days} วัน`,
    precip: "ปริมาณฝน",
    uvMax: "UV สูงสุด",
  },
  footer: {
    updated: (time) => `Open-Meteo · อัปเดตเมื่อ ${time}`,
    refresh: "รีเฟรชสภาพอากาศ",
    source: "ดูซอร์สโค้ดบน GitHub",
    coords: (lat, lon) => `ละติจูด ${lat} · ลองจิจูด ${lon}`,
  },
  map: {
    label: "เลือกตำแหน่งบนแผนที่",
    closePanel: "ปิดแผงแผนที่",
    title: "เลือกตำแหน่ง",
    selected: "ที่เลือก",
    hint: "คลิกบนแผนที่เพื่อเลือก",
    confirm: "ใช้ตำแหน่งนี้",
  },
  settings: {
    glassHint: "ท้องฟ้าจะมองเห็นผ่านการ์ดและแผงมากน้อยเพียงใด",
    qualityHint: "อัตโนมัติจะลดระดับลงเมื่อเฟรมเรตตก",
  },
};

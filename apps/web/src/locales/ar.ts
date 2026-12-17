import { plural } from "@aw/weather/lang";
import type { WebText } from "./en";

export const ar: WebText = {
  loading: {
    first: "جارٍ جلب بيانات الطقس",
    place: (place) => `جارٍ تحميل ${place}`,
    location: "جارٍ تحميل موقعك",
    units: (symbol) => `جارٍ التبديل إلى ${symbol}`,
    language: "جارٍ تغيير اللغة",
    map: "جارٍ تحميل الخريطة",
  },
  errors: {
    notFound: "لم يتم العثور على المدينة. تحقق من الاسم وحاول مرة أخرى.",
    unavailable: "خدمة الطقس غير متاحة مؤقتًا.",
    network: "خطأ في الشبكة. تحقق من اتصالك بالإنترنت.",
  },
  navbar: {
    search: "ابحث عن مدينة…",
    searchLabel: "البحث عن مدينة",
    searching: "جارٍ البحث…",
    submit: "بحث",
    clear: "مسح",
    map: "اختيار موقع من الخريطة",
    tab: "إضافة: السماء في علامة تبويب جديدة",
  },
  toasts: {
    invalidCity: "أدخل اسم مدينة صالحًا.",
  },
  hero: {
    high: "العظمى",
    low: "الصغرى",
  },
  stats: {
    pressure: "الضغط",
    uv: "مؤشر UV",
    uvLevels: { low: "منخفض", moderate: "معتدل", high: "مرتفع", veryHigh: "مرتفع جدًا", extreme: "شديد" },
    visibility: "مدى الرؤية",
    cloud: "الغطاء السحابي",
    precip: "الهطول",
    dewPoint: "نقطة الندى",
  },
  units: { hPa: "هكتوباسكال", km: "كم" },
  sun: { sunrise: "الشروق", sunset: "الغروب" },
  hourly: {
    title: (hours) =>
      plural("ar", hours, {
        zero: `الـ${hours} ساعة القادمة`,
        one: "الساعة القادمة",
        two: "الساعتان القادمتان",
        few: `الـ${hours} ساعات القادمة`,
        many: `الـ${hours} ساعة القادمة`,
        other: `الـ${hours} ساعة القادمة`,
      }),
    temperature: "درجة الحرارة",
  },
  weekly: {
    label: (days) =>
      plural("ar", days, {
        zero: `توقعات ${days} يوم`,
        one: "توقعات يوم واحد",
        two: "توقعات يومين",
        few: `توقعات ${days} أيام`,
        many: `توقعات ${days} يومًا`,
        other: `توقعات ${days} يوم`,
      }),
    precip: "الهطول",
    uvMax: "أقصى UV",
  },
  footer: {
    updated: (time) => `Open-Meteo · آخر تحديث ${time}`,
    refresh: "تحديث بيانات الطقس",
    source: "عرض رمز المصدر على GitHub",
    coords: (lat, lon) => `خط العرض ${lat} · خط الطول ${lon}`,
  },
  map: {
    label: "اختيار موقع على الخريطة",
    closePanel: "إغلاق لوحة الخريطة",
    title: "اختيار موقع",
    selected: "الموقع المحدد",
    hint: "انقر على الخريطة للاختيار",
    confirm: "استخدام هذا الموقع",
  },
  settings: {
    glassHint: "مقدار ما يظهر من السماء عبر البطاقات واللوحات.",
    qualityHint: "يخفض الوضع التلقائي الجودة عند انخفاض معدل الإطارات.",
  },
};

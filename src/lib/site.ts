export const site = {
  name: "Asali",
  fullName: "Asali Honey",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "255700000000",
  email: "hello@asali.co.tz",
  address: "Dar es Salaam, Tanzania",
};

export const TZ_REGIONS = [
  "Arusha", "Dar es Salaam", "Dodoma", "Geita", "Iringa", "Kagera", "Katavi", "Kigoma",
  "Kilimanjaro", "Lindi", "Manyara", "Mara", "Mbeya", "Morogoro", "Mtwara", "Mwanza",
  "Njombe", "Pemba North", "Pemba South", "Pwani", "Rukwa", "Ruvuma", "Shinyanga", "Simiyu",
  "Singida", "Songwe", "Tabora", "Tanga", "Unguja North", "Unguja South", "Unguja Urban West",
] as const;

export const MNO_PROVIDERS = [
  { id: "Mpesa", label: "M-Pesa (Vodacom)" },
  { id: "Tigo", label: "Mixx by Yas (Tigo Pesa)" },
  { id: "Airtel", label: "Airtel Money" },
  { id: "Halopesa", label: "HaloPesa" },
  { id: "Azampesa", label: "AzamPesa" },
] as const;

export type MnoProvider = (typeof MNO_PROVIDERS)[number]["id"];

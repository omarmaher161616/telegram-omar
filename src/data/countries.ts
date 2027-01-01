export interface Country {
  id: string;
  name: string;
  dialCode: string;
  flag: string;
  digits: number;
}

export const countries: Country[] = [
  {
    id: "PS",
    name: "Palestine",
    dialCode: "+970",
    flag: "🇵🇸",
    digits: 9,
  },
  {
    id: "EG",
    name: "Egypt",
    dialCode: "+20",
    flag: "🇪🇬",
    digits: 10,
  },
  {
    id: "JO",
    name: "Jordan",
    dialCode: "+962",
    flag: "🇯🇴",
    digits: 9,
  },
  {
    id: "SA",
    name: "Saudi Arabia",
    dialCode: "+966",
    flag: "🇸🇦",
    digits: 9,
  },
  {
    id: "AE",
    name: "United Arab Emirates",
    dialCode: "+971",
    flag: "🇦🇪",
    digits: 9,
  },
  {
    id: "QA",
    name: "Qatar",
    dialCode: "+974",
    flag: "🇶🇦",
    digits: 8,
  },
  {
    id: "KW",
    name: "Kuwait",
    dialCode: "+965",
    flag: "🇰🇼",
    digits: 8,
  },
  {
    id: "BH",
    name: "Bahrain",
    dialCode: "+973",
    flag: "🇧🇭",
    digits: 8,
  },
  {
    id: "OM",
    name: "Oman",
    dialCode: "+968",
    flag: "🇴🇲",
    digits: 8,
  },
  {
    id: "IQ",
    name: "Iraq",
    dialCode: "+964",
    flag: "🇮🇶",
    digits: 10,
  },
  {
    id: "TR",
    name: "Turkey",
    dialCode: "+90",
    flag: "🇹🇷",
    digits: 10,
  },
  {
    id: "US",
    name: "United States",
    dialCode: "+1",
    flag: "🇺🇸",
    digits: 10,
  },
  {
    id: "GB",
    name: "United Kingdom",
    dialCode: "+44",
    flag: "🇬🇧",
    digits: 10,
  },
  {
    id: "DE",
    name: "Germany",
    dialCode: "+49",
    flag: "🇩🇪",
    digits: 10,
  },
  {
    id: "FR",
    name: "France",
    dialCode: "+33",
    flag: "🇫🇷",
    digits: 9,
  },
];
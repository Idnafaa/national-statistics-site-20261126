// Kavaria — the National Statistics Office's own dataset.
// Every figure on the site comes from this one file, so tables, charts
// and KPI cards always agree with each other. Kavaria is a fictional
// country invented for this site; the numbers are a coherent invented
// dataset, not figures copied from any real statistical office.
window.KAV = {
  country: "Republic of Kavaria",
  office: "National Statistics Office of Kavaria",
  capital: "Meridia",
  currency: "kavar",
  currencyCode: "KVR",
  updated: "26 November 2026",
  population2025: 8420, // thousands
  regions: [
    { id: "meridia",  name: "Meridia City", capital: "Meridia",   pop: 1940, area: 812,  gdpPc: 98400, unemp: 4.6, medianAge: 36.8 },
    { id: "northport",name: "Northport",    capital: "Northport", pop: 1280, area: 4210, gdpPc: 81200, unemp: 5.1, medianAge: 38.2 },
    { id: "valdris",  name: "Valdris",      capital: "Valdris",   pop: 1150, area: 6380, gdpPc: 68900, unemp: 5.9, medianAge: 39.4 },
    { id: "tarnova",  name: "Tarnova",      capital: "Tarnova",   pop: 980,  area: 5140, gdpPc: 64100, unemp: 6.3, medianAge: 40.1 },
    { id: "eastfield",name: "Eastfield",    capital: "Eastfield", pop: 860,  area: 7290, gdpPc: 59700, unemp: 5.8, medianAge: 39.7 },
    { id: "southridge",name:"Southridge",   capital: "Southridge",pop: 740,  area: 4860, gdpPc: 62300, unemp: 5.5, medianAge: 40.6 },
    { id: "coastline",name: "Coastline",    capital: "Port Selin",pop: 690,  area: 2970, gdpPc: 71800, unemp: 4.9, medianAge: 38.9 },
    { id: "highland", name: "Highland",     capital: "Kestrel",   pop: 780,  area: 9120, gdpPc: 54200, unemp: 6.7, medianAge: 41.3 }
  ],
  // Population in millions, 2015-2025
  popYears: [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
  popTotal: [7.81,7.88,7.95,8.02,8.09,8.14,8.19,8.25,8.31,8.37,8.42],
  // Age structure 2025, thousands. Male + female = 8,420.
  ageGroups: [
    { label: "0–14",  value: 1480 },
    { label: "15–24", value: 1060 },
    { label: "25–44", value: 2310 },
    { label: "45–64", value: 2180 },
    { label: "65+",   value: 1390 }
  ],
  // Population pyramid, 2025, thousands. Male + female = 8,420.
  pyramid: [
    { band: "0–4",   m: 250, f: 240 }, { band: "5–9",   m: 255, f: 245 },
    { band: "10–14", m: 255, f: 245 }, { band: "15–19", m: 270, f: 260 },
    { band: "20–24", m: 275, f: 255 }, { band: "25–29", m: 290, f: 280 },
    { band: "30–34", m: 295, f: 285 }, { band: "35–39", m: 295, f: 285 },
    { band: "40–44", m: 290, f: 290 }, { band: "45–49", m: 285, f: 285 },
    { band: "50–54", m: 275, f: 280 }, { band: "55–59", m: 265, f: 275 },
    { band: "60–64", m: 250, f: 265 }, { band: "65–69", m: 220, f: 245 },
    { band: "70–74", m: 180, f: 215 }, { band: "75–79", m: 130, f: 170 },
    { band: "80+",   m: 95,  f: 125 }
  ],
  // GDP, billion kavar, nominal
  gdpYears: [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
  gdp:      [412, 428, 447, 469, 488, 471, 502, 541, 566, 589, 612],
  gdpGrowth:[3.9, 4.4, 4.9, 4.1, -3.5, 6.6, 7.8, 4.6, 4.1, 3.9], // 2016-2025
  gdpGrowthYears: [2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
  gdpPerCapita2025: 72700,
  sectors: [
    { name: "Services",     share: 58.4, value: 357.4 },
    { name: "Industry",     share: 27.1, value: 165.9 },
    { name: "Construction", share: 7.7,  value: 47.1 },
    { name: "Agriculture",  share: 6.8,  value: 41.6 }
  ],
  tradeYears: [2021,2022,2023,2024,2025],
  exports: [118.4, 132.7, 139.8, 144.1, 148.6],
  imports: [121.9, 134.8, 137.5, 139.6, 141.2],
  // CPI inflation, annual %, 2015-2025
  cpiYears: [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
  cpi:      [2.1, 1.8, 2.4, 2.9, 2.2, 1.4, 3.1, 6.8, 4.9, 3.4, 2.7],
  basket: [
    { item: "Food & non-alcoholic drinks", weight: 24.5, change: 3.4 },
    { item: "Housing, water & energy",     weight: 21.8, change: 2.9 },
    { item: "Transport",                   weight: 13.6, change: 1.8 },
    { item: "Recreation & culture",        weight: 8.1,  change: 2.2 },
    { item: "Health",                      weight: 7.4,  change: 2.5 },
    { item: "Education",                   weight: 6.2,  change: 2.1 },
    { item: "Clothing & footwear",         weight: 5.3,  change: 1.6 },
    { item: "Communication",               weight: 4.1,  change: 0.4 },
    { item: "Other goods & services",      weight: 9.0,  change: 2.8 }
  ],
  // Unemployment, %, 2015-2025
  unempYears: [2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],
  unemp:      [7.8, 7.4, 7.1, 6.6, 6.2, 8.9, 7.7, 6.8, 6.1, 5.7, 5.4],
  unempByAge: [
    { group: "15–24", rate: 12.8 },
    { group: "25–34", rate: 6.9 },
    { group: "35–44", rate: 4.6 },
    { group: "45–54", rate: 4.1 },
    { group: "55–64", rate: 3.8 }
  ],
  employmentBySector: [
    { sector: "Services",     jobs: 2410 },
    { sector: "Industry",     jobs: 1050 },
    { sector: "Agriculture",  jobs: 620 },
    { sector: "Construction", jobs: 380 }
  ],
  labourForce: 4715, // thousands, 2025
  employed: 4460,    // thousands, 2025
  unemployed: 255,   // thousands, 2025
  gov: { revenuePct: 31.2, spendingPct: 33.8, deficitPct: 2.6, debtPct: 48.7 },
  society: {
    lifeExpectancy: 78.9, lifeMale: 76.4, lifeFemale: 81.5,
    infantMortality: 4.2, literacy: 98.7,
    primaryEnrolment: 99.1, tertiaryEnrolment: 54.2,
    renewablesShare: 41.3, electricityTwh: 28.4
  },
  releases: [
    { date: "11 Dec 2026", title: "Consumer prices, November 2026", section: "Prices" },
    { date: "18 Dec 2026", title: "Labour force survey, Q3 2026", section: "Labour" },
    { date: "15 Jan 2027", title: "Population estimate, 1 January 2027", section: "Population" },
    { date: "29 Jan 2027", title: "National accounts, Q4 2026", section: "Economy" },
    { date: "12 Feb 2027", title: "Regional statistics yearbook 2026", section: "Regions" },
    { date: "26 Feb 2027", title: "Consumer prices, January 2027", section: "Prices" }
  ],
  headlines: [
    { title: "Consumer prices rose 2.7% in the year to October 2026", detail: "Food prices up 3.4%, housing up 2.9%; the lowest annual rate since 2021.", route: "#/prices" },
    { title: "Unemployment falls to 5.4%, the lowest in a decade", detail: "255,000 people out of work from a labour force of 4.72 million.", route: "#/labour" },
    { title: "Economy grew 3.9% in 2025; GDP reaches 612 billion kavar", detail: "Services drove growth at 58.4% of output; exports beat imports by 7.4 billion.", route: "#/economy" },
    { title: "Population reaches 8.42 million; Meridia City passes 1.9 million", detail: "Highland is the oldest region, median age 41.3; Meridia City the youngest at 36.8.", route: "#/population" }
  ]
};

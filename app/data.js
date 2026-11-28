// data.js — the dataset behind Atlas Stats.
// One job: hold the figures. No logic, no formatting — app.js reads from here.
//
// Figures are rounded approximations compiled from public sources:
// population is the UN World Population Prospects 2024 mid-year estimate,
// GDP and GDP per capita are World Bank / IMF nominal figures in current
// US dollars, life expectancy is the World Bank series, land area is the
// World Bank land-area series. Treat every number as "about", not exact.
window.NS_DATA = {
  meta: {
    title: 'Atlas Stats',
    referenceYear: 2024,
    histYears: [2000, 2005, 2010, 2015, 2020, 2024],
    sourceLine: 'Approximations compiled from UN World Population Prospects 2024 and World Bank / IMF series. Figures are rounded; see each view for the reference year.',
    metricYears: {
      pop: { label: 'Population', source: 'UN World Population Prospects', year: 2024 },
      gdp: { label: 'GDP (nominal)', source: 'World Bank / IMF', year: 2024 },
      gdpPerCapita: { label: 'GDP per capita', source: 'World Bank / IMF', year: 2024 },
      life: { label: 'Life expectancy', source: 'World Bank', year: 2023 },
      area: { label: 'Land area', source: 'World Bank', year: 2022 },
      density: { label: 'Density (derived)', source: 'Population / land area', year: 2024 }
    },
    about: 'Atlas Stats tracks the 30 most populous countries — together about 6.2 billion people and $91 trillion of GDP — with rankings, head-to-head comparisons, country profiles and charts. Every figure is a rounded approximation from the public sources named on this page, meant for orientation rather than citation.'
  },
  // pop: millions of people. gdp: billions of current US dollars.
  // gdpPerCapita: current US dollars. life: years at birth. area: km^2.
  // hist: population in millions at meta.histYears.
  countries: [
    { name: 'India', capital: 'New Delhi', region: 'Asia', pop: 1450.9, gdp: 3913, gdpPerCapita: 2698, life: 72.0, area: 3287263, hist: [1057.0, 1150.9, 1234.3, 1310.2, 1396.4, 1450.9] },
    { name: 'China', capital: 'Beijing', region: 'Asia', pop: 1408.0, gdp: 18530, gdpPerCapita: 13180, life: 78.0, area: 9596961, hist: [1267.4, 1307.6, 1339.7, 1376.5, 1411.1, 1408.0] },
    { name: 'United States', capital: 'Washington, D.C.', region: 'Americas', pop: 340.1, gdp: 29180, gdpPerCapita: 85800, life: 78.5, area: 9833517, hist: [282.2, 295.5, 309.3, 321.4, 331.5, 340.1] },
    { name: 'Indonesia', capital: 'Jakarta', region: 'Asia', pop: 283.5, gdp: 1396, gdpPerCapita: 4924, life: 71.0, area: 1904569, hist: [211.5, 226.3, 241.6, 258.4, 272.0, 283.5] },
    { name: 'Pakistan', capital: 'Islamabad', region: 'Asia', pop: 251.3, gdp: 375, gdpPerCapita: 1492, life: 67.6, area: 881913, hist: [142.0, 158.6, 179.4, 199.4, 220.9, 251.3] },
    { name: 'Nigeria', capital: 'Abuja', region: 'Africa', pop: 232.7, gdp: 188, gdpPerCapita: 808, life: 54.5, area: 923768, hist: [122.3, 139.6, 159.4, 181.1, 206.1, 232.7] },
    { name: 'Brazil', capital: 'Brasilia', region: 'Americas', pop: 216.4, gdp: 2171, gdpPerCapita: 10032, life: 75.8, area: 8515767, hist: [174.8, 186.1, 195.7, 204.5, 213.2, 216.4] },
    { name: 'Bangladesh', capital: 'Dhaka', region: 'Asia', pop: 174.7, gdp: 437, gdpPerCapita: 2501, life: 74.7, area: 147570, hist: [127.7, 139.0, 148.7, 157.8, 166.3, 174.7] },
    { name: 'Russia', capital: 'Moscow', region: 'Europe', pop: 144.8, gdp: 2021, gdpPerCapita: 13957, life: 73.0, area: 17098242, hist: [146.6, 143.7, 142.9, 144.1, 144.1, 144.8] },
    { name: 'Ethiopia', capital: 'Addis Ababa', region: 'Africa', pop: 129.7, gdp: 164, gdpPerCapita: 1264, life: 67.0, area: 1104300, hist: [66.5, 77.4, 89.2, 102.5, 115.0, 129.7] },
    { name: 'Mexico', capital: 'Mexico City', region: 'Americas', pop: 129.7, gdp: 1848, gdpPerCapita: 14248, life: 75.0, area: 1964375, hist: [98.9, 105.0, 112.5, 119.9, 126.0, 129.7] },
    { name: 'Japan', capital: 'Tokyo', region: 'Asia', pop: 123.8, gdp: 4026, gdpPerCapita: 32520, life: 84.0, area: 377930, hist: [126.8, 127.8, 128.1, 127.1, 125.8, 123.8] },
    { name: 'Egypt', capital: 'Cairo', region: 'Africa', pop: 116.5, gdp: 331, gdpPerCapita: 2841, life: 71.6, area: 1002450, hist: [69.9, 78.3, 87.8, 97.0, 107.5, 116.5] },
    { name: 'Philippines', capital: 'Manila', region: 'Asia', pop: 114.9, gdp: 461, gdpPerCapita: 4012, life: 72.2, area: 300000, hist: [77.9, 85.3, 93.0, 101.0, 109.0, 114.9] },
    { name: 'DR Congo', capital: 'Kinshasa', region: 'Africa', pop: 109.3, gdp: 71, gdpPerCapita: 650, life: 61.0, area: 2344858, hist: [48.0, 57.5, 67.8, 79.3, 92.9, 109.3] },
    { name: 'Vietnam', capital: 'Hanoi', region: 'Asia', pop: 101.0, gdp: 476, gdpPerCapita: 4713, life: 74.6, area: 331212, hist: [77.6, 82.4, 87.4, 92.7, 97.4, 101.0] },
    { name: 'Iran', capital: 'Tehran', region: 'Asia', pop: 90.6, gdp: 437, gdpPerCapita: 4823, life: 77.0, area: 1648195, hist: [66.1, 70.5, 75.2, 79.1, 84.0, 90.6] },
    { name: 'Turkey', capital: 'Ankara', region: 'Asia', pop: 85.5, gdp: 1323, gdpPerCapita: 15474, life: 77.3, area: 783562, hist: [64.3, 68.1, 72.8, 78.2, 83.6, 85.5] },
    { name: 'Germany', capital: 'Berlin', region: 'Europe', pop: 84.5, gdp: 4659, gdpPerCapita: 55130, life: 81.2, area: 357588, hist: [82.2, 82.5, 81.8, 81.7, 83.2, 84.5] },
    { name: 'Thailand', capital: 'Bangkok', region: 'Asia', pop: 71.7, gdp: 526, gdpPerCapita: 7336, life: 79.7, area: 513120, hist: [62.3, 65.1, 67.3, 69.1, 71.6, 71.7] },
    { name: 'United Kingdom', capital: 'London', region: 'Europe', pop: 69.1, gdp: 3587, gdpPerCapita: 51906, life: 80.7, area: 243610, hist: [58.9, 60.4, 62.8, 65.1, 67.0, 69.1] },
    { name: 'France', capital: 'Paris', region: 'Europe', pop: 68.4, gdp: 3052, gdpPerCapita: 44620, life: 82.3, area: 551695, hist: [60.9, 63.0, 64.7, 66.5, 67.8, 68.4] },
    { name: 'South Africa', capital: 'Pretoria', region: 'Africa', pop: 64.0, gdp: 400, gdpPerCapita: 6250, life: 66.1, area: 1221037, hist: [45.0, 47.9, 51.6, 55.4, 59.3, 64.0] },
    { name: 'Italy', capital: 'Rome', region: 'Europe', pop: 59.3, gdp: 2376, gdpPerCapita: 40067, life: 83.0, area: 301340, hist: [56.9, 58.1, 59.3, 60.8, 59.6, 59.3] },
    { name: 'South Korea', capital: 'Seoul', region: 'Asia', pop: 51.7, gdp: 1870, gdpPerCapita: 36170, life: 83.5, area: 100210, hist: [47.0, 48.1, 49.6, 51.0, 51.8, 51.7] },
    { name: 'Spain', capital: 'Madrid', region: 'Europe', pop: 48.8, gdp: 1723, gdpPerCapita: 35307, life: 83.2, area: 505990, hist: [40.3, 43.8, 46.6, 46.4, 47.4, 48.8] },
    { name: 'Argentina', capital: 'Buenos Aires', region: 'Americas', pop: 46.2, gdp: 633, gdpPerCapita: 13701, life: 77.7, area: 2780400, hist: [37.0, 39.0, 41.2, 43.1, 45.0, 46.2] },
    { name: 'Canada', capital: 'Ottawa', region: 'Americas', pop: 41.5, gdp: 2241, gdpPerCapita: 54000, life: 82.6, area: 9984670, hist: [30.7, 32.3, 34.0, 35.9, 38.0, 41.5] },
    { name: 'Saudi Arabia', capital: 'Riyadh', region: 'Asia', pop: 33.9, gdp: 1065, gdpPerCapita: 31416, life: 77.6, area: 2149690, hist: [20.7, 23.4, 27.4, 30.9, 32.0, 33.9] },
    { name: 'Australia', capital: 'Canberra', region: 'Oceania', pop: 27.2, gdp: 1802, gdpPerCapita: 66250, life: 83.3, area: 7692024, hist: [19.1, 20.4, 22.0, 23.8, 25.7, 27.2] }
  ]
};

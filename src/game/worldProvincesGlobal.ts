import { CityCatalogSeed } from './worldCatalog';

/**
 * Massive real-world provincial & urban expansion across ALL countries worldwide
 * (matching Türkiye's authentic multi-province density across Europe, Asia, Americas, Africa & Oceania).
 * Merged automatically with CURATED_COUNTRIES & EXTRA_PROVINCES_BY_ISO in worldData.ts.
 */
export const GLOBAL_EXPANSION_PROVINCES_BY_ISO: Record<string, CityCatalogSeed[]> = {
  // ABD (USA) — ~38+ major states & metropolitan regions total
  '840': [
    { id: 'us_sanfrancisco', name: 'San Francisco', lon: -122.42, lat: 37.77, isCoastal: true, isMajor: true, population: 24 },
    { id: 'us_sandiego', name: 'San Diego', lon: -117.16, lat: 32.72, isCoastal: true, population: 21 },
    { id: 'us_lasvegas', name: 'Las Vegas', lon: -115.14, lat: 36.17, isCoastal: false, population: 19 },
    { id: 'us_portland', name: 'Portland', lon: -122.68, lat: 45.52, isCoastal: true, population: 18 },
    { id: 'us_saltlake', name: 'Salt Lake City', lon: -111.89, lat: 40.76, isCoastal: false, population: 17 },
    { id: 'us_albuquerque', name: 'Albuquerque', lon: -106.65, lat: 35.08, isCoastal: false, population: 16 },
    { id: 'us_sanantonio', name: 'San Antonio', lon: -98.49, lat: 29.42, isCoastal: false, population: 20 },
    { id: 'us_austin', name: 'Austin', lon: -97.74, lat: 30.27, isCoastal: false, population: 20 },
    { id: 'us_neworleans', name: 'New Orleans', lon: -90.07, lat: 29.95, isCoastal: true, population: 19 },
    { id: 'us_oklahoma', name: 'Oklahoma City', lon: -97.52, lat: 35.47, isCoastal: false, population: 17 },
    { id: 'us_kansascity', name: 'Kansas City', lon: -94.58, lat: 39.1, isCoastal: false, population: 18 },
    { id: 'us_stlouis', name: 'St. Louis', lon: -90.2, lat: 38.63, isCoastal: false, population: 19 },
    { id: 'us_memphis', name: 'Memphis', lon: -90.05, lat: 35.15, isCoastal: false, population: 17 },
    { id: 'us_nashville', name: 'Nashville', lon: -86.78, lat: 36.16, isCoastal: false, population: 18 },
    { id: 'us_tampa', name: 'Tampa', lon: -82.46, lat: 27.95, isCoastal: true, population: 19 },
    { id: 'us_charlotte', name: 'Charlotte', lon: -80.84, lat: 35.23, isCoastal: false, population: 19 },
    { id: 'us_richmond', name: 'Richmond', lon: -77.44, lat: 37.54, isCoastal: true, population: 17 },
    { id: 'us_philadelphia', name: 'Philadelphia', lon: -75.17, lat: 39.95, isCoastal: true, isMajor: true, population: 23 },
    { id: 'us_pittsburgh', name: 'Pittsburgh', lon: -80.0, lat: 40.44, isCoastal: false, population: 18 },
    { id: 'us_columbus', name: 'Columbus', lon: -82.99, lat: 39.96, isCoastal: false, population: 18 },
    { id: 'us_indianapolis', name: 'Indianapolis', lon: -86.16, lat: 39.77, isCoastal: false, population: 18 },
    { id: 'us_milwaukee', name: 'Milwaukee', lon: -87.91, lat: 43.04, isCoastal: false, population: 17 },
    { id: 'us_omaha', name: 'Omaha', lon: -95.93, lat: 41.26, isCoastal: false, population: 15 },
    { id: 'us_fargo', name: 'Fargo', lon: -96.79, lat: 46.88, isCoastal: false, population: 13 },
    { id: 'us_boise', name: 'Boise', lon: -116.2, lat: 43.62, isCoastal: false, population: 14 },
    { id: 'us_billings', name: 'Billings', lon: -108.5, lat: 45.78, isCoastal: false, population: 13 },
    { id: 'us_elpaso', name: 'El Paso', lon: -106.49, lat: 31.76, isCoastal: false, population: 16 },
    { id: 'us_savannah', name: 'Savannah', lon: -81.1, lat: 32.08, isCoastal: true, population: 15 },
    { id: 'us_buffalo', name: 'Buffalo', lon: -78.88, lat: 42.89, isCoastal: false, population: 16 },
    { id: 'us_fairbanks', name: 'Fairbanks', lon: -147.72, lat: 64.84, isCoastal: false, population: 11 },
  ],

  // Rusya (Russia) — ~32+ federal oblast & krai centers
  '643': [
    { id: 'ru_arkhangelsk', name: 'Arhangelsk', lon: 40.54, lat: 64.54, isCoastal: true, population: 15 },
    { id: 'ru_voronezh', name: 'Voronej', lon: 39.2, lat: 51.67, isCoastal: false, population: 18 },
    { id: 'ru_saratov', name: 'Saratov', lon: 46.03, lat: 51.53, isCoastal: false, population: 17 },
    { id: 'ru_krasnodar', name: 'Krasnodar', lon: 38.98, lat: 45.04, isCoastal: true, isMajor: true, population: 19 },
    { id: 'ru_astrakhan', name: 'Astrahan', lon: 48.04, lat: 46.35, isCoastal: true, population: 16 },
    { id: 'ru_grozny', name: 'Grozni', lon: 45.69, lat: 43.32, isCoastal: false, population: 15 },
    { id: 'ru_ufa', name: 'Ufa', lon: 55.97, lat: 54.73, isCoastal: false, isMajor: true, population: 19 },
    { id: 'ru_perm', name: 'Perm', lon: 56.25, lat: 58.01, isCoastal: false, population: 18 },
    { id: 'ru_chelyabinsk', name: 'Çelyabinsk', lon: 61.4, lat: 55.16, isCoastal: false, population: 19 },
    { id: 'ru_tyumen', name: 'Tümen', lon: 65.53, lat: 57.15, isCoastal: false, population: 17 },
    { id: 'ru_surgut', name: 'Surgut', lon: 73.4, lat: 61.25, isCoastal: false, population: 15 },
    { id: 'ru_tomsk', name: 'Tomsk', lon: 84.97, lat: 56.5, isCoastal: false, population: 16 },
    { id: 'ru_barnaul', name: 'Barnaul', lon: 83.76, lat: 53.35, isCoastal: false, population: 16 },
    { id: 'ru_kemerovo', name: 'Kemerovo', lon: 86.09, lat: 55.35, isCoastal: false, population: 16 },
    { id: 'ru_norilsk', name: 'Norilsk', lon: 88.2, lat: 69.35, isCoastal: false, population: 12 },
    { id: 'ru_ulanude', name: 'Ulan-Ude', lon: 107.61, lat: 51.83, isCoastal: false, population: 15 },
    { id: 'ru_chita', name: 'Çita', lon: 113.5, lat: 52.03, isCoastal: false, population: 14 },
    { id: 'ru_blagoveshchensk', name: 'Blagoveşçensk', lon: 127.54, lat: 50.28, isCoastal: false, population: 14 },
    { id: 'ru_magadan', name: 'Magadan', lon: 150.8, lat: 59.56, isCoastal: true, population: 12 },
    { id: 'ru_kamchatka', name: 'Kamçatka', lon: 158.65, lat: 53.02, isCoastal: true, population: 13 },
    { id: 'ru_sakhalin', name: 'Sahalin', lon: 142.74, lat: 46.96, isCoastal: true, population: 13 },
    { id: 'ru_smolensk', name: 'Smolensk', lon: 32.04, lat: 54.78, isCoastal: false, population: 15 },
    { id: 'ru_syktyvkar', name: 'Sıktıvkar', lon: 50.82, lat: 61.67, isCoastal: false, population: 14 },
    { id: 'ru_orenburg', name: 'Orenburg', lon: 55.1, lat: 51.77, isCoastal: false, population: 16 },
  ],

  // Çin (China) — ~30+ provincial capitals
  '156': [
    { id: 'cn_tianjin', name: 'Tientsin', lon: 117.2, lat: 39.13, isCoastal: true, isMajor: true, population: 24 },
    { id: 'cn_nanjing', name: 'Nankin', lon: 118.8, lat: 32.06, isCoastal: false, isMajor: true, population: 23 },
    { id: 'cn_hangzhou', name: 'Hangzhou', lon: 120.15, lat: 30.27, isCoastal: true, isMajor: true, population: 23 },
    { id: 'cn_shenzhen', name: 'Şenzen', lon: 114.06, lat: 22.54, isCoastal: true, isMajor: true, population: 25 },
    { id: 'cn_zhengzhou', name: 'Zhengzhou', lon: 113.63, lat: 34.75, isCoastal: false, population: 22 },
    { id: 'cn_jinan', name: 'Jinan', lon: 117.12, lat: 36.65, isCoastal: false, population: 21 },
    { id: 'cn_hefei', name: 'Hefei', lon: 117.23, lat: 31.82, isCoastal: false, population: 20 },
    { id: 'cn_changsha', name: 'Çangşa', lon: 112.94, lat: 28.23, isCoastal: false, population: 21 },
    { id: 'cn_nanchang', name: 'Nançang', lon: 115.86, lat: 28.68, isCoastal: false, population: 19 },
    { id: 'cn_nanning', name: 'Nanning', lon: 108.37, lat: 22.82, isCoastal: false, population: 19 },
    { id: 'cn_guiyang', name: 'Guiyang', lon: 106.63, lat: 26.65, isCoastal: false, population: 18 },
    { id: 'cn_lanzhou', name: 'Lanzhou', lon: 103.83, lat: 36.06, isCoastal: false, population: 18 },
    { id: 'cn_xining', name: 'Şining', lon: 101.78, lat: 36.62, isCoastal: false, population: 16 },
    { id: 'cn_yinchuan', name: 'Yinçuan', lon: 106.23, lat: 38.49, isCoastal: false, population: 16 },
    { id: 'cn_hohhot', name: 'Hohhot', lon: 111.75, lat: 40.84, isCoastal: false, population: 17 },
    { id: 'cn_taiyuan', name: 'Taiyuan', lon: 112.55, lat: 37.87, isCoastal: false, population: 19 },
    { id: 'cn_changchun', name: 'Çangçun', lon: 125.32, lat: 43.82, isCoastal: false, population: 20 },
    { id: 'cn_dalian', name: 'Dalian', lon: 121.61, lat: 38.91, isCoastal: true, population: 20 },
    { id: 'cn_kashgar', name: 'Kaşgar', lon: 75.99, lat: 39.47, isCoastal: false, population: 16 },
    { id: 'cn_haikou', name: 'Hainan', lon: 110.35, lat: 20.02, isCoastal: true, population: 17 },
    { id: 'cn_shijiazhuang', name: 'Şijiazhuang', lon: 114.51, lat: 38.04, isCoastal: false, population: 20 },
  ],

  // Hindistan (India) — ~25+ state capitals
  '356': [
    { id: 'in_pune', name: 'Pune', lon: 73.86, lat: 18.52, isCoastal: false, isMajor: true, population: 22 },
    { id: 'in_surat', name: 'Surat', lon: 72.83, lat: 21.17, isCoastal: true, population: 21 },
    { id: 'in_nagpur', name: 'Nagpur', lon: 79.09, lat: 21.15, isCoastal: false, population: 19 },
    { id: 'in_patna', name: 'Patna', lon: 85.14, lat: 25.59, isCoastal: false, population: 20 },
    { id: 'in_ranchi', name: 'Ranchi', lon: 85.31, lat: 23.34, isCoastal: false, population: 18 },
    { id: 'in_bhubaneswar', name: 'Bhubaneswar', lon: 85.82, lat: 20.3, isCoastal: true, population: 19 },
    { id: 'in_raipur', name: 'Raipur', lon: 81.63, lat: 21.25, isCoastal: false, population: 18 },
    { id: 'in_visakhapatnam', name: 'Visakhapatnam', lon: 83.22, lat: 17.69, isCoastal: true, population: 19 },
    { id: 'in_kochi', name: 'Koçi', lon: 76.27, lat: 9.93, isCoastal: true, population: 19 },
    { id: 'in_thiruvananthapuram', name: 'Kerala', lon: 76.94, lat: 8.52, isCoastal: true, population: 18 },
    { id: 'in_coimbatore', name: 'Coimbatore', lon: 76.96, lat: 11.02, isCoastal: false, population: 19 },
    { id: 'in_chandigarh', name: 'Çandigarh', lon: 76.78, lat: 30.73, isCoastal: false, population: 19 },
    { id: 'in_srinagar', name: 'Srinagar', lon: 74.8, lat: 34.08, isCoastal: false, population: 17 },
    { id: 'in_jodhpur', name: 'Jodhpur', lon: 73.02, lat: 26.24, isCoastal: false, population: 17 },
    { id: 'in_indore', name: 'Indore', lon: 75.86, lat: 22.72, isCoastal: false, population: 19 },
    { id: 'in_kanpur', name: 'Kanpur', lon: 80.33, lat: 26.45, isCoastal: false, population: 20 },
    { id: 'in_imphal', name: 'Imphal', lon: 93.94, lat: 24.82, isCoastal: false, population: 15 },
    { id: 'in_goa', name: 'Goa', lon: 73.83, lat: 15.49, isCoastal: true, population: 16 },
  ],

  // Almanya (Germany) — all 16 Bundesländer represented!
  '276': [
    { id: 'de_dusseldorf', name: 'Düsseldorf', lon: 6.77, lat: 51.23, isCoastal: false, population: 20 },
    { id: 'de_dortmund', name: 'Dortmund', lon: 7.47, lat: 51.51, isCoastal: false, population: 19 },
    { id: 'de_hanover', name: 'Hannover', lon: 9.74, lat: 52.38, isCoastal: false, population: 19 },
    { id: 'de_bremen', name: 'Bremen', lon: 8.8, lat: 53.08, isCoastal: true, population: 18 },
    { id: 'de_kiel', name: 'Kiel', lon: 10.12, lat: 54.32, isCoastal: true, population: 16 },
    { id: 'de_rostock', name: 'Rostock', lon: 12.1, lat: 54.09, isCoastal: true, population: 15 },
    { id: 'de_dresden', name: 'Dresden', lon: 13.74, lat: 51.05, isCoastal: false, population: 18 },
    { id: 'de_nuremberg', name: 'Nürnberg', lon: 11.08, lat: 49.45, isCoastal: false, population: 19 },
    { id: 'de_freiburg', name: 'Freiburg', lon: 7.85, lat: 47.99, isCoastal: false, population: 16 },
    { id: 'de_erfurt', name: 'Erfurt', lon: 11.03, lat: 50.98, isCoastal: false, population: 15 },
    { id: 'de_magdeburg', name: 'Magdeburg', lon: 11.63, lat: 52.13, isCoastal: false, population: 16 },
    { id: 'de_saarbrucken', name: 'Saarbrücken', lon: 7.0, lat: 49.24, isCoastal: false, population: 15 },
  ],

  // Fransa (France) — 16 major regions
  '250': [
    { id: 'fr_strasbourg', name: 'Strazburg', lon: 7.75, lat: 48.57, isCoastal: false, population: 18 },
    { id: 'fr_nice', name: 'Nice', lon: 7.26, lat: 43.71, isCoastal: true, population: 18 },
    { id: 'fr_montpellier', name: 'Montpellier', lon: 3.88, lat: 43.61, isCoastal: true, population: 17 },
    { id: 'fr_rennes', name: 'Rennes', lon: -1.68, lat: 48.11, isCoastal: false, population: 17 },
    { id: 'fr_brest', name: 'Brest', lon: -4.49, lat: 48.39, isCoastal: true, population: 15 },
    { id: 'fr_rouen', name: 'Rouen', lon: 1.1, lat: 49.44, isCoastal: true, population: 17 },
    { id: 'fr_reims', name: 'Reims', lon: 4.03, lat: 49.26, isCoastal: false, population: 16 },
    { id: 'fr_dijon', name: 'Dijon', lon: 5.04, lat: 47.32, isCoastal: false, population: 16 },
    { id: 'fr_clermont', name: 'Clermont-Ferrand', lon: 3.09, lat: 45.78, isCoastal: false, population: 15 },
    { id: 'fr_limoges', name: 'Limoges', lon: 1.26, lat: 45.83, isCoastal: false, population: 15 },
    { id: 'fr_orleans', name: 'Orléans', lon: 1.91, lat: 47.9, isCoastal: false, population: 16 },
    { id: 'fr_ajaccio', name: 'Korsika', lon: 8.74, lat: 41.92, isCoastal: true, population: 13 },
  ],

  // İtalya (Italy) — 16 major Italian regions
  '380': [
    { id: 'it_florence', name: 'Floransa', lon: 11.25, lat: 43.77, isCoastal: false, isMajor: true, population: 19 },
    { id: 'it_bologna', name: 'Bolonya', lon: 11.34, lat: 44.49, isCoastal: false, population: 18 },
    { id: 'it_genoa', name: 'Cenova', lon: 8.94, lat: 44.41, isCoastal: true, population: 18 },
    { id: 'it_verona', name: 'Verona', lon: 10.99, lat: 45.44, isCoastal: false, population: 17 },
    { id: 'it_trieste', name: 'Trieste', lon: 13.78, lat: 45.65, isCoastal: true, population: 16 },
    { id: 'it_ancona', name: 'Ancona', lon: 13.52, lat: 43.62, isCoastal: true, population: 15 },
    { id: 'it_perugia', name: 'Perugia', lon: 12.39, lat: 43.11, isCoastal: false, population: 15 },
    { id: 'it_pescara', name: 'Pescara', lon: 14.21, lat: 42.46, isCoastal: true, population: 15 },
    { id: 'it_taranto', name: 'Taranto', lon: 17.25, lat: 40.47, isCoastal: true, population: 16 },
    { id: 'it_catanzaro', name: 'Kalabriya', lon: 16.59, lat: 38.91, isCoastal: true, population: 15 },
    { id: 'it_catania', name: 'Katanya', lon: 15.08, lat: 37.5, isCoastal: true, population: 17 },
    { id: 'it_bolzano', name: 'Bolzano', lon: 11.35, lat: 46.5, isCoastal: false, population: 15 },
  ],

  // İspanya (Spain) — 15 autonomous communities
  '724': [
    { id: 'es_bilbao', name: 'Bilbao', lon: -2.93, lat: 43.26, isCoastal: true, isMajor: true, population: 18 },
    { id: 'es_murcia', name: 'Murcia', lon: -1.13, lat: 37.99, isCoastal: true, population: 17 },
    { id: 'es_valladolid', name: 'Valladolid', lon: -4.72, lat: 41.65, isCoastal: false, population: 16 },
    { id: 'es_vigo', name: 'Vigo', lon: -8.72, lat: 42.24, isCoastal: true, population: 16 },
    { id: 'es_oviedo', name: 'Oviedo', lon: -5.85, lat: 43.36, isCoastal: true, population: 16 },
    { id: 'es_pamplona', name: 'Pamplona', lon: -1.64, lat: 42.81, isCoastal: false, population: 15 },
    { id: 'es_granada', name: 'Granada', lon: -3.6, lat: 37.18, isCoastal: false, population: 17 },
    { id: 'es_badajoz', name: 'Badajoz', lon: -6.97, lat: 38.88, isCoastal: false, population: 14 },
    { id: 'es_toledo', name: 'Toledo', lon: -4.02, lat: 39.86, isCoastal: false, population: 15 },
    { id: 'es_palma', name: 'Palma', lon: 2.65, lat: 39.57, isCoastal: true, population: 16 },
  ],

  // Birleşik Krallık (UK) — 14 regions
  '826': [
    { id: 'gb_glasgow', name: 'Glasgow', lon: -4.25, lat: 55.86, isCoastal: true, isMajor: true, population: 19 },
    { id: 'gb_aberdeen', name: 'Aberdeen', lon: -2.09, lat: 57.15, isCoastal: true, population: 16 },
    { id: 'gb_inverness', name: 'Inverness', lon: -4.22, lat: 57.48, isCoastal: true, population: 13 },
    { id: 'gb_newcastle', name: 'Newcastle', lon: -1.62, lat: 54.98, isCoastal: true, population: 18 },
    { id: 'gb_leeds', name: 'Leeds', lon: -1.55, lat: 53.8, isCoastal: false, population: 19 },
    { id: 'gb_liverpool', name: 'Liverpool', lon: -2.99, lat: 53.41, isCoastal: true, population: 19 },
    { id: 'gb_bristol', name: 'Bristol', lon: -2.59, lat: 51.45, isCoastal: true, population: 18 },
    { id: 'gb_plymouth', name: 'Plymouth', lon: -4.14, lat: 50.38, isCoastal: true, population: 15 },
    { id: 'gb_norwich', name: 'Norwich', lon: 1.3, lat: 52.63, isCoastal: true, population: 15 },
    { id: 'gb_southampton', name: 'Southampton', lon: -1.4, lat: 50.91, isCoastal: true, population: 17 },
  ],

  // Yunanistan (Greece) — 12 regions
  '300': [
    { id: 'gr_alexandroupoli', name: 'Dedeağaç', lon: 25.87, lat: 40.85, isCoastal: true, population: 15 },
    { id: 'gr_kavala', name: 'Kavala', lon: 24.41, lat: 40.94, isCoastal: true, population: 14 },
    { id: 'gr_larissa', name: 'Larisa', lon: 22.42, lat: 39.64, isCoastal: false, population: 16 },
    { id: 'gr_ioannina', name: 'Yanya', lon: 20.85, lat: 39.66, isCoastal: false, population: 15 },
    { id: 'gr_volos', name: 'Volos', lon: 22.94, lat: 39.36, isCoastal: true, population: 15 },
    { id: 'gr_kalamata', name: 'Kalamata', lon: 22.11, lat: 37.04, isCoastal: true, population: 14 },
    { id: 'gr_corfu', name: 'Korfu', lon: 19.92, lat: 39.62, isCoastal: true, population: 13 },
    { id: 'gr_lesbos', name: 'Midilli', lon: 26.55, lat: 39.11, isCoastal: true, population: 13 },
  ],

  // Polonya (Poland) — 12 voivodeships
  '616': [
    { id: 'pl_lodz', name: 'Lodz', lon: 19.46, lat: 51.76, isCoastal: false, population: 18 },
    { id: 'pl_katowice', name: 'Katoviçe', lon: 19.02, lat: 50.26, isCoastal: false, isMajor: true, population: 19 },
    { id: 'pl_bialystok', name: 'Bialystok', lon: 23.16, lat: 53.13, isCoastal: false, population: 16 },
    { id: 'pl_olsztyn', name: 'Olsztyn', lon: 20.48, lat: 53.78, isCoastal: false, population: 15 },
    { id: 'pl_bydgoszcz', name: 'Bydgoszcz', lon: 18.01, lat: 53.12, isCoastal: false, population: 16 },
    { id: 'pl_rzeszow', name: 'Rzeszów', lon: 22.0, lat: 50.04, isCoastal: false, population: 16 },
  ],

  // Ukrayna (Ukraine) — 13 oblasts
  '804': [
    { id: 'ua_kharkiv', name: 'Harkiv', lon: 36.23, lat: 49.99, isCoastal: false, isMajor: true, population: 20 },
    { id: 'ua_vinnytsia', name: 'Vinnıtsya', lon: 28.47, lat: 49.23, isCoastal: false, population: 16 },
    { id: 'ua_poltava', name: 'Poltava', lon: 34.55, lat: 49.59, isCoastal: false, population: 16 },
    { id: 'ua_mykolaiv', name: 'Mıkolayiv', lon: 31.99, lat: 46.97, isCoastal: true, population: 17 },
    { id: 'ua_kherson', name: 'Herson', lon: 32.62, lat: 46.64, isCoastal: true, population: 16 },
    { id: 'ua_chernihiv', name: 'Çernihiv', lon: 31.29, lat: 51.49, isCoastal: false, population: 15 },
    { id: 'ua_sumy', name: 'Sumı', lon: 34.8, lat: 50.91, isCoastal: false, population: 15 },
    { id: 'ua_uzhhorod', name: 'Ujhorod', lon: 22.3, lat: 48.62, isCoastal: false, population: 14 },
  ],

  // İran (Iran) — 14 major provinces
  '364': [
    { id: 'ir_tabriz', name: 'Tebriz', lon: 46.29, lat: 38.08, isCoastal: false, isMajor: true, population: 20 },
    { id: 'ir_kermanshah', name: 'Kirmanşah', lon: 47.07, lat: 34.31, isCoastal: false, population: 17 },
    { id: 'ir_rasht', name: 'Reşt', lon: 49.59, lat: 37.28, isCoastal: true, population: 17 },
    { id: 'ir_sari', name: 'Sari', lon: 53.06, lat: 36.56, isCoastal: true, population: 16 },
    { id: 'ir_yazd', name: 'Yezd', lon: 54.36, lat: 31.9, isCoastal: false, population: 16 },
    { id: 'ir_kerman', name: 'Kirman', lon: 57.08, lat: 30.28, isCoastal: false, population: 16 },
    { id: 'ir_zahedan', name: 'Zahidan', lon: 60.86, lat: 29.5, isCoastal: false, population: 15 },
    { id: 'ir_bandarabbas', name: 'Bender Abbas', lon: 56.28, lat: 27.19, isCoastal: true, isMajor: true, population: 18 },
    { id: 'ir_bushehr', name: 'Buşehr', lon: 50.84, lat: 28.92, isCoastal: true, population: 16 },
    { id: 'ir_urmia', name: 'Urmiye', lon: 45.08, lat: 37.55, isCoastal: false, population: 17 },
  ],

  // Suudi Arabistan (Saudi Arabia) — 12 provinces
  '682': [
    { id: 'sa_dammam', name: 'Dammam', lon: 50.1, lat: 26.43, isCoastal: true, isMajor: true, population: 20 },
    { id: 'sa_mecca', name: 'Mekke', lon: 39.83, lat: 21.42, isCoastal: false, isMajor: true, population: 20 },
    { id: 'sa_buraidah', name: 'Büreyde', lon: 43.98, lat: 26.33, isCoastal: false, population: 16 },
    { id: 'sa_najran', name: 'Necran', lon: 44.13, lat: 17.49, isCoastal: false, population: 14 },
    { id: 'sa_jazan', name: 'Cizan', lon: 42.55, lat: 16.89, isCoastal: true, population: 14 },
    { id: 'sa_arar', name: 'Arar', lon: 41.04, lat: 30.98, isCoastal: false, population: 13 },
    { id: 'sa_hofuf', name: 'El-Ahsa', lon: 49.59, lat: 25.38, isCoastal: false, population: 16 },
  ],

  // Mısır (Egypt) — 12 governorates
  '818': [
    { id: 'eg_aswan', name: 'Asvan', lon: 32.9, lat: 24.09, isCoastal: false, population: 16 },
    { id: 'eg_asyut', name: 'Asyut', lon: 31.18, lat: 27.18, isCoastal: false, population: 17 },
    { id: 'eg_portsaid', name: 'Port Said', lon: 32.3, lat: 31.26, isCoastal: true, population: 18 },
    { id: 'eg_hurghada', name: 'Hurgada', lon: 33.81, lat: 27.26, isCoastal: true, population: 16 },
    { id: 'eg_mansoura', name: 'Mansura', lon: 31.38, lat: 31.04, isCoastal: false, population: 17 },
    { id: 'eg_minya', name: 'Minye', lon: 30.75, lat: 28.11, isCoastal: false, population: 16 },
    { id: 'eg_siwa', name: 'Siva', lon: 25.52, lat: 29.2, isCoastal: false, population: 12 },
  ],

  // Brezilya (Brazil) — 20 major states
  '076': [
    { id: 'br_goiania', name: 'Goiânia', lon: -49.26, lat: -16.69, isCoastal: false, population: 18 },
    { id: 'br_campogrande', name: 'Campo Grande', lon: -54.62, lat: -20.47, isCoastal: false, population: 17 },
    { id: 'br_florianopolis', name: 'Florianópolis', lon: -48.55, lat: -27.6, isCoastal: true, population: 17 },
    { id: 'br_vitoria', name: 'Vitória', lon: -40.31, lat: -20.32, isCoastal: true, population: 17 },
    { id: 'br_natal', name: 'Natal', lon: -35.21, lat: -5.79, isCoastal: true, population: 17 },
    { id: 'br_saoluis', name: 'São Luís', lon: -44.3, lat: -2.53, isCoastal: true, population: 17 },
    { id: 'br_teresina', name: 'Teresina', lon: -42.8, lat: -5.09, isCoastal: false, population: 16 },
    { id: 'br_portovelho', name: 'Porto Velho', lon: -63.9, lat: -8.76, isCoastal: false, population: 14 },
    { id: 'br_riobranco', name: 'Rio Branco', lon: -67.81, lat: -9.97, isCoastal: false, population: 13 },
    { id: 'br_boavista', name: 'Boa Vista', lon: -60.67, lat: 2.82, isCoastal: false, population: 13 },
    { id: 'br_macapa', name: 'Macapá', lon: -51.07, lat: 0.03, isCoastal: true, population: 14 },
    { id: 'br_palmas', name: 'Palmas', lon: -48.33, lat: -10.25, isCoastal: false, population: 14 },
  ],

  // Kanada (Canada) — 15 provinces & territories
  '124': [
    { id: 'ca_ottawa', name: 'Ottawa', lon: -75.7, lat: 45.42, isCoastal: false, population: 19 },
    { id: 'ca_saskatoon', name: 'Saskatoon', lon: -106.67, lat: 52.13, isCoastal: false, population: 15 },
    { id: 'ca_regina', name: 'Regina', lon: -104.62, lat: 50.45, isCoastal: false, population: 15 },
    { id: 'ca_stjohns', name: "St. John's", lon: -52.71, lat: 47.56, isCoastal: true, population: 14 },
    { id: 'ca_moncton', name: 'Moncton', lon: -64.78, lat: 46.09, isCoastal: true, population: 14 },
    { id: 'ca_thunderbay', name: 'Thunder Bay', lon: -89.25, lat: 48.38, isCoastal: false, population: 13 },
    { id: 'ca_yellowknife', name: 'Yellowknife', lon: -114.37, lat: 62.45, isCoastal: false, population: 11 },
    { id: 'ca_iqaluit', name: 'Iqaluit', lon: -68.52, lat: 63.75, isCoastal: true, population: 10 },
    { id: 'ca_princegeorge', name: 'Prince George', lon: -122.75, lat: 53.92, isCoastal: false, population: 13 },
  ],

  // Avustralya (Australia) — 13 major regions
  '036': [
    { id: 'au_canberra', name: 'Kanberra', lon: 149.13, lat: -35.28, isCoastal: false, population: 17 },
    { id: 'au_cairns', name: 'Cairns', lon: 145.77, lat: -16.92, isCoastal: true, population: 15 },
    { id: 'au_townsville', name: 'Townsville', lon: 146.82, lat: -19.26, isCoastal: true, population: 15 },
    { id: 'au_broome', name: 'Broome', lon: 122.24, lat: -17.96, isCoastal: true, population: 12 },
    { id: 'au_kalgoorlie', name: 'Kalgoorlie', lon: 121.47, lat: -30.75, isCoastal: false, population: 12 },
    { id: 'au_newcastle', name: 'Newcastle', lon: 151.78, lat: -32.93, isCoastal: true, population: 16 },
  ],

  // Japonya (Japan) — 14 regions
  '392': [
    { id: 'jp_kyoto', name: 'Kyoto', lon: 135.77, lat: 35.01, isCoastal: false, population: 20 },
    { id: 'jp_kobe', name: 'Kobe', lon: 135.2, lat: 34.69, isCoastal: true, population: 20 },
    { id: 'jp_kanazawa', name: 'Kanazawa', lon: 136.66, lat: 36.56, isCoastal: true, population: 17 },
    { id: 'jp_nagano', name: 'Nagano', lon: 138.19, lat: 36.65, isCoastal: false, population: 16 },
    { id: 'jp_aomori', name: 'Aomori', lon: 140.74, lat: 40.82, isCoastal: true, population: 15 },
    { id: 'jp_kagoshima', name: 'Kagoşima', lon: 130.56, lat: 31.6, isCoastal: true, population: 16 },
    { id: 'jp_matsuyama', name: 'Şikoku', lon: 132.77, lat: 33.84, isCoastal: true, population: 16 },
    { id: 'jp_naha', name: 'Okinawa', lon: 127.68, lat: 26.21, isCoastal: true, population: 15 },
  ],

  // Güney Kore (South Korea) — 9 provinces
  '410': [
    { id: 'kr_daejeon', name: 'Daejeon', lon: 127.38, lat: 36.35, isCoastal: false, population: 19 },
    { id: 'kr_ulsan', name: 'Ulsan', lon: 129.31, lat: 35.54, isCoastal: true, population: 18 },
    { id: 'kr_gangneung', name: 'Gangwon', lon: 128.88, lat: 37.75, isCoastal: true, population: 16 },
    { id: 'kr_jeju', name: 'Jeju', lon: 126.53, lat: 33.5, isCoastal: true, population: 15 },
  ],

  // Meksika (Mexico) — 15 states
  '484': [
    { id: 'mx_puebla', name: 'Puebla', lon: -98.2, lat: 19.04, isCoastal: false, population: 19 },
    { id: 'mx_cancun', name: 'Cancún', lon: -86.85, lat: 21.16, isCoastal: true, population: 18 },
    { id: 'mx_oaxaca', name: 'Oaxaca', lon: -96.73, lat: 17.07, isCoastal: false, population: 16 },
    { id: 'mx_acapulco', name: 'Acapulco', lon: -99.89, lat: 16.85, isCoastal: true, population: 17 },
    { id: 'mx_hermosillo', name: 'Hermosillo', lon: -110.97, lat: 29.07, isCoastal: false, population: 16 },
    { id: 'mx_culiacan', name: 'Culiacán', lon: -107.39, lat: 24.81, isCoastal: true, population: 16 },
    { id: 'mx_tampico', name: 'Tampico', lon: -97.86, lat: 22.23, isCoastal: true, population: 16 },
    { id: 'mx_sanluis', name: 'San Luis Potosí', lon: -100.98, lat: 22.16, isCoastal: false, population: 17 },
    { id: 'mx_lapaz', name: 'Baja', lon: -110.31, lat: 24.14, isCoastal: true, population: 14 },
  ],

  // Arjantin (Argentina) — 14 provinces
  '032': [
    { id: 'ar_tucuman', name: 'Tucumán', lon: -65.22, lat: -26.81, isCoastal: false, population: 16 },
    { id: 'ar_corrientes', name: 'Corrientes', lon: -58.83, lat: -27.47, isCoastal: false, population: 15 },
    { id: 'ar_posadas', name: 'Misiones', lon: -55.9, lat: -27.37, isCoastal: false, population: 15 },
    { id: 'ar_neuquen', name: 'Neuquén', lon: -68.06, lat: -38.95, isCoastal: false, population: 15 },
    { id: 'ar_bariloche', name: 'Bariloche', lon: -71.31, lat: -41.13, isCoastal: false, population: 14 },
    { id: 'ar_comodoro', name: 'Comodoro Rivadavia', lon: -67.5, lat: -45.86, isCoastal: true, population: 14 },
    { id: 'ar_mardelplata', name: 'Mar del Plata', lon: -57.54, lat: -38.0, isCoastal: true, population: 17 },
  ],

  // Endonezya (Indonesia) — 13 islands & major cities
  '360': [
    { id: 'id_bandung', name: 'Bandung', lon: 107.61, lat: -6.91, isCoastal: false, population: 21 },
    { id: 'id_semarang', name: 'Semarang', lon: 110.42, lat: -6.97, isCoastal: true, population: 19 },
    { id: 'id_denpasar', name: 'Bali', lon: 115.22, lat: -8.67, isCoastal: true, population: 18 },
    { id: 'id_pontianak', name: 'Pontianak', lon: 109.34, lat: -0.02, isCoastal: true, population: 16 },
    { id: 'id_manado', name: 'Manado', lon: 124.84, lat: 1.48, isCoastal: true, population: 16 },
    { id: 'id_ambon', name: 'Ambon', lon: 128.18, lat: -3.7, isCoastal: true, population: 14 },
    { id: 'id_padang', name: 'Padang', lon: 100.35, lat: -0.95, isCoastal: true, population: 17 },
  ],

  // Pakistan — 10 major cities
  '586': [
    { id: 'pk_faisalabad', name: 'Faysalabad', lon: 73.08, lat: 31.45, isCoastal: false, population: 20 },
    { id: 'pk_hyderabad', name: 'Haydarabad', lon: 68.36, lat: 25.4, isCoastal: false, population: 18 },
    { id: 'pk_gwadar', name: 'Gvadar', lon: 62.33, lat: 25.13, isCoastal: true, population: 15 },
    { id: 'pk_gilgit', name: 'Gilgit', lon: 74.31, lat: 35.92, isCoastal: false, population: 14 },
  ],

  // Kazakistan (Kazakhstan) — 11 regions
  '398': [
    { id: 'kz_atyrau', name: 'Atırau', lon: 51.88, lat: 47.12, isCoastal: true, population: 16 },
    { id: 'kz_aktau', name: 'Aktau', lon: 51.16, lat: 43.65, isCoastal: true, population: 15 },
    { id: 'kz_pavlodar', name: 'Pavlodar', lon: 76.95, lat: 52.28, isCoastal: false, population: 15 },
    { id: 'kz_kostanay', name: 'Kostanay', lon: 63.63, lat: 53.21, isCoastal: false, population: 15 },
    { id: 'kz_kyzylorda', name: 'Kızılorda', lon: 65.5, lat: 44.85, isCoastal: false, population: 15 },
  ],

  // Nijerya (Nigeria) — 10 states
  '566': [
    { id: 'ng_ibadan', name: 'İbadan', lon: 3.9, lat: 7.38, isCoastal: false, population: 20 },
    { id: 'ng_kaduna', name: 'Kaduna', lon: 7.44, lat: 10.52, isCoastal: false, population: 18 },
    { id: 'ng_enugu', name: 'Enugu', lon: 7.51, lat: 6.44, isCoastal: false, population: 17 },
    { id: 'ng_sokoto', name: 'Sokoto', lon: 5.24, lat: 13.06, isCoastal: false, population: 16 },
    { id: 'ng_benincity', name: 'Benin City', lon: 5.63, lat: 6.34, isCoastal: false, population: 17 },
  ],

  // Güney Afrika (South Africa) — 10 regions
  '710': [
    { id: 'za_polokwane', name: 'Polokwane', lon: 29.45, lat: -23.9, isCoastal: false, population: 15 },
    { id: 'za_kimberley', name: 'Kimberley', lon: 24.76, lat: -28.73, isCoastal: false, population: 14 },
    { id: 'za_eastlondon', name: 'East London', lon: 27.91, lat: -33.02, isCoastal: true, population: 16 },
    { id: 'za_nelspruit', name: 'Mbombela', lon: 30.97, lat: -25.47, isCoastal: false, population: 15 },
    { id: 'za_upington', name: 'Upington', lon: 21.25, lat: -28.45, isCoastal: false, population: 13 },
  ],

  // Cezayir (Algeria) — 10 wilayas
  '012': [
    { id: 'dz_annaba', name: 'Annaba', lon: 7.77, lat: 36.9, isCoastal: true, population: 17 },
    { id: 'dz_setif', name: 'Setif', lon: 5.41, lat: 36.19, isCoastal: false, population: 16 },
    { id: 'dz_tlemcen', name: 'Tilimsan', lon: -1.31, lat: 34.88, isCoastal: false, population: 16 },
    { id: 'dz_adrar', name: 'Adrar', lon: -0.29, lat: 27.87, isCoastal: false, population: 13 },
  ],

  // Fas (Morocco) — 9 regions
  '504': [
    { id: 'ma_fez', name: 'Fes', lon: -5.0, lat: 34.02, isCoastal: false, isMajor: true, population: 18 },
    { id: 'ma_oujda', name: 'Ucda', lon: -1.91, lat: 34.68, isCoastal: false, population: 16 },
    { id: 'ma_laayoune', name: 'Layun', lon: -13.2, lat: 27.15, isCoastal: true, population: 14 },
    { id: 'ma_ouarzazate', name: 'Varzazat', lon: -6.91, lat: 30.92, isCoastal: false, population: 14 },
  ],

  // Etiyopya (Ethiopia) — 9 regions
  '231': [
    { id: 'et_mekelle', name: 'Mekelle', lon: 39.47, lat: 13.5, isCoastal: false, population: 16 },
    { id: 'et_bahirdar', name: 'Bahir Dar', lon: 37.39, lat: 11.59, isCoastal: false, population: 16 },
    { id: 'et_jimma', name: 'Jimma', lon: 36.83, lat: 7.67, isCoastal: false, population: 15 },
    { id: 'et_jijiga', name: 'Jijiga', lon: 42.8, lat: 9.35, isCoastal: false, population: 15 },
    { id: 'et_arbaminch', name: 'Arba Minch', lon: 37.55, lat: 6.03, isCoastal: false, population: 14 },
  ],

  // Irak & Suriye
  '368': [
    { id: 'iq_kirkuk', name: 'Kerkük', lon: 44.39, lat: 35.47, isCoastal: false, isMajor: true, population: 18 },
    { id: 'iq_sulaymaniyah', name: 'Süleymaniye', lon: 45.44, lat: 35.56, isCoastal: false, population: 17 },
    { id: 'iq_najaf', name: 'Necef', lon: 44.34, lat: 32.0, isCoastal: false, population: 17 },
    { id: 'iq_ramadi', name: 'Ramadi', lon: 43.3, lat: 33.42, isCoastal: false, population: 15 },
    { id: 'iq_nasiriyah', name: 'Nasiriye', lon: 46.26, lat: 31.05, isCoastal: false, population: 16 },
  ],
  '760': [
    { id: 'sy_hama', name: 'Hama', lon: 36.75, lat: 35.13, isCoastal: false, population: 16 },
    { id: 'sy_raqqa', name: 'Rakka', lon: 39.01, lat: 35.95, isCoastal: false, population: 15 },
    { id: 'sy_qamishli', name: 'Kamışlı', lon: 41.22, lat: 37.05, isCoastal: false, population: 15 },
    { id: 'sy_daraa', name: 'Dera', lon: 36.1, lat: 32.62, isCoastal: false, population: 14 },
  ],

  // Romanya, Bulgaristan, İsveç, Norveç, Finlandiya
  '642': [
    { id: 'ro_brasov', name: 'Braşov', lon: 25.6, lat: 45.65, isCoastal: false, population: 16 },
    { id: 'ro_craiova', name: 'Craiova', lon: 23.8, lat: 44.33, isCoastal: false, population: 16 },
    { id: 'ro_galati', name: 'Galaţi', lon: 28.05, lat: 45.44, isCoastal: true, population: 15 },
    { id: 'ro_oradea', name: 'Oradea', lon: 21.92, lat: 47.05, isCoastal: false, population: 15 },
  ],
  '100': [
    { id: 'bg_stara', name: 'Eski Zağra', lon: 25.63, lat: 42.43, isCoastal: false, population: 14 },
    { id: 'bg_pleven', name: 'Plevne', lon: 24.62, lat: 43.42, isCoastal: false, population: 14 },
    { id: 'bg_blagoevgrad', name: 'Blagoevgrad', lon: 23.1, lat: 42.02, isCoastal: false, population: 13 },
  ],
  '752': [
    { id: 'se_uppsala', name: 'Uppsala', lon: 17.64, lat: 59.86, isCoastal: false, population: 16 },
    { id: 'se_sundsvall', name: 'Sundsvall', lon: 17.31, lat: 62.39, isCoastal: true, population: 14 },
    { id: 'se_lulea', name: 'Luleå', lon: 22.15, lat: 65.58, isCoastal: true, population: 13 },
    { id: 'se_karlstad', name: 'Karlstad', lon: 13.5, lat: 59.38, isCoastal: false, population: 14 },
  ],
  '578': [
    { id: 'no_stavanger', name: 'Stavanger', lon: 5.73, lat: 58.97, isCoastal: true, population: 16 },
    { id: 'no_kristiansand', name: 'Kristiansand', lon: 8.0, lat: 58.15, isCoastal: true, population: 15 },
    { id: 'no_bodo', name: 'Bodø', lon: 14.4, lat: 67.28, isCoastal: true, population: 13 },
    { id: 'no_kirkenes', name: 'Finnmark', lon: 30.05, lat: 69.73, isCoastal: true, population: 11 },
  ],
  '246': [
    { id: 'fi_turku', name: 'Turku', lon: 22.27, lat: 60.45, isCoastal: true, population: 16 },
    { id: 'fi_kuopio', name: 'Kuopio', lon: 27.68, lat: 62.89, isCoastal: false, population: 14 },
    { id: 'fi_rovaniemi', name: 'Rovaniemi', lon: 25.73, lat: 66.5, isCoastal: false, population: 13 },
    { id: 'fi_vaasa', name: 'Vaasa', lon: 21.62, lat: 63.1, isCoastal: true, population: 14 },
  ],

  // Güney Amerika Ek (Şili, Peru, Kolombiya, Venezuela, Bolivya, Ekvador, Paraguay, Uruguay)
  '152': [
    { id: 'cl_iquique', name: 'Iquique', lon: -70.14, lat: -20.21, isCoastal: true, population: 15 },
    { id: 'cl_laserena', name: 'La Serena', lon: -71.25, lat: -29.9, isCoastal: true, population: 15 },
    { id: 'cl_temuco', name: 'Temuco', lon: -72.59, lat: -38.74, isCoastal: false, population: 15 },
    { id: 'cl_coyhaique', name: 'Coyhaique', lon: -72.07, lat: -45.57, isCoastal: false, population: 12 },
  ],
  '604': [
    { id: 'pe_piura', name: 'Piura', lon: -80.63, lat: -5.19, isCoastal: true, population: 16 },
    { id: 'pe_chiclayo', name: 'Chiclayo', lon: -79.84, lat: -6.77, isCoastal: true, population: 16 },
    { id: 'pe_huancayo', name: 'Huancayo', lon: -75.2, lat: -12.07, isCoastal: false, population: 15 },
    { id: 'pe_pucallpa', name: 'Pucallpa', lon: -74.55, lat: -8.38, isCoastal: false, population: 14 },
    { id: 'pe_puno', name: 'Puno', lon: -70.02, lat: -15.84, isCoastal: false, population: 14 },
  ],
  '170': [
    { id: 'co_cartagena', name: 'Cartagena', lon: -75.51, lat: 10.39, isCoastal: true, population: 18 },
    { id: 'co_cucuta', name: 'Cúcuta', lon: -72.5, lat: 7.89, isCoastal: false, population: 16 },
    { id: 'co_pasto', name: 'Pasto', lon: -77.28, lat: 1.21, isCoastal: false, population: 15 },
    { id: 'co_villavicencio', name: 'Villavicencio', lon: -73.63, lat: 4.14, isCoastal: false, population: 15 },
    { id: 'co_leticia', name: 'Amazonas', lon: -69.94, lat: -4.21, isCoastal: false, population: 12 },
  ],
  '862': [
    { id: 've_barcelona', name: 'Barcelona', lon: -64.69, lat: 10.14, isCoastal: true, population: 16 },
    { id: 've_merida', name: 'Mérida', lon: -71.14, lat: 8.6, isCoastal: false, population: 15 },
    { id: 've_puertoayacucho', name: 'Amazonas', lon: -67.62, lat: 5.66, isCoastal: false, population: 13 },
  ],
  '068': [
    { id: 'bo_tarija', name: 'Tarija', lon: -64.73, lat: -21.53, isCoastal: false, population: 14 },
    { id: 'bo_trinidad', name: 'Trinidad', lon: -64.9, lat: -14.83, isCoastal: false, population: 13 },
    { id: 'bo_oruro', name: 'Oruro', lon: -67.11, lat: -17.98, isCoastal: false, population: 14 },
  ],
  '218': [
    { id: 'ec_manta', name: 'Manta', lon: -80.71, lat: -0.96, isCoastal: true, population: 15 },
    { id: 'ec_loja', name: 'Loja', lon: -79.2, lat: -4.0, isCoastal: false, population: 14 },
  ],
  '600': [
    { id: 'py_ciudaddeleste', name: 'Ciudad del Este', lon: -54.62, lat: -25.51, isCoastal: false, population: 16 },
    { id: 'py_encarnacion', name: 'Encarnación', lon: -55.87, lat: -27.33, isCoastal: false, population: 14 },
    { id: 'py_filadelfia', name: 'Chaco', lon: -60.03, lat: -22.34, isCoastal: false, population: 12 },
  ],
  '858': [
    { id: 'uy_salto', name: 'Salto', lon: -57.96, lat: -31.38, isCoastal: false, population: 14 },
    { id: 'uy_puntadeleste', name: 'Punta del Este', lon: -54.95, lat: -34.97, isCoastal: true, population: 14 },
    { id: 'uy_rivera', name: 'Rivera', lon: -55.55, lat: -30.9, isCoastal: false, population: 13 },
  ],

  // Güneydoğu & Güney Asya Ek (Vietnam, Tayland, Filipinler, Malezya, Myanmar, Bangladeş, Moğolistan, Afganistan, Özbekistan)
  '704': [
    { id: 'vn_hue', name: 'Hué', lon: 107.59, lat: 16.46, isCoastal: true, population: 16 },
    { id: 'vn_nhatrang', name: 'Nha Trang', lon: 109.19, lat: 12.24, isCoastal: true, population: 16 },
    { id: 'vn_vinh', name: 'Vinh', lon: 105.68, lat: 18.68, isCoastal: true, population: 16 },
    { id: 'vn_dienbien', name: 'Dien Bien', lon: 103.02, lat: 21.39, isCoastal: false, population: 14 },
  ],
  '764': [
    { id: 'th_nakhon', name: 'Korat', lon: 102.1, lat: 14.97, isCoastal: false, population: 17 },
    { id: 'th_udon', name: 'Udon Thani', lon: 102.79, lat: 17.42, isCoastal: false, population: 16 },
    { id: 'th_surat', name: 'Surat Thani', lon: 99.33, lat: 9.14, isCoastal: true, population: 15 },
    { id: 'th_phitsanulok', name: 'Phitsanulok', lon: 100.26, lat: 16.82, isCoastal: false, population: 15 },
  ],
  '608': [
    { id: 'ph_zamboanga', name: 'Zamboanga', lon: 122.08, lat: 6.92, isCoastal: true, population: 17 },
    { id: 'ph_baguio', name: 'Luzon Kuzey', lon: 120.59, lat: 16.4, isCoastal: false, population: 16 },
    { id: 'ph_cagayan', name: 'Cagayan de Oro', lon: 124.64, lat: 8.45, isCoastal: true, population: 16 },
    { id: 'ph_tacloban', name: 'Tacloban', lon: 125.0, lat: 11.25, isCoastal: true, population: 15 },
  ],
  '458': [
    { id: 'my_kuantan', name: 'Kuantan', lon: 103.33, lat: 3.81, isCoastal: true, population: 16 },
    { id: 'my_miri', name: 'Miri', lon: 113.99, lat: 4.4, isCoastal: true, population: 15 },
  ],
  '104': [
    { id: 'mm_taunggyi', name: 'Taunggyi', lon: 97.04, lat: 20.79, isCoastal: false, population: 16 },
    { id: 'mm_mawlamyine', name: 'Mawlamyine', lon: 97.63, lat: 16.49, isCoastal: true, population: 16 },
    { id: 'mm_sittwe', name: 'Sittwe', lon: 92.9, lat: 20.15, isCoastal: true, population: 15 },
  ],
  '050': [
    { id: 'bd_rajshahi', name: 'Rajshahi', lon: 88.6, lat: 24.37, isCoastal: false, population: 18 },
    { id: 'bd_rangpur', name: 'Rangpur', lon: 89.25, lat: 25.75, isCoastal: false, population: 17 },
  ],
  '496': [
    { id: 'mn_erdenet', name: 'Erdenet', lon: 104.04, lat: 49.03, isCoastal: false, population: 14 },
    { id: 'mn_choibalsan', name: 'Çoybalsan', lon: 114.53, lat: 48.07, isCoastal: false, population: 13 },
    { id: 'mn_khovd', name: 'Hovd', lon: 91.64, lat: 48.01, isCoastal: false, population: 13 },
    { id: 'mn_dalanzadgad', name: 'Gobi', lon: 104.43, lat: 43.57, isCoastal: false, population: 12 },
  ],
  '004': [
    { id: 'af_jalalabad', name: 'Celalabad', lon: 70.45, lat: 34.43, isCoastal: false, population: 16 },
    { id: 'af_kunduz', name: 'Kunduz', lon: 68.86, lat: 36.73, isCoastal: false, population: 15 },
    { id: 'af_farah', name: 'Ferah', lon: 62.12, lat: 32.37, isCoastal: false, population: 14 },
  ],
  '860': [
    { id: 'uz_fergana', name: 'Fergana', lon: 71.79, lat: 40.39, isCoastal: false, population: 17 },
    { id: 'uz_termez', name: 'Tirmiz', lon: 67.28, lat: 37.22, isCoastal: false, population: 15 },
    { id: 'uz_urgench', name: 'Ürgenç', lon: 60.63, lat: 41.55, isCoastal: false, population: 15 },
  ],
  '795': [
    { id: 'tm_turkmenbashi', name: 'Türkmenbaşı', lon: 52.96, lat: 40.02, isCoastal: true, population: 15 },
    { id: 'tm_mary', name: 'Merv', lon: 61.83, lat: 37.6, isCoastal: false, population: 15 },
    { id: 'tm_turkmenabat', name: 'Türkmenabat', lon: 63.58, lat: 39.07, isCoastal: false, population: 15 },
    { id: 'tm_dashoguz', name: 'Daşoğuz', lon: 59.97, lat: 41.84, isCoastal: false, population: 14 },
  ],

  // Orta & Batı Afrika, Doğu & Güney Afrika Büyük Ülkeleri
  '434': [
    { id: 'ly_tobruk', name: 'Tobruk', lon: 23.96, lat: 32.08, isCoastal: true, population: 15 },
    { id: 'ly_sirte', name: 'Sirte', lon: 16.59, lat: 31.21, isCoastal: true, population: 14 },
    { id: 'ly_kufra', name: 'Kufra', lon: 23.31, lat: 24.19, isCoastal: false, population: 12 },
  ],
  '729': [
    { id: 'sd_dongola', name: 'Dongola', lon: 30.48, lat: 19.17, isCoastal: false, population: 14 },
    { id: 'sd_elobeid', name: 'El-Ubeyd', lon: 30.22, lat: 13.18, isCoastal: false, population: 15 },
    { id: 'sd_atbara', name: 'Atbara', lon: 33.98, lat: 17.7, isCoastal: false, population: 15 },
  ],
  '180': [
    { id: 'cd_kananga', name: 'Kananga', lon: 22.42, lat: -5.9, isCoastal: false, population: 17 },
    { id: 'cd_mbandaka', name: 'Mbandaka', lon: 18.26, lat: 0.05, isCoastal: false, population: 16 },
    { id: 'cd_matadi', name: 'Matadi', lon: 13.46, lat: -5.82, isCoastal: true, population: 16 },
    { id: 'cd_kalemie', name: 'Kalemie', lon: 29.19, lat: -5.95, isCoastal: false, population: 15 },
  ],
  '024': [
    { id: 'ao_lubango', name: 'Lubango', lon: 13.49, lat: -14.92, isCoastal: false, population: 15 },
    { id: 'ao_luena', name: 'Luena', lon: 19.91, lat: -11.78, isCoastal: false, population: 14 },
    { id: 'ao_malanje', name: 'Malanje', lon: 16.34, lat: -9.54, isCoastal: false, population: 14 },
  ],
  '834': [
    { id: 'tz_mbeya', name: 'Mbeya', lon: 33.46, lat: -8.9, isCoastal: false, population: 15 },
    { id: 'tz_tabora', name: 'Tabora', lon: 32.83, lat: -5.02, isCoastal: false, population: 15 },
    { id: 'tz_mtwara', name: 'Mtwara', lon: 40.18, lat: -10.27, isCoastal: true, population: 14 },
  ],
  '404': [
    { id: 'ke_eldoret', name: 'Eldoret', lon: 35.27, lat: 0.51, isCoastal: false, population: 16 },
    { id: 'ke_garissa', name: 'Garissa', lon: 39.65, lat: -0.45, isCoastal: false, population: 14 },
    { id: 'ke_lodwar', name: 'Turkana', lon: 35.6, lat: 3.12, isCoastal: false, population: 13 },
  ],
  '508': [
    { id: 'mz_beira', name: 'Beira', lon: 34.84, lat: -19.84, isCoastal: true, population: 16 },
    { id: 'mz_nampula', name: 'Nampula', lon: 39.27, lat: -15.12, isCoastal: false, population: 16 },
    { id: 'mz_pemba', name: 'Pemba', lon: 40.52, lat: -12.97, isCoastal: true, population: 14 },
    { id: 'mz_tete', name: 'Tete', lon: 33.59, lat: -16.16, isCoastal: false, population: 14 },
  ],
  '450': [
    { id: 'mg_toamasina', name: 'Toamasina', lon: 49.4, lat: -18.15, isCoastal: true, population: 16 },
    { id: 'mg_mahajanga', name: 'Mahajanga', lon: 46.32, lat: -15.72, isCoastal: true, population: 15 },
    { id: 'mg_toliara', name: 'Toliara', lon: 43.67, lat: -23.35, isCoastal: true, population: 14 },
    { id: 'mg_antsiranana', name: 'Antsiranana', lon: 49.29, lat: -12.28, isCoastal: true, population: 14 },
  ],
  '516': [
    { id: 'na_walvisbay', name: 'Walvis Bay', lon: 14.51, lat: -22.96, isCoastal: true, population: 14 },
    { id: 'na_oshakati', name: 'Oshakati', lon: 15.7, lat: -17.79, isCoastal: false, population: 14 },
    { id: 'na_keetmanshoop', name: 'Keetmanshoop', lon: 18.13, lat: -26.58, isCoastal: false, population: 12 },
  ],
  '072': [
    { id: 'bw_francistown', name: 'Francistown', lon: 27.51, lat: -21.17, isCoastal: false, population: 14 },
    { id: 'bw_maun', name: 'Maun', lon: 23.42, lat: -19.99, isCoastal: false, population: 13 },
  ],
  '466': [
    { id: 'ml_timbuktu', name: 'Timbuktu', lon: -3.01, lat: 16.77, isCoastal: false, population: 14 },
    { id: 'ml_gao', name: 'Gao', lon: -0.05, lat: 16.27, isCoastal: false, population: 14 },
    { id: 'ml_sikasso', name: 'Sikasso', lon: -5.67, lat: 11.32, isCoastal: false, population: 15 },
  ],
  '562': [
    { id: 'ne_zinder', name: 'Zinder', lon: 8.99, lat: 13.81, isCoastal: false, population: 15 },
    { id: 'ne_agadez', name: 'Agadez', lon: 7.99, lat: 16.97, isCoastal: false, population: 13 },
    { id: 'ne_maradi', name: 'Maradi', lon: 7.1, lat: 13.5, isCoastal: false, population: 15 },
  ],
  '148': [
    { id: 'td_moundou', name: 'Moundou', lon: 16.08, lat: 8.57, isCoastal: false, population: 15 },
    { id: 'td_abeche', name: 'Abéché', lon: 20.83, lat: 13.83, isCoastal: false, population: 14 },
    { id: 'td_faya', name: 'Faya-Largeau', lon: 19.1, lat: 17.92, isCoastal: false, population: 12 },
  ],
  '478': [
    { id: 'mr_nouadhibou', name: 'Nuadibu', lon: -17.03, lat: 20.93, isCoastal: true, population: 14 },
    { id: 'mr_kiffa', name: 'Kiffa', lon: -11.4, lat: 16.62, isCoastal: false, population: 13 },
    { id: 'mr_zouerat', name: 'Zuerat', lon: -12.47, lat: 22.73, isCoastal: false, population: 12 },
  ],
  '887': [
    { id: 'ye_aden', name: 'Aden', lon: 45.03, lat: 12.78, isCoastal: true, isMajor: true, population: 17 },
    { id: 'ye_mukalla', name: 'Mukalla', lon: 49.12, lat: 14.54, isCoastal: true, population: 15 },
    { id: 'ye_taiz', name: 'Taiz', lon: 44.02, lat: 13.58, isCoastal: false, population: 16 },
  ],
  '512': [
    { id: 'om_salalah', name: 'Salalah', lon: 54.09, lat: 17.02, isCoastal: true, population: 15 },
    { id: 'om_sohar', name: 'Sohar', lon: 56.71, lat: 24.36, isCoastal: true, population: 15 },
    { id: 'om_nizwa', name: 'Nizva', lon: 57.53, lat: 22.93, isCoastal: false, population: 14 },
  ],
  '288': [
    { id: 'gh_kumasi', name: 'Kumasi', lon: -1.62, lat: 6.69, isCoastal: false, isMajor: true, population: 18 },
    { id: 'gh_tamale', name: 'Tamale', lon: -0.84, lat: 9.4, isCoastal: false, population: 15 },
    { id: 'gh_takoradi', name: 'Takoradi', lon: -1.76, lat: 4.9, isCoastal: true, population: 16 },
  ],
  '384': [
    { id: 'ci_abidjan', name: 'Abidjan', lon: -4.03, lat: 5.36, isCoastal: true, isMajor: true, population: 19 },
    { id: 'ci_bouake', name: 'Bouaké', lon: -5.03, lat: 7.69, isCoastal: false, population: 16 },
    { id: 'ci_korhogo', name: 'Korhogo', lon: -5.63, lat: 9.46, isCoastal: false, population: 15 },
  ],
  '120': [
    { id: 'cm_douala', name: 'Douala', lon: 9.7, lat: 4.05, isCoastal: true, isMajor: true, population: 18 },
    { id: 'cm_garoua', name: 'Garoua', lon: 13.4, lat: 9.3, isCoastal: false, population: 15 },
    { id: 'cm_bamenda', name: 'Bamenda', lon: 10.16, lat: 5.96, isCoastal: false, population: 15 },
  ],
  '686': [
    { id: 'sn_saintlouis', name: 'Saint-Louis', lon: -16.5, lat: 16.02, isCoastal: true, population: 15 },
    { id: 'sn_ziguinchor', name: 'Ziguinchor', lon: -16.27, lat: 12.58, isCoastal: true, population: 14 },
    { id: 'sn_tambacounda', name: 'Tambacounda', lon: -13.67, lat: 13.77, isCoastal: false, population: 14 },
  ],
  '706': [
    { id: 'so_hargeisa', name: 'Hargeisa', lon: 44.06, lat: 9.56, isCoastal: false, population: 16 },
    { id: 'so_bosaso', name: 'Bosaso', lon: 49.18, lat: 11.28, isCoastal: true, population: 15 },
    { id: 'so_kismayo', name: 'Kismayo', lon: 42.55, lat: -0.36, isCoastal: true, population: 15 },
  ],
  '894': [
    { id: 'zm_ndola', name: 'Ndola', lon: 28.64, lat: -12.97, isCoastal: false, population: 15 },
    { id: 'zm_livingstone', name: 'Livingstone', lon: 25.85, lat: -17.85, isCoastal: false, population: 14 },
    { id: 'zm_kasama', name: 'Kasama', lon: 31.18, lat: -10.21, isCoastal: false, population: 13 },
  ],
  '716': [
    { id: 'zw_bulawayo', name: 'Bulawayo', lon: 28.58, lat: -20.15, isCoastal: false, population: 16 },
    { id: 'zw_mutare', name: 'Mutare', lon: 32.67, lat: -18.97, isCoastal: false, population: 14 },
  ],

  // Avrupa Orta-Küçük Ülkeler Ek
  '528': [
    { id: 'nl_utrecht', name: 'Utrecht', lon: 5.12, lat: 52.09, isCoastal: false, population: 17 },
    { id: 'nl_maastricht', name: 'Maastricht', lon: 5.69, lat: 50.85, isCoastal: false, population: 15 },
  ],
  '040': [
    { id: 'at_linz', name: 'Linz', lon: 14.29, lat: 48.31, isCoastal: false, population: 16 },
    { id: 'at_salzburg', name: 'Salzburg', lon: 13.05, lat: 47.8, isCoastal: false, population: 16 },
  ],
  '756': [
    { id: 'ch_bern', name: 'Bern', lon: 7.45, lat: 46.95, isCoastal: false, population: 16 },
    { id: 'ch_lugano', name: 'Lugano', lon: 8.95, lat: 46.0, isCoastal: false, population: 14 },
  ],
  '203': [
    { id: 'cz_plzen', name: 'Plzeň', lon: 13.38, lat: 49.75, isCoastal: false, population: 15 },
    { id: 'cz_liberec', name: 'Liberec', lon: 15.06, lat: 50.77, isCoastal: false, population: 14 },
  ],
  '348': [
    { id: 'hu_gyor', name: 'Győr', lon: 17.64, lat: 47.69, isCoastal: false, population: 15 },
    { id: 'hu_pecs', name: 'Pécs', lon: 18.23, lat: 46.07, isCoastal: false, population: 15 },
  ],
  '620': [
    { id: 'pt_braga', name: 'Braga', lon: -8.43, lat: 41.55, isCoastal: false, population: 15 },
    { id: 'pt_evora', name: 'Évora', lon: -7.91, lat: 38.57, isCoastal: false, population: 14 },
  ],
  '112': [
    { id: 'by_grodno', name: 'Grodno', lon: 23.83, lat: 53.68, isCoastal: false, population: 15 },
    { id: 'by_mogilev', name: 'Mogilev', lon: 30.33, lat: 53.91, isCoastal: false, population: 15 },
  ],
  '031': [
    { id: 'az_sumqayit', name: 'Sumgayıt', lon: 49.67, lat: 40.59, isCoastal: true, population: 16 },
    { id: 'az_lankaran', name: 'Lenkeran', lon: 48.85, lat: 38.75, isCoastal: true, population: 15 },
    { id: 'az_shaki', name: 'Şeki', lon: 47.17, lat: 41.2, isCoastal: false, population: 14 },
  ],
  '268': [
    { id: 'ge_rustavi', name: 'Rustavi', lon: 45.0, lat: 41.55, isCoastal: false, population: 14 },
    { id: 'ge_zugdidi', name: 'Zugdidi', lon: 41.87, lat: 42.51, isCoastal: false, population: 14 },
  ],
  '554': [
    { id: 'nz_dunedin', name: 'Dunedin', lon: 170.5, lat: -45.87, isCoastal: true, population: 14 },
    { id: 'nz_hamilton', name: 'Hamilton', lon: 175.28, lat: -37.79, isCoastal: false, population: 15 },
  ],
  '192': [
    { id: 'cu_holguin', name: 'Holguín', lon: -76.26, lat: 20.89, isCoastal: false, population: 15 },
    { id: 'cu_santaclara', name: 'Santa Clara', lon: -79.96, lat: 22.41, isCoastal: false, population: 15 },
  ],
  '524': [
    { id: 'np_pokhara', name: 'Pokhara', lon: 83.99, lat: 28.21, isCoastal: false, population: 15 },
    { id: 'np_biratnagar', name: 'Biratnagar', lon: 87.27, lat: 26.45, isCoastal: false, population: 15 },
  ],
  '144': [
    { id: 'lk_kandy', name: 'Kandy', lon: 80.63, lat: 7.29, isCoastal: false, population: 15 },
    { id: 'lk_jaffna', name: 'Jaffna', lon: 80.02, lat: 9.66, isCoastal: true, population: 14 },
  ],
  '116': [
    { id: 'kh_siemreap', name: 'Siem Reap', lon: 103.86, lat: 13.36, isCoastal: false, population: 15 },
    { id: 'kh_sihanoukville', name: 'Sihanoukville', lon: 103.52, lat: 10.63, isCoastal: true, population: 15 },
  ],
  '418': [
    { id: 'la_luangprabang', name: 'Luang Prabang', lon: 102.14, lat: 19.89, isCoastal: false, population: 14 },
    { id: 'la_pakse', name: 'Pakse', lon: 105.8, lat: 15.12, isCoastal: false, population: 14 },
  ],
  '417': [
    { id: 'kg_osh', name: 'Oş', lon: 72.8, lat: 40.53, isCoastal: false, population: 15 },
    { id: 'kg_karakol', name: 'Karakol', lon: 78.39, lat: 42.49, isCoastal: false, population: 14 },
  ],
  '762': [
    { id: 'tj_khujand', name: 'Hocent', lon: 69.62, lat: 40.29, isCoastal: false, population: 15 },
    { id: 'tj_khorog', name: 'Pamir', lon: 71.55, lat: 37.49, isCoastal: false, population: 13 },
  ],
};

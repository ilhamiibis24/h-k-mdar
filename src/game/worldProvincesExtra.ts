import { CityCatalogSeed } from './worldCatalog';

/**
 * Additional real provinces / states / major cities across ALL world countries
 * so the entire world map features HOI4-style multi-state borders & province-by-province conquest.
 */
export const EXTRA_PROVINCES_BY_ISO: Record<string, CityCatalogSeed[]> = {
  // ABD (USA) — additional major states/cities
  '840': [
    { id: 'us_seattle', name: 'Seattle', lon: -122.33, lat: 47.61, isCoastal: true, population: 21 },
    { id: 'us_denver', name: 'Denver', lon: -104.99, lat: 39.74, isCoastal: false, population: 19 },
    { id: 'us_dallas', name: 'Dallas', lon: -96.8, lat: 32.78, isCoastal: false, isMajor: true, population: 23 },
    { id: 'us_atlanta', name: 'Atlanta', lon: -84.39, lat: 33.75, isCoastal: false, population: 21 },
    { id: 'us_miami', name: 'Miami', lon: -80.19, lat: 25.76, isCoastal: true, isMajor: true, population: 22 },
    { id: 'us_boston', name: 'Boston', lon: -71.06, lat: 42.36, isCoastal: true, population: 21 },
    { id: 'us_detroit', name: 'Detroit', lon: -83.05, lat: 42.33, isCoastal: false, population: 19 },
    { id: 'us_phoenix', name: 'Phoenix', lon: -112.07, lat: 33.45, isCoastal: false, population: 19 },
    { id: 'us_minneapolis', name: 'Minneapolis', lon: -93.26, lat: 44.98, isCoastal: false, population: 18 },
    { id: 'us_anchorage', name: 'Anchorage', lon: -149.9, lat: 61.22, isCoastal: true, population: 14 },
  ],
  // Rusya (Russia) — major federal districts & cities
  '643': [
    { id: 'ru_murmansk', name: 'Murmansk', lon: 33.08, lat: 68.97, isCoastal: true, population: 16 },
    { id: 'ru_nizhny', name: 'Nijniy Novgorod', lon: 44.0, lat: 56.33, isCoastal: false, population: 19 },
    { id: 'ru_samara', name: 'Samara', lon: 50.15, lat: 53.2, isCoastal: false, population: 19 },
    { id: 'ru_volgograd', name: 'Volgograd', lon: 44.51, lat: 48.7, isCoastal: false, isMajor: true, population: 20 },
    { id: 'ru_omsk', name: 'Omsk', lon: 73.37, lat: 54.99, isCoastal: false, population: 17 },
    { id: 'ru_krasnoyarsk', name: 'Krasnoyarsk', lon: 92.87, lat: 56.01, isCoastal: false, population: 17 },
    { id: 'ru_irkutsk', name: 'İrkutsk', lon: 104.28, lat: 52.29, isCoastal: false, population: 16 },
    { id: 'ru_yakutsk', name: 'Yakutsk', lon: 129.73, lat: 62.03, isCoastal: false, population: 14 },
    { id: 'ru_khabarovsk', name: 'Habarovsk', lon: 135.07, lat: 48.48, isCoastal: false, population: 16 },
    { id: 'ru_kaliningrad', name: 'Kaliningrad', lon: 20.51, lat: 54.71, isCoastal: true, population: 17 },
  ],
  // Çin (China) — provinces & major cities
  '156': [
    { id: 'cn_harbin', name: 'Harbin', lon: 126.64, lat: 45.75, isCoastal: false, population: 21 },
    { id: 'cn_shenyang', name: 'Şenyang', lon: 123.43, lat: 41.8, isCoastal: false, isMajor: true, population: 22 },
    { id: 'cn_xian', name: 'Şian', lon: 108.94, lat: 34.34, isCoastal: false, population: 22 },
    { id: 'cn_wuhan', name: 'Vuhan', lon: 114.3, lat: 30.59, isCoastal: false, isMajor: true, population: 24 },
    { id: 'cn_chongqing', name: 'Çongçing', lon: 106.55, lat: 29.56, isCoastal: false, population: 23 },
    { id: 'cn_kunming', name: 'Kunming', lon: 102.71, lat: 25.04, isCoastal: false, population: 19 },
    { id: 'cn_urumqi', name: 'Urumçi', lon: 87.62, lat: 43.82, isCoastal: false, population: 18 },
    { id: 'cn_lhasa', name: 'Lhasa', lon: 91.11, lat: 29.65, isCoastal: false, population: 15 },
    { id: 'cn_qingdao', name: 'Çingdao', lon: 120.38, lat: 36.07, isCoastal: true, population: 22 },
    { id: 'cn_fuzhou', name: 'Fuzhou', lon: 119.3, lat: 26.07, isCoastal: true, population: 21 },
  ],
  // Hindistan (India)
  '356': [
    { id: 'in_jaipur', name: 'Jaipur', lon: 75.79, lat: 26.91, isCoastal: false, population: 20 },
    { id: 'in_ahmedabad', name: 'Ahmedabad', lon: 72.57, lat: 23.02, isCoastal: true, population: 22 },
    { id: 'in_lucknow', name: 'Lucknow', lon: 80.95, lat: 26.85, isCoastal: false, population: 21 },
    { id: 'in_hyderabad', name: 'Haydarabad', lon: 78.49, lat: 17.39, isCoastal: false, isMajor: true, population: 23 },
    { id: 'in_bengaluru', name: 'Bengaluru', lon: 77.59, lat: 12.97, isCoastal: false, isMajor: true, population: 23 },
    { id: 'in_bhopal', name: 'Bhopal', lon: 77.41, lat: 23.26, isCoastal: false, population: 19 },
    { id: 'in_guwahati', name: 'Guwahati', lon: 91.74, lat: 26.14, isCoastal: false, population: 18 },
  ],
  // Brezilya (Brazil)
  '076': [
    { id: 'br_belo', name: 'Belo Horizonte', lon: -43.94, lat: -19.92, isCoastal: false, population: 20 },
    { id: 'br_portoalegre', name: 'Porto Alegre', lon: -51.23, lat: -30.03, isCoastal: true, isMajor: true, population: 19 },
    { id: 'br_fortaleza', name: 'Fortaleza', lon: -38.54, lat: -3.72, isCoastal: true, population: 19 },
    { id: 'br_recife', name: 'Recife', lon: -34.88, lat: -8.05, isCoastal: true, population: 19 },
    { id: 'br_belem', name: 'Belém', lon: -48.5, lat: -1.46, isCoastal: true, population: 17 },
    { id: 'br_cuiaba', name: 'Cuiabá', lon: -56.1, lat: -15.6, isCoastal: false, population: 15 },
    { id: 'br_curitiba', name: 'Curitiba', lon: -49.27, lat: -25.43, isCoastal: false, population: 18 },
  ],
  // Kanada (Canada)
  '124': [
    { id: 'ca_calgary', name: 'Calgary', lon: -114.07, lat: 51.05, isCoastal: false, isMajor: true, population: 18 },
    { id: 'ca_winnipeg', name: 'Winnipeg', lon: -97.14, lat: 49.9, isCoastal: false, population: 16 },
    { id: 'ca_halifax', name: 'Halifax', lon: -63.57, lat: 44.65, isCoastal: true, population: 16 },
    { id: 'ca_edmonton', name: 'Edmonton', lon: -113.49, lat: 53.54, isCoastal: false, population: 17 },
    { id: 'ca_quebec', name: 'Québec', lon: -71.21, lat: 46.81, isCoastal: true, population: 17 },
    { id: 'ca_whitehorse', name: 'Whitehorse', lon: -135.06, lat: 60.72, isCoastal: false, population: 12 },
  ],
  // Avustralya (Australia)
  '036': [
    { id: 'au_brisbane', name: 'Brisbane', lon: 153.02, lat: -27.47, isCoastal: true, isMajor: true, population: 19 },
    { id: 'au_adelaide', name: 'Adelaide', lon: 138.6, lat: -34.93, isCoastal: true, population: 17 },
    { id: 'au_darwin', name: 'Darwin', lon: 130.84, lat: -12.46, isCoastal: true, population: 14 },
    { id: 'au_alice', name: 'Alice Springs', lon: 133.88, lat: -23.7, isCoastal: false, population: 12 },
    { id: 'au_hobart', name: 'Hobart', lon: 147.33, lat: -42.88, isCoastal: true, population: 14 },
  ],
  // İspanya (Spain)
  '724': [
    { id: 'es_valencia', name: 'Valensiya', lon: -0.38, lat: 39.47, isCoastal: true, population: 19 },
    { id: 'es_zaragoza', name: 'Zaragoza', lon: -0.88, lat: 41.65, isCoastal: false, population: 17 },
    { id: 'es_malaga', name: 'Malaga', lon: -4.42, lat: 36.72, isCoastal: true, population: 17 },
    { id: 'es_acoruna', name: 'La Coruña', lon: -8.41, lat: 43.36, isCoastal: true, population: 16 },
  ],
  // Polonya (Poland)
  '616': [
    { id: 'pl_poznan', name: 'Poznan', lon: 16.93, lat: 52.41, isCoastal: false, population: 18 },
    { id: 'pl_wroclaw', name: 'Wroclaw', lon: 17.04, lat: 51.11, isCoastal: false, population: 18 },
    { id: 'pl_lublin', name: 'Lublin', lon: 22.57, lat: 51.25, isCoastal: false, population: 16 },
    { id: 'pl_szczecin', name: 'Szczecin', lon: 14.55, lat: 53.43, isCoastal: true, population: 16 },
  ],
  // Ukrayna (Ukraine)
  '804': [
    { id: 'ua_dnipro', name: 'Dnipro', lon: 35.05, lat: 48.46, isCoastal: false, isMajor: true, population: 19 },
    { id: 'ua_donetsk', name: 'Donetsk', lon: 37.8, lat: 48.02, isCoastal: false, population: 18 },
    { id: 'ua_zaporizhzhia', name: 'Zaporijya', lon: 35.14, lat: 47.84, isCoastal: false, population: 17 },
    { id: 'ua_sevastopol', name: 'Kırım', lon: 33.52, lat: 44.62, isCoastal: true, population: 18 },
  ],
  // Suudi Arabistan (Saudi Arabia)
  '682': [
    { id: 'sa_medina', name: 'Medine', lon: 39.61, lat: 24.47, isCoastal: false, population: 18 },
    { id: 'sa_tabuk', name: 'Tebük', lon: 36.57, lat: 28.38, isCoastal: true, population: 15 },
    { id: 'sa_abha', name: 'Abha', lon: 42.5, lat: 18.22, isCoastal: false, population: 15 },
    { id: 'sa_hail', name: 'Hail', lon: 41.69, lat: 27.52, isCoastal: false, population: 14 },
  ],
  // Mısır (Egypt)
  '818': [
    { id: 'eg_suez', name: 'Süveyş', lon: 32.55, lat: 29.97, isCoastal: true, isMajor: true, population: 19 },
    { id: 'eg_luxor', name: 'Luksor', lon: 32.64, lat: 25.69, isCoastal: false, population: 16 },
    { id: 'eg_matruh', name: 'Mersa Matruh', lon: 27.24, lat: 31.35, isCoastal: true, population: 14 },
    { id: 'eg_sharm', name: 'Sina', lon: 34.33, lat: 27.92, isCoastal: true, population: 14 },
  ],
  // Japonya (Japan)
  '392': [
    { id: 'jp_nagoya', name: 'Nagoya', lon: 136.91, lat: 35.18, isCoastal: true, isMajor: true, population: 22 },
    { id: 'jp_sendai', name: 'Sendai', lon: 140.87, lat: 38.27, isCoastal: true, population: 19 },
    { id: 'jp_hiroshima', name: 'Hiroşima', lon: 132.46, lat: 34.39, isCoastal: true, population: 19 },
    { id: 'jp_niigata', name: 'Niigata', lon: 139.04, lat: 37.92, isCoastal: true, population: 17 },
  ],
  // Güney Kore (South Korea)
  '410': [
    { id: 'kr_incheon', name: 'İnçeon', lon: 126.71, lat: 37.46, isCoastal: true, population: 20 },
    { id: 'kr_daegu', name: 'Daegu', lon: 128.6, lat: 35.87, isCoastal: false, population: 19 },
    { id: 'kr_gwangju', name: 'Gwangju', lon: 126.85, lat: 35.16, isCoastal: false, population: 18 },
  ],
  // Meksika (Mexico)
  '484': [
    { id: 'mx_guadalajara', name: 'Guadalajara', lon: -103.35, lat: 20.66, isCoastal: false, isMajor: true, population: 20 },
    { id: 'mx_tijuana', name: 'Tijuana', lon: -117.04, lat: 32.51, isCoastal: true, population: 18 },
    { id: 'mx_merida', name: 'Mérida', lon: -89.59, lat: 20.97, isCoastal: true, population: 17 },
    { id: 'mx_veracruz', name: 'Veracruz', lon: -96.13, lat: 19.17, isCoastal: true, population: 17 },
    { id: 'mx_chihuahua', name: 'Chihuahua', lon: -106.07, lat: 28.63, isCoastal: false, population: 16 },
  ],
  // Arjantin (Argentina)
  '032': [
    { id: 'ar_mendoza', name: 'Mendoza', lon: -68.84, lat: -32.89, isCoastal: false, population: 17 },
    { id: 'ar_rosario', name: 'Rosario', lon: -60.65, lat: -32.95, isCoastal: false, population: 18 },
    { id: 'ar_salta', name: 'Salta', lon: -65.41, lat: -24.79, isCoastal: false, population: 15 },
    { id: 'ar_bahia', name: 'Bahía Blanca', lon: -62.27, lat: -38.72, isCoastal: true, population: 15 },
    { id: 'ar_ushuaia', name: 'Patagonya', lon: -68.3, lat: -54.8, isCoastal: true, population: 12 },
  ],
  // Endonezya (Indonesia)
  '360': [
    { id: 'id_medan', name: 'Medan', lon: 98.67, lat: 3.59, isCoastal: true, isMajor: true, population: 19 },
    { id: 'id_makassar', name: 'Makassar', lon: 119.43, lat: -5.14, isCoastal: true, population: 18 },
    { id: 'id_balikpapan', name: 'Kalimantan', lon: 116.85, lat: -1.24, isCoastal: true, population: 17 },
    { id: 'id_jayapura', name: 'Papua', lon: 140.72, lat: -2.59, isCoastal: true, population: 14 },
    { id: 'id_palembang', name: 'Palembang', lon: 104.76, lat: -2.99, isCoastal: true, population: 17 },
  ],
  // Pakistan
  '586': [
    { id: 'pk_lahore', name: 'Lahor', lon: 74.35, lat: 31.52, isCoastal: false, isMajor: true, population: 22 },
    { id: 'pk_peshawar', name: 'Peşaver', lon: 71.52, lat: 34.01, isCoastal: false, population: 18 },
    { id: 'pk_quetta', name: 'Ketta', lon: 66.98, lat: 30.18, isCoastal: false, population: 16 },
    { id: 'pk_multan', name: 'Multan', lon: 71.52, lat: 30.16, isCoastal: false, population: 18 },
  ],
  // Kazakistan (Kazakhstan)
  '398': [
    { id: 'kz_shymkent', name: 'Çimkent', lon: 69.6, lat: 42.34, isCoastal: false, population: 17 },
    { id: 'kz_karaganda', name: 'Karaganda', lon: 73.1, lat: 49.8, isCoastal: false, population: 16 },
    { id: 'kz_aktobe', name: 'Aktöbe', lon: 57.17, lat: 50.28, isCoastal: false, population: 15 },
    { id: 'kz_oskemen', name: 'Öskemen', lon: 82.61, lat: 49.95, isCoastal: false, population: 15 },
  ],
  // Cezayir (Algeria)
  '012': [
    { id: 'dz_constantine', name: 'Konstantin', lon: 6.61, lat: 36.36, isCoastal: false, population: 17 },
    { id: 'dz_bechar', name: 'Beşar', lon: -2.22, lat: 31.62, isCoastal: false, population: 14 },
    { id: 'dz_tamanrasset', name: 'Tamanrasset', lon: 5.52, lat: 22.79, isCoastal: false, population: 13 },
    { id: 'dz_ouargla', name: 'Vargla', lon: 5.33, lat: 31.95, isCoastal: false, population: 14 },
  ],
  // Güney Afrika (South Africa)
  '710': [
    { id: 'za_pretoria', name: 'Pretoria', lon: 28.23, lat: -25.75, isCoastal: false, population: 19 },
    { id: 'za_portelizabeth', name: 'Gqeberha', lon: 25.6, lat: -33.96, isCoastal: true, population: 17 },
    { id: 'za_bloemfontein', name: 'Bloemfontein', lon: 26.21, lat: -29.09, isCoastal: false, population: 15 },
  ],
  // Nijerya (Nigeria)
  '566': [
    { id: 'ng_kano', name: 'Kano', lon: 8.52, lat: 12.0, isCoastal: false, isMajor: true, population: 20 },
    { id: 'ng_portharcourt', name: 'Port Harcourt', lon: 7.05, lat: 4.82, isCoastal: true, population: 18 },
    { id: 'ng_maiduguri', name: 'Maiduguri', lon: 13.15, lat: 11.83, isCoastal: false, population: 16 },
  ],
  // İsveç, Norveç, Finlandiya
  '752': [
    { id: 'se_malmo', name: 'Malmö', lon: 13.0, lat: 55.6, isCoastal: true, population: 17 },
    { id: 'se_umea', name: 'Umeå', lon: 20.26, lat: 63.83, isCoastal: true, population: 14 },
    { id: 'se_kiruna', name: 'Laponya', lon: 20.22, lat: 67.86, isCoastal: false, population: 12 },
  ],
  '578': [
    { id: 'no_trondheim', name: 'Trondheim', lon: 10.4, lat: 63.43, isCoastal: true, population: 16 },
    { id: 'no_tromso', name: 'Tromsø', lon: 18.96, lat: 69.65, isCoastal: true, population: 13 },
  ],
  '246': [
    { id: 'fi_tampere', name: 'Tampere', lon: 23.76, lat: 61.5, isCoastal: false, population: 16 },
    { id: 'fi_oulu', name: 'Oulu', lon: 25.47, lat: 65.01, isCoastal: true, population: 14 },
  ],
  // Orta Avrupa & Balkanlar
  '528': [
    { id: 'nl_groningen', name: 'Groningen', lon: 6.57, lat: 53.22, isCoastal: true, population: 15 },
    { id: 'nl_eindhoven', name: 'Eindhoven', lon: 5.47, lat: 51.44, isCoastal: false, population: 16 },
  ],
  '056': [
    { id: 'be_antwerp', name: 'Anvers', lon: 4.4, lat: 51.22, isCoastal: true, population: 17 },
    { id: 'be_liege', name: 'Liège', lon: 5.57, lat: 50.63, isCoastal: false, population: 15 },
  ],
  '756': [
    { id: 'ch_geneva', name: 'Cenevre', lon: 6.14, lat: 46.2, isCoastal: false, population: 16 },
    { id: 'ch_basel', name: 'Basel', lon: 7.59, lat: 47.56, isCoastal: false, population: 15 },
  ],
  '040': [
    { id: 'at_graz', name: 'Graz', lon: 15.44, lat: 47.07, isCoastal: false, population: 16 },
    { id: 'at_innsbruck', name: 'Innsbruck', lon: 11.4, lat: 47.27, isCoastal: false, population: 15 },
  ],
  '203': [
    { id: 'cz_brno', name: 'Brno', lon: 16.61, lat: 49.2, isCoastal: false, population: 16 },
    { id: 'cz_ostrava', name: 'Ostrava', lon: 18.26, lat: 49.82, isCoastal: false, population: 15 },
  ],
  '348': [
    { id: 'hu_debrecen', name: 'Debrecen', lon: 21.63, lat: 47.53, isCoastal: false, population: 15 },
    { id: 'hu_szeged', name: 'Szeged', lon: 20.14, lat: 46.25, isCoastal: false, population: 15 },
  ],
  '620': [
    { id: 'pt_faro', name: 'Faro', lon: -7.93, lat: 37.02, isCoastal: true, population: 14 },
    { id: 'pt_coimbra', name: 'Coimbra', lon: -8.43, lat: 40.2, isCoastal: false, population: 15 },
  ],
  '688': [
    { id: 'rs_nis', name: 'Niş', lon: 21.9, lat: 43.32, isCoastal: false, population: 15 },
    { id: 'rs_novisad', name: 'Novi Sad', lon: 19.83, lat: 45.27, isCoastal: false, population: 15 },
  ],
  '191': [
    { id: 'hr_split', name: 'Split', lon: 16.44, lat: 43.51, isCoastal: true, population: 15 },
    { id: 'hr_rijeka', name: 'Rijeka', lon: 14.44, lat: 45.33, isCoastal: true, population: 14 },
  ],
  '112': [
    { id: 'by_brest', name: 'Brest', lon: 23.73, lat: 52.1, isCoastal: false, population: 15 },
    { id: 'by_gomel', name: 'Gomel', lon: 30.98, lat: 52.43, isCoastal: false, population: 15 },
    { id: 'by_vitebsk', name: 'Vitebsk', lon: 30.2, lat: 55.19, isCoastal: false, population: 14 },
  ],
  '860': [
    { id: 'uz_samarkand', name: 'Semerkant', lon: 66.96, lat: 39.65, isCoastal: false, isMajor: true, population: 18 },
    { id: 'uz_bukhara', name: 'Buhara', lon: 64.42, lat: 39.77, isCoastal: false, population: 16 },
    { id: 'uz_nukus', name: 'Nukus', lon: 59.61, lat: 42.46, isCoastal: false, population: 14 },
  ],
  // Fas & Etiyopya
  '504': [
    { id: 'ma_marrakesh', name: 'Marakeş', lon: -7.98, lat: 31.63, isCoastal: false, population: 17 },
    { id: 'ma_tangier', name: 'Tanca', lon: -5.81, lat: 35.76, isCoastal: true, population: 17 },
    { id: 'ma_agadir', name: 'Agadir', lon: -9.6, lat: 30.43, isCoastal: true, population: 15 },
  ],
  '231': [
    { id: 'et_gondar', name: 'Gondar', lon: 37.47, lat: 12.6, isCoastal: false, population: 15 },
    { id: 'et_diredawa', name: 'Dire Dawa', lon: 41.86, lat: 9.6, isCoastal: false, population: 15 },
    { id: 'et_hawassa', name: 'Hawassa', lon: 38.48, lat: 7.06, isCoastal: false, population: 15 },
  ],
  // Şili (Chile) — kuzeyden güneye tüm ana şehirler
  '152': [
    { id: 'cl_antofagasta', name: 'Antofagasta', lon: -70.4, lat: -23.65, isCoastal: true, isMajor: true, population: 17 },
    { id: 'cl_valparaiso', name: 'Valparaíso', lon: -71.62, lat: -33.05, isCoastal: true, population: 18 },
    { id: 'cl_concepcion', name: 'Concepción', lon: -73.05, lat: -36.82, isCoastal: true, isMajor: true, population: 17 },
    { id: 'cl_puertomontt', name: 'Puerto Montt', lon: -72.94, lat: -41.47, isCoastal: true, population: 14 },
    { id: 'cl_puntaarenas', name: 'Punta Arenas', lon: -70.91, lat: -53.16, isCoastal: true, population: 13 },
  ],
  // Peru, Kolombiya, Venezuela, Ekvador, Bolivya
  '604': [
    { id: 'pe_arequipa', name: 'Arequipa', lon: -71.54, lat: -16.41, isCoastal: false, isMajor: true, population: 18 },
    { id: 'pe_trujillo', name: 'Trujillo', lon: -79.03, lat: -8.11, isCoastal: true, population: 17 },
    { id: 'pe_cusco', name: 'Cusco', lon: -71.97, lat: -13.53, isCoastal: false, population: 16 },
    { id: 'pe_iquitos', name: 'Iquitos', lon: -73.25, lat: -3.75, isCoastal: false, population: 15 },
  ],
  '170': [
    { id: 'co_medellin', name: 'Medellín', lon: -75.56, lat: 6.25, isCoastal: false, isMajor: true, population: 20 },
    { id: 'co_cali', name: 'Cali', lon: -76.53, lat: 3.45, isCoastal: false, population: 19 },
    { id: 'co_barranquilla', name: 'Barranquilla', lon: -74.79, lat: 10.96, isCoastal: true, population: 18 },
    { id: 'co_bucaramanga', name: 'Bucaramanga', lon: -73.12, lat: 7.12, isCoastal: false, population: 16 },
  ],
  '862': [
    { id: 've_maracaibo', name: 'Maracaibo', lon: -71.64, lat: 10.65, isCoastal: true, isMajor: true, population: 19 },
    { id: 've_valencia', name: 'Valencia', lon: -68.0, lat: 10.16, isCoastal: false, population: 18 },
    { id: 've_bolivar', name: 'Ciudad Bolívar', lon: -63.55, lat: 8.12, isCoastal: false, population: 15 },
    { id: 've_barquisimeto', name: 'Barquisimeto', lon: -69.32, lat: 10.07, isCoastal: false, population: 16 },
  ],
  '218': [
    { id: 'ec_guayaquil', name: 'Guayaquil', lon: -79.89, lat: -2.19, isCoastal: true, isMajor: true, population: 19 },
    { id: 'ec_cuenca', name: 'Cuenca', lon: -79.0, lat: -2.9, isCoastal: false, population: 15 },
  ],
  '068': [
    { id: 'bo_santacruz', name: 'Santa Cruz', lon: -63.18, lat: -17.78, isCoastal: false, isMajor: true, population: 18 },
    { id: 'bo_cochabamba', name: 'Cochabamba', lon: -66.16, lat: -17.39, isCoastal: false, population: 16 },
    { id: 'bo_sucre', name: 'Sucre', lon: -65.26, lat: -19.04, isCoastal: false, population: 14 },
  ],
  // Vietnam, Tayland, Filipinler, Malezya, Myanmar, Bangladeş
  '704': [
    { id: 'vn_hochiminh', name: 'Ho Chi Minh', lon: 106.66, lat: 10.78, isCoastal: true, isMajor: true, population: 23 },
    { id: 'vn_danang', name: 'Da Nang', lon: 108.22, lat: 16.05, isCoastal: true, population: 18 },
    { id: 'vn_haiphong', name: 'Haiphong', lon: 106.68, lat: 20.84, isCoastal: true, population: 18 },
    { id: 'vn_cantho', name: 'Can Tho', lon: 105.78, lat: 10.04, isCoastal: false, population: 16 },
  ],
  '764': [
    { id: 'th_chiangmai', name: 'Chiang Mai', lon: 98.98, lat: 18.79, isCoastal: false, isMajor: true, population: 18 },
    { id: 'th_phuket', name: 'Phuket', lon: 98.39, lat: 7.88, isCoastal: true, population: 16 },
    { id: 'th_khonkaen', name: 'Khon Kaen', lon: 102.83, lat: 16.43, isCoastal: false, population: 16 },
    { id: 'th_hatyai', name: 'Hat Yai', lon: 100.47, lat: 7.01, isCoastal: true, population: 15 },
  ],
  '608': [
    { id: 'ph_cebu', name: 'Cebu', lon: 123.89, lat: 10.32, isCoastal: true, isMajor: true, population: 19 },
    { id: 'ph_davao', name: 'Davao', lon: 125.61, lat: 7.19, isCoastal: true, isMajor: true, population: 19 },
    { id: 'ph_iloilo', name: 'Iloilo', lon: 122.56, lat: 10.72, isCoastal: true, population: 16 },
  ],
  '458': [
    { id: 'my_penang', name: 'Penang', lon: 100.33, lat: 5.41, isCoastal: true, population: 18 },
    { id: 'my_johor', name: 'Johor Bahru', lon: 103.75, lat: 1.49, isCoastal: true, population: 18 },
    { id: 'my_kuching', name: 'Kuching', lon: 110.34, lat: 1.55, isCoastal: true, population: 16 },
    { id: 'my_kotakinabalu', name: 'Kota Kinabalu', lon: 116.07, lat: 5.98, isCoastal: true, population: 16 },
  ],
  '104': [
    { id: 'mm_yangon', name: 'Yangon', lon: 96.16, lat: 16.87, isCoastal: true, isMajor: true, population: 21 },
    { id: 'mm_mandalay', name: 'Mandalay', lon: 96.08, lat: 21.96, isCoastal: false, isMajor: true, population: 19 },
    { id: 'mm_myitkyina', name: 'Myitkyina', lon: 97.39, lat: 25.38, isCoastal: false, population: 14 },
  ],
  '050': [
    { id: 'bd_chittagong', name: 'Chittagong', lon: 91.83, lat: 22.36, isCoastal: true, isMajor: true, population: 21 },
    { id: 'bd_khulna', name: 'Khulna', lon: 89.54, lat: 22.84, isCoastal: true, population: 18 },
    { id: 'bd_sylhet', name: 'Sylhet', lon: 91.87, lat: 24.9, isCoastal: false, population: 17 },
  ],
  // Avrupa Ek Büyük Şehirler (Almanya, Fransa, İtalya, Birleşik Krallık, Romanya, Bulgaristan, Danimarka, İrlanda)
  '276': [
    { id: 'de_cologne', name: 'Köln', lon: 6.96, lat: 50.94, isCoastal: false, isMajor: true, population: 21 },
    { id: 'de_stuttgart', name: 'Stuttgart', lon: 9.18, lat: 48.78, isCoastal: false, population: 19 },
    { id: 'de_leipzig', name: 'Leipzig', lon: 12.37, lat: 51.34, isCoastal: false, population: 18 },
  ],
  '250': [
    { id: 'fr_toulouse', name: 'Toulouse', lon: 1.44, lat: 43.6, isCoastal: false, population: 19 },
    { id: 'fr_lille', name: 'Lille', lon: 3.06, lat: 50.63, isCoastal: false, population: 18 },
    { id: 'fr_nantes', name: 'Nantes', lon: -1.55, lat: 47.22, isCoastal: true, population: 18 },
  ],
  '380': [
    { id: 'it_turin', name: 'Torino', lon: 7.69, lat: 45.07, isCoastal: false, population: 19 },
    { id: 'it_venice', name: 'Venedik', lon: 12.32, lat: 45.44, isCoastal: true, population: 18 },
    { id: 'it_cagliari', name: 'Sardinya', lon: 9.12, lat: 39.22, isCoastal: true, population: 15 },
  ],
  '826': [
    { id: 'gb_manchester', name: 'Manchester', lon: -2.24, lat: 53.48, isCoastal: false, isMajor: true, population: 20 },
    { id: 'gb_birmingham', name: 'Birmingham', lon: -1.9, lat: 52.49, isCoastal: false, population: 19 },
    { id: 'gb_cardiff', name: 'Cardiff', lon: -3.18, lat: 51.48, isCoastal: true, population: 16 },
  ],
  '642': [
    { id: 'ro_cluj', name: 'Cluj-Napoca', lon: 23.62, lat: 46.77, isCoastal: false, isMajor: true, population: 17 },
    { id: 'ro_timisoara', name: 'Timişoara', lon: 21.23, lat: 45.75, isCoastal: false, population: 16 },
    { id: 'ro_iasi', name: 'Yaş', lon: 27.6, lat: 47.16, isCoastal: false, population: 16 },
  ],
  '100': [
    { id: 'bg_plovdiv', name: 'Filibe', lon: 24.75, lat: 42.14, isCoastal: false, population: 16 },
    { id: 'bg_ruse', name: 'Rusçuk', lon: 25.95, lat: 43.84, isCoastal: false, population: 14 },
  ],
  '208': [
    { id: 'dk_aarhus', name: 'Aarhus', lon: 10.2, lat: 56.16, isCoastal: true, population: 16 },
    { id: 'dk_odense', name: 'Odense', lon: 10.39, lat: 55.4, isCoastal: true, population: 15 },
  ],
  '372': [
    { id: 'ie_cork', name: 'Cork', lon: -8.47, lat: 51.9, isCoastal: true, population: 16 },
    { id: 'ie_galway', name: 'Galway', lon: -9.06, lat: 53.27, isCoastal: true, population: 14 },
  ],
  // Ortadoğu, Kafkasya & Kuzey Afrika
  '368': [
    { id: 'iq_basra', name: 'Basra', lon: 47.78, lat: 30.51, isCoastal: true, isMajor: true, population: 19 },
    { id: 'iq_mosul', name: 'Musul', lon: 43.13, lat: 36.34, isCoastal: false, isMajor: true, population: 19 },
    { id: 'iq_erbil', name: 'Erbil', lon: 44.01, lat: 36.19, isCoastal: false, population: 17 },
  ],
  '760': [
    { id: 'sy_aleppo', name: 'Halep', lon: 37.16, lat: 36.2, isCoastal: false, isMajor: true, population: 18 },
    { id: 'sy_homs', name: 'Humus', lon: 36.72, lat: 34.73, isCoastal: false, population: 16 },
    { id: 'sy_deir', name: 'Deyrizor', lon: 40.14, lat: 35.34, isCoastal: false, population: 14 },
  ],
  '364': [
    { id: 'ir_mashhad', name: 'Meşhed', lon: 59.61, lat: 36.29, isCoastal: false, isMajor: true, population: 21 },
    { id: 'ir_isfahan', name: 'İsfahan', lon: 51.67, lat: 32.65, isCoastal: false, isMajor: true, population: 20 },
    { id: 'ir_ahvaz', name: 'Ahvaz', lon: 48.67, lat: 31.32, isCoastal: false, population: 18 },
  ],
  '031': [
    { id: 'az_ganja', name: 'Gence', lon: 46.36, lat: 40.68, isCoastal: false, population: 16 },
    { id: 'az_nakhchivan', name: 'Nahçıvan', lon: 45.41, lat: 39.21, isCoastal: false, population: 15 },
  ],
  '268': [
    { id: 'ge_kutaisi', name: 'Kutaisi', lon: 42.7, lat: 42.27, isCoastal: false, population: 14 },
  ],
  '376': [
    { id: 'il_telaviv', name: 'Tel Aviv', lon: 34.78, lat: 32.08, isCoastal: true, isMajor: true, population: 19 },
    { id: 'il_haifa', name: 'Hayfa', lon: 34.99, lat: 32.79, isCoastal: true, population: 16 },
  ],
  '400': [
    { id: 'jo_aqaba', name: 'Akabe', lon: 35.01, lat: 29.53, isCoastal: true, population: 14 },
    { id: 'jo_irbid', name: 'İrbid', lon: 35.85, lat: 32.56, isCoastal: false, population: 15 },
  ],
  '434': [
    { id: 'ly_benghazi', name: 'Bingazi', lon: 20.07, lat: 32.12, isCoastal: true, isMajor: true, population: 17 },
    { id: 'ly_misrata', name: 'Misrata', lon: 15.09, lat: 32.38, isCoastal: true, population: 15 },
    { id: 'ly_sabha', name: 'Sebha', lon: 14.43, lat: 27.04, isCoastal: false, population: 13 },
  ],
  '788': [
    { id: 'tn_sfax', name: 'Sfaks', lon: 10.76, lat: 34.74, isCoastal: true, population: 15 },
    { id: 'tn_sousse', name: 'Susa', lon: 10.64, lat: 35.83, isCoastal: true, population: 15 },
  ],
  '729': [
    { id: 'sd_portsudan', name: 'Port Sudan', lon: 37.22, lat: 19.62, isCoastal: true, isMajor: true, population: 17 },
    { id: 'sd_nyala', name: 'Nyala', lon: 24.88, lat: 12.05, isCoastal: false, population: 15 },
    { id: 'sd_kassala', name: 'Kassala', lon: 36.4, lat: 15.45, isCoastal: false, population: 14 },
  ],
  '404': [
    { id: 'ke_mombasa', name: 'Mombasa', lon: 39.67, lat: -4.04, isCoastal: true, isMajor: true, population: 18 },
    { id: 'ke_kisumu', name: 'Kisumu', lon: 34.76, lat: -0.09, isCoastal: false, population: 15 },
  ],
  '834': [
    { id: 'tz_daressalaam', name: 'Darüsselam', lon: 39.27, lat: -6.79, isCoastal: true, isMajor: true, population: 20 },
    { id: 'tz_mwanza', name: 'Mwanza', lon: 32.9, lat: -2.52, isCoastal: false, population: 16 },
    { id: 'tz_arusha', name: 'Arusha', lon: 36.68, lat: -3.39, isCoastal: false, population: 15 },
  ],
  '180': [
    { id: 'cd_lubumbashi', name: 'Lubumbashi', lon: 27.48, lat: -11.66, isCoastal: false, isMajor: true, population: 19 },
    { id: 'cd_kisangani', name: 'Kisangani', lon: 25.19, lat: 0.52, isCoastal: false, population: 17 },
    { id: 'cd_goma', name: 'Goma', lon: 29.23, lat: -1.68, isCoastal: false, population: 16 },
  ],
  '024': [
    { id: 'ao_huambo', name: 'Huambo', lon: 15.74, lat: -12.78, isCoastal: false, population: 16 },
    { id: 'ao_lobito', name: 'Lobito', lon: 13.55, lat: -12.36, isCoastal: true, population: 16 },
  ],
  '004': [
    { id: 'af_kandahar', name: 'Kandahar', lon: 65.71, lat: 31.63, isCoastal: false, isMajor: true, population: 17 },
    { id: 'af_herat', name: 'Herat', lon: 62.2, lat: 34.35, isCoastal: false, population: 16 },
    { id: 'af_mazar', name: 'Mezar-ı Şerif', lon: 67.11, lat: 36.71, isCoastal: false, population: 16 },
  ],
  '408': [
    { id: 'kp_hamhung', name: 'Hamhung', lon: 127.54, lat: 39.92, isCoastal: true, population: 16 },
    { id: 'kp_chongjin', name: 'Chongjin', lon: 129.78, lat: 41.8, isCoastal: true, population: 15 },
  ],
  '158': [
    { id: 'tw_kaohsiung', name: 'Kaohsiung', lon: 120.3, lat: 22.63, isCoastal: true, isMajor: true, population: 19 },
    { id: 'tw_taichung', name: 'Taichung', lon: 120.67, lat: 24.15, isCoastal: true, population: 18 },
  ],
  '554': [
    { id: 'nz_wellington', name: 'Wellington', lon: 174.78, lat: -41.29, isCoastal: true, population: 16 },
    { id: 'nz_christchurch', name: 'Christchurch', lon: 172.64, lat: -43.53, isCoastal: true, population: 16 },
  ],
  '192': [
    { id: 'cu_santiago', name: 'Santiago de Cuba', lon: -75.83, lat: 20.02, isCoastal: true, isMajor: true, population: 17 },
    { id: 'cu_camaguey', name: 'Camagüey', lon: -77.92, lat: 21.38, isCoastal: false, population: 15 },
  ],
};


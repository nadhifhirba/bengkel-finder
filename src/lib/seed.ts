import type { Bengkel } from './db';

/**
 * Sample rows used when DATABASE_URL is absent, so the app still builds and runs.
 * The WhatsApp numbers are placeholders in the unassigned 62800 range.
 */
export const SEED_BENGKEL: Bengkel[] = [
  {
    id: 'jaya-motor',
    name: 'Bengkel Jaya Motor',
    specialization: ['Vespa', 'Injeksi', 'Ban tubeless'],
    address: 'Jl. Kemang Raya 14, Jakarta Selatan',
    is_emergency_ready: true,
    contact_wa: '6280000000001',
  },
  {
    id: 'pak-harun',
    name: 'Bengkel Pak Harun',
    specialization: ['Mobil Jepang', 'AC', 'Tune up'],
    address: 'Jl. Tebet Barat Dalam 7, Jakarta Selatan',
    is_emergency_ready: true,
    contact_wa: '6280000000002',
  },
  {
    id: 'tiga-putra',
    name: 'Bengkel Tiga Putra',
    specialization: ['Motor sport', 'Karburator', 'Kelistrikan'],
    address: 'Jl. Ciputat Raya 45, Jakarta Selatan',
    is_emergency_ready: true,
    contact_wa: '6280000000003',
  },
  {
    id: 'barokah',
    name: 'Bengkel Barokah',
    specialization: ['Motor matic', 'Servis CVT', 'Ganti oli'],
    address: 'Jl. Kayu Jati 3, Rawamangun, Jakarta Timur',
    is_emergency_ready: false,
    contact_wa: null,
  },
  {
    id: 'cahaya-motor',
    name: 'Bengkel Cahaya Motor',
    specialization: ['Kelistrikan', 'Aki', 'Lampu'],
    address: 'Jl. Pramuka Sari II 9, Jakarta Pusat',
    is_emergency_ready: false,
    contact_wa: null,
  },
  {
    id: 'karya-abadi',
    name: 'Bengkel Karya Abadi',
    specialization: ['Motor trail', 'Shockbreaker', 'Rantai'],
    address: 'Jl. Kalimalang 66, Jakarta Timur',
    is_emergency_ready: false,
    contact_wa: null,
  },
  {
    id: 'maju-bersama',
    name: 'Bengkel Maju Bersama',
    specialization: ['Ban', 'Spooring', 'Balancing'],
    address: 'Jl. Panjang Arteri 21, Kebon Jeruk, Jakarta Barat',
    is_emergency_ready: false,
    contact_wa: null,
  },
  {
    id: 'sahabat',
    name: 'Bengkel Sahabat',
    specialization: ['Mobil Eropa', 'Scanner', 'Servis berkala'],
    address: 'Jl. Daan Mogot 112, Jakarta Barat',
    is_emergency_ready: false,
    contact_wa: null,
  },
  {
    id: 'sinar-jaya',
    name: 'Bengkel Sinar Jaya',
    specialization: ['Motor bebek', 'Ganti oli', 'Rem'],
    address: 'Jl. Fatmawati 88, Jakarta Selatan',
    is_emergency_ready: false,
    contact_wa: null,
  },
  {
    id: 'sumber-rejeki',
    name: 'Bengkel Sumber Rejeki',
    specialization: ['Truk kecil', 'Diesel', 'Gardan'],
    address: 'Jl. Raya Bekasi KM 18, Jakarta Timur',
    is_emergency_ready: false,
    contact_wa: null,
  },
];

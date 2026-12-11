import { neon } from '@neondatabase/serverless';
import { SEED_BENGKEL } from './seed';

export type Bengkel = {
  id: string;
  name: string;
  specialization: string[];
  address: string;
  is_emergency_ready: boolean;
  contact_wa: string | null;
  lat?: number | null;
  lng?: number | null;
  opens?: string | null;
  closes?: string | null;
};

const connectionString = process.env.DATABASE_URL;

function sortRows(rows: Bengkel[]) {
  return [...rows].sort((a, b) => {
    if (a.is_emergency_ready !== b.is_emergency_ready) return a.is_emergency_ready ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
}

export function usesSeedData() {
  return !connectionString;
}

export async function getBengkel(): Promise<Bengkel[]> {
  if (!connectionString) {
    return sortRows(SEED_BENGKEL).slice(0, 12);
  }

  const sql = neon(connectionString);
  const rows = await sql`
    SELECT id, name, specialization, address, is_emergency_ready, contact_wa
    FROM bengkel
    ORDER BY is_emergency_ready DESC, name ASC
    LIMIT 12
  `;
  return rows as Bengkel[];
}

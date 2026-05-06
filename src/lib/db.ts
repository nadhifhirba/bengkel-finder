import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

export type Bengkel = {
  id: string;
  name: string;
  specialization: string[];
  address: string;
  is_emergency_ready: boolean;
  contact_wa: string | null;
};

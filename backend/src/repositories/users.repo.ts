// Users repository — the only place that talks to the users table.

import { query } from '../config/db';

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export const usersRepo = {
  async findByEmail(email: string): Promise<UserRow | null> {
    const { rows } = await query<UserRow>(
      'select * from users where email = $1',
      [email.toLowerCase()],
    );
    return rows[0] ?? null;
  },

  async create(email: string, passwordHash: string): Promise<UserRow> {
    const { rows } = await query<UserRow>(
      `insert into users (email, password_hash)
       values ($1, $2)
       returning *`,
      [email.toLowerCase(), passwordHash],
    );
    return rows[0];
  },
};

// Unit tests for the auth service. The users repository is mocked so we exercise
// hashing, token issuance, and verification without a database.

import bcrypt from 'bcryptjs';
import { ConflictError, UnauthorizedError, ValidationError } from '../errors/AppError';
import { authService, verifyToken } from '../services/auth.service';
import { usersRepo, UserRow } from '../repositories/users.repo';

jest.mock('../repositories/users.repo');

const mockedRepo = usersRepo as jest.Mocked<typeof usersRepo>;

function makeRow(overrides: Partial<UserRow> = {}): UserRow {
  return {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'user@example.com',
    password_hash: 'x',
    created_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

beforeEach(() => jest.clearAllMocks());

describe('authService.register', () => {
  it('hashes the password and returns a verifiable token', async () => {
    mockedRepo.findByEmail.mockResolvedValue(null);
    mockedRepo.create.mockImplementation(async (email, hash) =>
      makeRow({ email, password_hash: hash }),
    );

    const { token, user } = await authService.register('user@example.com', 'secret123');

    expect(user.email).toBe('user@example.com');
    // The stored hash must not equal the raw password.
    const storedHash = mockedRepo.create.mock.calls[0][1];
    expect(storedHash).not.toBe('secret123');
    // The issued token decodes back to the same user id.
    expect(verifyToken(token).id).toBe(user.id);
  });

  it('rejects a duplicate email', async () => {
    mockedRepo.findByEmail.mockResolvedValue(makeRow());
    await expect(authService.register('user@example.com', 'secret123')).rejects.toBeInstanceOf(
      ConflictError,
    );
  });

  it('rejects a too-short password', async () => {
    mockedRepo.findByEmail.mockResolvedValue(null);
    await expect(authService.register('user@example.com', '123')).rejects.toBeInstanceOf(
      ValidationError,
    );
  });
});

describe('authService.login', () => {
  it('succeeds with the correct password', async () => {
    const password_hash = await bcrypt.hash('secret123', 10);
    mockedRepo.findByEmail.mockResolvedValue(makeRow({ password_hash }));

    const { token } = await authService.login('user@example.com', 'secret123');
    expect(verifyToken(token).email).toBe('user@example.com');
  });

  it('rejects a wrong password', async () => {
    const password_hash = await bcrypt.hash('secret123', 10);
    mockedRepo.findByEmail.mockResolvedValue(makeRow({ password_hash }));

    await expect(authService.login('user@example.com', 'wrong')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });

  it('rejects an unknown email', async () => {
    mockedRepo.findByEmail.mockResolvedValue(null);
    await expect(authService.login('ghost@example.com', 'secret123')).rejects.toBeInstanceOf(
      UnauthorizedError,
    );
  });
});

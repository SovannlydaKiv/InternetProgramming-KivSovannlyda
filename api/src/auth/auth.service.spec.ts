import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: PrismaMock;
  // A fake JwtService: we test our code, not the jsonwebtoken library
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed.token.here') };
  let validHash: string;

  beforeAll(async () => {
    validHash = await argon2.hash('student-pass');
  });

  beforeEach(async () => {
    prisma = createPrismaMock();
    jwt.signAsync.mockClear();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('can be created', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('stores a lower-case email and an argon2 hash, never the password', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockImplementation(async ({ data }) => ({
        id: 10,
        email: data.email,
        name: data.name,
        passwordHash: data.passwordHash,
        role: 'STUDENT',
        createdAt: new Date(),
      }));

      const result = await service.register({
        email: 'Dara@Example.EDU',
        name: 'Dara',
        password: 'student-pass',
      });

      const createArg = prisma.user.create.mock.calls[0][0].data;
      expect(createArg.email).toBe('dara@example.edu');
      expect(createArg.passwordHash).toMatch(/^\$argon2/);
      expect(createArg.passwordHash).not.toBe('student-pass');
      expect((result as Record<string, unknown>).passwordHash).toBeUndefined();
    });

    it('409 if the email is taken, in any letter case', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 7,
        email: 'dara@example.edu',
        name: 'Dara',
        passwordHash: validHash,
        role: 'STUDENT',
        createdAt: new Date(),
      });

      await expect(
        service.register({
          email: 'DARA@EXAMPLE.EDU',
          name: 'Dara',
          password: 'student-pass',
        }),
      ).rejects.toThrow(ConflictException);
      expect(prisma.user.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('signs a token with the user id as `sub`, and returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 7,
        email: 'dara@example.edu',
        name: 'Dara',
        passwordHash: validHash,
        role: 'STUDENT',
        createdAt: new Date(),
      });

      const result = await service.login({
        email: 'dara@example.edu',
        password: 'student-pass',
      });

      expect(jwt.signAsync).toHaveBeenCalledWith(
        expect.objectContaining({ sub: 7 }),
      );
      expect(result.accessToken).toBe('signed.token.here');
      expect(result.user.id).toBe(7);
      expect(
        (result.user as Record<string, unknown>).passwordHash,
      ).toBeUndefined();
    });

    it('the same 401 for a wrong password and for an unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.login({
          email: 'unknown@example.edu',
          password: 'student-pass',
        }),
      ).rejects.toThrow(UnauthorizedException);

      prisma.user.findUnique.mockResolvedValue({
        id: 7,
        email: 'dara@example.edu',
        name: 'Dara',
        passwordHash: validHash,
        role: 'STUDENT',
        createdAt: new Date(),
      });
      await expect(
        service.login({
          email: 'dara@example.edu',
          password: 'wrong-password',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('me', () => {
    it('returns the user without the hash', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: 7,
        email: 'dara@example.edu',
        name: 'Dara',
        passwordHash: validHash,
        role: 'STUDENT',
        createdAt: new Date(),
      });

      const user = await service.me(7);

      expect(user.email).toBe('dara@example.edu');
      expect((user as Record<string, unknown>).passwordHash).toBeUndefined();
    });

    it('401 if the account was deleted after the token was issued', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.me(999)).rejects.toThrow(UnauthorizedException);
    });
  });
});
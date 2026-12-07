import type { JwtModuleOptions } from '@nestjs/jwt';

// Falls back to a default so the app also starts when someone forgot the .env file
export function jwtOptions(env: NodeJS.ProcessEnv = process.env): JwtModuleOptions {
  const secret = env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters');
  }

  return {
    secret,
    signOptions: { expiresIn: '1h' },
  };
}

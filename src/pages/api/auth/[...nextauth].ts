import { getEnv } from '@/config/get-env';
import NextAuth, { NextAuthOptions } from 'next-auth';
import { NextApiRequest, NextApiResponse } from 'next';
import GoogleProvider from 'next-auth/providers/google';
import AppleProvider from 'next-auth/providers/apple';
import { SignJWT, importPKCS8 } from 'jose';
import client from '../../../framework/rest/client';
import { decrypt } from '@/lib/crypto';

// This function is now self-contained and receives its dependencies.
export async function generateAppleClientSecret(
  appleKeyId: string,
  appleTeamId: string,
  appleClientId: string,
  applePrivateKey: string,
): Promise<string> {
  const alg = 'ES256';

  // The private key is now passed in as an argument.
  const privateKey = await importPKCS8(applePrivateKey, alg);

  const now = Math.floor(Date.now() / 1000);
  const expires = now + 60 * 60 * 24 * 180; // 180 days

  const jwt = await new SignJWT({})
    .setProtectedHeader({ alg, kid: appleKeyId })
    .setIssuer(appleTeamId)
    .setIssuedAt(now)
    .setExpirationTime(expires)
    .setAudience('https://appleid.apple.com')
    .setSubject(appleClientId)
    .sign(privateKey);

  return jwt;
}

// The default export is now an async function that handles the API request.
export default async function auth(req: NextApiRequest, res: NextApiResponse) {
  let options: any = {};
  try {
    // Database call is now performed at request time.
    const globalSettings = await client.globalSettings.all();
    options = globalSettings?.options ?? {};
  } catch (err) {
    console.error('[nextauth] Failed to fetch settings from database:', err);
    // If the database fails, return a specific JSON error message.
    // This prevents the "Unexpected token '<'" error on the client.
    return res.status(500).json({
      error: 'Failed to retrieve authentication settings from the database.',
    });
  }

  // Decrypt all necessary credentials after fetching them.
  try
{
  const googleClientId = await decrypt(options?.googleClientId);
  const googleClientSecret = await decrypt(options?.googleClientSecret);
  const appleClientId = await decrypt(options?.appleClientId);
  const appleKeyId = await decrypt(options?.appleKeyId);
  const appleTeamId = await decrypt(options?.appleTeamId);
  const applePrivateKey = await decrypt(options?.applePrivateKey);

  // Ensure the Apple private key is available.
  if (!applePrivateKey) {
    console.error('[nextauth] applePrivateKey is not set in the database.');
    return res.status(500).json({
      error: 'Authentication configuration is incomplete.',
    });
  }
  // Construct the NextAuth options object dynamically for each request.
  const authOptions: NextAuthOptions = {
    providers: [
      GoogleProvider({
        clientId: googleClientId,
        clientSecret: googleClientSecret,
      }),
      AppleProvider({
        clientId: appleClientId,
        clientSecret: await generateAppleClientSecret(
          appleKeyId,
          appleTeamId,
          appleClientId,
          applePrivateKey
        ),
        issuer: 'https://appleid.apple.com',
      }),
    ],
    secret: getEnv('SECRET'),
    session: {
      strategy: 'jwt',
    },
    callbacks: {
      async jwt({ token, account }) {
        if (account) {
          const { access_token, id_token, provider } = account as any;
          token.provider = provider;
          token.access_token = access_token ?? id_token;
        }
        return token;
      },
      async session({ session, token }) {
        //@ts-ignore
        session.provider = token.provider;
        //@ts-ignore
        session.access_token = token.access_token;
        return session;
      },
    },
    debug: false, // Set to false in production for cleaner logs
    logger: {
      error(code, metadata) {
        console.error('[nextauth][logger][error]', code, metadata);
      },
      warn(code) {
        console.warn('[nextauth][logger][warn]', code);
      },
      debug(code, metadata) {
        // This can be noisy; consider disabling in production.
        // console.log('[nextauth][logger][debug]', code, metadata);
      },
    },
  };

  // Execute NextAuth with the request-specific options.
  return NextAuth(req, res, authOptions);
}
catch (error) {
    console.error('[nextauth] Error during credential processing:', error);
    return res.status(500).json({
      error: 'An error occurred during authentication setup.',
    });
  }
}
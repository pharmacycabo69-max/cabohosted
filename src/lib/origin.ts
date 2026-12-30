import { site } from '@/config/site';

/** Links go to the real domain in production and stay inside a preview otherwise. */
export const siteOrigin = (req: Request) => (process.env.VERCEL_ENV === 'production' ? site.url : new URL(req.url).origin);

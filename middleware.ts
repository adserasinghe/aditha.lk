import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = btoa(String.fromCharCode(...bytes));
  const isDev = process.env.NODE_ENV === 'development';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);

  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(isDev ? ["'unsafe-eval'"] : []),
    'https://www.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://googleads.g.doubleclick.net',
    'https://www.googleadservices.com',
    'https://va.vercel-scripts.com',
    'https://liana.lk',
  ].join(' ');

  const connectSrc = [
    "'self'",
    'https://formspree.io',
    'https://vitals.vercel-insights.com',
    'https://va.vercel-scripts.com',
    'https://www.googletagmanager.com',
    'https://www.google-analytics.com',
    'https://analytics.google.com',
    'https://region1.google-analytics.com',
    'https://www.google.com',
    'https://googleads.g.doubleclick.net',
    'https://6rhooijwwmhiclbs.public.blob.vercel-storage.com',
    'https://b9f9acb180fb.blob.upstash.io',
    'https://liana.lk',
    'wss://liana.lk',
    ...(isDev ? ['ws:', 'wss:'] : []),
  ].join(' ');

  const cspHeader = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://liana.lk",
    "img-src 'self' data: blob: https://6rhooijwwmhiclbs.public.blob.vercel-storage.com https://b9f9acb180fb.blob.upstash.io https://picsum.photos https://fastly.picsum.photos https://images.unsplash.com https://www.googletagmanager.com https://www.google-analytics.com https://www.google.com https://googleads.g.doubleclick.net https://liana.lk",
    "font-src 'self' data: https://fonts.gstatic.com https://liana.lk",
    `connect-src ${connectSrc}`,
    "frame-src 'self' https://6rhooijwwmhiclbs.public.blob.vercel-storage.com https://b9f9acb180fb.blob.upstash.io https://www.googletagmanager.com https://td.doubleclick.net https://liana.lk",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://formspree.io",
    "frame-ancestors 'self' https://aistudio.google.com https://ai.studio https://*.google.com https://*.usercontent.goog",
    ...(!isDev ? ['upgrade-insecure-requests'] : []),
  ].join('; ');

  requestHeaders.set('Content-Security-Policy', cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('Content-Security-Policy', cspHeader);
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload'
  );
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  );
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.delete('x-powered-by');
  response.headers.delete('server');
  return response;
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};

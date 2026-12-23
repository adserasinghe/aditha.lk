import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = btoa(String.fromCharCode(...bytes));
  const isDev = process.env.NODE_ENV === 'development';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);

  if (isDev) {
    // Skip enforcing CSP in development so Next.js dev tooling (eval source maps / HMR)
    // keeps working without adding 'unsafe-eval' to the policy.
    const devResponse = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    devResponse.headers.delete('x-powered-by');
    devResponse.headers.delete('server');
    return devResponse;
  }

  const cspHeader = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://va.vercel-scripts.com https://liana.lk`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://liana.lk",
    "img-src 'self' data: blob: https://6rhooijwwmhiclbs.public.blob.vercel-storage.com https://b9f9acb180fb.blob.upstash.io https://picsum.photos https://fastly.picsum.photos https://images.unsplash.com https://www.googletagmanager.com https://www.google-analytics.com https://www.google.com https://googleads.g.doubleclick.net https://liana.lk",
    "font-src 'self' data: https://fonts.gstatic.com https://liana.lk",
    "connect-src 'self' https://formspree.io https://vitals.vercel-insights.com https://va.vercel-scripts.com https://www.googletagmanager.com https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.google.com https://googleads.g.doubleclick.net https://6rhooijwwmhiclbs.public.blob.vercel-storage.com https://b9f9acb180fb.blob.upstash.io https://liana.lk wss://liana.lk",
    "frame-src 'self' https://6rhooijwwmhiclbs.public.blob.vercel-storage.com https://b9f9acb180fb.blob.upstash.io https://www.googletagmanager.com https://td.doubleclick.net https://liana.lk",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://formspree.io",
    "frame-ancestors 'self' https://aistudio.google.com https://ai.studio https://*.google.com https://*.usercontent.goog",
    'upgrade-insecure-requests',
  ].join('; ');

  requestHeaders.set('Content-Security-Policy', cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('Content-Security-Policy', cspHeader);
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

import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['mk', 'sq'],
  defaultLocale: 'mk'
});

export const config = {
  matcher: ['/', '/(mk|sq)/:path*']
};

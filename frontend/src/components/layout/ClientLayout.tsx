'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import CookieConsent from './CookieConsent';
import { Toaster } from 'react-hot-toast';

export default function ClientLayout({
  children,
  locale,
  messages,
}: {
  children: React.ReactNode;
  locale: string;
  messages: any;
}) {
  const pathname = usePathname();
  const isAdminPage = pathname.includes('/admin');

  return (
    <>
      {!isAdminPage && <Header />}
      <main className="flex-grow">
        {children}
      </main>
      {!isAdminPage && <Footer />}
      <CookieConsent />
      <Toaster position="bottom-right" />
    </>
  );
}

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../globals.css";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import ClientLayout from "@/components/layout/ClientLayout";

const inter = Inter({ subsets: ["latin"] });

export function generateStaticParams() {
  return [{ locale: 'mk' }, { locale: 'sq' }];
}

export const metadata: Metadata = {
  title: "SportAktiv | Најдобра спортска опрема",
  description: "Купете квалитетна спортска опрема во Македонија",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className="h-full antialiased overflow-x-hidden" suppressHydrationWarning>
      <body className={`${inter.className} min-h-full flex flex-col bg-gray-50 overflow-x-hidden`} suppressHydrationWarning>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ClientLayout locale={locale} messages={messages}>
            {children}
          </ClientLayout>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

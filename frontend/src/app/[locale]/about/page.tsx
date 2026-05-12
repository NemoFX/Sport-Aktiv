import { setRequestLocale } from 'next-intl/server';

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">За Нас</h1>
        <div className="prose prose-lg text-gray-700 space-y-6">
          <p className="text-xl font-bold leading-relaxed text-gray-900">
            Добредојдовте во SportAktiv – вашата крајна дестинација за врвна спортска опрема и облека во Македонија.
          </p>
          <p>
            Нашата мисија е едноставна: да ги инспирираме и опремиме спортистите од сите нивоа со најквалитетните производи од светски познатите брендови. Без разлика дали сте професионален спортист или рекреативец, ние сме тука да ви помогнеме да го достигнете вашиот максимум.
          </p>
          <div className="bg-gray-100 p-8 rounded-2xl border-l-4 border-red-600">
            <h2 className="text-xl font-black uppercase italic mb-4 text-gray-900">Зошто SportAktiv?</h2>
            <ul className="space-y-3 list-disc pl-5 font-medium">
              <li>Најширок избор на оригинални брендови (Nike, Adidas, Puma и многу други).</li>
              <li>Експертски совети и поддршка при изборот на опрема.</li>
              <li>Брза и сигурна достава низ цела Македонија.</li>
              <li>Фокус на иновации и перформанси.</li>
            </ul>
          </div>
          <p>
            SportAktiv не е само продавница – тоа е заедница на луѓе кои го сакаат спортот и здравиот начин на живот. Ви благодариме што сте дел од нашата приказна.
          </p>
        </div>
      </div>
    </div>
  );
}

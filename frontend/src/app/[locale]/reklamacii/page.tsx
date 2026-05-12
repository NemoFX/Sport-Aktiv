import { setRequestLocale } from 'next-intl/server';

export default async function ReklamaciiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-3xl mx-auto space-y-8">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900">Рекламации и Политика на враќање</h1>
        <div className="prose prose-lg text-gray-700 space-y-6">
          <p className="font-bold text-gray-900">
            Во SportAktiv, вашето задоволство е наш приоритет. Доколку не сте целосно задоволни со вашата купување, ние сме тука да ви помогнеме.
          </p>
          
          <section className="space-y-4">
            <h2 className="text-2xl font-black uppercase italic text-gray-900 border-b pb-2">1. Услови за рекламација</h2>
            <p>Рекламација може да се поднесе во рок од 15 дена од денот на приемот на пратката. Производот мора да биде:</p>
            <ul className="list-disc pl-5 space-y-2 font-medium">
              <li>Некористен и во оригиналното пакување.</li>
              <li>Со сите оригинални етикети и декларации.</li>
              <li>Придружен со фискалната сметка или фактурата.</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black uppercase italic text-gray-900 border-b pb-2">2. Процес на враќање</h2>
            <p>За да започнете процес на рекламација, ве молиме контактирајте го нашиот тим за поддршка. Откако ќе ја одобриме вашата апликација, производот можете да го испратите назад преку курирска служба.</p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-black uppercase italic text-gray-900 border-b pb-2">3. Поврат на средства</h2>
            <p>Откако ќко го примиме и прегледаме вратениот производ, ќе ве известиме за статусот. Доколку рекламацијата е одобрена, поврат на средствата ќе биде извршен во рок од 7 работни дена на вашата трансакциска сметка.</p>
          </section>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
            <p className="text-sm font-bold text-blue-800">
              * Ве молиме имајте предвид дека трошоците за достава при враќање на производите се на товар на купувачот, освен во случаи кога производот е оштетен или погрешно испратен од наша страна.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

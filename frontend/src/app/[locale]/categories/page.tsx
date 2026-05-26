import { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/lib/api';

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'mk' ? 'Категории | SportAktiv' : 'Kategoritë | SportAktiv',
    description: 'Разгледајте ги сите категории на производи во SportAktiv.',
  };
}

async function getCategories() {
  try {
    const res = await api.get('/categories');
    return res.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export default async function CategoriesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const categories = await getCategories();

  return (
    <div className="bg-white min-h-screen pb-20">
      <div className="bg-gray-50 border-b">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-black uppercase italic tracking-tighter text-black">
            {locale === 'mk' ? 'Сите Категории' : 'Të gjitha Kategoritë'}
          </h1>
          <div className="h-1.5 w-24 bg-red-600 mt-4" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category: any) => (
            <Link 
              key={category.id} 
              href={`/${locale}/categories/${category.id}`}
              className="group relative h-64 overflow-hidden rounded-3xl bg-gray-100 border-2 border-transparent hover:border-red-600 transition-all duration-500 shadow-lg hover:shadow-2xl"
            >
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all duration-500 z-10" />
              <div className="absolute inset-0 flex flex-col items-center justify-center z-20 text-center p-6">
                <h2 className="text-2xl font-black uppercase italic text-white tracking-tighter mb-2 group-hover:scale-110 transition-transform duration-500">
                  {locale === 'mk' ? category.nameMk : category.nameSq}
                </h2>
                {category.children?.length > 0 && (
                  <p className="text-xs font-bold text-gray-200 uppercase tracking-widest">
                    {category.children.length} {locale === 'mk' ? 'Подкатегории' : 'Nënkategoritë'}
                  </p>
                )}
              </div>
              {/* Fallback pattern if no image */}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-50" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

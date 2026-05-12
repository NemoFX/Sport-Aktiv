import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import ProductCard from '@/components/products/ProductCard';
import api from '@/lib/api';
import { setRequestLocale } from 'next-intl/server';

async function getFeaturedProducts() {
  try {
    const res = await api.get('/products?featured=true');
    // The API now returns { products, pagination }
    return res.data.products || (Array.isArray(res.data) ? res.data : []);
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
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

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const featuredProducts = await getFeaturedProducts();
  const categories = await getCategories();

  return (
    <div className="space-y-16 pb-16 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative h-[500px] lg:h-[650px] flex items-center overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438"
          alt="Hero"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl text-white space-y-6">
            <h1 className="text-5xl lg:text-7xl font-black uppercase italic tracking-tighter leading-tight">
              Достигни го <br /> <span className="text-red-600">максимумот</span>
            </h1>
            <p className="text-lg lg:text-xl text-gray-100 font-medium">
              Најновата колекција на спортска опрема е веќе тука. Избери го најдоброто за твојот тренинг.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link 
                href={`/${locale}/categories`} 
                className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-full font-bold uppercase transition shadow-xl"
              >
                Купувај сега
              </Link>
              <Link 
                href={`/${locale}/about`} 
                className="bg-white hover:bg-gray-100 text-gray-900 px-10 py-4 rounded-full font-bold uppercase transition shadow-xl"
              >
                Дознај повеќе
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-black py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-4xl font-black uppercase italic text-white leading-none tracking-tighter">Издвоени производи</h2>
              <div className="h-1.5 w-24 bg-red-600 mt-4" />
            </div>
            <Link href={`/${locale}/products`} className="bg-red-600 text-white px-6 py-2 rounded-full font-black uppercase text-xs hover:bg-white hover:text-black transition-all duration-300">
              Види ги сите
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
            {featuredProducts.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="mb-12 text-center">
            <h2 className="text-4xl font-black uppercase italic text-gray-900 leading-none tracking-tighter inline-block">Категории</h2>
            <div className="h-1.5 w-24 bg-red-600 mx-auto mt-4" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {categories.map((cat: any) => (
              <Link 
                key={cat.id} 
                href={`/${locale}/categories/${cat.id}`}
                className="group relative h-48 md:h-64 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <Image
                  src={cat.image || "https://images.unsplash.com/photo-1519389950473-47ba0277781c"}
                  alt={locale === 'mk' ? cat.nameMk : cat.nameSq}
                  fill
                  className="object-cover group-hover:scale-110 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="text-lg md:text-xl font-black uppercase italic leading-tight mb-1">
                    {locale === 'mk' ? cat.nameMk : cat.nameSq}
                  </h3>
                  <span className="text-[9px] font-black tracking-widest text-red-500 uppercase group-hover:text-white transition-colors">Истражи</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

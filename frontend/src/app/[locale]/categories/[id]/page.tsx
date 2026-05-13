import { Metadata, ResolvingMetadata } from 'next';
import CategoryClientComponent from './CategoryClientComponent';
import { setRequestLocale } from 'next-intl/server';

type Props = {
  params: Promise<{ id: string; locale: string }>;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { id, locale } = await params;
  
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/categories`);
    const categories = await res.json();
    
    const findCat = (cats: any[]): any => {
      for (const c of cats) {
        if (c.id === id) return c;
        if (c.children) {
          const sub = findCat(c.children);
          if (sub) return sub;
        }
      }
      return null;
    };

    const category = findCat(categories);

    if (!category) {
      return { title: 'Категорија | SportAktiv' };
    }

    const title = locale === 'mk' ? category.nameMk : category.nameSq;

    return {
      title: title,
      description: `Разгледајте ја нашата понуда во категоријата ${title}. Најдобра спортска опрема во Македонија.`,
      openGraph: {
        title: title,
        description: `Разгледајте ја нашата понуда во категоријата ${title}.`,
      },
    };
  } catch (error) {
    return {
      title: 'Категорија | SportAktiv',
    };
  }
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  
  return <CategoryClientComponent />;
}

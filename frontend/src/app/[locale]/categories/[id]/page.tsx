  'use client';

  import { useState, useEffect, useRef } from 'react';
  import { useParams } from 'next/navigation';
  import { useLocale } from 'next-intl';
  import ProductCard from '@/components/products/ProductCard';
  import api from '@/lib/api';
  import { ChevronRight, SlidersHorizontal, LayoutGrid, List } from 'lucide-react';
  import Link from 'next/link';

  export default function CategoryClientComponent() {
    const { id } = useParams();
    const locale = useLocale();
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [category, setCategory] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [filtering, setFiltering] = useState(false);
    const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
    const [inputMin, setInputMin] = useState('');
    const [inputMax, setInputMax] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(12);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
    
    // New Filters
    const [saleOnly, setSaleOnly] = useState(false);
    const [inStockOnly, setInStockOnly] = useState(false);
    const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
    const [availableSizes, setAvailableSizes] = useState<string[]>([]);
    const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
    const [availableBrands, setAvailableBrands] = useState<string[]>([]);

    useEffect(() => {
      const fetchCategoryData = async () => {
        try {
          if (!products.length) {
            setLoading(true);
          } else {
            setFiltering(true);
          }
          
          const queryParams = new URLSearchParams({
            categoryId: String(id),
            page: String(currentPage),
            limit: String(itemsPerPage),
            minPrice: String(priceRange.min),
            maxPrice: String(priceRange.max),
            saleOnly: String(saleOnly),
            inStockOnly: String(inStockOnly),
            ...(selectedSizes.length > 0 && { sizes: selectedSizes.join(',') }),
            ...(selectedBrands.length > 0 && { brands: selectedBrands.join(',') }),
          });

          const [pRes, cRes] = await Promise.all([
            api.get(`/products?${queryParams.toString()}`),
            api.get('/categories')
          ]);

          const fetchedProducts = pRes.data.products || (Array.isArray(pRes.data) ? pRes.data : []);
          const fetchedPagination = pRes.data.pagination || { 
            total: Array.isArray(pRes.data) ? pRes.data.length : 0, 
            totalPages: 1 
          };
          
          setProducts(fetchedProducts);
          setFilteredProducts(fetchedProducts);
          setPagination(fetchedPagination);
          
          // Extract facets (sizes/brands) from a broader search if possible
          if (availableSizes.length === 0) {
            const sizes = new Set<string>();
            fetchedProducts.forEach((p: any) => {
              if (p.variants) {
                try {
                  const v = JSON.parse(p.variants);
                  if (v.sizes) v.sizes.forEach((s: string) => sizes.add(s));
                } catch (e) {}
              }
            });
            if (sizes.size > 0) setAvailableSizes(Array.from(sizes).sort());
          }

          if (availableBrands.length === 0) {
            const brands = new Set<string>();
            const commonBrands = ['Nike', 'Adidas', 'Puma', 'Reebok', 'Under Armour', 'Skechers', 'New Balance', 'Asics', 'Salomon', 'Wilson', 'Head', 'Champion', 'Converse', 'Vans', 'Ellesse', 'Hummel', 'Kappa', 'Umbro', 'Lotto', 'Hugo', 'Boss', 'EA7'];
            fetchedProducts.forEach((p: any) => {
              commonBrands.forEach(brand => {
                if (p.nameMk.toLowerCase().includes(brand.toLowerCase())) {
                  brands.add(brand);
                }
              });
            });
            if (brands.size > 0) setAvailableBrands(Array.from(brands).sort());
          }
          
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
          
          setCategory(findCat(cRes.data));
        } catch (error) {
          console.error('Error fetching category products:', error);
        } finally {
          setLoading(false);
          setFiltering(false);
        }
      };

      if (id) fetchCategoryData();
    }, [id, currentPage, itemsPerPage, priceRange, saleOnly, inStockOnly, selectedSizes, selectedBrands]);

    // Debounce price inputs
    useEffect(() => {
      const timer = setTimeout(() => {
        setPriceRange({
          min: Number(inputMin) || 0,
          max: Number(inputMax) || 1000000
        });
      }, 800);

      return () => clearTimeout(timer);
    }, [inputMin, inputMax]);

    // Sorting still handled on client for now as it's simple
    useEffect(() => {
      let result = [...products];
      if (sortBy === 'price-asc') result.sort((a, b) => a.priceMk - b.priceMk);
      if (sortBy === 'price-desc') result.sort((a, b) => b.priceMk - a.priceMk);
      if (sortBy === 'newest') result.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setFilteredProducts(result);
    }, [sortBy, products]);

    // Reset page when filters change (but not when page itself changes)
    const isFirstRender = useRef(true);
    useEffect(() => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        return;
      }
      setCurrentPage(1);
    }, [priceRange, sortBy, saleOnly, inStockOnly, selectedSizes, selectedBrands, itemsPerPage]);

    const toggleSize = (size: string) => {
      setSelectedSizes(prev => 
        prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
      );
    };

    const toggleBrand = (brand: string) => {
      setSelectedBrands(prev => 
        prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
      );
    };

    if (loading) return <div className="container mx-auto px-4 py-20 text-center font-bold">Начитување...</div>;

    const categoryName = category ? (locale === 'mk' ? category.nameMk : category.nameSq) : 'Категорија';

    return (
      <div className="bg-white min-h-screen">
        {/* Breadcrumbs */}
        <div className="bg-gray-50 border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-2 text-[10px] font-black uppercase tracking-widest text-black">
              <Link href={`/${locale}`} className="hover:text-red-600 transition">Почетна</Link>
              <ChevronRight size={12} className="text-gray-400" />
              <span className="text-red-600 italic underline underline-offset-4">{categoryName}</span>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Filters Sidebar */}
            <aside className="w-full lg:w-64 space-y-10">
              <div>
                <div className="flex items-center space-x-2 mb-6">
                  <SlidersHorizontal size={18} className="text-red-600" />
                  <h2 className="text-xl font-black uppercase italic tracking-tighter text-black">Филтри</h2>
                </div>

                {/* Price Filter */}
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-black border-b border-black pb-2">Цена (МКД)</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="number" 
                    placeholder="Од" 
                    value={inputMin}
                    className="w-full px-3 py-2 bg-gray-50 border border-black rounded-lg text-xs font-bold outline-none focus:border-red-600 transition text-black"
                    onChange={(e) => setInputMin(e.target.value)}
                  />
                  <input 
                    type="number" 
                    placeholder="До" 
                    value={inputMax}
                    className="w-full px-3 py-2 bg-gray-50 border border-black rounded-lg text-xs font-bold outline-none focus:border-red-600 transition text-black"
                    onChange={(e) => setInputMax(e.target.value)}
                  />
                </div>
              </div>

              {/* Quick Toggles */}
              <div className="space-y-3 pt-4">
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={saleOnly}
                    onChange={(e) => setSaleOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-black text-red-600 focus:ring-red-500 accent-red-600" 
                  />
                  <span className="text-xs font-black uppercase text-black group-hover:text-red-600 transition">Само на акција</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 rounded border-black text-red-600 focus:ring-red-500 accent-red-600" 
                  />
                  <span className="text-xs font-black uppercase text-black group-hover:text-red-600 transition">Достапни во залиха</span>
                </label>
              </div>

              {/* Brands Filter */}
              {availableBrands.length > 0 && (
                <div className="space-y-4 pt-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-black border-b border-black pb-2">Брендови</h3>
                  <div className="flex flex-col space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {availableBrands.map(brand => (
                      <label key={brand} className="flex items-center space-x-3 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={selectedBrands.includes(brand)}
                          onChange={() => toggleBrand(brand)}
                          className="w-4 h-4 rounded border-black text-red-600 focus:ring-red-500 accent-red-600" 
                        />
                        <span className="text-xs font-bold text-black group-hover:text-red-600 transition uppercase">{brand}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes Filter */}
              {availableSizes.length > 0 && (
                <div className="space-y-4 pt-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-black border-b border-black pb-2">Големина</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSizes.map(size => (
                      <button 
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`py-2 text-[10px] font-black uppercase border rounded-lg transition ${
                          selectedSizes.includes(size) 
                          ? 'bg-black text-white border-black' 
                          : 'bg-white text-black border-black hover:border-red-600'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              </div>

              {/* Subcategories */}
              {category?.children?.length > 0 && (
                <div className="space-y-4 pt-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-black border-b border-black pb-2">Подкатегории</h3>
                  <div className="flex flex-col space-y-2">
                    <Link 
                      href={`/${locale}/categories/${id}`} 
                      className="text-sm font-black text-red-600 uppercase italic underline underline-offset-4"
                    >
                      Прикажи ги сите
                    </Link>
                    {category.children.map((sub: any) => (
                      <Link 
                        key={sub.id} 
                        href={`/${locale}/categories/${sub.id}`}
                        className="text-sm font-bold text-black hover:text-red-600 uppercase transition"
                      >
                        {locale === 'mk' ? sub.nameMk : sub.nameSq}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>

            {/* Main Content */}
            <main className="flex-grow">
              <div className={`transition-opacity duration-300 ${filtering ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                <div>
                  <h1 className="text-4xl font-black uppercase italic tracking-tighter text-black">{categoryName}</h1>
                  <p className="mt-2 text-black font-black uppercase text-[10px] tracking-widest">Пронајдени се <span className="text-red-600">{pagination.total}</span> производи</p>
                </div>

                {/* Sorting & Limit & Page Selector */}
                <div className="flex flex-wrap items-center gap-6">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-black uppercase text-black">Страна:</span>
                    <select 
                      value={currentPage}
                      onChange={(e) => setCurrentPage(Number(e.target.value))}
                      className="bg-transparent border-none text-xs font-black uppercase tracking-tight focus:ring-0 cursor-pointer text-black"
                    >
                      {[...Array(pagination.totalPages)].map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1} од {pagination.totalPages}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-black uppercase text-black">Прикажи:</span>
                    <select 
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                      className="bg-transparent border-none text-xs font-black uppercase tracking-tight focus:ring-0 cursor-pointer text-black"
                    >
                      <option value={12}>12 по страна</option>
                      <option value={24}>24 по страна</option>
                      <option value={48}>48 по страна</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-black uppercase text-black">Сортирај:</span>
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-transparent border-none text-xs font-black uppercase tracking-tight focus:ring-0 cursor-pointer text-black"
                    >
                      <option value="newest">Најнови</option>
                      <option value="price-asc">Цена: Ниска кон Висока</option>
                      <option value="price-desc">Цена: Висока кон Ниска</option>
                    </select>
                  </div>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-gray-50 rounded-3xl p-20 text-center border-2 border-dashed border-black">
                  <p className="text-black font-black uppercase text-sm tracking-widest italic">Нема производи со избраните филтри.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {filteredProducts.map((product: any) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {/* Pagination UI */}
                  {pagination.totalPages > 1 && (
                    <div className="mt-16 flex flex-wrap items-center justify-center gap-3">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                        className="px-6 py-3 text-[11px] font-black uppercase border-2 border-black rounded-full disabled:opacity-20 hover:bg-black hover:text-white transition-all duration-300 flex items-center gap-2"
                      >
                        <span>←</span> Претходна
                      </button>
                      
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNumber) => {
                          // Logic to show limited page numbers if there are too many
                          const shouldShow = 
                            pageNumber === 1 || 
                            pageNumber === pagination.totalPages || 
                            (pageNumber >= currentPage - 2 && pageNumber <= currentPage + 2);

                          if (!shouldShow) {
                            if (pageNumber === currentPage - 3 || pageNumber === currentPage + 3) {
                              return <span key={pageNumber} className="text-black font-black">...</span>;
                            }
                            return null;
                          }

                          return (
                            <button
                              key={pageNumber}
                              onClick={() => setCurrentPage(pageNumber)}
                              className={`w-12 h-12 rounded-full text-[13px] font-black transition-all duration-300 border-2 ${
                                currentPage === pageNumber 
                                ? 'bg-red-600 text-white border-red-600 shadow-lg scale-110' 
                                : 'bg-white text-black border-black hover:border-red-600 hover:text-red-600'
                              }`}
                            >
                              {pageNumber}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                        disabled={currentPage === pagination.totalPages}
                        className="px-6 py-3 text-[11px] font-black uppercase border-2 border-black rounded-full disabled:opacity-20 hover:bg-black hover:text-white transition-all duration-300 flex items-center gap-2"
                      >
                        Следна <span>→</span>
                      </button>
                    </div>
                  )}
                </>
              )}
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

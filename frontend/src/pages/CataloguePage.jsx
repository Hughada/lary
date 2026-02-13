import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, X, Search } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { productsApi, categoriesApi, sizesApi } from '../lib/api';
import { ProductCard } from '../components/common/ProductCard';
import { useCart } from '../context/CartContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../components/ui/sheet';

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart } = useCart();

  const categoryFilter = searchParams.get('category') || '';
  const statusFilter = searchParams.get('status') || '';
  const sortBy = searchParams.get('sort') || 'newest';

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [productsData, categoriesData, sizesData] = await Promise.all([
          productsApi.getAll(),
          categoriesApi.getAll(),
          sizesApi.getAll()
        ]);
        setProducts(productsData);
        setCategories(categoriesData);
        setSizes(sizesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleQuickAdd = (product) => {
    if (product.sizes_available?.length > 0) {
      const sizeId = product.sizes_available[0];
      addToCart(product, sizeId, 1);
    }
  };

  const filteredProducts = products
    .filter(p => {
      if (categoryFilter && p.category_id !== categoryFilter) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(query) || 
               p.description.toLowerCase().includes(query);
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'newest':
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

  const updateFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
    setSearchQuery('');
  };

  const hasActiveFilters = categoryFilter || statusFilter || searchQuery;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Categories */}
      <div className="space-y-3">
        <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground">
          Catégories
        </h4>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.category_id}
              onClick={() => updateFilter('category', categoryFilter === cat.category_id ? '' : cat.category_id)}
              className={`category-pill ${categoryFilter === cat.category_id ? 'active' : ''}`}
              data-testid={`filter-category-${cat.slug}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Status */}
      <div className="space-y-3">
        <h4 className="font-medium text-sm uppercase tracking-wider text-muted-foreground">
          Disponibilité
        </h4>
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'disponible', label: 'Disponible' },
            { value: 'sur_commande', label: 'Sur commande' }
          ].map((status) => (
            <button
              key={status.value}
              onClick={() => updateFilter('status', statusFilter === status.value ? '' : status.value)}
              className={`category-pill ${statusFilter === status.value ? 'active' : ''}`}
              data-testid={`filter-status-${status.value}`}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <Button 
          variant="outline" 
          onClick={clearFilters}
          className="w-full"
          data-testid="clear-filters-button"
        >
          <X className="w-4 h-4 mr-2" />
          Effacer les filtres
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen" data-testid="catalogue-page">
      {/* Header */}
      <div className="bg-primary text-white py-16">
        <div className="container-kary">
          <span className="font-accent text-3xl text-secondary">Collection</span>
          <h1 className="text-4xl sm:text-5xl font-bold mt-2">Notre Catalogue</h1>
          <p className="text-white/80 mt-4 max-w-xl">
            Découvrez notre sélection de créations traditionnelles et modernes, 
            confectionnées avec passion et savoir-faire.
          </p>
        </div>
      </div>

      <div className="container-kary py-8">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Rechercher un article..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="search-input"
            />
          </div>

          <div className="flex gap-3">
            {/* Sort */}
            <Select value={sortBy} onValueChange={(v) => updateFilter('sort', v)}>
              <SelectTrigger className="w-[180px]" data-testid="sort-select">
                <SelectValue placeholder="Trier par" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Plus récents</SelectItem>
                <SelectItem value="price_asc">Prix croissant</SelectItem>
                <SelectItem value="price_desc">Prix décroissant</SelectItem>
                <SelectItem value="name">Nom A-Z</SelectItem>
              </SelectContent>
            </Select>

            {/* Mobile Filter Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="lg:hidden" data-testid="mobile-filter-button">
                  <Filter className="w-4 h-4 mr-2" />
                  Filtres
                  {hasActiveFilters && (
                    <span className="ml-2 w-5 h-5 bg-primary text-white rounded-full text-xs flex items-center justify-center">
                      !
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Filtres</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="sticky top-24">
              <h3 className="font-semibold mb-6">Filtres</h3>
              <FilterContent />
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1">
            {/* Results Count */}
            <p className="text-muted-foreground mb-6">
              {filteredProducts.length} article{filteredProducts.length !== 1 ? 's' : ''} trouvé{filteredProducts.length !== 1 ? 's' : ''}
            </p>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[3/4] bg-muted rounded-md" />
                    <div className="mt-4 space-y-2">
                      <div className="h-4 bg-muted rounded w-3/4" />
                      <div className="h-3 bg-muted rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground mb-4">
                  Aucun article ne correspond à vos critères.
                </p>
                <Button onClick={clearFilters} variant="outline">
                  Voir tous les articles
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.product_id}
                    product={product}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

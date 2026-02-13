import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scissors, Sparkles, Ruler } from 'lucide-react';
import { Button } from '../components/ui/button';
import { productsApi, categoriesApi, seedApi } from '../lib/api';
import { ProductCard } from '../components/common/ProductCard';
import { useCart } from '../context/CartContext';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Seed database first
        await seedApi.seed().catch(() => {});
        
        const [productsData, categoriesData] = await Promise.all([
          productsApi.getAll({ featured: true }),
          categoriesApi.getAll()
        ]);
        setFeaturedProducts(productsData.slice(0, 4));
        setCategories(categoriesData);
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

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1721807644923-df3186074d89?w=1920&q=80"
            alt="KARY Couture"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 hero-overlay" />
        </div>
        
        <div className="relative container-kary h-full flex items-center">
          <div className="max-w-2xl space-y-8 animate-fade-in-up">
            <span className="font-accent text-4xl sm:text-5xl text-secondary">
              Bienvenue chez
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight">
              KARY
            </h1>
            <p className="text-lg sm:text-xl text-white/90 leading-relaxed max-w-xl">
              L'élégance de la couture traditionnelle algérienne, sublimée par un savoir-faire artisanal d'exception et une touche de modernité.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                asChild
                className="btn-primary bg-secondary hover:bg-secondary/90 text-white px-8 py-6 text-lg"
              >
                <Link to="/catalogue" data-testid="discover-collection-btn">
                  Découvrir la Collection
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button 
                asChild
                variant="outline"
                className="btn-secondary border-white text-white hover:bg-white hover:text-primary px-8 py-6 text-lg"
              >
                <Link to="/retouche" data-testid="custom-order-btn">
                  Commande Sur Mesure
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-8 h-12 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1.5 h-3 bg-white/50 rounded-full mt-2 animate-pulse" />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="section-padding bg-card" data-testid="services-section">
        <div className="container-kary">
          <div className="text-center mb-16 space-y-4">
            <span className="font-accent text-3xl text-secondary">Nos Services</span>
            <h2 className="text-3xl sm:text-4xl font-bold gold-underline mx-auto w-fit">
              L'Excellence au Service de Votre Élégance
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Traditional */}
            <div className="group p-8 bg-background rounded-md card-hover text-center space-y-4" data-testid="service-traditionnel">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Sparkles className="w-8 h-8 text-primary group-hover:text-white" />
              </div>
              <h3 className="text-xl font-semibold">Collection Traditionnelle</h3>
              <p className="text-muted-foreground">
                Karakou, caftan, robes traditionnelles algériennes brodées à la main avec des fils d'or.
              </p>
              <Link 
                to="/catalogue?category=cat_traditionnel" 
                className="inline-flex items-center text-secondary font-medium hover:gap-2 transition-all duration-300"
              >
                Découvrir <ArrowRight className="ml-1 w-4 h-4" />
              </Link>
            </div>

            {/* Modern */}
            <div className="group p-8 bg-background rounded-md card-hover text-center space-y-4" data-testid="service-moderne">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Scissors className="w-8 h-8 text-primary group-hover:text-white" />
              </div>
              <h3 className="text-xl font-semibold">Créations Modernes</h3>
              <p className="text-muted-foreground">
                Des pièces contemporaines alliant élégance orientale et tendances actuelles.
              </p>
              <Link 
                to="/catalogue?category=cat_moderne" 
                className="inline-flex items-center text-secondary font-medium hover:gap-2 transition-all duration-300"
              >
                Découvrir <ArrowRight className="ml-1 w-4 h-4" />
              </Link>
            </div>

            {/* Custom */}
            <div className="group p-8 bg-background rounded-md card-hover text-center space-y-4" data-testid="service-surmesure">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                <Ruler className="w-8 h-8 text-primary group-hover:text-white" />
              </div>
              <h3 className="text-xl font-semibold">Sur Mesure & Retouche</h3>
              <p className="text-muted-foreground">
                Service personnalisé pour créer la pièce de vos rêves ou ajuster vos vêtements.
              </p>
              <Link 
                to="/retouche" 
                className="inline-flex items-center text-secondary font-medium hover:gap-2 transition-all duration-300"
              >
                Demander <ArrowRight className="ml-1 w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-padding" data-testid="featured-section">
        <div className="container-kary">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
            <div className="space-y-2">
              <span className="font-accent text-3xl text-secondary">Sélection</span>
              <h2 className="text-3xl sm:text-4xl font-bold">Nos Créations Vedettes</h2>
            </div>
            <Button 
              asChild 
              variant="outline" 
              className="border-secondary text-secondary hover:bg-secondary hover:text-white"
            >
              <Link to="/catalogue" data-testid="view-all-products">
                Voir tout le catalogue
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-muted rounded-md" />
                  <div className="mt-4 space-y-2">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-3 bg-muted rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard 
                  key={product.product_id} 
                  product={product}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section className="section-padding bg-primary text-white" data-testid="about-section">
        <div className="container-kary">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="font-accent text-4xl text-secondary">Notre Histoire</span>
              <h2 className="text-3xl sm:text-4xl font-bold">
                L'Art de la Couture Algérienne
              </h2>
              <p className="text-white/80 leading-relaxed">
                KARY est né d'une passion profonde pour le patrimoine vestimentaire algérien. 
                Notre atelier perpétue un savoir-faire ancestral tout en l'adaptant aux goûts contemporains.
              </p>
              <p className="text-white/80 leading-relaxed">
                Chaque création est le fruit d'un travail minutieux, où la broderie traditionnelle 
                rencontre les techniques modernes pour offrir des pièces uniques et intemporelles.
              </p>
              <Button 
                asChild
                className="bg-secondary hover:bg-secondary/90 text-white"
              >
                <Link to="/contact" data-testid="contact-us-btn">
                  Nous Contacter
                </Link>
              </Button>
            </div>
            <div className="relative">
              <div className="aspect-square overflow-hidden rounded-md">
                <img
                  src="https://images.unsplash.com/photo-1706971261067-39de4f602498?w=800&q=80"
                  alt="Atelier KARY"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-secondary rounded-md flex items-center justify-center">
                <div className="text-center">
                  <span className="block text-3xl font-bold">10+</span>
                  <span className="text-sm">Ans d'expérience</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Preview */}
      <section className="section-padding" data-testid="categories-section">
        <div className="container-kary">
          <div className="text-center mb-12 space-y-4">
            <span className="font-accent text-3xl text-secondary">Collections</span>
            <h2 className="text-3xl sm:text-4xl font-bold">Explorez Nos Univers</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.category_id}
                to={`/catalogue?category=${category.category_id}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-md"
                data-testid={`category-${category.slug}`}
              >
                <img
                  src={
                    category.slug === 'traditionnel' 
                      ? 'https://images.unsplash.com/photo-1642065379801-390b881d0b4c?w=600&q=80'
                      : category.slug === 'moderne'
                      ? 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80'
                      : 'https://images.unsplash.com/photo-1720031995283-050b2e821488?w=600&q=80'
                  }
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <h3 className="text-2xl font-semibold mb-2">{category.name}</h3>
                  <p className="text-white/80 text-sm mb-4">{category.description}</p>
                  <span className="inline-flex items-center text-secondary font-medium">
                    Explorer <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-secondary/10 via-secondary/5 to-secondary/10" data-testid="cta-section">
        <div className="container-kary text-center space-y-6">
          <span className="font-accent text-3xl text-secondary">Création Unique</span>
          <h2 className="text-3xl sm:text-4xl font-bold max-w-2xl mx-auto">
            Vous avez une idée précise ? Concrétisons-la ensemble
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Notre équipe d'artisans est à votre écoute pour créer la pièce de vos rêves, 
            parfaitement adaptée à vos mesures et à vos envies.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button 
              asChild
              className="btn-primary bg-primary hover:bg-primary/90"
            >
              <Link to="/retouche" data-testid="request-quote-btn">
                Demander un Devis
              </Link>
            </Button>
            <Button 
              asChild
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-white"
            >
              <Link to="/guide-tailles" data-testid="size-guide-btn">
                Consulter le Guide des Tailles
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

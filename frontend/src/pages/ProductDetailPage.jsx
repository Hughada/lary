import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Heart, Share2, ChevronLeft, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { productsApi, sizesApi } from '../lib/api';
import { useCart } from '../context/CartContext';
import { toast } from 'sonner';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [sizes, setSizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productData, sizesData] = await Promise.all([
          productsApi.getOne(id),
          sizesApi.getAll()
        ]);
        setProduct(productData);
        setSizes(sizesData);
        if (productData.sizes_available?.length > 0) {
          setSelectedSize(productData.sizes_available[0]);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const formatPrice = (price) => {
    if (price === 0) return 'Sur devis';
    return new Intl.NumberFormat('fr-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0
    }).format(price) + ' DZD';
  };

  const getSizeName = (sizeId) => {
    const size = sizes.find(s => s.size_id === sizeId);
    return size?.name || sizeId;
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error('Veuillez sélectionner une taille');
      return;
    }
    addToCart(product, selectedSize, quantity);
    toast.success('Article ajouté au panier');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-4">Produit non trouvé</h2>
          <Button asChild>
            <Link to="/catalogue">Retour au catalogue</Link>
          </Button>
        </div>
      </div>
    );
  }

  const images = product.images?.length > 0 
    ? product.images 
    : ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800'];

  return (
    <div className="min-h-screen py-8" data-testid="product-detail-page">
      <div className="container-kary">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-8">
          <Link 
            to="/catalogue" 
            className="flex items-center text-muted-foreground hover:text-foreground transition-colors"
            data-testid="back-to-catalogue"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Catalogue
          </Link>
          <span className="text-muted-foreground">/</span>
          <span className="text-foreground">{product.name}</span>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-[3/4] overflow-hidden rounded-md bg-muted">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="product-main-image"
              />
            </div>
            
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-sm border-2 transition-colors ${
                      selectedImage === index ? 'border-secondary' : 'border-transparent'
                    }`}
                    data-testid={`product-thumbnail-${index}`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category Badge */}
            <div className="flex gap-2">
              <Badge variant="outline" className="border-secondary text-secondary">
                {product.category_id === 'cat_traditionnel' ? 'Traditionnel' : 
                 product.category_id === 'cat_moderne' ? 'Moderne' : 'Sur Mesure'}
              </Badge>
              {product.featured && (
                <Badge className="bg-secondary text-white">Vedette</Badge>
              )}
            </div>

            {/* Title & Price */}
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-4" data-testid="product-name">
                {product.name}
              </h1>
              <p className="text-3xl font-semibold text-primary" data-testid="product-price">
                {formatPrice(product.price)}
              </p>
            </div>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed" data-testid="product-description">
              {product.description}
            </p>

            {/* Divider */}
            <div className="divider-gold" />

            {/* Size Selection */}
            {product.sizes_available?.length > 0 && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Taille</span>
                  <Link 
                    to="/guide-tailles" 
                    className="text-sm text-secondary hover:underline"
                  >
                    Guide des tailles
                  </Link>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes_available.map((sizeId) => (
                    <button
                      key={sizeId}
                      onClick={() => setSelectedSize(sizeId)}
                      className={`w-14 h-14 border-2 rounded-sm font-medium transition-all ${
                        selectedSize === sizeId
                          ? 'border-primary bg-primary text-white'
                          : 'border-muted hover:border-secondary'
                      }`}
                      data-testid={`size-option-${sizeId}`}
                    >
                      {getSizeName(sizeId)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            {!product.is_custom && (
              <div className="space-y-3">
                <span className="font-medium">Quantité</span>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 border border-muted rounded-sm hover:border-secondary transition-colors"
                    data-testid="decrease-quantity"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-medium" data-testid="quantity-value">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 border border-muted rounded-sm hover:border-secondary transition-colors"
                    data-testid="increase-quantity"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Stock Status */}
            <div className="flex items-center gap-2">
              {product.stock > 0 ? (
                <>
                  <Check className="w-5 h-5 text-green-600" />
                  <span className="text-green-600">En stock ({product.stock} disponibles)</span>
                </>
              ) : product.status === 'sur_commande' ? (
                <span className="text-amber-600">Disponible sur commande</span>
              ) : (
                <span className="text-red-600">Rupture de stock</span>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              {product.is_custom ? (
                <Button 
                  asChild
                  className="flex-1 bg-primary hover:bg-primary/90 py-6"
                >
                  <Link to="/retouche" data-testid="request-custom-button">
                    Demander un Devis
                  </Link>
                </Button>
              ) : (
                <Button 
                  onClick={handleAddToCart}
                  disabled={product.stock === 0 && product.status !== 'sur_commande'}
                  className="flex-1 bg-primary hover:bg-primary/90 py-6"
                  data-testid="add-to-cart-button"
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Ajouter au Panier
                </Button>
              )}
              <Button 
                variant="outline" 
                size="icon"
                className="w-14 h-14 border-muted"
                data-testid="wishlist-button"
              >
                <Heart className="w-5 h-5" />
              </Button>
              <Button 
                variant="outline" 
                size="icon"
                className="w-14 h-14 border-muted"
                data-testid="share-button"
              >
                <Share2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div className="p-4 bg-card rounded-md border border-muted">
                <p className="font-medium text-sm">Livraison</p>
                <p className="text-xs text-muted-foreground mt-1">Partout en Algérie</p>
              </div>
              <div className="p-4 bg-card rounded-md border border-muted">
                <p className="font-medium text-sm">Paiement</p>
                <p className="text-xs text-muted-foreground mt-1">CIB / Edahabia / À la livraison</p>
              </div>
              <div className="p-4 bg-card rounded-md border border-muted">
                <p className="font-medium text-sm">Qualité</p>
                <p className="text-xs text-muted-foreground mt-1">Fait main en Algérie</p>
              </div>
              <div className="p-4 bg-card rounded-md border border-muted">
                <p className="font-medium text-sm">Support</p>
                <p className="text-xs text-muted-foreground mt-1">WhatsApp disponible</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

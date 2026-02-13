import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Eye } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const ProductCard = ({ product, onQuickAdd }) => {
  const formatPrice = (price) => {
    if (price === 0) return 'Sur devis';
    return new Intl.NumberFormat('fr-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0
    }).format(price) + ' DZD';
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'disponible':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Disponible</Badge>;
      case 'sur_commande':
        return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Sur commande</Badge>;
      case 'rupture':
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Rupture</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card 
      className="group card-hover border-muted bg-card overflow-hidden cursor-pointer"
      data-testid={`product-card-${product.product_id}`}
    >
      {/* Image */}
      <Link to={`/produit/${product.product_id}`} className="block relative aspect-[3/4] overflow-hidden bg-muted">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400'}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Status Badge */}
        <div className="absolute top-3 left-3 z-10">
          {getStatusBadge(product.status)}
        </div>

        {/* Featured Badge */}
        {product.featured && (
          <div className="absolute top-3 right-3 z-10">
            <Badge className="bg-secondary text-white hover:bg-secondary">
              Vedette
            </Badge>
          </div>
        )}

        {/* Quick Actions Overlay */}
        <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/40 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100 z-20">
          <div className="flex gap-3" onClick={(e) => e.preventDefault()}>
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full bg-card hover:bg-secondary hover:text-white"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              asChild
            >
              <Link to={`/produit/${product.product_id}`} data-testid={`view-product-${product.product_id}`}>
                <Eye className="w-5 h-5" />
              </Link>
            </Button>
            {product.status === 'disponible' && !product.is_custom && (
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full bg-card hover:bg-secondary hover:text-white"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickAdd?.(product);
                }}
                data-testid={`quick-add-${product.product_id}`}
              >
                <ShoppingBag className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </Link>

      {/* Content */}
      <CardContent className="p-4 space-y-2">
        <Link to={`/produit/${product.product_id}`} data-testid={`product-link-${product.product_id}`}>
          <h3 className="font-semibold text-foreground hover:text-primary transition-colors duration-300 line-clamp-1">
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between pt-2">
          <span className="price-tag text-lg">
            {formatPrice(product.price)}
          </span>
          {product.sizes_available?.length > 0 && (
            <span className="text-xs text-muted-foreground">
              {product.sizes_available.length} tailles
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

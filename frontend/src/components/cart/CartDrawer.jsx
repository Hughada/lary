import React from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export const CartDrawer = () => {
  const { 
    cartItems, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    getCartTotal,
    clearCart 
  } = useCart();

  if (!isCartOpen) return null;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0
    }).format(price) + ' DZD';
  };

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
        data-testid="cart-overlay"
      />
      
      {/* Drawer */}
      <div 
        className="fixed top-0 right-0 h-full w-full max-w-md bg-card z-50 shadow-xl flex flex-col"
        data-testid="cart-drawer"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-muted">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-semibold">Votre Panier</h2>
          </div>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="p-2 hover:bg-muted rounded-sm transition-colors duration-300"
            data-testid="close-cart-button"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Votre panier est vide
            </p>
            <Button 
              onClick={() => setIsCartOpen(false)}
              className="mt-6 bg-primary hover:bg-primary/90"
              data-testid="continue-shopping-button"
            >
              Continuer vos achats
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 p-6">
              <div className="space-y-4">
                {cartItems.map((item, index) => (
                  <div 
                    key={`${item.product_id}-${item.size}`}
                    className="flex gap-4 p-4 bg-background rounded-md"
                    data-testid={`cart-item-${index}`}
                  >
                    {/* Product Image */}
                    <div className="w-20 h-20 bg-muted rounded-sm overflow-hidden flex-shrink-0">
                      {item.image ? (
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="w-8 h-8 text-muted-foreground" />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">Taille: {item.size}</p>
                      <p className="text-sm font-semibold text-primary mt-2">
                        {formatPrice(item.price)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => updateQuantity(item.product_id, item.size, item.quantity - 1)}
                          className="p-1 hover:bg-muted rounded-sm transition-colors duration-300"
                          data-testid={`decrease-qty-${index}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product_id, item.size, item.quantity + 1)}
                          className="p-1 hover:bg-muted rounded-sm transition-colors duration-300"
                          data-testid={`increase-qty-${index}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.product_id, item.size)}
                          className="p-1 ml-auto text-destructive hover:bg-destructive/10 rounded-sm transition-colors duration-300"
                          data-testid={`remove-item-${index}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-6 border-t border-muted space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Sous-total</span>
                <span className="text-xl font-semibold text-primary">
                  {formatPrice(getCartTotal())}
                </span>
              </div>
              
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={clearCart}
                  className="flex-1 border-muted hover:bg-muted"
                  data-testid="clear-cart-button"
                >
                  Vider
                </Button>
                <Button
                  asChild
                  className="flex-1 bg-primary hover:bg-primary/90"
                  onClick={() => setIsCartOpen(false)}
                >
                  <Link to="/checkout" data-testid="checkout-button">
                    Commander
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

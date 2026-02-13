import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChevronLeft, CreditCard, Truck, Banknote, Check, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersApi, paymentsApi } from '../lib/api';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user, isAuthenticated, login } = useAuth();
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [order, setOrder] = useState(null);

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    address: '',
    city: '',
    wilaya: '',
    postalCode: ''
  });

  const [paymentMethod, setPaymentMethod] = useState('paiement_livraison');

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0
    }).format(price) + ' DZD';
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress(prev => ({ ...prev, [name]: value }));
  };

  const validateAddress = () => {
    const required = ['fullName', 'phone', 'address', 'city', 'wilaya'];
    return required.every(field => shippingAddress[field]);
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast.error('Veuillez vous connecter pour passer commande');
      return;
    }

    if (!validateAddress()) {
      toast.error('Veuillez remplir tous les champs de livraison');
      return;
    }

    setProcessing(true);
    try {
      // Create order
      const orderData = {
        items: cartItems,
        total: getCartTotal(),
        payment_method: paymentMethod,
        shipping_address: shippingAddress
      };

      const newOrder = await ordersApi.create(orderData);

      // Process payment (MOCKED)
      if (paymentMethod !== 'paiement_livraison') {
        await paymentsApi.process(newOrder.order_id, paymentMethod);
      }

      setOrder(newOrder);
      setOrderComplete(true);
      clearCart();
      toast.success('Commande passée avec succès !');
    } catch (error) {
      toast.error(error.message || 'Erreur lors de la commande');
    } finally {
      setProcessing(false);
    }
  };

  if (cartItems.length === 0 && !orderComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center py-16" data-testid="empty-checkout">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold">Votre panier est vide</h2>
          <p className="text-muted-foreground">Ajoutez des articles pour passer commande</p>
          <Button asChild>
            <Link to="/catalogue">Voir le catalogue</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (orderComplete && order) {
    return (
      <div className="min-h-screen py-16" data-testid="order-success">
        <div className="container-kary max-w-2xl">
          <div className="text-center space-y-6">
            <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold">Commande Confirmée !</h1>
            <p className="text-muted-foreground">
              Merci pour votre commande. Vous recevrez un email de confirmation.
            </p>
            
            <div className="bg-card border border-muted rounded-md p-6 text-left">
              <h3 className="font-semibold mb-4">Détails de la commande</h3>
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground">Numéro:</span> {order.order_id}</p>
                <p><span className="text-muted-foreground">Total:</span> {formatPrice(order.total)}</p>
                <p><span className="text-muted-foreground">Paiement:</span> {
                  paymentMethod === 'paiement_livraison' ? 'À la livraison' :
                  paymentMethod === 'cib' ? 'CIB' : 'Edahabia'
                }</p>
              </div>
              
              {order.invoice_url && (
                <a
                  href={`${process.env.REACT_APP_BACKEND_URL}${order.invoice_url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 text-secondary hover:underline text-sm"
                  data-testid="download-invoice"
                >
                  Télécharger la facture PDF
                </a>
              )}
            </div>

            <div className="flex gap-4 justify-center">
              <Button asChild variant="outline">
                <Link to="/commandes">Mes commandes</Link>
              </Button>
              <Button asChild>
                <Link to="/catalogue">Continuer mes achats</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="checkout-page">
      <div className="container-kary">
        {/* Back Link */}
        <Link 
          to="/catalogue" 
          className="inline-flex items-center text-muted-foreground hover:text-foreground mb-8"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Continuer mes achats
        </Link>

        <h1 className="text-3xl font-bold mb-8">Finaliser la Commande</h1>

        {/* Auth Check */}
        {!isAuthenticated && (
          <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-8 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">Connexion requise</p>
              <p className="text-sm text-amber-700 mb-3">
                Veuillez vous connecter pour passer commande.
              </p>
              <Button onClick={login} size="sm" className="bg-amber-600 hover:bg-amber-700">
                Se connecter avec Google
              </Button>
            </div>
          </div>
        )}

        {/* Progress Steps */}
        <div className="flex items-center gap-4 mb-8">
          <div className={`checkout-step ${step >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>
            <span className={`checkout-step-number ${step >= 1 ? 'active' : 'pending'}`}>1</span>
            <span className="text-sm font-medium ml-2">Livraison</span>
          </div>
          <div className="flex-1 h-px bg-muted" />
          <div className={`checkout-step ${step >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>
            <span className={`checkout-step-number ${step >= 2 ? 'active' : 'pending'}`}>2</span>
            <span className="text-sm font-medium ml-2">Paiement</span>
          </div>
          <div className="flex-1 h-px bg-muted" />
          <div className={`checkout-step ${step >= 3 ? 'text-primary' : 'text-muted-foreground'}`}>
            <span className={`checkout-step-number ${step >= 3 ? 'active' : 'pending'}`}>3</span>
            <span className="text-sm font-medium ml-2">Confirmation</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-8">
            {/* Step 1: Shipping */}
            {step === 1 && (
              <div className="bg-card border border-muted rounded-md p-6" data-testid="shipping-form">
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-secondary" />
                  Adresse de Livraison
                </h2>
                
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Nom complet *</Label>
                    <Input
                      id="fullName"
                      name="fullName"
                      value={shippingAddress.fullName}
                      onChange={handleAddressChange}
                      placeholder="Votre nom"
                      data-testid="input-fullname"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Téléphone *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={shippingAddress.phone}
                      onChange={handleAddressChange}
                      placeholder="+213 555 123 456"
                      data-testid="input-phone"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="address">Adresse *</Label>
                    <Input
                      id="address"
                      name="address"
                      value={shippingAddress.address}
                      onChange={handleAddressChange}
                      placeholder="Rue, numéro, quartier..."
                      data-testid="input-address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Ville *</Label>
                    <Input
                      id="city"
                      name="city"
                      value={shippingAddress.city}
                      onChange={handleAddressChange}
                      placeholder="Ville"
                      data-testid="input-city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="wilaya">Wilaya *</Label>
                    <Input
                      id="wilaya"
                      name="wilaya"
                      value={shippingAddress.wilaya}
                      onChange={handleAddressChange}
                      placeholder="Wilaya"
                      data-testid="input-wilaya"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Code Postal</Label>
                    <Input
                      id="postalCode"
                      name="postalCode"
                      value={shippingAddress.postalCode}
                      onChange={handleAddressChange}
                      placeholder="16000"
                      data-testid="input-postalcode"
                    />
                  </div>
                </div>

                <Button 
                  onClick={() => setStep(2)}
                  disabled={!validateAddress()}
                  className="mt-6 bg-primary hover:bg-primary/90"
                  data-testid="continue-to-payment"
                >
                  Continuer vers le paiement
                </Button>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div className="bg-card border border-muted rounded-md p-6" data-testid="payment-form">
                <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-secondary" />
                  Mode de Paiement
                </h2>

                <div className="bg-amber-50 border border-amber-200 rounded-md p-3 mb-6 text-sm text-amber-800">
                  <strong>Note:</strong> Les paiements CIB et Edahabia sont simulés (MOCKED) pour cette démo.
                </div>

                <RadioGroup 
                  value={paymentMethod} 
                  onValueChange={setPaymentMethod}
                  className="space-y-4"
                >
                  <div className="flex items-center space-x-3 p-4 border border-muted rounded-md hover:border-secondary transition-colors">
                    <RadioGroupItem value="paiement_livraison" id="paiement_livraison" />
                    <Label htmlFor="paiement_livraison" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <Banknote className="w-6 h-6 text-green-600" />
                        <div>
                          <p className="font-medium">Paiement à la livraison</p>
                          <p className="text-sm text-muted-foreground">Payez en espèces à la réception</p>
                        </div>
                      </div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border border-muted rounded-md hover:border-secondary transition-colors">
                    <RadioGroupItem value="cib" id="cib" />
                    <Label htmlFor="cib" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-6 h-6 text-blue-600" />
                        <div>
                          <p className="font-medium">Carte CIB</p>
                          <p className="text-sm text-muted-foreground">Paiement par carte bancaire algérienne</p>
                        </div>
                      </div>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border border-muted rounded-md hover:border-secondary transition-colors">
                    <RadioGroupItem value="edahabia" id="edahabia" />
                    <Label htmlFor="edahabia" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-6 h-6 text-yellow-600" />
                        <div>
                          <p className="font-medium">Carte Edahabia</p>
                          <p className="text-sm text-muted-foreground">Paiement via Algérie Poste</p>
                        </div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>

                <div className="flex gap-4 mt-6">
                  <Button 
                    variant="outline"
                    onClick={() => setStep(1)}
                  >
                    Retour
                  </Button>
                  <Button 
                    onClick={() => setStep(3)}
                    className="bg-primary hover:bg-primary/90"
                    data-testid="continue-to-confirm"
                  >
                    Vérifier la commande
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Confirmation */}
            {step === 3 && (
              <div className="bg-card border border-muted rounded-md p-6" data-testid="confirmation-section">
                <h2 className="text-xl font-semibold mb-6">Récapitulatif</h2>

                <div className="space-y-4 mb-6">
                  <div className="p-4 bg-background rounded-md">
                    <h4 className="font-medium mb-2">Livraison</h4>
                    <p className="text-sm text-muted-foreground">
                      {shippingAddress.fullName}<br />
                      {shippingAddress.address}<br />
                      {shippingAddress.city}, {shippingAddress.wilaya} {shippingAddress.postalCode}<br />
                      Tél: {shippingAddress.phone}
                    </p>
                  </div>

                  <div className="p-4 bg-background rounded-md">
                    <h4 className="font-medium mb-2">Paiement</h4>
                    <p className="text-sm text-muted-foreground">
                      {paymentMethod === 'paiement_livraison' ? 'Paiement à la livraison' :
                       paymentMethod === 'cib' ? 'Carte CIB' : 'Carte Edahabia'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button 
                    variant="outline"
                    onClick={() => setStep(2)}
                  >
                    Retour
                  </Button>
                  <Button 
                    onClick={handlePlaceOrder}
                    disabled={processing || !isAuthenticated}
                    className="bg-primary hover:bg-primary/90"
                    data-testid="place-order-button"
                  >
                    {processing ? 'Traitement...' : 'Confirmer la commande'}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-muted rounded-md p-6 sticky top-24">
              <h3 className="font-semibold mb-4">Votre Commande</h3>
              
              <div className="space-y-4 mb-6">
                {cartItems.map((item, index) => (
                  <div key={index} className="flex gap-3 pb-4 border-b border-muted last:border-0">
                    <div className="w-16 h-16 bg-muted rounded-sm overflow-hidden flex-shrink-0">
                      {item.image && (
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Taille: {item.size} | Qté: {item.quantity}
                      </p>
                      <p className="text-sm font-medium text-primary">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="divider-gold mb-4" />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sous-total</span>
                  <span>{formatPrice(getCartTotal())}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Livraison</span>
                  <span className="text-green-600">Gratuite</span>
                </div>
                <div className="flex justify-between font-semibold text-lg pt-2 border-t border-muted">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(getCartTotal())}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

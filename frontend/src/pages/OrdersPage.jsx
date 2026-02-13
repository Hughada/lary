import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Clock, CheckCircle, Truck, XCircle, FileText } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { ordersApi } from '../lib/api';

export default function OrdersPage() {
  const { user, isAuthenticated, login } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        const data = await ordersApi.getAll();
        setOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [isAuthenticated]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-DZ', {
      style: 'decimal',
      minimumFractionDigits: 0
    }).format(price) + ' DZD';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-DZ', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'en_attente':
        return <Clock className="w-4 h-4" />;
      case 'confirmée':
        return <CheckCircle className="w-4 h-4" />;
      case 'en_preparation':
        return <Package className="w-4 h-4" />;
      case 'expédiée':
        return <Truck className="w-4 h-4" />;
      case 'livrée':
        return <CheckCircle className="w-4 h-4" />;
      case 'annulée':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      en_attente: { label: 'En attente', className: 'bg-amber-100 text-amber-800' },
      confirmée: { label: 'Confirmée', className: 'bg-blue-100 text-blue-800' },
      en_preparation: { label: 'En préparation', className: 'bg-purple-100 text-purple-800' },
      expédiée: { label: 'Expédiée', className: 'bg-indigo-100 text-indigo-800' },
      livrée: { label: 'Livrée', className: 'bg-green-100 text-green-800' },
      annulée: { label: 'Annulée', className: 'bg-red-100 text-red-800' }
    };
    const c = config[status] || config.en_attente;
    return (
      <Badge className={`${c.className} hover:${c.className}`}>
        {getStatusIcon(status)}
        <span className="ml-1">{c.label}</span>
      </Badge>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center py-16" data-testid="orders-login-required">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-semibold">Connexion Requise</h2>
          <p className="text-muted-foreground">Connectez-vous pour voir vos commandes</p>
          <Button onClick={login}>Se connecter avec Google</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="orders-page">
      {/* Header */}
      <div className="bg-primary text-white py-16">
        <div className="container-kary">
          <span className="font-accent text-3xl text-secondary">Mon Compte</span>
          <h1 className="text-4xl sm:text-5xl font-bold mt-2">Mes Commandes</h1>
        </div>
      </div>

      <div className="container-kary py-12">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Aucune commande</h3>
            <p className="text-muted-foreground mb-6">Vous n'avez pas encore passé de commande</p>
            <Button asChild>
              <Link to="/catalogue">Découvrir le catalogue</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div 
                key={order.order_id} 
                className="bg-card border border-muted rounded-md overflow-hidden"
                data-testid={`order-${order.order_id}`}
              >
                {/* Order Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 bg-muted/50 border-b border-muted">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Commande #{order.order_id}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(order.status)}
                    {order.invoice_url && (
                      <a
                        href={`${process.env.REACT_APP_BACKEND_URL}${order.invoice_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-secondary hover:underline text-sm flex items-center gap-1"
                      >
                        <FileText className="w-4 h-4" />
                        Facture
                      </a>
                    )}
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-4">
                  <div className="space-y-4">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="w-20 h-20 bg-muted rounded-sm overflow-hidden flex-shrink-0">
                          {item.image && (
                            <img 
                              src={item.image} 
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Taille: {item.size} | Quantité: {item.quantity}
                          </p>
                          <p className="text-sm font-medium text-primary">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="divider-gold my-4" />

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Paiement: {order.payment_method === 'paiement_livraison' ? 'À la livraison' :
                                   order.payment_method === 'cib' ? 'CIB' : 'Edahabia'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Statut paiement: {order.payment_status === 'payé' ? 'Payé' : 'En attente'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Total</p>
                      <p className="text-xl font-semibold text-primary">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

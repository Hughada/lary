import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ShoppingCart, Scissors, Mail, Tag, 
  ImageIcon, Bell, LogOut, Menu, X, Users, TrendingUp, AlertTriangle,
  Plus, Edit, Trash2, Eye, Check, Clock
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { useAuth } from '../context/AuthContext';
import { adminApi, productsApi, ordersApi, retoucheApi, contactApi, categoriesApi } from '../lib/api';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [retoucheRequests, setRetoucheRequests] = useState([]);
  const [messages, setMessages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);

  // Check admin access
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  // WebSocket connection for real-time notifications
  useEffect(() => {
    const wsUrl = process.env.REACT_APP_BACKEND_URL.replace('https://', 'wss://').replace('http://', 'ws://');
    const ws = new WebSocket(`${wsUrl}/api/ws`);

    ws.onopen = () => {
      setWsConnected(true);
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type !== 'pong') {
        setNotifications(prev => [data, ...prev].slice(0, 10));
        toast.info(`Nouvelle notification: ${data.type}`);
        // Refresh data
        fetchData();
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
    };

    return () => ws.close();
  }, []);

  const fetchData = useCallback(async () => {
    try {
      const [statsData, productsData, ordersData, retoucheData, messagesData, categoriesData] = await Promise.all([
        adminApi.getStats(),
        productsApi.getAll(),
        ordersApi.getAll(),
        retoucheApi.getAll(),
        contactApi.getAll(),
        categoriesApi.getAll()
      ]);
      setStats(statsData);
      setProducts(productsData);
      setOrders(ordersData);
      setRetoucheRequests(retoucheData);
      setMessages(messagesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-DZ').format(price) + ' DZD';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('fr-DZ', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleOrderStatusUpdate = async (orderId, status) => {
    try {
      await ordersApi.updateStatus(orderId, status);
      toast.success('Statut mis à jour');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleRetoucheStatusUpdate = async (requestId, status, devis = null) => {
    try {
      await retoucheApi.updateStatus(requestId, status, devis);
      toast.success('Statut mis à jour');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const handleMessageRead = async (messageId) => {
    try {
      await contactApi.markRead(messageId);
      fetchData();
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Supprimer ce produit ?')) return;
    try {
      await productsApi.delete(productId);
      toast.success('Produit supprimé');
      fetchData();
    } catch (error) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Produits', icon: Package },
    { id: 'orders', label: 'Commandes', icon: ShoppingCart, badge: stats?.total_orders },
    { id: 'retouche', label: 'Retouches', icon: Scissors, badge: stats?.pending_retouche },
    { id: 'messages', label: 'Messages', icon: Mail, badge: stats?.unread_messages },
    { id: 'promotions', label: 'Promotions', icon: Tag },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="admin-dashboard">
      {/* Mobile Header */}
      <div className="lg:hidden bg-card border-b border-muted p-4 flex items-center justify-between">
        <button onClick={() => setSidebarOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
        <span className="font-accent text-2xl text-primary">Kary Admin</span>
        <div className="relative">
          <Bell className="w-6 h-6" />
          {notifications.length > 0 && (
            <span className="notification-badge">{notifications.length}</span>
          )}
        </div>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-muted transform transition-transform duration-300
          lg:relative lg:transform-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="p-6 border-b border-muted flex items-center justify-between">
            <Link to="/" className="font-accent text-3xl text-primary">Kary</Link>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`sidebar-link w-full ${activeTab === item.id ? 'active' : ''}`}
                data-testid={`nav-${item.id}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge > 0 && (
                  <Badge className="bg-primary text-primary-foreground text-xs">
                    {item.badge}
                  </Badge>
                )}
              </button>
            ))}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-muted">
            <div className="flex items-center gap-3 mb-4">
              {user?.picture && (
                <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full" />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={logout}
              data-testid="admin-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </aside>

        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8" data-testid="dashboard-content">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-sm text-muted-foreground">
                    {wsConnected ? 'Connecté' : 'Déconnecté'}
                  </span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="stats-card">
                  <div className="flex items-center justify-between">
                    <Package className="w-8 h-8 text-secondary" />
                  </div>
                  <p className="stats-card-value">{stats?.total_products || 0}</p>
                  <p className="stats-card-label">Produits</p>
                </div>
                <div className="stats-card">
                  <div className="flex items-center justify-between">
                    <ShoppingCart className="w-8 h-8 text-secondary" />
                  </div>
                  <p className="stats-card-value">{stats?.total_orders || 0}</p>
                  <p className="stats-card-label">Commandes</p>
                </div>
                <div className="stats-card">
                  <div className="flex items-center justify-between">
                    <TrendingUp className="w-8 h-8 text-secondary" />
                  </div>
                  <p className="stats-card-value">{formatPrice(stats?.total_revenue || 0)}</p>
                  <p className="stats-card-label">Revenus</p>
                </div>
                <div className="stats-card">
                  <div className="flex items-center justify-between">
                    <Scissors className="w-8 h-8 text-secondary" />
                  </div>
                  <p className="stats-card-value">{stats?.pending_retouche || 0}</p>
                  <p className="stats-card-label">Retouches en attente</p>
                </div>
              </div>

              {/* Low Stock Alert */}
              {stats?.low_stock_products?.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-md p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <h3 className="font-medium text-amber-800">Stock Bas</h3>
                  </div>
                  <p className="text-sm text-amber-700 mb-2">
                    {stats.low_stock_products.length} produit(s) avec stock faible
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {stats.low_stock_products.map((p) => (
                      <Badge key={p.product_id} variant="outline" className="border-amber-300 text-amber-800">
                        {p.name} ({p.stock})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Orders */}
              <div>
                <h3 className="font-semibold mb-4">Commandes Récentes</h3>
                <div className="bg-card border border-muted rounded-md overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>N° Commande</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Statut</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats?.recent_orders?.map((order) => (
                        <TableRow key={order.order_id}>
                          <TableCell className="font-medium">{order.order_id}</TableCell>
                          <TableCell>{formatDate(order.created_at)}</TableCell>
                          <TableCell>{formatPrice(order.total)}</TableCell>
                          <TableCell>
                            <Badge className={
                              order.status === 'livrée' ? 'bg-green-100 text-green-800' :
                              order.status === 'en_attente' ? 'bg-amber-100 text-amber-800' :
                              'bg-blue-100 text-blue-800'
                            }>
                              {order.status}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div className="space-y-6" data-testid="products-content">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Gestion des Produits</h1>
                <ProductDialog categories={categories} onSave={fetchData} />
              </div>

              <div className="bg-card border border-muted rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Produit</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Prix</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.product_id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-muted rounded-sm overflow-hidden">
                              {product.images?.[0] && (
                                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                              )}
                            </div>
                            <span className="font-medium">{product.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {categories.find(c => c.category_id === product.category_id)?.name || '-'}
                        </TableCell>
                        <TableCell>{formatPrice(product.price)}</TableCell>
                        <TableCell>
                          <span className={product.stock <= 5 ? 'text-amber-600 font-medium' : ''}>
                            {product.stock}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            product.status === 'disponible' ? 'bg-green-100 text-green-800' :
                            product.status === 'sur_commande' ? 'bg-amber-100 text-amber-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {product.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" asChild>
                              <Link to={`/produit/${product.product_id}`}>
                                <Eye className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon"
                              onClick={() => handleDeleteProduct(product.product_id)}
                              className="text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-6" data-testid="orders-content">
              <h1 className="text-2xl font-bold">Gestion des Commandes</h1>

              <div className="bg-card border border-muted rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>N° Commande</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Articles</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Paiement</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.order_id}>
                        <TableCell className="font-medium">{order.order_id}</TableCell>
                        <TableCell>{formatDate(order.created_at)}</TableCell>
                        <TableCell>{order.items?.length || 0} articles</TableCell>
                        <TableCell>{formatPrice(order.total)}</TableCell>
                        <TableCell>
                          <Badge className={
                            order.payment_status === 'payé' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                          }>
                            {order.payment_status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select 
                            value={order.status} 
                            onValueChange={(v) => handleOrderStatusUpdate(order.order_id, v)}
                          >
                            <SelectTrigger className="w-[140px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="en_attente">En attente</SelectItem>
                              <SelectItem value="confirmée">Confirmée</SelectItem>
                              <SelectItem value="en_preparation">En préparation</SelectItem>
                              <SelectItem value="expédiée">Expédiée</SelectItem>
                              <SelectItem value="livrée">Livrée</SelectItem>
                              <SelectItem value="annulée">Annulée</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {order.invoice_url && (
                            <a
                              href={`${process.env.REACT_APP_BACKEND_URL}${order.invoice_url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-secondary hover:underline text-sm"
                            >
                              Facture
                            </a>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Retouche Tab */}
          {activeTab === 'retouche' && (
            <div className="space-y-6" data-testid="retouche-content">
              <h1 className="text-2xl font-bold">Demandes de Retouche</h1>

              <div className="bg-card border border-muted rounded-md overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>N° Demande</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Vêtement</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Devis</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {retoucheRequests.map((req) => (
                      <TableRow key={req.request_id}>
                        <TableCell className="font-medium">{req.request_id}</TableCell>
                        <TableCell>
                          <div>
                            <p>{req.name}</p>
                            <p className="text-xs text-muted-foreground">{req.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>{req.request_type}</TableCell>
                        <TableCell>{req.garment_type}</TableCell>
                        <TableCell>{formatDate(req.created_at)}</TableCell>
                        <TableCell>
                          <Select 
                            value={req.status} 
                            onValueChange={(v) => handleRetoucheStatusUpdate(req.request_id, v)}
                          >
                            <SelectTrigger className="w-[130px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="nouvelle">Nouvelle</SelectItem>
                              <SelectItem value="en_cours">En cours</SelectItem>
                              <SelectItem value="terminée">Terminée</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          {req.devis ? formatPrice(req.devis) : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Messages Tab */}
          {activeTab === 'messages' && (
            <div className="space-y-6" data-testid="messages-content">
              <h1 className="text-2xl font-bold">Messages Contact</h1>

              <div className="space-y-4">
                {messages.map((msg) => (
                  <div 
                    key={msg.message_id}
                    className={`bg-card border rounded-md p-4 ${msg.is_read ? 'border-muted' : 'border-secondary'}`}
                    onClick={() => !msg.is_read && handleMessageRead(msg.message_id)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium">{msg.name}</span>
                          {!msg.is_read && (
                            <Badge className="bg-secondary text-white text-xs">Nouveau</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">{msg.email}</p>
                        {msg.subject && <p className="font-medium text-sm mb-2">{msg.subject}</p>}
                        <p className="text-sm">{msg.message}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDate(msg.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Promotions Tab */}
          {activeTab === 'promotions' && (
            <div className="space-y-6" data-testid="promotions-content">
              <h1 className="text-2xl font-bold">Gestion des Promotions</h1>
              <p className="text-muted-foreground">
                Gérez vos codes promo et offres spéciales. (Fonctionnalité en développement)
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// Product Dialog Component
function ProductDialog({ categories, onSave }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    price: '',
    stock: '',
    status: 'disponible',
    featured: false,
    images: [],
    sizes_available: []
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await productsApi.create({
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0
      });
      toast.success('Produit créé');
      setOpen(false);
      setFormData({
        name: '',
        description: '',
        category_id: '',
        price: '',
        stock: '',
        status: 'disponible',
        featured: false,
        images: [],
        sizes_available: []
      });
      onSave();
    } catch (error) {
      toast.error('Erreur lors de la création');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90" data-testid="add-product-button">
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un Produit
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nouveau Produit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product-name">Nom</Label>
            <Input
              id="product-name"
              value={formData.name}
              onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-category">Catégorie</Label>
            <Select 
              value={formData.category_id} 
              onValueChange={(v) => setFormData(p => ({ ...p, category_id: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.category_id} value={cat.category_id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="product-price">Prix (DZD)</Label>
              <Input
                id="product-price"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-stock">Stock</Label>
              <Input
                id="product-stock"
                type="number"
                value={formData.stock}
                onChange={(e) => setFormData(p => ({ ...p, stock: e.target.value }))}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="product-description">Description</Label>
            <Textarea
              id="product-description"
              value={formData.description}
              onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
              rows={3}
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={saving} className="bg-primary hover:bg-primary/90">
              {saving ? 'Création...' : 'Créer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

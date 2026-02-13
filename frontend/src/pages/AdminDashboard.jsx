import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Package, ShoppingCart, Scissors, Mail, Tag, 
  Bell, LogOut, Menu, X, TrendingUp, AlertTriangle,
  Plus, Edit, Trash2, Eye, Check, Upload, Image as ImageIcon,
  Award, Gift, Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/context/AuthContext';
import { adminApi, productsApi, ordersApi, retoucheApi, contactApi, categoriesApi, sizesApi, uploadApi } from '@/lib/api';
import { toast } from 'sonner';

const AVAILABLE_COLORS = [
  { value: 'bordeaux', label: 'Bordeaux', hex: '#4A0404' },
  { value: 'dore', label: 'Doré', hex: '#D4AF37' },
  { value: 'noir', label: 'Noir', hex: '#1A1A1A' },
  { value: 'blanc', label: 'Blanc', hex: '#FFFCF5' },
  { value: 'beige', label: 'Beige', hex: '#E5D4C0' },
  { value: 'bleu_marine', label: 'Bleu Marine', hex: '#1E3A5F' },
  { value: 'vert_emeraude', label: 'Vert Émeraude', hex: '#046307' },
  { value: 'rose', label: 'Rose', hex: '#E91E63' },
  { value: 'argent', label: 'Argent', hex: '#C0C0C0' },
  { value: 'bronze', label: 'Bronze', hex: '#CD7F32' },
];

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
  const [sizes, setSizes] = useState([]);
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
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type !== 'pong') {
        setNotifications(prev => [data, ...prev].slice(0, 10));
        toast.info(`Nouvelle notification: ${data.type}`);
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
      const [statsData, productsData, ordersData, retoucheData, messagesData, categoriesData, sizesData] = await Promise.all([
        adminApi.getStats(),
        productsApi.getAll(),
        ordersApi.getAll(),
        retoucheApi.getAll(),
        contactApi.getAll(),
        categoriesApi.getAll(),
        sizesApi.getAll()
      ]);
      setStats(statsData);
      setProducts(productsData);
      setOrders(ordersData);
      setRetoucheRequests(retoucheData);
      setMessages(messagesData);
      setCategories(categoriesData);
      setSizes(sizesData);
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
    { id: 'products', label: 'Produits', icon: Package, badge: products.length },
    { id: 'orders', label: 'Commandes', icon: ShoppingCart, badge: stats?.total_orders },
    { id: 'retouche', label: 'Retouches', icon: Scissors, badge: stats?.pending_retouche },
    { id: 'messages', label: 'Messages', icon: Mail, badge: stats?.unread_messages },
    { id: 'loyalty', label: 'Fidélité', icon: Award },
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
            <DashboardContent 
              stats={stats} 
              wsConnected={wsConnected}
              formatPrice={formatPrice}
              formatDate={formatDate}
            />
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <ProductsContent 
              products={products}
              categories={categories}
              sizes={sizes}
              onRefresh={fetchData}
              onDelete={handleDeleteProduct}
              formatPrice={formatPrice}
            />
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <OrdersContent 
              orders={orders}
              onStatusUpdate={handleOrderStatusUpdate}
              formatPrice={formatPrice}
              formatDate={formatDate}
            />
          )}

          {/* Retouche Tab */}
          {activeTab === 'retouche' && (
            <RetoucheContent 
              requests={retoucheRequests}
              onStatusUpdate={handleRetoucheStatusUpdate}
              formatPrice={formatPrice}
              formatDate={formatDate}
            />
          )}

          {/* Messages Tab */}
          {activeTab === 'messages' && (
            <MessagesContent 
              messages={messages}
              onMarkRead={handleMessageRead}
              formatDate={formatDate}
            />
          )}

          {/* Loyalty Tab */}
          {activeTab === 'loyalty' && (
            <LoyaltyContent />
          )}

          {/* Promotions Tab */}
          {activeTab === 'promotions' && (
            <PromotionsContent />
          )}
        </main>
      </div>
    </div>
  );
}

// Dashboard Content Component
function DashboardContent({ stats, wsConnected, formatPrice, formatDate }) {
  return (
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
          <Package className="w-8 h-8 text-secondary" />
          <p className="stats-card-value">{stats?.total_products || 0}</p>
          <p className="stats-card-label">Produits</p>
        </div>
        <div className="stats-card">
          <ShoppingCart className="w-8 h-8 text-secondary" />
          <p className="stats-card-value">{stats?.total_orders || 0}</p>
          <p className="stats-card-label">Commandes</p>
        </div>
        <div className="stats-card">
          <TrendingUp className="w-8 h-8 text-secondary" />
          <p className="stats-card-value">{formatPrice(stats?.total_revenue || 0)}</p>
          <p className="stats-card-label">Revenus</p>
        </div>
        <div className="stats-card">
          <Scissors className="w-8 h-8 text-secondary" />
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
  );
}

// Products Content Component with Full CRUD
function ProductsContent({ products, categories, sizes, onRefresh, onDelete, formatPrice }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-6" data-testid="products-content">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Gestion des Produits</h1>
        <Button 
          onClick={() => setIsCreateOpen(true)}
          className="bg-primary hover:bg-primary/90"
          data-testid="add-product-button"
        >
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un Produit
        </Button>
      </div>

      <div className="bg-card border border-muted rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produit</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Prix</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Couleurs</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.product_id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-muted rounded-sm overflow-hidden flex-shrink-0">
                      {product.images?.[0] && (
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div>
                      <span className="font-medium block">{product.name}</span>
                      <span className="text-xs text-muted-foreground">{product.images?.length || 0} photos</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {categories.find(c => c.category_id === product.category_id)?.name || '-'}
                </TableCell>
                <TableCell className="font-medium">{formatPrice(product.price)}</TableCell>
                <TableCell>
                  <span className={product.stock <= 5 ? 'text-amber-600 font-medium' : ''}>
                    {product.stock}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {(product.colors || []).slice(0, 3).map((color, idx) => {
                      const colorObj = AVAILABLE_COLORS.find(c => c.value === color);
                      return (
                        <div
                          key={idx}
                          className="w-5 h-5 rounded-full border border-muted"
                          style={{ backgroundColor: colorObj?.hex || '#ccc' }}
                          title={colorObj?.label || color}
                        />
                      );
                    })}
                    {(product.colors?.length || 0) > 3 && (
                      <span className="text-xs text-muted-foreground">+{product.colors.length - 3}</span>
                    )}
                  </div>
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
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => setEditingProduct(product)}
                      data-testid={`edit-product-${product.product_id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" asChild>
                      <Link to={`/produit/${product.product_id}`}>
                        <Eye className="w-4 h-4" />
                      </Link>
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Supprimer ce produit ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action est irréversible. Le produit "{product.name}" sera définitivement supprimé.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Annuler</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => onDelete(product.product_id)}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            Supprimer
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Create Product Dialog */}
      <ProductFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        categories={categories}
        sizes={sizes}
        onSave={() => {
          setIsCreateOpen(false);
          onRefresh();
        }}
      />

      {/* Edit Product Dialog */}
      <ProductFormDialog
        open={!!editingProduct}
        onOpenChange={(open) => !open && setEditingProduct(null)}
        product={editingProduct}
        categories={categories}
        sizes={sizes}
        onSave={() => {
          setEditingProduct(null);
          onRefresh();
        }}
      />
    </div>
  );
}

// Product Form Dialog Component
function ProductFormDialog({ open, onOpenChange, product, categories, sizes, onSave }) {
  const isEditing = !!product;
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    price: '',
    stock: '',
    status: 'disponible',
    featured: false,
    is_custom: false,
    images: [],
    colors: [],
    sizes_available: []
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category_id: product.category_id || '',
        price: product.price?.toString() || '',
        stock: product.stock?.toString() || '',
        status: product.status || 'disponible',
        featured: product.featured || false,
        is_custom: product.is_custom || false,
        images: product.images || [],
        colors: product.colors || [],
        sizes_available: product.sizes_available || []
      });
    } else {
      setFormData({
        name: '',
        description: '',
        category_id: '',
        price: '',
        stock: '',
        status: 'disponible',
        featured: false,
        is_custom: false,
        images: [],
        colors: [],
        sizes_available: []
      });
    }
  }, [product, open]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    // Check max 7 images
    const remainingSlots = 7 - formData.images.length;
    if (remainingSlots <= 0) {
      toast.error('Maximum 7 photos par produit');
      return;
    }
    
    const filesToUpload = files.slice(0, remainingSlots);
    setUploading(true);
    
    try {
      const uploadPromises = filesToUpload.map(file => uploadApi.upload(file));
      const results = await Promise.all(uploadPromises);
      const urls = results.map(r => `${process.env.REACT_APP_BACKEND_URL}${r.file_url}`);
      setFormData(prev => ({ ...prev, images: [...prev.images, ...urls] }));
      toast.success(`${urls.length} photo(s) ajoutée(s)`);
    } catch (error) {
      toast.error('Erreur lors du téléchargement');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const toggleColor = (colorValue) => {
    setFormData(prev => ({
      ...prev,
      colors: prev.colors.includes(colorValue)
        ? prev.colors.filter(c => c !== colorValue)
        : [...prev.colors, colorValue]
    }));
  };

  const toggleSize = (sizeId) => {
    setFormData(prev => ({
      ...prev,
      sizes_available: prev.sizes_available.includes(sizeId)
        ? prev.sizes_available.filter(s => s !== sizeId)
        : [...prev.sizes_available, sizeId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.category_id || !formData.price) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    setSaving(true);
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0
      };

      if (isEditing) {
        await productsApi.update(product.product_id, data);
        toast.success('Produit mis à jour');
      } else {
        await productsApi.create(data);
        toast.success('Produit créé');
      }
      onSave();
    } catch (error) {
      toast.error(error.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Modifier le Produit' : 'Nouveau Produit'}</DialogTitle>
        </DialogHeader>
        
        <ScrollArea className="flex-1 pr-4">
          <form onSubmit={handleSubmit} className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product-name">Nom du produit *</Label>
                <Input
                  id="product-name"
                  value={formData.name}
                  onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                  placeholder="Ex: Karakou Algérois"
                  data-testid="input-product-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-category">Catégorie *</Label>
                <Select 
                  value={formData.category_id} 
                  onValueChange={(v) => setFormData(p => ({ ...p, category_id: v }))}
                >
                  <SelectTrigger data-testid="select-product-category">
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-description">Description</Label>
              <Textarea
                id="product-description"
                value={formData.description}
                onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                placeholder="Description détaillée du produit..."
                rows={3}
                data-testid="input-product-description"
              />
            </div>

            {/* Price, Stock, Status */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product-price">Prix (DZD) *</Label>
                <Input
                  id="product-price"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))}
                  placeholder="0"
                  data-testid="input-product-price"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-stock">Stock</Label>
                <Input
                  id="product-stock"
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData(p => ({ ...p, stock: e.target.value }))}
                  placeholder="0"
                  data-testid="input-product-stock"
                />
              </div>
              <div className="space-y-2">
                <Label>Disponibilité</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(v) => setFormData(p => ({ ...p, status: v }))}
                >
                  <SelectTrigger data-testid="select-product-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="disponible">Disponible</SelectItem>
                    <SelectItem value="sur_commande">Sur commande</SelectItem>
                    <SelectItem value="rupture">Rupture de stock</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Options */}
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="product-featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData(p => ({ ...p, featured: checked }))}
                />
                <Label htmlFor="product-featured">Produit vedette</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="product-custom"
                  checked={formData.is_custom}
                  onCheckedChange={(checked) => setFormData(p => ({ ...p, is_custom: checked }))}
                />
                <Label htmlFor="product-custom">Sur mesure uniquement</Label>
              </div>
            </div>

            {/* Images (up to 7) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Photos ({formData.images.length}/7)</Label>
                <span className="text-xs text-muted-foreground">Maximum 7 photos par produit</span>
              </div>
              
              <div className="grid grid-cols-4 gap-3">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative aspect-square bg-muted rounded-md overflow-hidden group">
                    <img src={img} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 w-6 h-6 bg-destructive text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-1 left-1 text-xs bg-primary text-white px-2 py-0.5 rounded">
                        Principale
                      </span>
                    )}
                  </div>
                ))}
                
                {formData.images.length < 7 && (
                  <label className="aspect-square border-2 border-dashed border-muted rounded-md flex flex-col items-center justify-center cursor-pointer hover:border-secondary transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                    {uploading ? (
                      <div className="spinner w-6 h-6" />
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-muted-foreground mb-1" />
                        <span className="text-xs text-muted-foreground">Ajouter</span>
                      </>
                    )}
                  </label>
                )}
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-3">
              <Label>Couleurs disponibles</Label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_COLORS.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => toggleColor(color.value)}
                    className={`flex items-center gap-2 px-3 py-2 border rounded-md transition-all ${
                      formData.colors.includes(color.value)
                        ? 'border-primary bg-primary/10'
                        : 'border-muted hover:border-secondary'
                    }`}
                  >
                    <div
                      className="w-4 h-4 rounded-full border"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="text-sm">{color.label}</span>
                    {formData.colors.includes(color.value) && (
                      <Check className="w-4 h-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="space-y-3">
              <Label>Tailles disponibles</Label>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size.size_id}
                    type="button"
                    onClick={() => toggleSize(size.size_id)}
                    className={`w-12 h-12 border rounded-md font-medium transition-all ${
                      formData.sizes_available.includes(size.size_id)
                        ? 'border-primary bg-primary text-white'
                        : 'border-muted hover:border-secondary'
                    }`}
                  >
                    {size.name}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </ScrollArea>

        <DialogFooter className="border-t pt-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={saving}
            className="bg-primary hover:bg-primary/90"
            data-testid="save-product-button"
          >
            {saving ? 'Enregistrement...' : (isEditing ? 'Mettre à jour' : 'Créer le produit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Orders Content Component
function OrdersContent({ orders, onStatusUpdate, formatPrice, formatDate }) {
  return (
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
                    onValueChange={(v) => onStatusUpdate(order.order_id, v)}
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
  );
}

// Retouche Content Component
function RetoucheContent({ requests, onStatusUpdate, formatPrice, formatDate }) {
  return (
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
            {requests.map((req) => (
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
                    onValueChange={(v) => onStatusUpdate(req.request_id, v)}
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
  );
}

// Messages Content Component
function MessagesContent({ messages, onMarkRead, formatDate }) {
  return (
    <div className="space-y-6" data-testid="messages-content">
      <h1 className="text-2xl font-bold">Messages Contact</h1>

      <div className="space-y-4">
        {messages.map((msg) => (
          <div 
            key={msg.message_id}
            className={`bg-card border rounded-md p-4 cursor-pointer ${msg.is_read ? 'border-muted' : 'border-secondary'}`}
            onClick={() => !msg.is_read && onMarkRead(msg.message_id)}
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
  );
}

// Loyalty Content Component
function LoyaltyContent() {
  const [tiers, setTiers] = useState(null);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_BACKEND_URL}/api/loyalty/tiers`)
      .then(res => res.json())
      .then(data => setTiers(data))
      .catch(console.error);
  }, []);

  return (
    <div className="space-y-6" data-testid="loyalty-content">
      <h1 className="text-2xl font-bold">Programme de Fidélité</h1>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiers?.tiers?.map((tier) => (
          <div 
            key={tier.name}
            className={`p-6 rounded-md border ${
              tier.name === 'platinum' ? 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300' :
              tier.name === 'gold' ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-300' :
              tier.name === 'silver' ? 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300' :
              'bg-gradient-to-br from-orange-50 to-orange-100 border-orange-300'
            }`}
          >
            <div className="flex items-center gap-2 mb-3">
              <Award className={`w-6 h-6 ${
                tier.name === 'platinum' ? 'text-gray-600' :
                tier.name === 'gold' ? 'text-amber-600' :
                tier.name === 'silver' ? 'text-gray-500' :
                'text-orange-600'
              }`} />
              <h3 className="font-semibold capitalize">{tier.name}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              À partir de {tier.min_spent.toLocaleString()} DZD
            </p>
            <p className="text-lg font-bold text-primary mb-3">{tier.multiplier}x points</p>
            <ul className="text-sm space-y-1">
              {tier.benefits.map((benefit, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-600" />
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-card border border-muted rounded-md p-6">
        <h3 className="font-semibold mb-4">Règles du programme</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• Les points sont gagnés sur chaque commande payée</li>
          <li>• 100 points = 1000 DZD de réduction</li>
          <li>• Les points n'expirent jamais</li>
          <li>• Le niveau est déterminé par le montant total des achats</li>
        </ul>
      </div>
    </div>
  );
}

// Promotions Content Component
function PromotionsContent() {
  return (
    <div className="space-y-6" data-testid="promotions-content">
      <h1 className="text-2xl font-bold">Gestion des Promotions</h1>
      <p className="text-muted-foreground">
        Gérez vos codes promo et offres spéciales.
      </p>
      
      <div className="bg-card border border-muted rounded-md p-6 text-center">
        <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Module de promotions en développement</p>
      </div>
    </div>
  );
}

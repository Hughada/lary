# KARY - Atelier de Couture Algérien
## Product Requirements Document

### 📋 Original Problem Statement
Site web professionnel pour KARY, un atelier de couture basé en Algérie. La créatrice conçoit des modèles traditionnels algériens (karakou, caftan, robes traditionnelles), des modèles modernes, des créations sur mesure, des retouches et ajustements personnalisés.

### 🎯 User Personas
1. **Clientes Algériennes** - Femmes cherchant des vêtements traditionnels et modernes de haute qualité
2. **Mariées** - Futures mariées recherchant des tenues de cérémonie (karakou, caftan)
3. **Admin/Propriétaire** - Gestion des produits, commandes, retouches et statistiques

### ✅ Core Requirements (Implemented)
- [x] Design luxueux inspiré de la couture traditionnelle algérienne
- [x] Couleurs: Bordeaux #4A0404, Doré #D4AF37, Beige #F5F1E8
- [x] Catalogue avec filtrage (Traditionnel/Moderne/Sur Mesure)
- [x] Fiches produits détaillées avec sélection de tailles et couleurs
- [x] Panier et système de commandes
- [x] Service Retouche & Sur Mesure avec formulaire avancé
- [x] Guide des tailles complet
- [x] Page Contact avec formulaire et Google Maps
- [x] Paiements simulés (CIB/Edahabia/À la livraison) - MOCKED
- [x] Génération automatique de factures PDF
- [x] Authentication Google via Emergent OAuth
- [x] Dashboard Admin complet avec gestion CRUD produits
- [x] Upload jusqu'à 7 photos par produit
- [x] Gestion des couleurs par produit (10 couleurs disponibles)
- [x] Notifications WebSocket temps réel
- [x] **NOUVEAU: Système de Fidélité** avec 4 niveaux (Bronze/Silver/Gold/Platinum)

### 🏆 Système de Fidélité
| Niveau | Dépense Min | Multiplicateur | Avantages |
|--------|-------------|----------------|-----------|
| Bronze | 0 DZD | 1x | 1 point par 100 DZD |
| Silver | 50,000 DZD | 1.5x | + Livraison prioritaire |
| Gold | 200,000 DZD | 2x | + Ventes privées, retouches gratuites |
| Platinum | 500,000 DZD | 3x | + Service VIP, créations exclusives |

**Conversion:** 100 points = 1,000 DZD de réduction

### 🏗️ Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn/UI
- **Backend**: FastAPI + Motor (MongoDB async)
- **Database**: MongoDB
- **Auth**: Emergent Google OAuth
- **Fonts**: Playfair Display, Lato, Great Vibes

### 📁 Key Files Structure
```
/app/backend/
├── server.py          # FastAPI app avec tous les endpoints
├── uploads/           # Images uploadées (jusqu'à 7 par produit)
├── invoices/          # Factures PDF générées
└── .env              # Configuration

/app/frontend/src/
├── pages/            # 9 pages principales
│   ├── AdminDashboard.jsx  # Dashboard admin complet CRUD
│   └── ...
├── components/       # Header, Footer, CartDrawer, ProductCard
├── context/          # AuthContext, CartContext
└── lib/api.js        # Client API avec loyaltyApi
```

### 📊 API Endpoints (Nouveaux)
- `GET /api/loyalty/me` - Points fidélité utilisateur
- `GET /api/loyalty/tiers` - Informations sur les niveaux
- `POST /api/loyalty/earn` - Gagner des points sur commande
- `POST /api/loyalty/redeem` - Échanger des points

### 🎨 Gestion des Couleurs
10 couleurs disponibles: Bordeaux, Doré, Noir, Blanc, Beige, Bleu Marine, Vert Émeraude, Rose, Argent, Bronze

### 📅 Implementation History
- **2026-02-13**: MVP complet implémenté
- **2026-02-13**: Ajout système de fidélité + Dashboard admin amélioré

### 🚀 Next Tasks
1. Intégrer les vrais paiements CIB/Edahabia
2. Ajouter le système d'avis clients
3. Implémenter le multilingue (Arabe/Français/Anglais)
4. Blog mode

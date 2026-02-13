# KARY - Atelier de Couture Algérien
## Product Requirements Document

### 📋 Original Problem Statement
Site web professionnel pour KARY, un atelier de couture basé en Algérie. La créatrice conçoit des modèles traditionnels algériens (karakou, caftan, robes traditionnelles), des modèles modernes, des créations sur mesure, des retouches et ajustements personnalisés. Le site doit refléter l'élégance traditionnelle algérienne combinée avec un design moderne nouvelle génération.

### 🎯 User Personas
1. **Clientes Algériennes** - Femmes cherchant des vêtements traditionnels et modernes de haute qualité
2. **Mariées** - Futures mariées recherchant des tenues de cérémonie (karakou, caftan)
3. **Admin/Propriétaire** - Gestion des produits, commandes, retouches et statistiques

### ✅ Core Requirements (Implemented)
- [x] Design luxueux inspiré de la couture traditionnelle algérienne
- [x] Couleurs: Bordeaux #4A0404, Doré #D4AF37, Beige #F5F1E8
- [x] Catalogue avec filtrage (Traditionnel/Moderne/Sur Mesure)
- [x] Fiches produits détaillées avec sélection de tailles
- [x] Panier et système de commandes
- [x] Service Retouche & Sur Mesure avec formulaire avancé
- [x] Guide des tailles complet
- [x] Page Contact avec formulaire et Google Maps
- [x] Paiements simulés (CIB/Edahabia/À la livraison) - MOCKED
- [x] Génération automatique de factures PDF
- [x] Authentication Google via Emergent OAuth
- [x] Dashboard Admin complet
- [x] Notifications WebSocket temps réel
- [x] WhatsApp direct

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
├── uploads/           # Images uploadées
├── invoices/          # Factures PDF générées
└── .env              # Configuration

/app/frontend/src/
├── pages/            # HomePage, CataloguePage, ProductDetailPage, etc.
├── components/       # Header, Footer, CartDrawer, ProductCard
├── context/          # AuthContext, CartContext
└── lib/api.js        # Client API
```

### 📊 API Endpoints
- `GET/POST /api/products` - Gestion produits
- `GET/POST /api/categories` - Catégories
- `GET/POST /api/sizes` - Tailles
- `GET/POST /api/orders` - Commandes
- `POST /api/payments/process` - Paiements (MOCKED)
- `GET/POST /api/retouche` - Demandes retouche
- `GET/POST /api/contact` - Messages contact
- `GET /api/admin/stats` - Statistiques admin
- `WS /api/ws` - WebSocket notifications

### 🔮 P1/P2 Features (Backlog)
**P1 - High Priority:**
- [ ] Application mobile
- [ ] Système de fidélité
- [ ] Avis clients
- [ ] Blog mode

**P2 - Medium Priority:**
- [ ] Multilingue (Arabe/Français/Anglais)
- [ ] IA recommandation taille
- [ ] Essayage virtuel
- [ ] Marketplace multi-créateurs
- [ ] Réservation de rendez-vous
- [ ] Système d'abonnement VIP

### 📅 Implementation History
- **2026-02-13**: MVP complet implémenté
  - Frontend: 9 pages principales
  - Backend: 15+ endpoints API
  - Auth: Emergent Google OAuth
  - Admin Dashboard avec stats temps réel

### 🚀 Next Tasks
1. Intégrer les vrais paiements CIB/Edahabia quand les clés API seront disponibles
2. Ajouter le système d'avis clients
3. Implémenter le multilingue
4. Optimiser les images avec CDN

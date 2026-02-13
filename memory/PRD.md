# KARY - Atelier de Couture Algérien
## Product Requirements Document

### 📋 Original Problem Statement
Site web professionnel pour KARY, un atelier de couture basé en Algérie. La créatrice conçoit des modèles traditionnels algériens (karakou, caftan, robes traditionnelles), des modèles modernes, des créations sur mesure, des retouches et ajustements personnalisés.

### 🎯 User Personas
1. **Clientes Algériennes** - Femmes cherchant des vêtements traditionnels et modernes de haute qualité
2. **Mariées** - Futures mariées recherchant des tenues de cérémonie (karakou, caftan)
3. **Admin/Propriétaire** - Gestion des produits, commandes, retouches et statistiques

### ✅ Core Requirements
- [x] Design luxueux inspiré de la couture traditionnelle algérienne
- [x] Couleurs: Bordeaux #4A0404, Doré #D4AF37, Beige #F5F1E8
- [x] Catalogue avec filtrage (Traditionnel/Moderne/Sur Mesure)
- [x] Fiches produits détaillées avec sélection de tailles et couleurs
- [x] Panier et système de commandes
- [x] Service Retouche & Sur Mesure avec formulaire avancé
- [x] Guide des tailles complet
- [x] Page Contact avec formulaire et Google Maps (MOCKED)
- [x] Paiements simulés (CIB/Edahabia/À la livraison) - MOCKED
- [x] Génération automatique de factures PDF
- [x] Authentication OAuth (MOCKED)
- [x] Dashboard Admin complet avec gestion CRUD produits
- [x] Upload jusqu'à 7 photos par produit via Cloudinary (MOCKED)
- [x] Gestion des couleurs par produit (10 couleurs disponibles)
- [x] **Système de Fidélité** avec 4 niveaux (Bronze/Silver/Gold/Platinum)

### 🔄 Backend Migration - COMPLETED (Feb 13, 2026)
- [x] **Migré de Python/FastAPI vers Java/Spring Boot**
- [x] **Migré de MongoDB vers PostgreSQL avec JPA**
- [x] **Intégration Cloudinary** (mode mock avec Unsplash fallback)
- [x] Proxy Python pour compatibilité avec supervisor
- [x] Images placeholder remplacées par Unsplash
- [x] Correctif liens imbriqués ProductCard

### 🏗️ Architecture Actuelle
```
/app/
├── backend/              # Java Spring Boot Backend
│   ├── pom.xml          # Maven dependencies (JPA, PostgreSQL, Cloudinary)
│   ├── server.py        # Python proxy (supervisor compatibility)
│   ├── target/          # Compiled JAR
│   └── src/main/java/com/kary/
│       ├── entity/      # JPA Entities
│       ├── repository/  # Spring Data JPA Repositories  
│       ├── service/     # Business Logic
│       ├── controller/  # REST Controllers
│       ├── dto/         # Data Transfer Objects
│       └── config/      # CORS, Cloudinary config
│
├── frontend/            # React Frontend
│   └── src/
│       ├── pages/       # 9 pages principales
│       ├── components/  # UI Components
│       ├── context/     # Auth, Cart contexts
│       └── lib/api.js   # API client
```

### 🏆 Système de Fidélité
| Niveau | Dépense Min | Multiplicateur | Avantages |
|--------|-------------|----------------|-----------|
| Bronze | 0 DZD | 1x | 1 point par 100 DZD |
| Silver | 50,000 DZD | 1.5x | + Livraison prioritaire |
| Gold | 200,000 DZD | 2x | + Ventes privées, retouches gratuites |
| Platinum | 500,000 DZD | 3x | + Service VIP, créations exclusives |

**Conversion:** 100 points = 1,000 DZD de réduction

### 📊 API Endpoints
- `GET/POST /api/products` - CRUD produits
- `GET/POST /api/categories` - Catégories
- `GET/POST /api/sizes` - Tailles
- `GET/POST /api/orders` - Commandes
- `POST /api/payments/process` - Paiements (MOCKED)
- `GET/POST /api/retouche` - Demandes retouche
- `GET/POST /api/contact` - Messages contact
- `POST /api/upload` - Upload images (Cloudinary mock)
- `GET /api/loyalty/*` - Système fidélité
- `GET /api/admin/stats` - Statistiques admin
- `POST /api/seed` - Initialisation DB
- `GET/POST /api/auth/*` - Authentification (MOCKED)

### 🗄️ Database Schema (PostgreSQL)
- **users** - User accounts with roles
- **user_sessions** - Auth sessions
- **categories** - Product categories
- **products** - Products with images (Cloudinary/Unsplash URLs)
- **product_images/colors/sizes** - Collection tables
- **orders** + **order_items** - Orders
- **payments** - Payment records
- **retouche_requests** - Alteration requests
- **contact_messages** - Contact form messages
- **loyalty_points** + **loyalty_transactions** - Loyalty system

### 🔧 Tech Stack
- **Frontend:** React 19 + Tailwind CSS + Shadcn/UI + Framer Motion
- **Backend:** Java 17 + Spring Boot 3.2 + Spring Data JPA
- **Database:** PostgreSQL 15
- **Image Storage:** Cloudinary (MOCKED with Unsplash fallback)
- **PDF:** iText 7
- **Proxy:** FastAPI (for supervisor compatibility)

### ⚠️ MOCKED Features
1. **Cloudinary** - Returns Unsplash images
2. **Payments (CIB/Edahabia)** - Always succeeds
3. **Google OAuth** - Mock login available via /api/auth/mock-login
4. **Google Maps** - Static map

### 📅 Implementation History
- **2026-02-13**: MVP complet avec Python/FastAPI + MongoDB
- **2026-02-13**: Ajout système de fidélité + Dashboard admin amélioré
- **2026-02-13**: **Migration complète vers Java/Spring Boot + PostgreSQL + JPA**
- **2026-02-13**: Correctifs images (Unsplash) et liens imbriqués ProductCard

### 🚀 Next Tasks (P1)
1. Remplacer les mocks Cloudinary par vraies clés API
2. Intégrer les vrais paiements CIB/Edahabia
3. Configurer OAuth réel avec Emergent

### 🔮 Future Tasks (P2)
- Ajouter le système d'avis clients
- Implémenter le multilingue (Arabe/Français/Anglais)
- Blog mode
- Marketplace multi-créateurs
- Abonnements VIP
- Système wishlist

### 🔑 Credentials de Test
- **Admin:** admin@kary.dz (créé automatiquement via /api/seed)
- **Mock Login:** POST /api/auth/mock-login

### ✅ Test Results (Feb 13, 2026)
- Backend: **100%** (20/20 tests passed)
- Frontend: **90%** (minor issues fixed)

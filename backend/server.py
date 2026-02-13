from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, WebSocket, WebSocketDisconnect, Request, Response
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import json
import httpx
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create directories for uploads and invoices
UPLOAD_DIR = ROOT_DIR / "uploads"
INVOICES_DIR = ROOT_DIR / "invoices"
UPLOAD_DIR.mkdir(exist_ok=True)
INVOICES_DIR.mkdir(exist_ok=True)

# Create the main app
app = FastAPI(title="KARY - Atelier de Couture")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== PYDANTIC MODELS ====================

class UserBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: EmailStr
    name: str
    picture: Optional[str] = None

class User(UserBase):
    user_id: str
    role: str = "cliente"
    phone: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    session_id: str
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Category(BaseModel):
    model_config = ConfigDict(extra="ignore")
    category_id: str = Field(default_factory=lambda: f"cat_{uuid.uuid4().hex[:12]}")
    name: str
    slug: str
    description: Optional[str] = None
    parent_id: Optional[str] = None
    image_url: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryCreate(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    parent_id: Optional[str] = None
    image_url: Optional[str] = None

class Size(BaseModel):
    model_config = ConfigDict(extra="ignore")
    size_id: str = Field(default_factory=lambda: f"size_{uuid.uuid4().hex[:12]}")
    name: str
    measurements: Optional[Dict[str, float]] = None
    is_custom: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SizeCreate(BaseModel):
    name: str
    measurements: Optional[Dict[str, float]] = None
    is_custom: bool = False

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product_id: str = Field(default_factory=lambda: f"prod_{uuid.uuid4().hex[:12]}")
    name: str
    description: str
    category_id: str
    price: float
    images: List[str] = []  # Up to 7 images
    colors: List[str] = []  # Available colors
    sizes_available: List[str] = []
    stock: int = 0
    status: str = "disponible"  # disponible, sur_commande, rupture
    is_custom: bool = False
    featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    description: str
    category_id: str
    price: float
    images: List[str] = []
    colors: List[str] = []
    sizes_available: List[str] = []
    stock: int = 0
    status: str = "disponible"
    is_custom: bool = False
    featured: bool = False

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[str] = None
    price: Optional[float] = None
    images: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    sizes_available: Optional[List[str]] = None
    stock: Optional[int] = None
    status: Optional[str] = None
    is_custom: Optional[bool] = None
    featured: Optional[bool] = None

# Loyalty System Models
class LoyaltyPoints(BaseModel):
    model_config = ConfigDict(extra="ignore")
    loyalty_id: str = Field(default_factory=lambda: f"loy_{uuid.uuid4().hex[:12]}")
    user_id: str
    points: int = 0
    tier: str = "bronze"  # bronze, silver, gold, platinum
    total_spent: float = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LoyaltyTransaction(BaseModel):
    model_config = ConfigDict(extra="ignore")
    transaction_id: str = Field(default_factory=lambda: f"ltx_{uuid.uuid4().hex[:12]}")
    user_id: str
    points: int
    type: str  # earn, redeem
    description: str
    order_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StockAlert(BaseModel):
    model_config = ConfigDict(extra="ignore")
    alert_id: str = Field(default_factory=lambda: f"alert_{uuid.uuid4().hex[:12]}")
    product_id: str
    threshold: int = 5
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CartItem(BaseModel):
    product_id: str
    quantity: int
    size: str
    price: float
    name: str
    image: Optional[str] = None

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    order_id: str = Field(default_factory=lambda: f"ord_{uuid.uuid4().hex[:12]}")
    user_id: str
    items: List[CartItem]
    total: float
    status: str = "en_attente"
    payment_status: str = "en_attente"
    payment_method: str = "paiement_livraison"
    shipping_address: Dict[str, str] = {}
    invoice_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    items: List[CartItem]
    total: float
    payment_method: str = "paiement_livraison"
    shipping_address: Dict[str, str] = {}

class Payment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    payment_id: str = Field(default_factory=lambda: f"pay_{uuid.uuid4().hex[:12]}")
    order_id: str
    method: str
    amount: float
    status: str = "en_attente"
    transaction_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RetoucheRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    request_id: str = Field(default_factory=lambda: f"ret_{uuid.uuid4().hex[:12]}")
    user_id: Optional[str] = None
    name: str
    phone: str
    email: EmailStr
    request_type: str
    garment_type: str
    description: str
    photos: List[str] = []
    status: str = "nouvelle"
    devis: Optional[float] = None
    devis_validated: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RetoucheRequestCreate(BaseModel):
    name: str
    phone: str
    email: EmailStr
    request_type: str
    garment_type: str
    description: str
    photos: List[str] = []

class ContactMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    message_id: str = Field(default_factory=lambda: f"msg_{uuid.uuid4().hex[:12]}")
    name: str
    email: EmailStr
    subject: Optional[str] = None
    message: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContactMessageCreate(BaseModel):
    name: str
    email: EmailStr
    subject: Optional[str] = None
    message: str

class BannerSettings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    banner_id: str = Field(default_factory=lambda: f"ban_{uuid.uuid4().hex[:12]}")
    title: str
    subtitle: Optional[str] = None
    image_url: str
    cta_text: Optional[str] = None
    cta_link: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Promotion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    promo_id: str = Field(default_factory=lambda: f"promo_{uuid.uuid4().hex[:12]}")
    code: str
    discount_percent: float
    valid_from: datetime
    valid_until: datetime
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PromotionCreate(BaseModel):
    code: str
    discount_percent: float
    valid_from: str
    valid_until: str

# ==================== WEBSOCKET MANAGER ====================

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

# ==================== AUTH HELPERS ====================

async def get_current_user(request: Request) -> Optional[User]:
    """Extract user from session token cookie or Authorization header"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        return None
    
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        return None
    
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        return None
    
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        return None
    
    return User(**user_doc)

async def require_auth(request: Request) -> User:
    """Require authentication"""
    user = await get_current_user(request)
    if not user:
        raise HTTPException(status_code=401, detail="Non authentifié")
    return user

async def require_admin(request: Request) -> User:
    """Require admin role"""
    user = await require_auth(request)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Accès refusé")
    return user

# ==================== PDF INVOICE GENERATION ====================

def generate_invoice_pdf(order: dict, user: dict) -> str:
    """Generate PDF invoice for an order"""
    invoice_filename = f"facture_{order['order_id']}.pdf"
    invoice_path = INVOICES_DIR / invoice_filename
    
    doc = SimpleDocTemplate(str(invoice_path), pagesize=A4)
    elements = []
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#4A0404'),
        spaceAfter=30
    )
    
    header_style = ParagraphStyle(
        'CustomHeader',
        parent=styles['Normal'],
        fontSize=12,
        textColor=colors.HexColor('#1A1A1A')
    )
    
    # Header
    elements.append(Paragraph("KARY - Atelier de Couture", title_style))
    elements.append(Paragraph("Algérie", header_style))
    elements.append(Spacer(1, 20))
    
    # Invoice info
    elements.append(Paragraph(f"<b>Facture N°:</b> {order['order_id']}", header_style))
    elements.append(Paragraph(f"<b>Date:</b> {datetime.now().strftime('%d/%m/%Y')}", header_style))
    elements.append(Paragraph(f"<b>Client:</b> {user.get('name', 'N/A')}", header_style))
    elements.append(Paragraph(f"<b>Email:</b> {user.get('email', 'N/A')}", header_style))
    elements.append(Spacer(1, 20))
    
    # Items table
    table_data = [["Article", "Taille", "Qté", "Prix Unit.", "Total"]]
    for item in order['items']:
        table_data.append([
            item['name'],
            item['size'],
            str(item['quantity']),
            f"{item['price']:.2f} DZD",
            f"{item['price'] * item['quantity']:.2f} DZD"
        ])
    
    # Add total row
    table_data.append(["", "", "", "Total:", f"{order['total']:.2f} DZD"])
    
    table = Table(table_data, colWidths=[6*cm, 2.5*cm, 1.5*cm, 3*cm, 3*cm])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4A0404')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 11),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -2), colors.HexColor('#FFFCF5')),
        ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor('#1A1A1A')),
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 10),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#D4AF37')),
        ('FONTNAME', (-2, -1), (-1, -1), 'Helvetica-Bold'),
    ]))
    
    elements.append(table)
    elements.append(Spacer(1, 30))
    
    # Footer
    elements.append(Paragraph("Merci pour votre confiance!", header_style))
    elements.append(Paragraph("KARY - L'élégance algérienne", header_style))
    
    doc.build(elements)
    return invoice_filename

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/session")
async def create_session(request: Request, response: Response):
    """Exchange session_id for session_token via Emergent Auth"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id requis")
    
    async with httpx.AsyncClient() as client_http:
        try:
            auth_response = await client_http.get(
                "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Session invalide")
            
            auth_data = auth_response.json()
        except httpx.RequestError:
            raise HTTPException(status_code=500, detail="Erreur d'authentification")
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    email = auth_data.get("email")
    name = auth_data.get("name")
    picture = auth_data.get("picture")
    session_token = auth_data.get("session_token")
    
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        await db.users.update_one(
            {"email": email},
            {"$set": {"name": name, "picture": picture}}
        )
    else:
        new_user = User(
            user_id=user_id,
            email=email,
            name=name,
            picture=picture,
            role="cliente"
        )
        user_doc = new_user.model_dump()
        user_doc["created_at"] = user_doc["created_at"].isoformat()
        await db.users.insert_one(user_doc)
    
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    session_doc = {
        "session_id": str(uuid.uuid4()),
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.user_sessions.insert_one(session_doc)
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user_doc

@api_router.get("/auth/me")
async def get_me(user: User = Depends(require_auth)):
    """Get current authenticated user"""
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout and clear session"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Déconnexion réussie"}

# ==================== CATEGORIES ROUTES ====================

@api_router.get("/categories", response_model=List[Category])
async def get_categories():
    """Get all categories"""
    categories = await db.categories.find({}, {"_id": 0}).to_list(100)
    return categories

@api_router.post("/categories", response_model=Category)
async def create_category(category: CategoryCreate, user: User = Depends(require_admin)):
    """Create a new category (admin only)"""
    cat = Category(**category.model_dump())
    doc = cat.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.categories.insert_one(doc)
    return cat

# ==================== SIZES ROUTES ====================

@api_router.get("/sizes", response_model=List[Size])
async def get_sizes():
    """Get all sizes"""
    sizes = await db.sizes.find({}, {"_id": 0}).to_list(100)
    return sizes

@api_router.post("/sizes", response_model=Size)
async def create_size(size: SizeCreate, user: User = Depends(require_admin)):
    """Create a new size (admin only)"""
    s = Size(**size.model_dump())
    doc = s.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.sizes.insert_one(doc)
    return s

# ==================== PRODUCTS ROUTES ====================

@api_router.get("/products", response_model=List[Product])
async def get_products(
    category: Optional[str] = None,
    status: Optional[str] = None,
    featured: Optional[bool] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None
):
    """Get products with optional filters"""
    query = {}
    if category:
        query["category_id"] = category
    if status:
        query["status"] = status
    if featured is not None:
        query["featured"] = featured
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        query.setdefault("price", {})["$lte"] = max_price
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    return products

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    """Get a single product"""
    product = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    return product

@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate, user: User = Depends(require_admin)):
    """Create a new product (admin only)"""
    prod = Product(**product.model_dump())
    doc = prod.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    doc["updated_at"] = doc["updated_at"].isoformat()
    await db.products.insert_one(doc)
    
    await manager.broadcast({
        "type": "new_product",
        "data": {"product_id": prod.product_id, "name": prod.name}
    })
    
    return prod

@api_router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product: ProductUpdate, user: User = Depends(require_admin)):
    """Update a product (admin only)"""
    update_data = {k: v for k, v in product.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.products.update_one(
        {"product_id": product_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    
    updated = await db.products.find_one({"product_id": product_id}, {"_id": 0})
    return updated

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, user: User = Depends(require_admin)):
    """Delete a product (admin only)"""
    result = await db.products.delete_one({"product_id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Produit non trouvé")
    return {"message": "Produit supprimé"}

# ==================== ORDERS ROUTES ====================

@api_router.get("/orders", response_model=List[Order])
async def get_orders(user: User = Depends(require_auth)):
    """Get user orders or all orders for admin"""
    if user.role == "admin":
        orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    else:
        orders = await db.orders.find({"user_id": user.user_id}, {"_id": 0}).to_list(100)
    return orders

@api_router.post("/orders", response_model=Order)
async def create_order(order: OrderCreate, user: User = Depends(require_auth)):
    """Create a new order"""
    ord = Order(user_id=user.user_id, **order.model_dump())
    doc = ord.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    doc["updated_at"] = doc["updated_at"].isoformat()
    
    # Generate invoice
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    invoice_filename = generate_invoice_pdf(doc, user_doc)
    doc["invoice_url"] = f"/api/invoices/{invoice_filename}"
    ord.invoice_url = doc["invoice_url"]
    
    await db.orders.insert_one(doc)
    
    # Update stock
    for item in order.items:
        await db.products.update_one(
            {"product_id": item.product_id},
            {"$inc": {"stock": -item.quantity}}
        )
    
    # Notify admin
    await manager.broadcast({
        "type": "new_order",
        "data": {"order_id": ord.order_id, "total": ord.total}
    })
    
    return ord

@api_router.put("/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, user: User = Depends(require_admin)):
    """Update order status (admin only)"""
    result = await db.orders.update_one(
        {"order_id": order_id},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    return {"message": "Statut mis à jour"}

# ==================== PAYMENT ROUTES (MOCKED) ====================

@api_router.post("/payments/process")
async def process_payment(order_id: str, method: str, user: User = Depends(require_auth)):
    """Process payment (MOCKED - simulates CIB/Edahabia)"""
    order = await db.orders.find_one({"order_id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    # MOCKED: Simulate payment processing
    payment = Payment(
        order_id=order_id,
        method=method,
        amount=order["total"],
        status="success",
        transaction_id=f"TXN_{uuid.uuid4().hex[:12]}"
    )
    
    doc = payment.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.payments.insert_one(doc)
    
    # Update order payment status
    await db.orders.update_one(
        {"order_id": order_id},
        {"$set": {"payment_status": "payé", "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"status": "success", "transaction_id": payment.transaction_id, "message": "Paiement simulé avec succès (MOCKED)"}

# ==================== RETOUCHE REQUESTS ROUTES ====================

@api_router.get("/retouche", response_model=List[RetoucheRequest])
async def get_retouche_requests(user: User = Depends(require_auth)):
    """Get retouche requests"""
    if user.role == "admin":
        requests = await db.retouche_requests.find({}, {"_id": 0}).to_list(1000)
    else:
        requests = await db.retouche_requests.find({"user_id": user.user_id}, {"_id": 0}).to_list(100)
    return requests

@api_router.post("/retouche", response_model=RetoucheRequest)
async def create_retouche_request(req: RetoucheRequestCreate, request: Request):
    """Create a retouche request"""
    user = await get_current_user(request)
    user_id = user.user_id if user else None
    
    retouche = RetoucheRequest(user_id=user_id, **req.model_dump())
    doc = retouche.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    doc["updated_at"] = doc["updated_at"].isoformat()
    await db.retouche_requests.insert_one(doc)
    
    await manager.broadcast({
        "type": "new_retouche",
        "data": {"request_id": retouche.request_id, "type": retouche.request_type}
    })
    
    return retouche

@api_router.put("/retouche/{request_id}/status")
async def update_retouche_status(request_id: str, status: str, devis: Optional[float] = None, user: User = Depends(require_admin)):
    """Update retouche request status (admin only)"""
    update_data = {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}
    if devis is not None:
        update_data["devis"] = devis
    
    result = await db.retouche_requests.update_one(
        {"request_id": request_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Demande non trouvée")
    return {"message": "Statut mis à jour"}

# ==================== CONTACT ROUTES ====================

@api_router.get("/contact", response_model=List[ContactMessage])
async def get_contact_messages(user: User = Depends(require_admin)):
    """Get all contact messages (admin only)"""
    messages = await db.contact_messages.find({}, {"_id": 0}).to_list(1000)
    return messages

@api_router.post("/contact", response_model=ContactMessage)
async def create_contact_message(msg: ContactMessageCreate):
    """Send a contact message"""
    contact = ContactMessage(**msg.model_dump())
    doc = contact.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.contact_messages.insert_one(doc)
    
    await manager.broadcast({
        "type": "new_message",
        "data": {"message_id": contact.message_id, "name": contact.name}
    })
    
    return contact

@api_router.put("/contact/{message_id}/read")
async def mark_message_read(message_id: str, user: User = Depends(require_admin)):
    """Mark message as read (admin only)"""
    result = await db.contact_messages.update_one(
        {"message_id": message_id},
        {"$set": {"is_read": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Message non trouvé")
    return {"message": "Message marqué comme lu"}

# ==================== LOYALTY SYSTEM ROUTES ====================

def calculate_tier(total_spent: float) -> str:
    """Calculate loyalty tier based on total spent"""
    if total_spent >= 500000:
        return "platinum"
    elif total_spent >= 200000:
        return "gold"
    elif total_spent >= 50000:
        return "silver"
    return "bronze"

def get_tier_multiplier(tier: str) -> float:
    """Get points multiplier based on tier"""
    multipliers = {
        "bronze": 1.0,
        "silver": 1.5,
        "gold": 2.0,
        "platinum": 3.0
    }
    return multipliers.get(tier, 1.0)

@api_router.get("/loyalty/me")
async def get_my_loyalty(user: User = Depends(require_auth)):
    """Get current user's loyalty points"""
    loyalty = await db.loyalty_points.find_one({"user_id": user.user_id}, {"_id": 0})
    if not loyalty:
        # Create loyalty record for new user
        loyalty = {
            "loyalty_id": f"loy_{uuid.uuid4().hex[:12]}",
            "user_id": user.user_id,
            "points": 0,
            "tier": "bronze",
            "total_spent": 0,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.loyalty_points.insert_one(loyalty)
    
    # Get recent transactions
    transactions = await db.loyalty_transactions.find(
        {"user_id": user.user_id}, 
        {"_id": 0}
    ).sort("created_at", -1).to_list(10)
    
    return {
        **loyalty,
        "recent_transactions": transactions,
        "next_tier": get_next_tier_info(loyalty.get("tier", "bronze"), loyalty.get("total_spent", 0))
    }

def get_next_tier_info(current_tier: str, total_spent: float) -> dict:
    """Get info about next tier"""
    tiers = {
        "bronze": {"next": "silver", "required": 50000},
        "silver": {"next": "gold", "required": 200000},
        "gold": {"next": "platinum", "required": 500000},
        "platinum": {"next": None, "required": None}
    }
    tier_info = tiers.get(current_tier, tiers["bronze"])
    if tier_info["next"]:
        return {
            "next_tier": tier_info["next"],
            "amount_needed": max(0, tier_info["required"] - total_spent),
            "progress_percent": min(100, (total_spent / tier_info["required"]) * 100)
        }
    return {"next_tier": None, "amount_needed": 0, "progress_percent": 100}

@api_router.post("/loyalty/earn")
async def earn_loyalty_points(order_id: str, user: User = Depends(require_auth)):
    """Earn loyalty points from an order"""
    order = await db.orders.find_one({"order_id": order_id, "user_id": user.user_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Commande non trouvée")
    
    # Check if points already earned for this order
    existing = await db.loyalty_transactions.find_one({"order_id": order_id, "type": "earn"})
    if existing:
        raise HTTPException(status_code=400, detail="Points déjà gagnés pour cette commande")
    
    # Get current loyalty status
    loyalty = await db.loyalty_points.find_one({"user_id": user.user_id}, {"_id": 0})
    current_tier = loyalty.get("tier", "bronze") if loyalty else "bronze"
    
    # Calculate points (1 point per 100 DZD spent, with tier multiplier)
    base_points = int(order["total"] / 100)
    multiplier = get_tier_multiplier(current_tier)
    points_earned = int(base_points * multiplier)
    
    # Update loyalty points
    new_total_spent = (loyalty.get("total_spent", 0) if loyalty else 0) + order["total"]
    new_tier = calculate_tier(new_total_spent)
    new_points = (loyalty.get("points", 0) if loyalty else 0) + points_earned
    
    await db.loyalty_points.update_one(
        {"user_id": user.user_id},
        {
            "$set": {
                "points": new_points,
                "tier": new_tier,
                "total_spent": new_total_spent,
                "updated_at": datetime.now(timezone.utc).isoformat()
            },
            "$setOnInsert": {
                "loyalty_id": f"loy_{uuid.uuid4().hex[:12]}",
                "user_id": user.user_id,
                "created_at": datetime.now(timezone.utc).isoformat()
            }
        },
        upsert=True
    )
    
    # Record transaction
    transaction = {
        "transaction_id": f"ltx_{uuid.uuid4().hex[:12]}",
        "user_id": user.user_id,
        "points": points_earned,
        "type": "earn",
        "description": f"Points gagnés sur commande {order_id}",
        "order_id": order_id,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.loyalty_transactions.insert_one(transaction)
    
    return {
        "points_earned": points_earned,
        "total_points": new_points,
        "tier": new_tier,
        "message": f"Vous avez gagné {points_earned} points!"
    }

@api_router.post("/loyalty/redeem")
async def redeem_loyalty_points(points_to_redeem: int, user: User = Depends(require_auth)):
    """Redeem loyalty points for discount"""
    loyalty = await db.loyalty_points.find_one({"user_id": user.user_id}, {"_id": 0})
    if not loyalty or loyalty.get("points", 0) < points_to_redeem:
        raise HTTPException(status_code=400, detail="Points insuffisants")
    
    # 100 points = 1000 DZD discount
    discount_amount = points_to_redeem * 10
    
    # Update points
    new_points = loyalty["points"] - points_to_redeem
    await db.loyalty_points.update_one(
        {"user_id": user.user_id},
        {"$set": {"points": new_points, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    # Record transaction
    transaction = {
        "transaction_id": f"ltx_{uuid.uuid4().hex[:12]}",
        "user_id": user.user_id,
        "points": -points_to_redeem,
        "type": "redeem",
        "description": f"Échange de {points_to_redeem} points contre {discount_amount} DZD",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.loyalty_transactions.insert_one(transaction)
    
    return {
        "points_redeemed": points_to_redeem,
        "discount_amount": discount_amount,
        "remaining_points": new_points,
        "message": f"Vous avez obtenu une réduction de {discount_amount} DZD!"
    }

@api_router.get("/loyalty/tiers")
async def get_loyalty_tiers():
    """Get loyalty tier information"""
    return {
        "tiers": [
            {"name": "bronze", "min_spent": 0, "multiplier": 1.0, "benefits": ["1 point par 100 DZD"]},
            {"name": "silver", "min_spent": 50000, "multiplier": 1.5, "benefits": ["1.5x points", "Livraison prioritaire"]},
            {"name": "gold", "min_spent": 200000, "multiplier": 2.0, "benefits": ["2x points", "Accès ventes privées", "Retouches gratuites"]},
            {"name": "platinum", "min_spent": 500000, "multiplier": 3.0, "benefits": ["3x points", "Service VIP", "Créations exclusives"]}
        ],
        "redemption_rate": "100 points = 1000 DZD"
    }

# ==================== UPLOAD ROUTES ====================

@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """Upload a file"""
    file_ext = Path(file.filename).suffix
    file_id = f"{uuid.uuid4().hex}{file_ext}"
    file_path = UPLOAD_DIR / file_id
    
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)
    
    return {"file_url": f"/api/uploads/{file_id}"}

@api_router.get("/uploads/{filename}")
async def get_upload(filename: str):
    """Get uploaded file"""
    file_path = UPLOAD_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Fichier non trouvé")
    return FileResponse(file_path)

@api_router.get("/invoices/{filename}")
async def get_invoice(filename: str):
    """Get invoice PDF"""
    file_path = INVOICES_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Facture non trouvée")
    return FileResponse(file_path, media_type="application/pdf")

# ==================== ADMIN STATS ROUTES ====================

@api_router.get("/admin/stats")
async def get_admin_stats(user: User = Depends(require_admin)):
    """Get admin dashboard statistics"""
    total_products = await db.products.count_documents({})
    total_orders = await db.orders.count_documents({})
    total_retouche = await db.retouche_requests.count_documents({})
    total_messages = await db.contact_messages.count_documents({})
    unread_messages = await db.contact_messages.count_documents({"is_read": False})
    
    # Monthly sales
    orders = await db.orders.find({"payment_status": "payé"}, {"_id": 0, "total": 1, "created_at": 1}).to_list(1000)
    total_revenue = sum(o["total"] for o in orders)
    
    # Low stock products
    low_stock = await db.products.find({"stock": {"$lte": 5}}, {"_id": 0}).to_list(100)
    
    # Recent orders
    recent_orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(5)
    
    # Pending retouche requests
    pending_retouche = await db.retouche_requests.count_documents({"status": "nouvelle"})
    
    return {
        "total_products": total_products,
        "total_orders": total_orders,
        "total_retouche": total_retouche,
        "total_messages": total_messages,
        "unread_messages": unread_messages,
        "total_revenue": total_revenue,
        "low_stock_products": low_stock,
        "recent_orders": recent_orders,
        "pending_retouche": pending_retouche
    }

# ==================== BANNER & PROMOTIONS ====================

@api_router.get("/banners")
async def get_banners():
    """Get active banners"""
    banners = await db.banners.find({"is_active": True}, {"_id": 0}).to_list(10)
    return banners

@api_router.post("/banners")
async def create_banner(banner: BannerSettings, user: User = Depends(require_admin)):
    """Create banner (admin only)"""
    doc = banner.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.banners.insert_one(doc)
    return banner

@api_router.get("/promotions")
async def get_promotions():
    """Get active promotions"""
    now = datetime.now(timezone.utc).isoformat()
    promotions = await db.promotions.find({
        "is_active": True,
        "valid_from": {"$lte": now},
        "valid_until": {"$gte": now}
    }, {"_id": 0}).to_list(10)
    return promotions

@api_router.post("/promotions")
async def create_promotion(promo: PromotionCreate, user: User = Depends(require_admin)):
    """Create promotion (admin only)"""
    promotion = Promotion(
        code=promo.code,
        discount_percent=promo.discount_percent,
        valid_from=datetime.fromisoformat(promo.valid_from),
        valid_until=datetime.fromisoformat(promo.valid_until)
    )
    doc = promotion.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    doc["valid_from"] = doc["valid_from"].isoformat()
    doc["valid_until"] = doc["valid_until"].isoformat()
    await db.promotions.insert_one(doc)
    return promotion

# ==================== WEBSOCKET ====================

@api_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket for real-time notifications"""
    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            # Echo back for ping/pong
            await websocket.send_json({"type": "pong", "data": data})
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_database():
    """Seed database with initial data"""
    # Check if already seeded
    existing = await db.categories.count_documents({})
    if existing > 0:
        return {"message": "Base de données déjà initialisée"}
    
    # Categories
    categories = [
        {"category_id": "cat_traditionnel", "name": "Traditionnel", "slug": "traditionnel", "description": "Tenues traditionnelles algériennes", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
        {"category_id": "cat_moderne", "name": "Moderne", "slug": "moderne", "description": "Créations modernes et contemporaines", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
        {"category_id": "cat_surmesure", "name": "Sur Mesure", "slug": "sur-mesure", "description": "Créations personnalisées", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.categories.insert_many(categories)
    
    # Sizes
    sizes = [
        {"size_id": "size_xs", "name": "XS", "measurements": {"tour_poitrine": 82, "tour_taille": 64, "tour_hanches": 88}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_s", "name": "S", "measurements": {"tour_poitrine": 86, "tour_taille": 68, "tour_hanches": 92}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_m", "name": "M", "measurements": {"tour_poitrine": 90, "tour_taille": 72, "tour_hanches": 96}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_l", "name": "L", "measurements": {"tour_poitrine": 96, "tour_taille": 78, "tour_hanches": 102}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_xl", "name": "XL", "measurements": {"tour_poitrine": 102, "tour_taille": 84, "tour_hanches": 108}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_36", "name": "36", "measurements": {"tour_poitrine": 84, "tour_taille": 66, "tour_hanches": 90}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_38", "name": "38", "measurements": {"tour_poitrine": 88, "tour_taille": 70, "tour_hanches": 94}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_40", "name": "40", "measurements": {"tour_poitrine": 92, "tour_taille": 74, "tour_hanches": 98}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_42", "name": "42", "measurements": {"tour_poitrine": 96, "tour_taille": 78, "tour_hanches": 102}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
        {"size_id": "size_44", "name": "44", "measurements": {"tour_poitrine": 100, "tour_taille": 82, "tour_hanches": 106}, "is_custom": False, "created_at": datetime.now(timezone.utc).isoformat()},
    ]
    await db.sizes.insert_many(sizes)
    
    # Products
    products = [
        {
            "product_id": "prod_karakou001",
            "name": "Karakou Algérois Royal",
            "description": "Karakou traditionnel algérois brodé à la main avec fils d'or. Velours de haute qualité, motifs floraux authentiques. Parfait pour les cérémonies et mariages.",
            "category_id": "cat_traditionnel",
            "price": 85000,
            "images": ["https://images.unsplash.com/photo-1642065379801-390b881d0b4c"],
            "sizes_available": ["size_s", "size_m", "size_l", "size_xl"],
            "stock": 5,
            "status": "disponible",
            "is_custom": False,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": "prod_caftan001",
            "name": "Caftan Doré Élégance",
            "description": "Caftan somptueux en satin duchesse, broderies dorées raffinées, coupe fluide et élégante. Une pièce majestueuse pour vos événements.",
            "category_id": "cat_traditionnel",
            "price": 120000,
            "images": ["https://images.unsplash.com/photo-1721807644923-df3186074d89"],
            "sizes_available": ["size_38", "size_40", "size_42", "size_44"],
            "stock": 3,
            "status": "disponible",
            "is_custom": False,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": "prod_robe001",
            "name": "Robe de Soirée Bordeaux",
            "description": "Robe de soirée moderne en crêpe satiné bordeaux, détails dorés subtils, coupe sirène épurée.",
            "category_id": "cat_moderne",
            "price": 45000,
            "images": ["https://images.unsplash.com/photo-1595777457583-95e059d581b8"],
            "sizes_available": ["size_s", "size_m", "size_l"],
            "stock": 8,
            "status": "disponible",
            "is_custom": False,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": "prod_ensemble001",
            "name": "Ensemble Tailleur Chic",
            "description": "Ensemble tailleur moderne beige doré, veste structurée et pantalon fluide. Parfait pour les occasions professionnelles et élégantes.",
            "category_id": "cat_moderne",
            "price": 38000,
            "images": ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35"],
            "sizes_available": ["size_36", "size_38", "size_40", "size_42"],
            "stock": 6,
            "status": "disponible",
            "is_custom": False,
            "featured": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "product_id": "prod_custom001",
            "name": "Création Sur Mesure Exclusive",
            "description": "Service de création sur mesure. Travail personnalisé selon vos envies et mensurations. Consultez-nous pour un devis.",
            "category_id": "cat_surmesure",
            "price": 0,
            "images": ["https://images.unsplash.com/photo-1720031995283-050b2e821488"],
            "sizes_available": [],
            "stock": 99,
            "status": "sur_commande",
            "is_custom": True,
            "featured": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        },
    ]
    await db.products.insert_many(products)
    
    # Create admin user
    admin_user = {
        "user_id": "user_admin001",
        "email": "admin@kary.dz",
        "name": "Admin KARY",
        "role": "admin",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_user)
    
    return {"message": "Base de données initialisée avec succès"}

# ==================== ROOT ROUTE ====================

@api_router.get("/")
async def root():
    return {"message": "Bienvenue sur l'API KARY - Atelier de Couture Algérien"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

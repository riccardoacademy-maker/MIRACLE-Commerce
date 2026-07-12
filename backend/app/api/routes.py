import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, EmailStr
from sqlmodel import Session, select
from app.core.security import verify_password, create_token
from app.models.domain import User, Store, Product, Order, PaymentSettings, ProductStatus
from app.repositories.database import get_session
from app.services.catalog import CatalogService

router = APIRouter()
UPLOAD_DIR = Path('data/uploads')

class Login(BaseModel):
    email: EmailStr
    password: str

class StoreCreate(BaseModel):
    name: str
    slug: str
    slogan: str = ''
    logo: str = 'MIRACLE'
    colors: str = 'black,gold'
    language: str = 'en'
    default_currency: str = 'EUR'
    email: EmailStr
    whatsapp: str
    iban: str
    account_name: str
    published: bool = True

class StorePatch(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    slogan: Optional[str] = None
    logo: Optional[str] = None
    colors: Optional[str] = None
    language: Optional[str] = None
    default_currency: Optional[str] = None
    email: Optional[EmailStr] = None
    whatsapp: Optional[str] = None
    iban: Optional[str] = None
    account_name: Optional[str] = None
    published: Optional[bool] = None

class ProductCreate(BaseModel):
    store_id: int
    title: str
    description: str
    category: str
    images: str = ''
    price: float
    cost: float
    supplier_link: str = ''
    supplier_name: str = ''
    variants: str = ''
    tags: str = ''
    status: ProductStatus = ProductStatus.active

class ProductPatch(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    images: Optional[str] = None
    price: Optional[float] = None
    cost: Optional[float] = None
    supplier_link: Optional[str] = None
    supplier_name: Optional[str] = None
    variants: Optional[str] = None
    tags: Optional[str] = None
    status: Optional[ProductStatus] = None

class OrderCreate(BaseModel):
    store_id: int
    customer_name: str
    email: EmailStr
    phone: str
    address: str
    products: str
    quantity: int
    total: float
    status: str = 'new'

def product_with_margin(data: ProductCreate) -> Product:
    return Product(**data.model_dump(), margin=round(data.price - data.cost, 2))

@router.post('/auth/login')
def login(data: Login, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == data.email)).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, 'Invalid credentials')
    return {'access_token': create_token(user.email), 'token_type': 'bearer'}

@router.post('/stores', response_model=Store)
def create_store(payload: StoreCreate, session: Session = Depends(get_session)):
    if session.exec(select(Store).where(Store.slug == payload.slug)).first():
        raise HTTPException(409, 'Slug already exists')
    return CatalogService(session).create_store(Store(**payload.model_dump()))

@router.get('/stores', response_model=list[Store])
def stores(session: Session = Depends(get_session)):
    return session.exec(select(Store).order_by(Store.id.desc())).all()

@router.get('/stores/{slug}', response_model=Store)
def get_store(slug: str, session: Session = Depends(get_session)):
    store = session.exec(select(Store).where(Store.slug == slug)).first()
    if not store:
        raise HTTPException(404, 'Store not found')
    return store

@router.patch('/stores/{store_id}', response_model=Store)
def update_store(store_id: int, payload: StorePatch, session: Session = Depends(get_session)):
    store = session.get(Store, store_id)
    if not store:
        raise HTTPException(404, 'Store not found')
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(store, key, value)
    session.add(store); session.commit(); session.refresh(store)
    return store

@router.delete('/stores/{store_id}')
def delete_store(store_id: int, session: Session = Depends(get_session)):
    store = session.get(Store, store_id)
    if not store:
        raise HTTPException(404, 'Store not found')
    session.delete(store); session.commit()
    return {'deleted': True}

@router.post('/products', response_model=Product)
def create_product(payload: ProductCreate, session: Session = Depends(get_session)):
    if not session.get(Store, payload.store_id):
        raise HTTPException(404, 'Store not found')
    return CatalogService(session).create_product(product_with_margin(payload))

@router.get('/stores/{store_id}/products', response_model=list[Product])
def products(store_id: int, public: bool = False, session: Session = Depends(get_session)):
    query = select(Product).where(Product.store_id == store_id)
    if public:
        query = query.where(Product.status == ProductStatus.active)
    return session.exec(query.order_by(Product.id.desc())).all()

@router.patch('/products/{product_id}', response_model=Product)
def update_product(product_id: int, payload: ProductPatch, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(404, 'Product not found')
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(product, key, value)
    product.margin = round(product.price - product.cost, 2)
    session.add(product); session.commit(); session.refresh(product)
    return product

@router.delete('/products/{product_id}')
def delete_product(product_id: int, session: Session = Depends(get_session)):
    product = session.get(Product, product_id)
    if not product:
        raise HTTPException(404, 'Product not found')
    session.delete(product); session.commit()
    return {'deleted': True}

@router.post('/orders', response_model=Order)
def order(payload: OrderCreate, session: Session = Depends(get_session)):
    if not session.get(Store, payload.store_id):
        raise HTTPException(404, 'Store not found')
    created = Order(**payload.model_dump(), created_at=datetime.now(timezone.utc).isoformat())
    session.add(created); session.commit(); session.refresh(created)
    return created

@router.get('/stores/{store_id}/orders', response_model=list[Order])
def orders(store_id: int, session: Session = Depends(get_session)):
    return session.exec(select(Order).where(Order.store_id == store_id).order_by(Order.id.desc())).all()

@router.post('/payments', response_model=PaymentSettings)
def payments(p: PaymentSettings, session: Session = Depends(get_session)):
    session.add(p); session.commit(); session.refresh(p)
    return p

@router.get('/stores/{store_id}/analytics')
def analytics(store_id: int, session: Session = Depends(get_session)):
    orders_for_store = session.exec(select(Order).where(Order.store_id == store_id)).all()
    products_for_store = session.exec(select(Product).where(Product.store_id == store_id)).all()
    revenue = round(sum(order.total for order in orders_for_store), 2)
    cost_by_title = {product.title: product.cost for product in products_for_store}
    profit = 0.0
    top_products: dict[str, int] = {}
    revenue_chart: dict[str, float] = {}
    for current_order in orders_for_store:
        month = current_order.created_at[:7]
        revenue_chart[month] = round(revenue_chart.get(month, 0) + current_order.total, 2)
        try:
            items = json.loads(current_order.products)
        except json.JSONDecodeError:
            items = []
        for item in items:
            title = str(item.get('title', ''))
            quantity = int(item.get('quantity', 0))
            top_products[title] = top_products.get(title, 0) + quantity
            profit += (float(item.get('price', 0)) - cost_by_title.get(title, 0)) * quantity
    return {'revenue': revenue, 'profit': round(profit, 2), 'orders': len(orders_for_store), 'products': len(products_for_store), 'top_products': top_products, 'revenue_chart': revenue_chart, 'visitors': None, 'conversion': None, 'tracking_message': 'Tracking visite non ancora configurato'}

@router.post('/uploads/images')
async def upload_image(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith('image/'):
        raise HTTPException(400, 'Only image uploads are allowed')
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = f"{datetime.now(timezone.utc).timestamp()}-{file.filename.replace('/', '-') }"
    destination = UPLOAD_DIR / safe_name
    destination.write_bytes(await file.read())
    return {'url': f'/uploads/{safe_name}'}

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlmodel import Session, select
from app.core.security import verify_password, create_token
from app.models.domain import User, Store, Product, Order, PaymentSettings
from app.repositories.database import get_session
from app.services.catalog import CatalogService
router=APIRouter()
class Login(BaseModel): email: EmailStr; password: str
@router.post('/auth/login')
def login(data: Login, session: Session=Depends(get_session)):
    user=session.exec(select(User).where(User.email==data.email)).first()
    if not user or not verify_password(data.password, user.password_hash): raise HTTPException(401,'Invalid credentials')
    return {'access_token': create_token(user.email), 'token_type':'bearer'}
@router.post('/stores', response_model=Store)
def create_store(store: Store, session: Session=Depends(get_session)): return CatalogService(session).create_store(store)
@router.get('/stores/{slug}', response_model=Store)
def get_store(slug: str, session: Session=Depends(get_session)):
    store=session.exec(select(Store).where(Store.slug==slug)).first()
    if not store: raise HTTPException(404,'Store not found')
    return store
@router.post('/products', response_model=Product)
def create_product(product: Product, session: Session=Depends(get_session)): return CatalogService(session).create_product(product)
@router.get('/stores/{store_id}/products')
def products(store_id:int, session: Session=Depends(get_session)): return CatalogService(session).list_products(store_id)
@router.post('/orders', response_model=Order)
def order(order: Order, session: Session=Depends(get_session)): session.add(order); session.commit(); session.refresh(order); return order
@router.get('/stores/{store_id}/orders')
def orders(store_id:int, session: Session=Depends(get_session)): return session.exec(select(Order).where(Order.store_id==store_id)).all()
@router.post('/payments', response_model=PaymentSettings)
def payments(p: PaymentSettings, session: Session=Depends(get_session)): session.add(p); session.commit(); session.refresh(p); return p
@router.get('/stores/{store_id}/analytics')
def analytics(store_id:int, session: Session=Depends(get_session)):
    os=session.exec(select(Order).where(Order.store_id==store_id)).all(); revenue=sum(o.total for o in os); return {'revenue':revenue,'profit':revenue*.32,'orders':len(os),'visitors':len(os)*18,'conversion':3.8,'top_products':{o.product: o.quantity for o in os}}

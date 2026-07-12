from sqlmodel import Session, select
from app.models.domain import Product, Store

class CatalogService:
    def __init__(self, session: Session):
        self.session = session

    def create_product(self, product: Product) -> Product:
        self.session.add(product); self.session.commit(); self.session.refresh(product)
        return product

    def list_products(self, store_id: int):
        return self.session.exec(select(Product).where(Product.store_id == store_id).order_by(Product.id.desc())).all()

    def create_store(self, store: Store) -> Store:
        self.session.add(store); self.session.commit(); self.session.refresh(store)
        return store

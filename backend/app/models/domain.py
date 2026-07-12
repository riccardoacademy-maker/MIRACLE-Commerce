from enum import Enum
from typing import Optional
from sqlmodel import Field, SQLModel
class ProductStatus(str, Enum): draft='draft'; active='active'; archived='archived'
class User(SQLModel, table=True): id: Optional[int]=Field(default=None, primary_key=True); email: str=Field(unique=True,index=True); password_hash: str; full_name: str='Owner'
class Store(SQLModel, table=True): id: Optional[int]=Field(default=None, primary_key=True); owner_id:int; slug:str=Field(unique=True,index=True); name:str; logo:str='MIRACLE'; colors:str='black,gold'; slogan:str='Premium commerce'; favicon:str=''; default_currency:str='EUR'; languages:str='en,it,es,fr,de'; published:bool=True
class Product(SQLModel, table=True): id: Optional[int]=Field(default=None, primary_key=True); store_id:int; title:str; description:str; category:str; images:str=''; price:float; cost:float; margin:float; supplier_link:str; supplier_name:str; variants:str=''; tags:str=''; status:ProductStatus=ProductStatus.active
class Order(SQLModel, table=True): id: Optional[int]=Field(default=None, primary_key=True); store_id:int; customer_name:str; email:str; phone:str; address:str; product:str; quantity:int; total:float; status:str='new'
class PaymentSettings(SQLModel, table=True): id: Optional[int]=Field(default=None, primary_key=True); store_id:int; iban:str; account_name:str; email:str; whatsapp:str

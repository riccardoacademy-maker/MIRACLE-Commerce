from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from app.core.config import settings
from app.repositories.database import create_db_and_tables
app=FastAPI(title='MIRACLE Commerce API', version='1.0.0')
app.add_middleware(CORSMiddleware, allow_origins=[o.strip() for o in settings.cors_origins.split(',')], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
@app.on_event('startup')
def startup(): create_db_and_tables()
@app.get('/health')
def health(): return {'status':'ok'}
app.include_router(router)

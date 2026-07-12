from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.routes import router
from app.core.config import settings
from app.repositories.database import create_db_and_tables

app = FastAPI(title='MIRACLE Commerce API', version='1.0.0')
app.add_middleware(CORSMiddleware, allow_origins=[origin.strip() for origin in settings.cors_origins.split(',')], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
Path('data/uploads').mkdir(parents=True, exist_ok=True)
app.mount('/uploads', StaticFiles(directory='data/uploads'), name='uploads')

@app.on_event('startup')
def startup():
    create_db_and_tables()

@app.get('/health')
def health():
    return {'status': 'ok'}

app.include_router(router)

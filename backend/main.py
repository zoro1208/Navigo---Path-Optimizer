
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

from app.routers.locations import router as locations_router
from app.routers.routes import router as routes_router

from app.services.osm_service import load_road_network


@asynccontextmanager
async def lifespan(app: FastAPI):

    print("Starting Navigo backend...")

    load_road_network()

    print("Navigo road network is ready!")

    yield

    print("Shutting down Navigo backend...")


app = FastAPI(
    title=settings.app_name,
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(locations_router)
app.include_router(routes_router)


@app.get("/")
def home():

    return {
        "message": "Welcome to Navigo",
        "status": "Backend is running"
    }

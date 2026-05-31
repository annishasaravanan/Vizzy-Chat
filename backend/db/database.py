import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:1234@localhost:5432/vizzy_chat")

logger = logging.getLogger("vizzy_chat_db")
logging.basicConfig(level=logging.INFO)

# Set up engine with PostgreSQL first, fallback to SQLite if connection fails
try:
    # If the URL is postgresql://, try connecting to it.
    if DATABASE_URL.startswith("postgresql"):
        logger.info(f"Attempting to connect to PostgreSQL database: {DATABASE_URL.split('@')[-1]}")
        # Create engine with a short timeout to fail fast if DB is down
        engine = create_engine(DATABASE_URL, connect_args={"connect_timeout": 3})
        # Try to connect to verify it's working
        with engine.connect() as connection:
            logger.info("Successfully connected to PostgreSQL database!")
    else:
        # If not postgresql, use the configured URL directly (e.g. sqlite)
        engine = create_engine(DATABASE_URL)
except Exception as e:
    logger.warning(f"Failed to connect to PostgreSQL: {e}")
    logger.warning("Falling back to local SQLite database: sqlite:///./vizzy_chat.db")
    # For SQLite, we set check_same_thread to False for multithreading
    engine = create_engine(
        "sqlite:///./vizzy_chat.db", 
        connect_args={"check_same_thread": False}
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

from backend.app.config.settings import settings
from backend.app.services.database.base import BaseDatabase

# Instantiate based on config
db_provider = settings.ACTIVE_DATABASE_PROVIDER

if db_provider == "firebase":
    from backend.app.services.database.firebase.connection import FirebaseProvider
    db: BaseDatabase = FirebaseProvider()
else:
    from backend.app.services.database.mongodb.connection import MongoDBProvider
    db: BaseDatabase = MongoDBProvider()

async def get_db() -> BaseDatabase:
    """Dependency helper to yield active database connection."""
    return db

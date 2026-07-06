from typing import List, Dict, Any, Optional
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from backend.app.services.database.base import BaseDatabase
from backend.app.config.settings import settings

class MongoDBProvider(BaseDatabase):
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None

    async def connect(self) -> None:
        self.client = AsyncIOMotorClient(settings.MONGODB_URI)
        self.db = self.client[settings.MONGODB_DB_NAME]
        print(f"MongoDB connected to database: {settings.MONGODB_DB_NAME}")

    async def disconnect(self) -> None:
        if self.client:
            self.client.close()
            print("MongoDB connection closed.")

    async def insert_one(self, collection: str, data: Dict[str, Any]) -> str:
        col = self.db[collection]
        result = await col.insert_one(data)
        return str(result.inserted_id)

    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        col = self.db[collection]
        if "_id" in query and isinstance(query["_id"], str):
            try:
                query["_id"] = ObjectId(query["_id"])
            except Exception:
                pass
        result = await col.find_one(query)
        if result:
            result["id"] = str(result.pop("_id"))
        return result

    async def find_many(self, collection: str, query: Dict[str, Any], limit: int = 100, skip: int = 0) -> List[Dict[str, Any]]:
        col = self.db[collection]
        cursor = col.find(query).skip(skip).limit(limit)
        results = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            results.append(doc)
        return results

    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        col = self.db[collection]
        if "_id" in query and isinstance(query["_id"], str):
            try:
                query["_id"] = ObjectId(query["_id"])
            except Exception:
                pass
        result = await col.update_one(query, {"$set": update})
        return result.modified_count > 0

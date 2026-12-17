from typing import Any, Dict, List, Optional, Sequence, Tuple
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import ASCENDING, DESCENDING, UpdateOne
from pymongo.errors import DuplicateKeyError, PyMongoError
from app.services.database.base import (
    BaseDatabase,
    DatabaseUnavailableError,
    DuplicateDocumentError,
)
from app.config.settings import settings

class MongoDBProvider(BaseDatabase):
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None
        self._connected = False

    @property
    def is_connected(self) -> bool:
        return self._connected

    async def connect(self) -> None:
        self.client = AsyncIOMotorClient(
            settings.MONGODB_URI,
            serverSelectionTimeoutMS=settings.MONGODB_SERVER_SELECTION_TIMEOUT_MS,
        )
        self.db = self.client[settings.MONGODB_DB_NAME]
        try:
            await self.client.admin.command("ping")
            await self._create_indexes()
        except PyMongoError as exc:
            self.client.close()
            self.client = None
            self.db = None
            self._connected = False
            raise DatabaseUnavailableError("Could not connect to MongoDB.") from exc
        self._connected = True

    async def disconnect(self) -> None:
        if self.client:
            self.client.close()
        self.client = None
        self.db = None
        self._connected = False

    async def ping(self) -> None:
        if self.client is None:
            raise DatabaseUnavailableError("MongoDB is not connected.")
        try:
            await self.client.admin.command("ping")
            self._connected = True
        except PyMongoError as exc:
            self._connected = False
            raise DatabaseUnavailableError("MongoDB health check failed.") from exc

    def _collection(self, collection: str):
        if self.db is None or not self._connected:
            raise DatabaseUnavailableError("MongoDB is not connected.")
        return self.db[collection]

    async def _create_indexes(self) -> None:
        await self.db["telemetry"].create_index(
            [("sensor_id", ASCENDING), ("timestamp", DESCENDING)],
            name="sensor_timestamp_desc",
        )
        await self.db["telemetry"].create_index(
            [("sensor_id", ASCENDING), ("request_id", ASCENDING)],
            unique=True,
            partialFilterExpression={"request_id": {"$type": "string"}},
            name="sensor_request_id_unique",
        )
        await self.db["synthetic_demo"].create_index(
            [("sourceRowId", ASCENDING)],
            unique=True,
            name="synthetic_source_row_unique",
        )
        await self.db["synthetic_demo"].create_index(
            [("sensor_id", ASCENDING), ("timestamp", DESCENDING)],
            name="synthetic_sensor_timestamp_desc",
        )
        await self.db["users"].create_index(
            [("email", ASCENDING)],
            unique=True,
            name="users_email_unique",
        )
        await self.db["revoked_tokens"].create_index(
            [("jti", ASCENDING)],
            unique=True,
            name="revoked_token_jti_unique",
        )
        await self.db["revoked_tokens"].create_index(
            [("expiresAt", ASCENDING)],
            expireAfterSeconds=0,
            name="revoked_token_expiry_ttl",
        )
        await self.db["predictions"].create_index(
            [("sensor_id", ASCENDING), ("createdAt", DESCENDING)],
            name="prediction_sensor_created_desc",
        )

    async def insert_one(self, collection: str, data: Dict[str, Any]) -> str:
        try:
            result = await self._collection(collection).insert_one(data)
            return str(result.inserted_id)
        except DuplicateKeyError as exc:
            raise DuplicateDocumentError(f"A {collection} document with the same unique key already exists.") from exc
        except PyMongoError as exc:
            self._connected = False
            raise DatabaseUnavailableError(f"MongoDB insert failed for {collection}.") from exc

    async def find_one(
        self,
        collection: str,
        query: Dict[str, Any],
        sort: Optional[Sequence[Tuple[str, int]]] = None,
    ) -> Optional[Dict[str, Any]]:
        col = self._collection(collection)
        if "_id" in query and isinstance(query["_id"], str):
            try:
                query["_id"] = ObjectId(query["_id"])
            except (InvalidId, TypeError):
                pass
        try:
            result = await col.find_one(query, sort=list(sort) if sort else None)
        except PyMongoError as exc:
            raise DatabaseUnavailableError(f"MongoDB query failed for {collection}.") from exc
        if result:
            result["id"] = str(result.pop("_id"))
        return result

    async def find_many(
        self,
        collection: str,
        query: Dict[str, Any],
        limit: int = 100,
        skip: int = 0,
        sort: Optional[Sequence[Tuple[str, int]]] = None,
    ) -> List[Dict[str, Any]]:
        col = self._collection(collection)
        cursor = col.find(query).skip(skip).limit(limit)
        if sort:
            cursor = cursor.sort(list(sort))
        results = []
        try:
            async for doc in cursor:
                doc["id"] = str(doc.pop("_id"))
                results.append(doc)
        except PyMongoError as exc:
            raise DatabaseUnavailableError(f"MongoDB query failed for {collection}.") from exc
        return results

    async def count_documents(self, collection: str, query: Dict[str, Any]) -> int:
        try:
            return await self._collection(collection).count_documents(query)
        except PyMongoError as exc:
            raise DatabaseUnavailableError(f"MongoDB count failed for {collection}.") from exc

    async def bulk_upsert(
        self,
        collection: str,
        documents: List[Dict[str, Any]],
        key: str,
    ) -> int:
        if not documents:
            return 0
        if any(key not in document for document in documents):
            raise ValueError(f"Every document must contain the upsert key {key!r}.")
        operations = [
            UpdateOne(
                {key: document[key]},
                {"$setOnInsert": document},
                upsert=True,
            )
            for document in documents
        ]
        try:
            result = await self._collection(collection).bulk_write(operations, ordered=False)
            return result.upserted_count + result.matched_count
        except PyMongoError as exc:
            raise DatabaseUnavailableError(f"MongoDB bulk upsert failed for {collection}.") from exc

    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        col = self._collection(collection)
        if "_id" in query and isinstance(query["_id"], str):
            try:
                query["_id"] = ObjectId(query["_id"])
            except (InvalidId, TypeError):
                pass
        try:
            result = await col.update_one(query, {"$set": update})
            return result.modified_count > 0
        except PyMongoError as exc:
            raise DatabaseUnavailableError(f"MongoDB update failed for {collection}.") from exc

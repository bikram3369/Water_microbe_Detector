import os
from typing import Any, Dict, List, Optional, Sequence, Tuple

import firebase_admin
from firebase_admin import credentials, firestore
from google.api_core.exceptions import GoogleAPIError

from app.config.settings import settings
from app.services.database.base import BaseDatabase, DatabaseUnavailableError


class FirebaseProvider(BaseDatabase):
    def __init__(self) -> None:
        self.db = None
        self._connected = False

    @property
    def is_connected(self) -> bool:
        return self._connected

    async def connect(self) -> None:
        if not firebase_admin._apps:
            cert_path = settings.FIREBASE_CREDENTIALS_PATH
            if cert_path and os.path.exists(cert_path):
                firebase_admin.initialize_app(credentials.Certificate(cert_path))
            else:
                firebase_admin.initialize_app()
        self.db = firestore.client()
        self._connected = True

    async def ping(self) -> None:
        if self.db is None:
            raise DatabaseUnavailableError("Firebase Firestore is not connected.")
        try:
            next(iter(self.db.collections()), None)
            self._connected = True
        except GoogleAPIError as exc:
            self._connected = False
            raise DatabaseUnavailableError("Firebase Firestore health check failed.") from exc

    async def disconnect(self) -> None:
        self._connected = False

    def _collection(self, collection: str):
        if self.db is None or not self._connected:
            raise DatabaseUnavailableError("Firebase Firestore is not connected.")
        return self.db.collection(collection)

    async def insert_one(self, collection: str, data: Dict[str, Any]) -> str:
        doc_ref = self._collection(collection).document()
        doc_ref.set(data)
        return doc_ref.id

    async def find_one(
        self,
        collection: str,
        query: Dict[str, Any],
        sort: Optional[Sequence[Tuple[str, int]]] = None,
    ) -> Optional[Dict[str, Any]]:
        collection_ref = self._collection(collection)
        if "id" in query:
            document = collection_ref.document(query["id"]).get()
            if document.exists:
                result = document.to_dict()
                result["id"] = document.id
                return result

        query_ref = collection_ref
        for key, value in query.items():
            query_ref = query_ref.where(key, "==", value)
        if sort:
            for key, direction in sort:
                order = firestore.Query.DESCENDING if direction < 0 else firestore.Query.ASCENDING
                query_ref = query_ref.order_by(key, direction=order)
        for document in query_ref.limit(1).get():
            result = document.to_dict()
            result["id"] = document.id
            return result
        return None

    async def find_many(
        self,
        collection: str,
        query: Dict[str, Any],
        limit: int = 100,
        skip: int = 0,
        sort: Optional[Sequence[Tuple[str, int]]] = None,
    ) -> List[Dict[str, Any]]:
        query_ref = self._collection(collection)
        for key, value in query.items():
            query_ref = query_ref.where(key, "==", value)
        if sort:
            for key, direction in sort:
                order = firestore.Query.DESCENDING if direction < 0 else firestore.Query.ASCENDING
                query_ref = query_ref.order_by(key, direction=order)
        documents = query_ref.offset(skip).limit(limit).get()
        results = []
        for document in documents:
            result = document.to_dict()
            result["id"] = document.id
            results.append(result)
        return results

    async def count_documents(self, collection: str, query: Dict[str, Any]) -> int:
        query_ref = self._collection(collection)
        for key, value in query.items():
            query_ref = query_ref.where(key, "==", value)
        return sum(1 for _ in query_ref.stream())

    async def bulk_upsert(
        self,
        collection: str,
        documents: List[Dict[str, Any]],
        key: str,
    ) -> int:
        batch = self.db.batch()
        batch_size = 0
        for document in documents:
            if key not in document:
                raise ValueError(f"Every document must contain the upsert key {key!r}.")
            reference = self._collection(collection).document(str(document[key]))
            batch.set(reference, document, merge=True)
            batch_size += 1
            if batch_size == 450:
                batch.commit()
                batch = self.db.batch()
                batch_size = 0
        if batch_size:
            batch.commit()
        return len(documents)

    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        collection_ref = self._collection(collection)
        if "id" in query:
            collection_ref.document(query["id"]).update(update)
            return True
        query_ref = collection_ref
        for key, value in query.items():
            query_ref = query_ref.where(key, "==", value)
        documents = list(query_ref.limit(1).get())
        if not documents:
            return False
        documents[0].reference.update(update)
        return True

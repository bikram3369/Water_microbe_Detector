import os
import firebase_admin
from firebase_admin import credentials, firestore
from typing import List, Dict, Any, Optional
from backend.app.services.database.base import BaseDatabase
from backend.app.config.settings import settings

class FirebaseProvider(BaseDatabase):
    def __init__(self):
        self.db = None

    async def connect(self) -> None:
        if not firebase_admin._apps:
            # Check if key file exists, else initialize with default project configurations
            cert_path = settings.FIREBASE_CREDENTIALS_PATH
            if cert_path and os.path.exists(cert_path):
                cred = credentials.Certificate(cert_path)
                firebase_admin.initialize_app(cred)
            else:
                # Fallback to local default initialization (relies on env variables)
                firebase_admin.initialize_app()
        self.db = firestore.client()
        print("Firebase Firestore connected successfully.")

    async def disconnect(self) -> None:
        # Firebase Admin connection pools don't require manual shutdown
        print("Firebase connection closed.")

    async def insert_one(self, collection: str, data: Dict[str, Any]) -> str:
        col_ref = self.db.collection(collection)
        # Create a new document with an auto-generated ID
        doc_ref = col_ref.document()
        doc_ref.set(data)
        return doc_ref.id

    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        # Simplify query logic for Firestore placeholder
        col_ref = self.db.collection(collection)
        if "id" in query:
            doc = col_ref.document(query["id"]).get()
            if doc.exists:
                res = doc.to_dict()
                res["id"] = doc.id
                return res
        
        # Generic query simulation
        query_ref = col_ref
        for key, val in query.items():
            query_ref = query_ref.where(key, "==", val)
        
        docs = query_ref.limit(1).get()
        for doc in docs:
            res = doc.to_dict()
            res["id"] = doc.id
            return res
        return None

    async def find_many(self, collection: str, query: Dict[str, Any], limit: int = 100, skip: int = 0) -> List[Dict[str, Any]]:
        col_ref = self.db.collection(collection)
        query_ref = col_ref
        for key, val in query.items():
            query_ref = query_ref.where(key, "==", val)
            
        docs = query_ref.limit(limit).get()
        results = []
        for doc in docs:
            res = doc.to_dict()
            res["id"] = doc.id
            results.append(res)
        return results

    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        col_ref = self.db.collection(collection)
        if "id" in query:
            doc_ref = col_ref.document(query["id"])
            doc_ref.update(update)
            return True
        return False

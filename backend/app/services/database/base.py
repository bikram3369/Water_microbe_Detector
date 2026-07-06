from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional

class BaseDatabase(ABC):
    @abstractmethod
    async def connect(self) -> None:
        """Initialize database connection pool."""
        pass

    @abstractmethod
    async def disconnect(self) -> None:
        """Close database connections."""
        pass

    @abstractmethod
    async def insert_one(self, collection: str, data: Dict[str, Any]) -> str:
        """Insert a single document, return its generated ID."""
        pass

    @abstractmethod
    async def find_one(self, collection: str, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Find a single document matching the query."""
        pass

    @abstractmethod
    async def find_many(self, collection: str, query: Dict[str, Any], limit: int = 100, skip: int = 0) -> List[Dict[str, Any]]:
        """Find multiple documents matching the query."""
        pass

    @abstractmethod
    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        """Update a single document matching the query."""
        pass

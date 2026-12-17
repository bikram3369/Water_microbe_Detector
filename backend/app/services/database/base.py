from abc import ABC, abstractmethod
from typing import Any, Dict, List, Optional, Sequence, Tuple


class DatabaseUnavailableError(RuntimeError):
    """Raised when a configured database cannot complete an operation."""


class DuplicateDocumentError(ValueError):
    """Raised when a write conflicts with a unique database constraint."""


class BaseDatabase(ABC):
    @property
    @abstractmethod
    def is_connected(self) -> bool:
        """Whether the provider has completed its connection check."""
        raise NotImplementedError

    @abstractmethod
    async def connect(self) -> None:
        """Initialize database connection pool."""
        pass

    @abstractmethod
    async def ping(self) -> None:
        """Verify that the database is reachable."""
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
    async def find_one(
        self,
        collection: str,
        query: Dict[str, Any],
        sort: Optional[Sequence[Tuple[str, int]]] = None,
    ) -> Optional[Dict[str, Any]]:
        """Find a single document matching the query."""
        pass

    @abstractmethod
    async def find_many(
        self,
        collection: str,
        query: Dict[str, Any],
        limit: int = 100,
        skip: int = 0,
        sort: Optional[Sequence[Tuple[str, int]]] = None,
    ) -> List[Dict[str, Any]]:
        """Find multiple documents matching the query."""
        pass

    @abstractmethod
    async def count_documents(self, collection: str, query: Dict[str, Any]) -> int:
        """Count documents matching the query."""
        pass

    @abstractmethod
    async def bulk_upsert(
        self,
        collection: str,
        documents: List[Dict[str, Any]],
        key: str,
    ) -> int:
        """Insert documents that do not already exist for the given unique key."""
        pass

    @abstractmethod
    async def update_one(self, collection: str, query: Dict[str, Any], update: Dict[str, Any]) -> bool:
        """Update a single document matching the query."""
        pass

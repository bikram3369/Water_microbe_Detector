# PathoWatch AI - Database Architecture

This directory houses SQL schemas, migrations, and database connection setups for supporting MongoDB and Firebase databases dynamically without locking the code to a single platform.

## Directory Structure

```
database/
├── README.md               # This file
│
├── firebase/               # Firestore collections definitions and emulator config
│
├── mongodb/                # MongoDB document schema configurations and index creation scripts
│
└── migrations/             # Relational schema migrations (e.g. Alembic for backend support if using PostgreSQL/SQLite)
```

## Abstracting Database Services

PathoWatch AI decouples the database engine by defining abstract base classes for data access repositories. The active provider is set via the `.env` variable:

```env
ACTIVE_DATABASE_PROVIDER=mongodb  # Or 'firebase'
```

At application start, the backend initializes the matching client (using Motor for MongoDB or Firebase Admin SDK for Firestore) and injects it into services.

# SchoolSyncPro Database Documentation

## Table of Contents
- [Database Schema](#database-schema)
- [Relationships](#relationships)
- [Migrations](#migrations)
- [Seeding](#seeding)
- [Backup & Recovery](#backup--recovery)
- [Performance](#performance)
- [Common Queries](#common-queries)

## Database Schema

### Students Table
```sql
CREATE TABLE Student (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cne TEXT NOT NULL UNIQUE,
  nomFr TEXT NOT NULL,
  prenomFr TEXT NOT NULL,
  cin TEXT,
  nomAr TEXT,
  prenomAr TEXT,
  dateNaissance TEXT,
  lieuNaissance TEXT,
  genre TEXT,
  filiere TEXT NOT NULL,
  anneeInscription TEXT NOT NULL,
  anneeEtude TEXT,
  telephone TEXT,
  email TEXT,
  adresse TEXT,
  pereNom TEXT,
  mereNom TEXT,
  telephoneParent TEXT,
  statut TEXT DEFAULT 'actif',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Users Table
```sql
CREATE TABLE User (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  lastLogin DATETIME,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Attestations Table
```sql
CREATE TABLE Attestation (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  studentId INTEGER NOT NULL,
  type TEXT NOT NULL, -- 'inscription' or 'scolarite'
  filePath TEXT NOT NULL,
  generatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (studentId) REFERENCES Student(id) ON DELETE CASCADE
);
```

## Relationships

- **Student** has many **Attestations** (One-to-Many)
  - A student can have multiple attestations
  - Attestations are deleted when a student is deleted (CASCADE)

## Migrations

### Creating a New Migration
```bash
npx prisma migrate dev --name your_migration_name
```

### Applying Migrations
```bash
npx prisma migrate deploy
```

### Resetting the Database
```bash
npx prisma migrate reset
```

## Seeding

### Running Seed Script
```bash
npx prisma db seed
```

### Sample Seed Data
```typescript
// prisma/seed.ts
async function main() {
  // Create sample student
  await prisma.student.create({
    data: {
      cne: 'E12345678',
      nomFr: 'Doe',
      prenomFr: 'John',
      filiere: 'Génie Informatique',
      anneeInscription: '2023',
      statut: 'actif'
    }
  });
}
```

## Backup & Recovery

### Creating a Backup
```bash
sqlite3 prisma/dev.db ".backup 'backup_$(date +%Y%m%d).db'"
```

### Restoring from Backup
```bash
cp backup_YYYYMMDD.db prisma/dev.db
```

## Performance

### Indexes
```sql
-- Add index for frequently queried fields
CREATE INDEX idx_student_cne ON Student(cne);
CREATE INDEX idx_student_filiere ON Student(filiere);
CREATE INDEX idx_student_annee ON Student(anneeInscription);
```

### Optimization Tips
1. Use transactions for bulk operations
2. Select only needed fields in queries
3. Use pagination for large datasets
4. Add appropriate indexes based on query patterns

## Common Queries

### Find Student by CNE
```typescript
const student = await prisma.student.findUnique({
  where: { cne: 'E12345678' }
});
```

### List Students by Filiere
```typescript
const students = await prisma.student.findMany({
  where: { 
    filiere: 'Génie Informatique',
    anneeInscription: '2023',
    statut: 'actif'
  },
  orderBy: { nomFr: 'asc' },
  take: 50,
  skip: 0
});
```

### Count Students by Status
```typescript
const counts = await prisma.student.groupBy({
  by: ['statut'],
  _count: true
});
```

### Get Student with Attestations
```typescript
const studentWithAttestations = await prisma.student.findUnique({
  where: { id: 1 },
  include: {
    attestations: true
  }
});
```

## Maintenance

### Database Size
```sql
-- Get database size
SELECT page_count * page_size as size_bytes 
FROM pragma_page_count(), pragma_page_size();
```

### Rebuilding Indexes
```sql
-- Rebuild all indexes
REINDEX;
```

### Vacuum (Defragment)
```sql
-- Reclaim unused space
VACUUM;
```

## Security

### Data Protection
- All sensitive data is hashed (passwords)
- Input validation on all database operations
- Prepared statements to prevent SQL injection
- Regular backups

### Access Control
- Role-based access control (RBAC)
- Least privilege principle for database users
- Audit logging for sensitive operations

# SchoolSyncPro Backend Documentation

## Table of Contents
- [Architecture Overview](#architecture-overview)
- [API Endpoints](#api-endpoints)
- [Data Models](#data-models)
- [Excel Import System](#excel-import-system)
- [Document Generation](#document-generation)
- [Authentication](#authentication)
- [Error Handling](#error-handling)
- [Development Setup](#development-setup)

## Architecture Overview

The backend is built with Node.js and Express, following a modular architecture with separate routes, controllers, and services. It uses SQLite as the database with Prisma ORM for database operations.

## API Endpoints

### Student Management
- `GET /api/students` - List all students with filters
- `POST /api/students` - Create a new student
- `GET /api/students/:id` - Get student by ID
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student
- `POST /api/students/exl` - Import students from Excel

### Document Generation
- `POST /api/attestations/generate` - Generate single attestation
- `POST /api/attestations/generate-batch` - Generate multiple attestations as ZIP
- `GET /api/attestations/templates` - List available templates

## Data Models

### Student
- `id`: Integer (Primary Key)
- `cne`: String (Unique)
- `nomFr`: String
- `prenomFr`: String
- `filiere`: String
- `anneeInscription`: String
- `statut`: String
- `cin`: String (Optional)
- `email`: String (Optional)
- `telephone`: String (Optional)

## Excel Import System

### Supported Formats
- Excel files (.xlsx, .xls)
- CSV files (.csv)

### Required Columns
- `CNE` (Student ID)
- `Nom Complet` (Full Name, will be split into last/first name)
- `Parcours` (Program/Track)
- `Année` (Academic Year)

### Import Process
1. Frontend uploads file as base64
2. Backend decodes and parses the file
3. Each row is validated and processed
4. New students are created, existing ones are updated
5. Results are returned with success/error counts

## Document Generation

### Supported Document Types
- Inscription (Registration) Certificates
- Scolarité (Scholarship) Certificates

### Output Formats
- PDF
- Word (DOCX)
- Batch download as ZIP

### Template System
- Uses docxtemplater for Word templates
- PDFs generated using PDFKit
- Templates stored in `server/templates/`

## Authentication
- JWT-based authentication
- Protected routes require valid token
- Token expiration: 24 hours

## Error Handling
- Standardized error responses
- Detailed validation errors
- Logging to console with timestamps
- Error codes:
  - 400: Bad Request
  - 401: Unauthorized
  - 404: Not Found
  - 500: Internal Server Error

## Development Setup

### Prerequisites
- Node.js 16+
- npm 8+
- SQLite3

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```
2. Set up environment variables (copy .env.example to .env)
3. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```
4. Start development server:
   ```bash
   npm run dev
   ```

### Testing
```bash
npm test
```

### Production Build
```bash
npm run build
npm start
```

## Deployment
- Uses PM2 for process management
- Environment-specific configurations
- Log rotation enabled

## Monitoring
- Console logging for development
- Error tracking (if configured)
- Performance monitoring (if configured)

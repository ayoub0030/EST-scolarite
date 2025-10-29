# Gestion de Scolarité - School Management System

A comprehensive full-stack web application for managing students at École Supérieure de Technologie (EST).

## Overview

This system replaces a manual Excel-based workflow with a modern web application that handles:
- Student data management (CRUD operations)
- Excel import/export functionality
- Student retirement tracking
- Official document generation (attestations)
- Advanced filtering and search capabilities

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for development and build
- Wouter for routing
- TanStack Query for data fetching
- Shadcn UI + Tailwind CSS for styling
- Material Design principles

**Backend:**
- Node.js with Express
- PostgreSQL database (Neon)
- Drizzle ORM
- Multer for file uploads
- XLSX (SheetJS) for Excel processing
- Docxtemplater for Word document generation

## Database Schema

### Etudiants Table
Stores all student information including:
- Personal info (names in French/Arabic, CIN, gender, birth details)
- Academic info (CNE, parcours/filière, année, iteration)
- Contact info (phone, email, address)
- Parent info (names, phone)
- Retirement tracking (isRetired, retraitDate, retraitMotif)

### AttestationHistorique Table
Tracks all generated attestations:
- Student reference
- Attestation type (inscription/scolarité)
- Generation date and user
- Download count

## Features

### 1. Student Management
- **List View**: Displays all active students with filtering by parcours, année, and text search
- **Detail View**: Shows complete student information with two-column layout
- **Edit**: Modal form for updating student details
- **Retire**: Mark students as retired with date and reason

### 2. Data Import/Export
- **Excel Import**: Bulk import students from Excel files (.xlsx, .xls)
- **Custom Export**: Select specific columns and apply filters for Excel export
- **Retired Students Export**: Export list of retired students

### 3. Attestation Generation
- **Individual**: Generate attestation d'inscription or de scolarité for one student
- **Batch**: Select multiple students and generate ZIP file of attestations
- **History Tracking**: View all previously generated attestations per student

### 4. Navigation
Top navigation bar with active page indicators:
- Étudiants (Students) - Main student listing
- Retraits - Retired students list
- Attestations - Batch generation interface
- Export - Custom export configuration

## API Endpoints

### Student Management
- `POST /api/students/import` - Upload and import Excel file
- `GET /api/students` - List students with optional filters (?parcours, ?annee, ?search)
- `GET /api/students/:id` - Get student details
- `GET /api/students/:id/attestations` - Get attestation history
- `PUT /api/students/:id` - Update student information
- `POST /api/students/:id/retire` - Mark student as retired
- `GET /api/retraits` - List all retired students
- `POST /api/retraits/export` - Export retired students to Excel

### Attestation Generation
- `POST /api/students/:id/generate-attestation` - Generate single attestation
- `POST /api/attestations/generate-batch` - Generate batch attestations (ZIP)

### Export
- `POST /api/export/excel` - Generate custom Excel export

## Project Structure

```
client/
  src/
    components/       # Reusable UI components
      Navigation.tsx
      ImportDialog.tsx
      EditStudentDialog.tsx
      RetireStudentDialog.tsx
    pages/           # Page components
      Students.tsx
      StudentDetail.tsx
      Retraits.tsx
      Attestations.tsx
      Export.tsx
    App.tsx          # Main app with routing

server/
  db.ts             # Database connection
  storage.ts        # Data access layer
  routes.ts         # API route handlers

shared/
  schema.ts         # Drizzle schemas and Zod validators
```

## Design System

Follows Material Design principles with:
- **Typography**: Roboto font family (400, 500, 700)
- **Spacing**: Consistent 4, 8, 16, 24px units
- **Components**: Cards, tables, forms, modals, badges
- **Colors**: Professional blue primary with gray accents
- **Layout**: Max-width containers, responsive grid system

## Development

The workflow "Start application" runs `npm run dev` which starts both:
- Express backend server
- Vite frontend dev server

Database changes:
- Update `shared/schema.ts`
- Run `npm run db:push` to sync to PostgreSQL

## Recent Changes

- 2025-01-29: Initial implementation with complete CRUD functionality
- Full database schema with Drizzle ORM
- All frontend pages and components with Material Design
- Complete API implementation for all features
- Excel import/export functionality
- Attestation generation system

import express, { type Express } from "express";
import { createServer, type Server } from "http";
import * as XLSX from "xlsx";
import Docxtemplater from "docxtemplater";
import PizZip from "pizzip";
import archiver from "archiver";
import { storage } from "./storage";
import { 
  insertEtudiantSchema, 
  updateEtudiantSchema,
  retireEtudiantSchema,
  generateAttestationSchema,
  batchAttestationSchema,
  exportExcelSchema,
  type InsertEtudiant
} from "@shared/schema";
import fs from "fs";
import path from "path";
import { registerImportRoutes } from "./import";
import { generateAttestationExcel, generateAttestationFilename } from "./attestation";
import { generateAttestationPDF, generateAttestationPDFFilename } from "./attestation-pdf";
import { generateAttestationDOCX, generateAttestationDOCXFilename } from "./attestation-docx";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Register the new Excel import endpoint
  registerImportRoutes(app);
  
  // ===== STUDENT MANAGEMENT =====
  
  // Helper function to extract student data from Excel row
  // Expected columns: CNE, Nom Complet, CIN, Parcours, Année, Statut
  function extractStudentFromRow(row: any): InsertEtudiant | null {
    try {
      // Helper to coerce values to strings
      const toString = (val: any): string => {
        if (val === undefined || val === null) return "";
        return String(val).trim();
      };

      // Extract CNE (required)
      const cne = toString(row.CNE || row.cne);
      if (!cne) {
        console.warn("Row skipped: missing CNE");
        return null;
      }

      // Extract "Nom Complet" and split into nomFr and prenomFr
      const fullName = toString(row["Nom Complet"] || row["Nom complet"] || row["NOM COMPLET"]);
      if (!fullName) {
        console.warn(`Row skipped (CNE: ${cne}): missing Nom Complet`);
        return null;
      }

      // Split full name: first word is last name, rest is first name
      const nameParts = fullName.split(/\s+/).filter(p => p.length > 0);
      if (nameParts.length === 0) {
        console.warn(`Row skipped (CNE: ${cne}): Nom Complet is empty after split`);
        return null;
      }

      const nomFr = nameParts[0];
      const prenomFr = nameParts.length > 1 ? nameParts.slice(1).join(" ") : " "; // Ensure prenomFr is not empty

      // Extract CIN (optional)
      const cin = toString(row.CIN || row.cin);

      // Extract Parcours (required)
      const parcours = toString(row.Parcours || row.parcours || row["Filière"] || row.filiere);
      if (!parcours) {
        console.warn(`Row skipped (CNE: ${cne}): missing Parcours`);
        return null;
      }

      // Extract Année (required)
      const annee = toString(row.Année || row.annee || row["Année d'étude"] || row["Niveau"]);
      if (!annee) {
        console.warn(`Row skipped (CNE: ${cne}): missing Année`);
        return null;
      }

      // Use current year for inscription year if not provided
      const anneeInscription = new Date().getFullYear().toString();

      // Extract Statut and check for retirement
      const statut = toString(row.Statut || row.statut);
      const isRetired = /retir/i.test(statut);

      // Build student object with only the provided columns
      const studentData: InsertEtudiant = {
        cne,
        nomFr,
        prenomFr,
        cin: cin || undefined,
        anneeInscription,
        parcours,
        annee,
        isRetired: isRetired || undefined,
        // Optional fields (not in Excel but required by schema)
        nomAr: undefined,
        prenomAr: undefined,
        genre: undefined,
        dateNaissance: undefined,
        lieuNaissance: undefined,
        iteration: undefined,
        serieBac: undefined,
        moyenneBac: undefined,
        moyenneNationale: undefined,
        moyenneRegionale: undefined,
        telephone: undefined,
        email: undefined,
        adresse: undefined,
        nomPere: undefined,
        nomMere: undefined,
        telephoneParent: undefined,
      };

      console.log(`Row extracted (CNE: ${cne}): nomFr="${nomFr}", prenomFr="${prenomFr}", parcours="${parcours}", annee="${annee}"`);
      return studentData;
    } catch (error) {
      console.error("Error extracting student data:", error);
      return null;
    }
  }

  // Old import routes removed - use the new /api/students/exl endpoint from import.ts instead

  // Get all students (active only by default) with filters
  app.get("/api/students", async (req, res) => {
    try {
      const { parcours, annee, search } = req.query;
      
      const students = await storage.getStudents({
        parcours: parcours as string,
        annee: annee as string,
        search: search as string,
        isRetired: false,
      });
      
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  // Get student by ID
  app.get("/api/students/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const student = await storage.getStudentById(id);
      
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(student);
    } catch (error) {
      console.error("Error fetching student:", error);
      res.status(500).json({ error: "Failed to fetch student" });
    }
  });

  // Get attestations for a student
  app.get("/api/students/:id/attestations", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const attestations = await storage.getAttestationsByStudent(id);
      res.json(attestations);
    } catch (error) {
      console.error("Error fetching attestations:", error);
      res.status(500).json({ error: "Failed to fetch attestations" });
    }
  });

  // Update student
  app.put("/api/students/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validated = updateEtudiantSchema.parse(req.body);
      
      const updated = await storage.updateStudent(id, validated);
      
      if (!updated) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(updated);
    } catch (error: any) {
      console.error("Error updating student:", error);
      res.status(400).json({ error: error.message || "Failed to update student" });
    }
  });

  // Retire student
  app.post("/api/students/:id/retire", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { retraitMotif } = retireEtudiantSchema.parse(req.body);
      
      const retired = await storage.retireStudent(id, retraitMotif);
      
      if (!retired) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.json(retired);
    } catch (error: any) {
      console.error("Error retiring student:", error);
      res.status(400).json({ error: error.message || "Failed to retire student" });
    }
  });

  // Get retired students
  app.get("/api/retraits", async (req, res) => {
    try {
      const students = await storage.getStudents({ isRetired: true });
      res.json(students);
    } catch (error) {
      console.error("Error fetching retired students:", error);
      res.status(500).json({ error: "Failed to fetch retired students" });
    }
  });

  // Export retired students to Excel
  app.post("/api/retraits/export", async (req, res) => {
    try {
      const students = await storage.getStudents({ isRetired: true });
      
      const data = students.map(s => ({
        CNE: s.cne,
        "Nom Complet": `${s.nomFr} ${s.prenomFr}`,
        "Filière": s.parcours,
        "Date de Retrait": s.retraitDate ? new Date(s.retraitDate).toLocaleDateString("fr-FR") : "",
        "Motif": s.retraitMotif || "",
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Étudiants Retirés");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=etudiants_retires.xlsx");
      res.send(buffer);
    } catch (error) {
      console.error("Error exporting retired students:", error);
      res.status(500).json({ error: "Failed to export" });
    }
  });

  // ===== ATTESTATION GENERATION =====

  // Generate attestation for single student
  app.post("/api/students/:id/generate-attestation", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = generateAttestationSchema.parse(req.body);
      
      const student = await storage.getStudentById(id);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      // Generate simple text content (in production, use proper DOCX template)
      const content = generateAttestationContent(student, type);
      
      // Save attestation record
      await storage.createAttestation({
        etudiantId: id,
        typeAttestation: type,
        generatedBy: "Administrateur",
        downloadCount: 1,
      });

      // Return as text file for now (in production, generate proper DOCX)
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename=attestation_${type}_${student.cne}.txt`);
      res.send(content);
    } catch (error: any) {
      console.error("Error generating attestation:", error);
      res.status(400).json({ error: error.message || "Failed to generate attestation" });
    }
  });

  // Generate batch attestations
  app.post("/api/attestations/generate-batch", async (req, res) => {
    try {
      const { studentIds, type, format = "pdf" } = req.body as { 
        studentIds: number[]; 
        type: "inscription" | "scolarité";
        format?: "pdf" | "docx";
      };
      
      const archive = archiver("zip", { zlib: { level: 9 } });
      
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename=attestations_${type}_${format}.zip`);
      
      archive.pipe(res);

      let generatedCount = 0;
      for (const studentId of studentIds) {
        const student = await storage.getStudentById(studentId);
        if (student) {
          let buffer: Buffer;
          let filename: string;
          
          if (format === "pdf") {
            // Generate PDF
            buffer = await generateAttestationPDF(student, type);
            filename = generateAttestationPDFFilename(student, type);
          } else if (format === "docx") {
            // Generate DOCX
            buffer = await generateAttestationDOCX(student, type);
            filename = generateAttestationDOCXFilename(student, type);
          } else {
            // Fallback to Excel
            buffer = generateAttestationExcel(student, type);
            filename = generateAttestationFilename(student, type);
          }
          
          archive.append(buffer, { name: filename });
          
          // Save attestation record
          await storage.createAttestation({
            etudiantId: studentId,
            typeAttestation: type,
            generatedBy: "Administrateur",
            downloadCount: 1,
          });
          generatedCount++;
        }
      }

      if (generatedCount === 0) {
        res.status(404).json({ error: "No valid students found for the provided IDs" });
        return;
      }

      await archive.finalize();
    } catch (error: any) {
      console.error("Error generating batch attestations:", error);
      res.status(400).json({ error: error.message || "Failed to generate attestations" });
    }
  });

  // ===== CUSTOM EXPORT =====

  app.post("/api/export/excel", async (req, res) => {
    try {
      const { filters, columns } = exportExcelSchema.parse(req.body);
      
      const students = await storage.getStudents({
        parcours: filters?.parcours,
        annee: filters?.annee,
        search: filters?.search,
        isRetired: false,
      });

      // Map students to selected columns
      const data = students.map(student => {
        const row: any = {};
        columns.forEach(col => {
          row[getColumnLabel(col)] = (student as any)[col] || "";
        });
        return row;
      });

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Étudiants");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=export_etudiants.xlsx");
      res.send(buffer);
    } catch (error: any) {
      console.error("Error exporting to Excel:", error);
      res.status(400).json({ error: error.message || "Failed to export" });
    }
  });

  // Generate attestation Excel file for a student
  app.post("/api/students/:id/attestation", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = req.body as { type: "inscription" | "scolarité" };

      // Validate type
      if (!type || !["inscription", "scolarité"].includes(type)) {
        return res.status(400).json({ error: "Invalid attestation type. Must be 'inscription' or 'scolarité'" });
      }

      // Get student
      const student = await storage.getStudentById(id);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      console.log(`📄 Generating ${type} attestation (Excel) for student: ${student.cne}`);

      // Generate Excel attestation
      const buffer = generateAttestationExcel(student, type);
      const filename = generateAttestationFilename(student, type);

      // Set response headers
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      
      console.log(`✓ Excel attestation generated: ${filename}`);
      res.send(buffer);
    } catch (error: any) {
      console.error("Error generating Excel attestation:", error);
      res.status(500).json({ error: error.message || "Failed to generate attestation" });
    }
  });

  // Generate attestation PDF file for a student
  app.post("/api/students/:id/attestation-pdf", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = req.body as { type: "inscription" | "scolarité" };

      // Validate type
      if (!type || !["inscription", "scolarité"].includes(type)) {
        return res.status(400).json({ error: "Invalid attestation type. Must be 'inscription' or 'scolarité'" });
      }

      // Get student
      const student = await storage.getStudentById(id);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      console.log(`📄 Generating ${type} attestation (PDF) for student: ${student.cne}`);

      // Generate PDF attestation
      const buffer = await generateAttestationPDF(student, type);
      const filename = generateAttestationPDFFilename(student, type);

      // Set response headers
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      
      console.log(`✓ PDF attestation generated: ${filename}`);
      res.send(buffer);
    } catch (error: any) {
      console.error("Error generating PDF attestation:", error);
      res.status(500).json({ error: error.message || "Failed to generate PDF attestation" });
    }
  });

  // Generate attestation Word file for a student
  app.post("/api/students/:id/attestation-docx", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = req.body as { type: "inscription" | "scolarité" };

      // Validate type
      if (!type || !["inscription", "scolarité"].includes(type)) {
        return res.status(400).json({ error: "Invalid attestation type. Must be 'inscription' or 'scolarité'" });
      }

      // Get student
      const student = await storage.getStudentById(id);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }

      console.log(`📄 Generating ${type} attestation (Word) for student: ${student.cne}`);

      // Generate DOCX attestation (async function)
      const buffer = await generateAttestationDOCX(student, type);
      const filename = generateAttestationDOCXFilename(student, type);

      // Set response headers
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      
      console.log(`✓ Word attestation generated: ${filename}`);
      res.send(buffer);
    } catch (error: any) {
      console.error("Error generating Word attestation:", error);
      res.status(500).json({ error: error.message || "Failed to generate Word attestation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to generate simple attestation content as plain text
// In production, this would use proper DOCX templates with docxtemplater
function generateAttestationContent(student: any, type: string): string {
  const title = type === "inscription" 
    ? "ATTESTATION D'INSCRIPTION" 
    : "ATTESTATION DE SCOLARITÉ";
  
  // Generate simple text content
  // This is a placeholder - in production, use proper DOCX template
  const content = `${title}

École Supérieure de Technologie (EST)

Le Directeur de l'École Supérieure de Technologie certifie que :

Nom et Prénom : ${student.nomFr} ${student.prenomFr}
CNE : ${student.cne}
CIN : ${student.cin || "N/A"}
Date de Naissance : ${student.dateNaissance || "N/A"}
Lieu de Naissance : ${student.lieuNaissance || "N/A"}

Est régulièrement inscrit(e) pour l'année universitaire ${student.anneeInscription}
Filière : ${student.parcours}
Niveau : ${student.annee}

Cette attestation est délivrée à l'intéressé(e) pour servir et valoir ce que de droit.

Fait à [Ville], le ${new Date().toLocaleDateString("fr-FR")}

Le Directeur
[Signature]
`;
  
  // Return as simple text file content
  // In production, generate proper DOCX using PizZip and Docxtemplater
  return content;
}

// Helper function to get column labels
function getColumnLabel(columnId: string): string {
  const labels: Record<string, string> = {
    cne: "CNE",
    nomFr: "Nom (FR)",
    prenomFr: "Prénom (FR)",
    nomAr: "Nom (AR)",
    prenomAr: "Prénom (AR)",
    cin: "CIN",
    genre: "Genre",
    dateNaissance: "Date de Naissance",
    lieuNaissance: "Lieu de Naissance",
    anneeInscription: "Année d'Inscription",
    parcours: "Parcours",
    annee: "Année",
    iteration: "Itération",
    serieBac: "Série Bac",
    moyenneBac: "Moyenne Bac",
    moyenneNationale: "Moyenne Nationale",
    moyenneRegionale: "Moyenne Régionale",
    telephone: "Téléphone",
    email: "Email",
    adresse: "Adresse",
    nomPere: "Nom du Père",
    nomMere: "Nom de la Mère",
    telephoneParent: "Téléphone Parent",
  };
  return labels[columnId] || columnId;
}

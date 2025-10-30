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

export async function registerRoutes(app: Express): Promise<Server> {
  
  // ===== STUDENT MANAGEMENT =====
  
  // Helper function to extract student data from Excel row
  function extractStudentFromRow(row: any): InsertEtudiant | null {
    try {
      // Helper to coerce values to strings
      const toString = (val: any): string => {
        if (val === undefined || val === null) return "";
        return String(val).trim();
      };

      // Extract CNE (required)
      const cne = toString(row.CNE || row.cne || row["CNE"] || row["Numéro CNE"]);
      if (!cne) return null; // Skip rows without CNE

      // Extract names - handle "Nom Complet" by splitting
      let nomFr = toString(row["Nom (FR)"] || row.nomFr || row["Nom FR"]);
      let prenomFr = toString(row["Prénom (FR)"] || row.prenomFr || row["Prénom FR"]);

      const fullName = toString(row["Nom Complet"] || row["Nom complet"] || row["NOM COMPLET"]);
      if (fullName && !nomFr) {
        const parts = fullName.split(/\s+/);
        nomFr = parts[0] || "";
        prenomFr = parts.slice(1).join(" ");
      }

      if (!nomFr) return null; // Skip rows without name

      // Extract academic info
      const parcours = toString(row.Parcours || row.parcours || row["Filière"] || row.filiere);
      const annee = toString(row.Année || row.annee || row["Année d'étude"] || row["Niveau"]);
      const anneeInscription = toString(
        row["Année d'Inscription"] || 
        row.anneeInscription || 
        row["Année Inscription"] ||
        new Date().getFullYear().toString()
      );

      // Extract optional fields
      const cin = toString(row.CIN || row.cin);
      const nomAr = toString(row["Nom (AR)"] || row.nomAr || row["Nom AR"]);
      const prenomAr = toString(row["Prénom (AR)"] || row.prenomAr || row["Prénom AR"]);
      const genre = toString(row.Genre || row.genre || row.Sexe);
      const dateNaissance = toString(row["Date de Naissance"] || row.dateNaissance || row["Date Naissance"]);
      const lieuNaissance = toString(row["Lieu de Naissance"] || row.lieuNaissance || row["Lieu Naissance"]);
      const iteration = toString(row.Itération || row.iteration || row.Iteration);
      const serieBac = toString(row["Série Bac"] || row.serieBac || row["Serie Bac"]);
      const moyenneBac = toString(row["Moyenne Bac"] || row.moyenneBac || row["Moyenne Bac"]);
      const moyenneNationale = toString(row["Moyenne Nationale"] || row.moyenneNationale);
      const moyenneRegionale = toString(row["Moyenne Régionale"] || row.moyenneRegionale);
      const telephone = toString(row.Téléphone || row.telephone || row.Tel);
      const email = toString(row.Email || row.email);
      const adresse = toString(row.Adresse || row.adresse);
      const nomPere = toString(row["Nom du Père"] || row.nomPere || row["Père"]);
      const nomMere = toString(row["Nom de la Mère"] || row.nomMere || row["Mère"]);
      const telephoneParent = toString(row["Téléphone Parent"] || row.telephoneParent);

      // Check for retirement status
      const statut = toString(row.Statut || row.statut);
      const isRetired = /retir/i.test(statut);

      // Build student object
      const studentData: InsertEtudiant = {
        cne,
        nomFr,
        prenomFr,
        nomAr: nomAr || undefined,
        prenomAr: prenomAr || undefined,
        cin: cin || undefined,
        genre: genre || undefined,
        dateNaissance: dateNaissance || undefined,
        lieuNaissance: lieuNaissance || undefined,
        anneeInscription,
        parcours,
        annee,
        iteration: iteration || undefined,
        serieBac: serieBac || undefined,
        moyenneBac: moyenneBac || undefined,
        moyenneNationale: moyenneNationale || undefined,
        moyenneRegionale: moyenneRegionale || undefined,
        telephone: telephone || undefined,
        email: email || undefined,
        adresse: adresse || undefined,
        nomPere: nomPere || undefined,
        nomMere: nomMere || undefined,
        telephoneParent: telephoneParent || undefined,
        isRetired: isRetired || undefined,
      };

      return studentData;
    } catch (error) {
      console.error("Error extracting student data:", error);
      return null;
    }
  }

  // Import students from Excel file
  app.post("/api/students/importjson", express.json({ limit: '50mb' }), async (req, res) => {
    try {
      console.log("Import request received");
      console.log("Request body keys:", Object.keys(req.body || {}));

      // Validate request body
      if (!req.body) {
        console.error("Empty request body");
        return res.status(400).json({ error: "Request body is empty" });
      }

      const { data: base64Data } = req.body as any;
      if (!base64Data) {
        console.error("Missing base64 data field");
        return res.status(400).json({ error: "Missing 'data' field in request body" });
      }

      // Decode base64 to buffer
      let buffer: Buffer;
      try {
        buffer = Buffer.from(base64Data, "base64");
        console.log(`Decoded buffer size: ${buffer.length} bytes`);
      } catch (error) {
        console.error("Base64 decode error:", error);
        return res.status(400).json({ error: "Invalid base64 encoding" });
      }

      if (buffer.length === 0) {
        return res.status(400).json({ error: "Buffer is empty" });
      }

      // Parse Excel file
      let workbook: XLSX.WorkBook;
      try {
        workbook = XLSX.read(buffer, { type: "buffer" });
        console.log(`Workbook sheets: ${workbook.SheetNames.join(", ")}`);
      } catch (error) {
        console.error("Excel parse error:", error);
        return res.status(400).json({ error: "Invalid Excel file format" });
      }

      if (workbook.SheetNames.length === 0) {
        return res.status(400).json({ error: "Excel file has no sheets" });
      }

      // Get first sheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) {
        return res.status(400).json({ error: "Could not read worksheet" });
      }

      // Convert sheet to JSON
      const rows = XLSX.utils.sheet_to_json(worksheet) as any[];
      console.log(`Found ${rows.length} rows in Excel file`);

      if (rows.length === 0) {
        return res.status(400).json({ error: "Excel file has no data rows" });
      }

      // Process each row
      let successCount = 0;
      let errorCount = 0;
      const errors: Array<{ row: number; reason: string }> = [];

      for (let i = 0; i < rows.length; i++) {
        const rowNumber = i + 2; // Excel rows start at 1, plus header
        try {
          const studentData = extractStudentFromRow(rows[i]);
          
          if (!studentData) {
            errorCount++;
            errors.push({ row: rowNumber, reason: "Missing required fields (CNE or Name)" });
            continue;
          }

          // Validate with schema
          const validation = insertEtudiantSchema.safeParse(studentData);
          if (!validation.success) {
            errorCount++;
            const errorMsg = validation.error.errors.map(e => `${e.path.join(".")}: ${e.message}`).join("; ");
            errors.push({ row: rowNumber, reason: errorMsg });
            console.warn(`Row ${rowNumber} validation failed:`, errorMsg);
            continue;
          }

          // Check for duplicate CNE
          const existing = await storage.getStudentByCNE(validation.data.cne);
          if (existing) {
            // Update existing student
            await storage.updateStudent(existing.id, validation.data);
            console.log(`Row ${rowNumber}: Updated existing student (CNE: ${validation.data.cne})`);
          } else {
            // Create new student
            await storage.createStudent(validation.data);
            console.log(`Row ${rowNumber}: Created new student (CNE: ${validation.data.cne})`);
          }

          successCount++;
        } catch (error) {
          errorCount++;
          const errorMsg = error instanceof Error ? error.message : "Unknown error";
          errors.push({ row: rowNumber, reason: errorMsg });
          console.error(`Row ${rowNumber} processing error:`, error);
        }
      }

      console.log(`Import complete: ${successCount} success, ${errorCount} errors`);

      // Return results
      return res.json({
        success: successCount,
        errors: errorCount,
        details: errors.length > 0 ? errors.slice(0, 10) : undefined, // Return first 10 errors
      });
    } catch (error) {
      console.error("Import endpoint error:", error);
      const message = error instanceof Error ? error.message : "Unknown error occurred";
      return res.status(500).json({ error: `Import failed: ${message}` });
    }
  });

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
      const { studentIds, type } = batchAttestationSchema.parse(req.body);
      
      const archive = archiver("zip", { zlib: { level: 9 } });
      
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename=attestations_${type}.zip`);
      
      archive.pipe(res);

      let generatedCount = 0;
      for (const studentId of studentIds) {
        const student = await storage.getStudentById(studentId);
        if (student) {
          const content = generateAttestationContent(student, type);
          // Return as txt for now (in production, generate proper DOCX)
          archive.append(Buffer.from(content), { 
            name: `attestation_${type}_${student.cne}.txt` 
          });
          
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

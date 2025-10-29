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
  
  // Import students from Excel (supports multipart or JSON base64)
  app.post("/api/students/import-json", express.json({ limit: '10mb' }), async (req, res) => {
    try {
      // If multipart was parsed by multer, use it; otherwise accept JSON base64 { filename, data }
      const files = (req as any).files as Express.Multer.File[] | undefined;
      let buffer: Buffer | undefined;

      if (files && files.length > 0) {
        buffer = files[0].buffer;
      } else if (req.headers["content-type"]?.includes("application/json")) {
        // Ensure body is available; if empty, try parsing rawBody
        let jsonBody: any = req.body;
        if (!jsonBody || Object.keys(jsonBody).length === 0) {
          try {
            const raw = (req as any).rawBody;
            if (raw && (typeof raw === 'string' || Buffer.isBuffer(raw))) {
              const text = Buffer.isBuffer(raw) ? raw.toString("utf8") : raw;
              jsonBody = JSON.parse(text || "{}");
            }
          } catch {
            // ignore, will fall through to error below
          }
        }

        if (jsonBody && jsonBody.data) {
          const base64 = jsonBody.data as string;
          try {
            buffer = Buffer.from(base64, "base64");
          } catch {
            return res.status(400).json({ error: "Invalid base64 data" });
          }
        }
      } else {
        return res.status(400).json({ error: "No file uploaded" });
      }

      if (!buffer || buffer.length === 0) {
        return res.status(400).json({ error: "No file data provided" });
      }

      const workbook = XLSX.read(buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const raw = XLSX.utils.sheet_to_json(worksheet);

      // Normalize keys: trim, collapse multiple spaces, keep original too
      const data = (raw as any[]).map((row) => {
        const normalized: Record<string, any> = {};
        for (const k of Object.keys(row)) {
          const norm = String(k).replace(/\s+/g, " ").trim();
          normalized[norm] = (row as any)[k];
        }
        return { ...row, ...normalized };
      });

  // Import students from Excel via explicit JSON endpoint
  app.post("/api/students/import-json", express.json({ limit: '20mb' }), async (req, res) => {
    try {
      if (!req.body || !(req.body as any).data) {
        return res.status(400).json({ error: "Missing JSON 'data' field" });
      }
      const base64 = (req.body as any).data as string;
      let buffer: Buffer;
      try {
        buffer = Buffer.from(base64, "base64");
      } catch {
        return res.status(400).json({ error: "Invalid base64 data" });
      }

      const workbook = XLSX.read(buffer, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const raw = XLSX.utils.sheet_to_json(worksheet);

      // Reuse same mapping logic as main route
      const data = (raw as any[]).map((row) => {
        const normalized: Record<string, any> = {};
        for (const k of Object.keys(row)) {
          const norm = String(k).replace(/\s+/g, " ").trim();
          normalized[norm] = (row as any)[k];
        }
        return { ...row, ...normalized };
      });

      let success = 0;
      let errors = 0;
      for (const row of data as any[]) {
        try {
          let nomFrFromFull: string | undefined = undefined;
          let prenomFrFromFull: string | undefined = undefined;
          const fullName: string | undefined = row["Nom Complet"] || row["Nom  Complet"] || row["Nom complet"] || row["NOM COMPLET"];
          if (typeof fullName === "string" && fullName.trim().length > 0) {
            const parts = fullName.trim().split(/\s+/);
            if (parts.length === 1) {
              nomFrFromFull = parts[0]?.trim();
              prenomFrFromFull = "";
            } else {
              nomFrFromFull = parts[0]?.trim();
              prenomFrFromFull = parts.slice(1).join(" ").trim();
            }
          }

          const coerceStr = (v: any): string => (v === undefined || v === null ? "" : String(v).trim());
          const cneStr = coerceStr(row.CNE ?? row.cne);
          const cinStr = coerceStr(row.CIN ?? row.cin);
          const parcoursStr = coerceStr(row.Parcours ?? row["Filière"] ?? row.parcours);
          const anneeStr = coerceStr(row["Année"] ?? row.annee);
          const anneeInscStr = coerceStr(row["Année d'Inscription"] ?? row.anneeInscription ?? row["Année"]);

          const studentData: InsertEtudiant = {
            cne: cneStr,
            nomFr: row["Nom (FR)"] || row.nomFr || nomFrFromFull || "",
            prenomFr: row["Prénom (FR)"] || row.prenomFr || prenomFrFromFull || "",
            nomAr: row["Nom (AR)"] || row.nomAr || undefined,
            prenomAr: row["Prénom (AR)"] || row.prenomAr || undefined,
            cin: cinStr || undefined,
            genre: row.Genre || row.genre || undefined,
            dateNaissance: row["Date de Naissance"] || row.dateNaissance || undefined,
            lieuNaissance: row["Lieu de Naissance"] || row.lieuNaissance || undefined,
            anneeInscription: anneeInscStr,
            parcours: parcoursStr,
            annee: anneeStr,
            iteration: row.Itération || row.iteration || undefined,
            serieBac: row["Série Bac"] || row.serieBac || undefined,
            moyenneBac: row["Moyenne Bac"] || row.moyenneBac || undefined,
            moyenneNationale: row["Moyenne Nationale"] || row.moyenneNationale || undefined,
            moyenneRegionale: row["Moyenne Régionale"] || row.moyenneRegionale || undefined,
            telephone: row.Téléphone || row.telephone || undefined,
            email: row.Email || row.email || undefined,
            adresse: row.Adresse || row.adresse || undefined,
            nomPere: row["Nom du Père"] || row.nomPere || undefined,
            nomMere: row["Nom de la Mère"] || row.nomMere || undefined,
            telephoneParent: row["Téléphone Parent"] || row.telephoneParent || undefined,
            isRetired: typeof row["Statut"] === "string" && /retir/i.test(row["Statut"]) ? true : undefined,
          };

          const parsed = insertEtudiantSchema.safeParse(studentData);
          if (!parsed.success) {
            errors++;
            continue;
          }

          await storage.createStudent(parsed.data);
          success++;
        } catch {
          errors++;
        }
      }

      return res.json({ success, errors });
    } catch (err) {
      return res.status(500).json({ error: (err as Error).message || "Failed to import" });
    }
  });

      let successCount = 0;
      let errorCount = 0;

      for (const row of data as any[]) {
        try {
          // Map Excel columns to database schema
          // Support "Nom Complet" by splitting into last + first names
          let nomFrFromFull = undefined as string | undefined;
          let prenomFrFromFull = undefined as string | undefined;
          const fullName: string | undefined = row["Nom Complet"] || row["Nom  Complet"] || row["Nom complet"] || row["NOM COMPLET"];
          if (typeof fullName === "string" && fullName.trim().length > 0) {
            const parts = fullName.trim().split(/\s+/);
            if (parts.length === 1) {
              nomFrFromFull = parts[0]?.trim();
              prenomFrFromFull = "";
            } else {
              // assume first token is last name, remainder is first name(s)
              nomFrFromFull = parts[0]?.trim();
              prenomFrFromFull = parts.slice(1).join(" ").trim();
            }
          }

          // Coercions from Excel (numbers/dates) to strings
          const coerceStr = (v: any): string => (v === undefined || v === null ? "" : String(v).trim());
          const cneStr = coerceStr(row.CNE ?? row.cne);
          const cinStr = coerceStr(row.CIN ?? row.cin);
          const parcoursStr = coerceStr(row.Parcours ?? row["Filière"] ?? row.parcours);
          const anneeStr = coerceStr(row["Année"] ?? row.annee);
          const anneeInscStr = coerceStr(row["Année d'Inscription"] ?? row.anneeInscription ?? row["Année"]);

          const studentData: InsertEtudiant = {
            cne: cneStr,
            nomFr: row["Nom (FR)"] || row.nomFr || nomFrFromFull || "",
            prenomFr: row["Prénom (FR)"] || row.prenomFr || prenomFrFromFull || "",
            nomAr: row["Nom (AR)"] || row.nomAr || undefined,
            prenomAr: row["Prénom (AR)"] || row.prenomAr || undefined,
            cin: cinStr || undefined,
            genre: row.Genre || row.genre || undefined,
            dateNaissance: row["Date de Naissance"] || row.dateNaissance || undefined,
            lieuNaissance: row["Lieu de Naissance"] || row.lieuNaissance || undefined,
            // Default inscription year to "Année" if specific column not provided
            anneeInscription: anneeInscStr,
            parcours: parcoursStr,
            annee: anneeStr,
            iteration: row.Itération || row.iteration || undefined,
            serieBac: row["Série Bac"] || row.serieBac || undefined,
            moyenneBac: row["Moyenne Bac"] || row.moyenneBac || undefined,
            moyenneNationale: row["Moyenne Nationale"] || row.moyenneNationale || undefined,
            moyenneRegionale: row["Moyenne Régionale"] || row.moyenneRegionale || undefined,
            telephone: row.Téléphone || row.telephone || undefined,
            email: row.Email || row.email || undefined,
            adresse: row.Adresse || row.adresse || undefined,
            nomPere: row["Nom du Père"] || row.nomPere || undefined,
            nomMere: row["Nom de la Mère"] || row.nomMere || undefined,
            telephoneParent: row["Téléphone Parent"] || row.telephoneParent || undefined,
            // Optional mapping: if Statut provided and indicates retrait, set flag
            isRetired: typeof row["Statut"] === "string" && /retir/i.test(row["Statut"]) ? true : undefined,
          };

          // Skip rows with empty CNE
          if (!studentData.cne || studentData.cne.trim() === "") {
            errorCount++;
            continue;
          }

          // Validate using schema
          const validated = insertEtudiantSchema.parse(studentData);
          
          // Check if student with CNE already exists
          const existing = await storage.getStudentByCNE(validated.cne);
          if (!existing) {
            await storage.createStudent(validated);
            successCount++;
          } else {
            // Update existing student
            await storage.updateStudent(existing.id, validated);
            successCount++;
          }
        } catch (error) {
          console.error("Error importing row:", error);
          errorCount++;
        }
      }

      // Return error if no students were imported
      if (successCount === 0 && errorCount > 0) {
        return res.status(400).json({ 
          error: "No students could be imported. Please check your Excel file format.",
          success: 0,
          errors: errorCount 
        });
      }

      res.json({ success: successCount, errors: errorCount });
    } catch (error) {
      console.error("Import error:", error);
      res.status(500).json({ error: "Failed to import students" });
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

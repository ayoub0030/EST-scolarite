import express, { type Express } from "express";
import { createServer, type Server } from "http";
import * as XLSX from "xlsx";
import { storage } from "./storage";
import { 
  updateInscritSchema,
  generateAttestationSchema,
  batchAttestationSchema,
  exportExcelSchema,
} from "@shared/schema";
import { registerImportRoutes } from "./import";
import { generateAttestationExcel, generateAttestationFilename } from "./attestation";
import { generateAttestationPDF, generateAttestationPDFFilename } from "./attestation-pdf";
import { generateAttestationDOCX, generateAttestationDOCXFilename } from "./attestation-docx";
import archiver from "archiver";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Register the Excel import endpoint
  registerImportRoutes(app);
  
  // ===== GESTION DES INSCRITS =====
  
  // Get all inscrits with filters
  app.get("/api/inscrits", async (req, res) => {
    try {
      const { parcours, niveau, annee, search } = req.query;
      
      const inscrits = await storage.getInscrits({
        parcours: parcours as string,
        niveau: niveau as string,
        annee: annee ? parseInt(annee as string) : undefined,
        search: search as string,
      });
      
      res.json(inscrits);
    } catch (error) {
      console.error("Error fetching inscrits:", error);
      res.status(500).json({ error: "Failed to fetch inscrits" });
    }
  });

  // Get inscrit by ID
  app.get("/api/inscrits/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const inscrit = await storage.getInscritById(id);
      
      if (!inscrit) {
        return res.status(404).json({ error: "Inscrit not found" });
      }
      
      res.json(inscrit);
    } catch (error) {
      console.error("Error fetching inscrit:", error);
      res.status(500).json({ error: "Failed to fetch inscrit" });
    }
  });

  // Get attestations for an inscrit
  app.get("/api/inscrits/:id/attestations", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const attestations = await storage.getAttestationsByInscrit(id);
      res.json(attestations);
    } catch (error) {
      console.error("Error fetching attestations:", error);
      res.status(500).json({ error: "Failed to fetch attestations" });
    }
  });

  // Update inscrit
  app.put("/api/inscrits/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validated = updateInscritSchema.parse(req.body);
      
      const updated = await storage.updateInscrit(id, validated);
      
      if (!updated) {
        return res.status(404).json({ error: "Inscrit not found" });
      }
      
      res.json(updated);
    } catch (error: any) {
      console.error("Error updating inscrit:", error);
      res.status(400).json({ error: error.message || "Failed to update inscrit" });
    }
  });

  // Delete inscrit
  app.delete("/api/inscrits/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteInscrit(id);
      res.json({ success: true });
    } catch (error: any) {
      console.error("Error deleting inscrit:", error);
      res.status(400).json({ error: error.message || "Failed to delete inscrit" });
    }
  });

  // Get statistics
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  // ===== GÉNÉRATION D'ATTESTATIONS =====

  // Generate attestation Excel for single inscrit
  app.post("/api/inscrits/:id/attestation", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = req.body as { type: "inscription" | "scolarité" };

      if (!type || !["inscription", "scolarité"].includes(type)) {
        return res.status(400).json({ error: "Invalid attestation type" });
      }

      const inscrit = await storage.getInscritById(id);
      if (!inscrit) {
        return res.status(404).json({ error: "Inscrit not found" });
      }

      console.log(`📄 Generating ${type} attestation (Excel) for inscrit: ${inscrit.code}`);

      const buffer = generateAttestationExcel(inscrit, type);
      const filename = generateAttestationFilename(inscrit, type);

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      
      await storage.createAttestation({
        inscritId: id,
        typeAttestation: type,
        generatedBy: "Administrateur",
        downloadCount: 1,
      });

      console.log(`✓ Excel attestation generated: ${filename}`);
      res.send(buffer);
    } catch (error: any) {
      console.error("Error generating Excel attestation:", error);
      res.status(500).json({ error: error.message || "Failed to generate attestation" });
    }
  });

  // Generate attestation PDF for single inscrit
  app.post("/api/inscrits/:id/attestation-pdf", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = req.body as { type: "inscription" | "scolarité" };

      if (!type || !["inscription", "scolarité"].includes(type)) {
        return res.status(400).json({ error: "Invalid attestation type" });
      }

      const inscrit = await storage.getInscritById(id);
      if (!inscrit) {
        return res.status(404).json({ error: "Inscrit not found" });
      }

      console.log(`📄 Generating ${type} attestation (PDF) for inscrit: ${inscrit.code}`);

      const buffer = await generateAttestationPDF(inscrit, type);
      const filename = generateAttestationPDFFilename(inscrit, type);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      
      await storage.createAttestation({
        inscritId: id,
        typeAttestation: type,
        generatedBy: "Administrateur",
        downloadCount: 1,
      });

      console.log(`✓ PDF attestation generated: ${filename}`);
      res.send(buffer);
    } catch (error: any) {
      console.error("Error generating PDF attestation:", error);
      res.status(500).json({ error: error.message || "Failed to generate PDF attestation" });
    }
  });

  // Generate attestation Word for single inscrit
  app.post("/api/inscrits/:id/attestation-docx", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { type } = req.body as { type: "inscription" | "scolarité" };

      if (!type || !["inscription", "scolarité"].includes(type)) {
        return res.status(400).json({ error: "Invalid attestation type" });
      }

      const inscrit = await storage.getInscritById(id);
      if (!inscrit) {
        return res.status(404).json({ error: "Inscrit not found" });
      }

      console.log(`📄 Generating ${type} attestation (Word) for inscrit: ${inscrit.code}`);

      const buffer = await generateAttestationDOCX(inscrit, type);
      const filename = generateAttestationDOCXFilename(inscrit, type);

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      
      await storage.createAttestation({
        inscritId: id,
        typeAttestation: type,
        generatedBy: "Administrateur",
        downloadCount: 1,
      });

      console.log(`✓ Word attestation generated: ${filename}`);
      res.send(buffer);
    } catch (error: any) {
      console.error("Error generating Word attestation:", error);
      res.status(500).json({ error: error.message || "Failed to generate Word attestation" });
    }
  });

  // Generate batch attestations
  app.post("/api/attestations/generate-batch", async (req, res) => {
    try {
      const { studentIds, type, format = "pdf" } = req.body as { 
        studentIds: number[]; 
        type: "inscription" | "scolarité";
        format?: "pdf" | "docx" | "excel";
      };
      
      const archive = archiver("zip", { zlib: { level: 9 } });
      
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename=attestations_${type}_${format}.zip`);
      
      archive.pipe(res);

      let generatedCount = 0;
      for (const studentId of studentIds) {
        const inscrit = await storage.getInscritById(studentId);
        if (inscrit) {
          let buffer: Buffer;
          let filename: string;
          
          if (format === "pdf") {
            buffer = await generateAttestationPDF(inscrit, type);
            filename = generateAttestationPDFFilename(inscrit, type);
          } else if (format === "docx") {
            buffer = await generateAttestationDOCX(inscrit, type);
            filename = generateAttestationDOCXFilename(inscrit, type);
          } else {
            buffer = generateAttestationExcel(inscrit, type);
            filename = generateAttestationFilename(inscrit, type);
          }
          
          archive.append(buffer, { name: filename });
          
          await storage.createAttestation({
            inscritId: studentId,
            typeAttestation: type,
            generatedBy: "Administrateur",
            downloadCount: 1,
          });
          generatedCount++;
        }
      }

      if (generatedCount === 0) {
        res.status(404).json({ error: "No valid students found" });
        return;
      }

      await archive.finalize();
    } catch (error: any) {
      console.error("Error generating batch attestations:", error);
      res.status(400).json({ error: error.message || "Failed to generate attestations" });
    }
  });

  // ===== EXPORT EXCEL =====

  app.post("/api/export/excel", async (req, res) => {
    try {
      const { filters, columns } = exportExcelSchema.parse(req.body);
      
      const inscrits = await storage.getInscrits({
        parcours: filters?.parcours,
        niveau: filters?.niveau,
        annee: filters?.annee,
        search: filters?.search,
      });

      const data = inscrits.map(inscrit => {
        const row: any = {};
        columns.forEach(col => {
          row[getColumnLabel(col)] = (inscrit as any)[col] || "";
        });
        return row;
      });

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Inscrits");
      
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=export_inscrits.xlsx");
      res.send(buffer);
    } catch (error: any) {
      console.error("Error exporting to Excel:", error);
      res.status(400).json({ error: error.message || "Failed to export" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function to get column labels
function getColumnLabel(columnId: string): string {
  const labels: Record<string, string> = {
    code: "Code",
    cin: "CIN",
    nomFr: "Nom (FR)",
    prenomFr: "Prénom (FR)",
    nomAr: "Nom (AR)",
    prenomAr: "Prénom (AR)",
    genre: "Genre",
    dateNaissance: "Date de Naissance",
    lieuNaissance: "Lieu de Naissance",
    serieBac: "Série Bac",
    annee: "Année Bac",
    typeBac: "Type Bac",
    region: "Région",
    province: "Province",
    commune: "Commune",
    telephone: "Téléphone",
    email: "Email",
    score: "Score",
    moyenneNationale: "Moyenne Nationale",
    moyenneRegionale: "Moyenne Régionale",
    parcours: "Parcours",
    parcoursAbr: "Parcours (Abrégé)",
    anneeUniversitaire: "Année Universitaire",
    niveau: "Niveau",
    statut: "Statut",
    anneeInscription: "Année d'Inscription",
  };
  return labels[columnId] || columnId;
}

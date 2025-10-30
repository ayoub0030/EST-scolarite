import express, { type Express, type Request, type Response } from "express";
import * as XLSX from "xlsx";
import { storage } from "./storage";
import { insertEtudiantSchema, type InsertEtudiant } from "@shared/schema";

/**
 * Extract student data from Excel row
 * Expected columns: CNE, Nom Complet, CIN, Parcours, Année, Statut
 */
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
      console.warn("❌ Row skipped: missing CNE");
      return null;
    }

    // Extract "Nom Complet" and split into nomFr and prenomFr
    const fullName = toString(row["Nom Complet"] || row["Nom complet"] || row["NOM COMPLET"]);
    if (!fullName) {
      console.warn(`❌ Row skipped (CNE: ${cne}): missing Nom Complet`);
      return null;
    }

    // Split full name: first word is last name, rest is first name
    const nameParts = fullName.split(/\s+/).filter(p => p.length > 0);
    if (nameParts.length === 0) {
      console.warn(`❌ Row skipped (CNE: ${cne}): Nom Complet is empty after split`);
      return null;
    }

    const nomFr = nameParts[0];
    const prenomFr = nameParts.length > 1 ? nameParts.slice(1).join(" ") : " ";

    // Extract CIN (optional)
    const cin = toString(row.CIN || row.cin);

    // Extract Parcours (required)
    const parcours = toString(row.Parcours || row.parcours || row["Filière"] || row.filiere);
    if (!parcours) {
      console.warn(`❌ Row skipped (CNE: ${cne}): missing Parcours`);
      return null;
    }

    // Extract Année (required)
    const annee = toString(row.Année || row.annee || row["Année d'étude"] || row["Niveau"]);
    if (!annee) {
      console.warn(`❌ Row skipped (CNE: ${cne}): missing Année`);
      return null;
    }

    // Use current year for inscription year
    const anneeInscription = new Date().getFullYear().toString();

    // Extract Statut and check for retirement
    const statut = toString(row.Statut || row.statut);
    const isRetired = /retir/i.test(statut);

    // Build student object
    const studentData: InsertEtudiant = {
      cne,
      nomFr,
      prenomFr,
      cin: cin || undefined,
      anneeInscription,
      parcours,
      annee,
      isRetired: isRetired || undefined,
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

    console.log(`✓ Row extracted (CNE: ${cne}): nomFr="${nomFr}", prenomFr="${prenomFr}"`);
    return studentData;
  } catch (error) {
    console.error("Error extracting student data:", error);
    return null;
  }
}

/**
 * Register Excel import endpoint
 */
export function registerImportRoutes(app: Express): void {
  app.post("/api/students/exl", express.json({ limit: '50mb' }), async (req: Request, res: Response) => {
    try {
      console.log("\n📥 ===== EXCEL IMPORT REQUEST RECEIVED =====");

      // Validate request body
      if (!req.body) {
        console.error("❌ Empty request body");
        return res.status(400).json({ error: "Request body is empty" });
      }

      const { data: base64Data } = req.body as any;
      if (!base64Data) {
        console.error("❌ Missing 'data' field in request body");
        return res.status(400).json({ error: "Missing 'data' field in request body" });
      }

      console.log(`📊 Base64 data received, length: ${base64Data.length} characters`);

      // Decode base64 to buffer
      let buffer: Buffer;
      try {
        buffer = Buffer.from(base64Data, "base64");
        console.log(`✓ Buffer decoded: ${buffer.length} bytes`);
      } catch (error) {
        console.error("❌ Base64 decode error:", error);
        return res.status(400).json({ error: "Invalid base64 encoding" });
      }

      if (buffer.length === 0) {
        console.error("❌ Buffer is empty");
        return res.status(400).json({ error: "Buffer is empty" });
      }

      // Parse Excel file
      let workbook: XLSX.WorkBook;
      try {
        workbook = XLSX.read(buffer, { type: "buffer" });
        console.log(`✓ Excel parsed, sheets: ${workbook.SheetNames.join(", ")}`);
      } catch (error) {
        console.error("❌ Excel parse error:", error);
        return res.status(400).json({ error: "Invalid Excel file format" });
      }

      if (workbook.SheetNames.length === 0) {
        console.error("❌ Excel file has no sheets");
        return res.status(400).json({ error: "Excel file has no sheets" });
      }

      // Get first sheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      if (!worksheet) {
        console.error("❌ Could not read worksheet");
        return res.status(400).json({ error: "Could not read worksheet" });
      }

      // Convert sheet to JSON
      const rows = XLSX.utils.sheet_to_json(worksheet) as any[];
      console.log(`✓ Found ${rows.length} data rows`);

      if (rows.length === 0) {
        console.error("❌ No data rows found");
        return res.status(400).json({ error: "Excel file has no data rows" });
      }

      // Show first row structure
      if (rows.length > 0) {
        console.log("📋 First row columns:", Object.keys(rows[0]));
      }

      // Process each row
      let successCount = 0;
      let errorCount = 0;
      const errors: Array<{ row: number; reason: string }> = [];

      console.log("\n🔄 Processing rows...");
      for (let i = 0; i < rows.length; i++) {
        const rowNumber = i + 2; // Excel rows start at 1, plus header
        try {
          const studentData = extractStudentFromRow(rows[i]);

          if (!studentData) {
            errorCount++;
            errors.push({ row: rowNumber, reason: "Missing required fields (CNE, Nom Complet, Parcours, or Année)" });
            continue;
          }

          // Validate with schema
          const validation = insertEtudiantSchema.safeParse(studentData);
          if (!validation.success) {
            errorCount++;
            const errorMsg = validation.error.errors.map(e => `${e.path.join(".")}: ${e.message}`).join("; ");
            errors.push({ row: rowNumber, reason: errorMsg });
            console.warn(`⚠️  Row ${rowNumber} validation failed: ${errorMsg}`);
            continue;
          }

          // Check for duplicate CNE
          const existing = await storage.getStudentByCNE(validation.data.cne);
          if (existing) {
            // Update existing student
            await storage.updateStudent(existing.id, validation.data);
            console.log(`✓ Row ${rowNumber}: Updated student (CNE: ${validation.data.cne})`);
          } else {
            // Create new student
            await storage.createStudent(validation.data);
            console.log(`✓ Row ${rowNumber}: Created student (CNE: ${validation.data.cne})`);
          }

          successCount++;
        } catch (error) {
          errorCount++;
          const errorMsg = error instanceof Error ? error.message : "Unknown error";
          errors.push({ row: rowNumber, reason: errorMsg });
          console.error(`❌ Row ${rowNumber} error: ${errorMsg}`);
        }
      }

      console.log(`\n📊 ===== IMPORT COMPLETE =====`);
      console.log(`✓ Success: ${successCount} students`);
      console.log(`❌ Errors: ${errorCount} rows`);

      // Return results
      return res.json({
        success: successCount,
        errors: errorCount,
        details: errors.length > 0 ? errors.slice(0, 10) : undefined,
      });
    } catch (error) {
      console.error("❌ Import endpoint error:", error);
      const message = error instanceof Error ? error.message : "Unknown error occurred";
      return res.status(500).json({ error: `Import failed: ${message}` });
    }
  });

  console.log("✓ Import endpoint registered: POST /api/students/exl");
}

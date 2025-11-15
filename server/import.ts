import express, { type Express, type Request, type Response } from "express";
import * as XLSX from "xlsx";
import { storage } from "./storage";
import { insertInscritSchema, type InsertInscrit } from "@shared/schema";

/**
 * Extract student data from Excel row
 * Expected columns from user's Excel file:
 * Code, NomFr, NomAr, PrenomFr, PrenomAr, Cin, Genre, DateNaissance, etc.
 */
function extractInscritFromRow(row: any): InsertInscrit | null {
  try {
    // Helper to coerce values to strings
    const toString = (val: any): string => {
      if (val === undefined || val === null || val === "") return "";
      return String(val).trim();
    };

    const toNumber = (val: any): number | undefined => {
      if (val === undefined || val === null || val === "") return undefined;
      const num = Number(val);
      return isNaN(num) ? undefined : num;
    };

    // Convert Excel date number to readable date
    const toDate = (val: any): string | undefined => {
      if (!val) return undefined;
      if (typeof val === "number") {
        const date = XLSX.SSF.parse_date_code(val);
        return `${date.d}/${date.m}/${date.y}`;
      }
      return toString(val);
    };

    // Extract Code (required)
    const code = toString(row.Code);
    if (!code) {
      console.warn("❌ Row skipped: missing Code");
      return null;
    }

    // Extract names (required)
    const nomFr = toString(row.NomFr);
    const prenomFr = toString(row.PrenomFr);
    
    if (!nomFr || !prenomFr) {
      console.warn(`❌ Row skipped (Code: ${code}): missing nom/prenom`);
      return null;
    }

    // Extract parcours (required)
    const parcours = toString(row.Parcours);
    if (!parcours) {
      console.warn(`❌ Row skipped (Code: ${code}): missing Parcours`);
      return null;
    }

    // Build inscrit object with all fields from Excel
    const inscritData: InsertInscrit = {
      code,
      nomFr,
      prenomFr,
      nomAr: toString(row.NomAr) || undefined,
      prenomAr: toString(row.PrenomAr) || undefined,
      cin: toString(row.Cin) || undefined,
      genre: toString(row.Genre) || undefined,
      dateNaissance: toDate(row.DateNaissance),
      lieuNaissance: toString(row.LieuNaissance) || undefined,
      serieBac: toString(row.serieBac) || undefined,
      annee: toNumber(row.Annee),
      typeBac: toString(row.TypeBac) || undefined,
      region: toString(row.Region) || undefined,
      province: toString(row.Province) || undefined,
      commune: toString(row.Commune) || undefined,
      telephone: toString(row.Telephone) || undefined,
      email: toString(row.Email) || undefined,
      score: toString(row.Score) || undefined,
      moyenneNationale: toString(row.MoyenneNationale) || undefined,
      moyenneRegionale: toString(row.MoyenneRegionale) || undefined,
      parcours,
      parcoursAbr: toString(row.Parcours_abr) || undefined,
      anneeUniversitaire: toString(row.AnneeUniversitaire) || undefined,
      niveau: toString(row.Niveau) || undefined,
      statut: toString(row.Statut) || undefined,
      anneeInscription: toNumber(row.Annee_Inscription),
    };

    console.log(`✓ Row extracted (Code: ${code}): ${nomFr} ${prenomFr}`);
    return inscritData;
  } catch (error) {
    console.error("Error extracting inscrit data:", error);
    return null;
  }
}

/**
 * Register Excel import endpoint
 */
export function registerImportRoutes(app: Express): void {
  app.post("/api/inscrits/exl", express.json({ limit: '50mb' }), async (req: Request, res: Response) => {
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
          const inscritData = extractInscritFromRow(rows[i]);

          if (!inscritData) {
            errorCount++;
            errors.push({ row: rowNumber, reason: "Missing required fields (Code, NomFr, PrenomFr, or Parcours)" });
            continue;
          }

          // Validate with schema
          const validation = insertInscritSchema.safeParse(inscritData);
          if (!validation.success) {
            errorCount++;
            const errorMsg = validation.error.errors.map(e => `${e.path.join(".")}: ${e.message}`).join("; ");
            errors.push({ row: rowNumber, reason: errorMsg });
            console.warn(`⚠️  Row ${rowNumber} validation failed: ${errorMsg}`);
            continue;
          }

          // Check for duplicate Code
          const existing = await storage.getInscritByCode(validation.data.code);
          if (existing) {
            // Update existing inscrit
            await storage.updateInscrit(existing.id, validation.data);
            console.log(`✓ Row ${rowNumber}: Updated inscrit (Code: ${validation.data.code})`);
          } else {
            // Create new inscrit
            await storage.createInscrit(validation.data);
            console.log(`✓ Row ${rowNumber}: Created inscrit (Code: ${validation.data.code})`);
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

  console.log("✓ Import endpoint registered: POST /api/inscrits/exl");
}

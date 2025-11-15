import * as XLSX from "xlsx";
import { type Inscrit } from "@shared/schema";

/**
 * Generate an Excel attestation file for a student with predefined schema
 */
export function generateAttestationExcel(student: Inscrit, type: "inscription" | "scolarité"): Buffer {
  // Create a new workbook
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.aoa_to_sheet([]);

  // Helper function to add rows
  let rowIndex = 0;
  const addRow = (data: any[]) => {
    worksheet["!data"] = worksheet["!data"] || [];
    if (!worksheet["!data"]) worksheet["!data"] = [];
    rowIndex++;
  };

  // Get current date in French format
  const today = new Date();
  const dateStr = today.toLocaleDateString("fr-FR", { year: "numeric", month: "long", day: "numeric" });

  // Build the attestation data
  const data: any[][] = [];

  // Title
  data.push(["ATTESTATION D'INSCRIPTION"]);
  data.push([""]);

  // Reference number
  const refNumber = `${today.getFullYear()}/CDL/${student.code}`;
  data.push([refNumber]);
  data.push([""]);

  // Header text
  data.push(["Le Directeur de l'École Supérieure de Technologie d'Agadir atteste que l'étudiant (e) :"]);
  data.push([""]);

  // Student information
  data.push(["Nom", ":", student.nomFr]);
  data.push(["Prénom", ":", student.prenomFr]);
  data.push(["CIN", ":", student.cin || "N/A"]);
  data.push(["Date de naissance", ":", student.dateNaissance || "N/A"]);
  data.push(["Lieu Naissance", ":", student.lieuNaissance || "N/A"]);
  data.push(["Code Étudiant", ":", student.code]);
  data.push(["Code d'Inscription", ":", `${today.getFullYear()}/CDL/${student.code}`]);
  data.push([""]);

  // Enrollment information
  const niveauLabel = student.niveau || "1ère Année";
  data.push([`Inscrit(e) en ${niveauLabel} à l'Ecole Supérieure de Technologie d'Agadir.`]);
  data.push([""]);

  // Academic year
  const academicYear = student.anneeUniversitaire || `${today.getFullYear()}-${today.getFullYear() + 1}`;
  data.push([`Année universitaire : ${academicYear}`]);
  data.push([""]);

  // Program
  data.push([`Filière : ${student.parcours || "N/A"}`]);
  data.push([""]);

  // Legal text
  data.push(["Cette attestation est délivrée à l'intéressé(e), sur sa demande, pour servir et valoir ce que le droit."]);
  data.push([""]);
  data.push([""]);

  // Date and signature
  data.push([`Agadir, le : ${dateStr}`]);
  data.push([""]);
  data.push(["Le Directeur"]);

  // Create worksheet from array of arrays
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Set column widths
  ws["!cols"] = [
    { wch: 35 }, // Column A
    { wch: 3 },  // Column B (separator)
    { wch: 50 }, // Column C
  ];

  // Set row heights for better formatting
  ws["!rows"] = data.map((_, idx) => {
    if (idx === 0) return { hpt: 24 }; // Title row
    if (idx === 4) return { hpt: 18 }; // Header text
    return { hpt: 15 };
  });

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, ws, "Attestation");

  // Generate buffer
  const buffer = XLSX.write(workbook, { bookType: "xlsx", type: "buffer" });

  return buffer;
}

/**
 * Generate filename for attestation
 */
export function generateAttestationFilename(
  student: Inscrit,
  type: "inscription" | "scolarité"
): string {
  const typeLabel = type === "inscription" ? "Inscription" : "Scolarité";
  const timestamp = new Date().toISOString().split("T")[0];
  return `Attestation_${typeLabel}_${student.code}_${student.nomFr}_${timestamp}.xlsx`;
}

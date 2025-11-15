import PDFDocument from "pdfkit";
import { type Inscrit } from "@shared/schema";

/**
 * Generate a PDF attestation file for a student with predefined schema
 */
export function generateAttestationPDF(student: Inscrit, type: "inscription" | "scolarité"): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margin: 50,
      });

      const chunks: Buffer[] = [];

      doc.on("data", (chunk: Buffer) => {
        chunks.push(chunk);
      });

      doc.on("end", () => {
        resolve(Buffer.concat(chunks));
      });

      doc.on("error", reject);

      // Get current date in French format
      const today = new Date();
      const dateStr = today.toLocaleDateString("fr-FR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // Title
      doc.fontSize(16).font("Helvetica-Bold").text("ATTESTATION D'INSCRIPTION", { align: "center" });
      doc.moveDown(0.5);

      // Reference number
      const refNumber = `${today.getFullYear()}/CDL/${student.code}`;
      doc.fontSize(12).font("Helvetica").text(refNumber, { align: "center" });
      doc.moveDown(1);

      // Header text
      doc.fontSize(11).font("Helvetica").text(
        "Le Directeur de l'École Supérieure de Technologie d'Agadir atteste que l'étudiant (e) :",
        { align: "left" }
      );
      doc.moveDown(0.8);

      // Student information - formatted with labels and values
      const infoRows = [
        ["Nom", student.nomFr],
        ["Prénom", student.prenomFr],
        ["CNIE", student.code],
        ["Date de naissance", student.dateNaissance || "N/A"],
        ["Lieu Naissance", student.lieuNaissance || "N/A"],
        ["Code National de l'Étudiant", student.code],
        ["Code d'Inscription", refNumber],
      ];

      doc.fontSize(11).font("Helvetica");
      infoRows.forEach(([label, value]) => {
        doc.text(`${label}`, 50, undefined, { width: 150, continued: true });
        doc.text(`: ${value}`, { align: "left" });
        doc.moveDown(0.4);
      });

      doc.moveDown(0.5);

      // Enrollment information
      const anneeLabel = student.niveau || "1ère Année";
      doc.fontSize(11).font("Helvetica").text(
        `Inscrit(e) en ${anneeLabel} à l'Ecole Supérieure de Technologie d'Agadir.`,
        { align: "left" }
      );
      doc.moveDown(0.5);

      // Academic year
      const currentYear = today.getFullYear();
      const academicYear = `${currentYear}-${currentYear + 1}`;
      doc.text(`Année universitaire : ${academicYear}`, { align: "left" });
      doc.moveDown(0.5);

      // Program
      doc.text(`Filière : ${student.parcours || "N/A"}`, { align: "left" });
      doc.moveDown(1);

      // Legal text
      doc.fontSize(11).font("Helvetica").text(
        "Cette attestation est délivrée à l'intéressé(e), sur sa demande, pour servir et valoir ce que le droit.",
        { align: "left", width: 500 }
      );
      doc.moveDown(2);

      // Date and signature
      doc.fontSize(11).font("Helvetica").text(`Agadir, le : ${dateStr}`, { align: "center" });
      doc.moveDown(2);
      doc.text("Le Directeur", { align: "center" });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate filename for PDF attestation
 */
export function generateAttestationPDFFilename(
  student: Inscrit,
  type: "inscription" | "scolarité"
): string {
  const typeLabel = type === "inscription" ? "Inscription" : "Scolarité";
  const timestamp = new Date().toISOString().split("T")[0];
  return `Attestation_${typeLabel}_${student.code}_${student.nomFr}_${timestamp}.pdf`;
}

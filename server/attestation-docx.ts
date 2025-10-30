import { type Etudiant } from "@shared/schema";

/**
 * Generate a simple DOCX attestation file for a student
 * Uses a basic XML structure to create a Word document
 */
export function generateAttestationDOCX(student: Etudiant, type: "inscription" | "scolarité"): Buffer {
  // Get current date in French format
  const today = new Date();
  const dateStr = today.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const refNumber = `${today.getFullYear()}/CDL/${student.cne}`;
  const currentYear = today.getFullYear();
  const academicYear = `${currentYear}-${currentYear + 1}`;
  const anneeLabel = student.annee || "1ère Année";

  // Create Word document XML content
  const docContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:b/>
          <w:sz w:val="32"/>
        </w:rPr>
        <w:t>ATTESTATION D'INSCRIPTION</w:t>
      </w:r>
    </w:p>
    
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>${refNumber}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Le Directeur de l'École Supérieure de Technologie d'Agadir atteste que l'étudiant (e) :</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Nom</w:t>
      </w:r>
      <w:r>
        <w:t>                    : ${student.nomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Prénom</w:t>
      </w:r>
      <w:r>
        <w:t>                : ${student.prenomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>CNIE</w:t>
      </w:r>
      <w:r>
        <w:t>                    : ${student.cne}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Date de naissance</w:t>
      </w:r>
      <w:r>
        <w:t>        : ${student.dateNaissance || "N/A"}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Lieu Naissance</w:t>
      </w:r>
      <w:r>
        <w:t>            : ${student.lieuNaissance || "N/A"}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Code National de l'Étudiant : ${student.cne}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Code d'Inscription        :${refNumber}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Inscrit(e) en ${anneeLabel} à l'Ecole Supérieure de Technologie d'Agadir.</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Année universitaire : ${academicYear}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Filière : ${student.parcours || "N/A"}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Cette attestation est délivrée à l'intéressé(e), sur sa demande, pour servir et valoir ce que le droit.</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Agadir, le : ${dateStr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t></w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Le Directeur</w:t>
      </w:r>
    </w:p>
  </w:body>
</w:document>`;

  // Create minimal DOCX structure (ZIP file with XML)
  const docxBuffer = createMinimalDocx(docContent);
  return docxBuffer;
}

/**
 * Create a minimal DOCX file structure
 */
function createMinimalDocx(docContent: string): Buffer {
  // This creates a basic DOCX structure
  // For production, use a proper library like docx or use a template
  
  // For now, return the XML as UTF-8 buffer
  // A proper DOCX would be a ZIP with proper structure
  return Buffer.from(docContent, "utf-8");
}

/**
 * Generate filename for DOCX attestation
 */
export function generateAttestationDOCXFilename(
  student: Etudiant,
  type: "inscription" | "scolarité"
): string {
  const typeLabel = type === "inscription" ? "Inscription" : "Scolarité";
  const timestamp = new Date().toISOString().split("T")[0];
  return `Attestation_${typeLabel}_${student.cne}_${student.nomFr}_${timestamp}.docx`;
}

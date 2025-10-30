import { type Etudiant } from "@shared/schema";
import JSZip from "jszip";

/**
 * Generate a proper DOCX attestation file for a student
 * Creates a valid ZIP-based DOCX structure compatible with Word 2019
 */
export async function generateAttestationDOCX(student: Etudiant, type: "inscription" | "scolarité"): Promise<Buffer> {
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

  // Create the document XML content
  const docContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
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
        <w:t>Nom                    : ${student.nomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Prénom                : ${student.prenomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>CNIE                    : ${student.cne}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Date de naissance        : ${student.dateNaissance || "N/A"}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Lieu Naissance            : ${student.lieuNaissance || "N/A"}</w:t>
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

  // Create proper DOCX ZIP structure
  const zip = new JSZip();

  // Add [Content_Types].xml
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  // Add _rels/.rels
  zip.folder("_rels")!.file(
    ".rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  // Add word/document.xml
  zip.folder("word")!.file("document.xml", docContent);

  // Generate the DOCX file
  const buffer = await zip.generateAsync({ type: "nodebuffer" });
  return buffer;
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

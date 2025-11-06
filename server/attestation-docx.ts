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

  // Create the document XML content with enhanced design
  const docContent = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
            xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
            xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
            xmlns:w10="urn:schemas-microsoft-com:office:word"
            xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
  <w:body>
    <!-- Header with school name and logo -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>
        <w:pBdr>
          <w:bottom w:val="single" w:sz="8" w:space="1" w:color="4472C4"/>
        </w:pBdr>
        <w:spacing w:before="360" w:after="120" w:line="360" w:lineRule="auto"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="28"/>
          <w:color w:val="2F5496"/>
        </w:rPr>
        <w:t>ÉCOLE SUPÉRIEURE DE TECHNOLOGIE D'AGADIR</w:t>
      </w:r>
    </w:p>

    <!-- Main title -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:before="240" w:after="240"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="28"/>
          <w:color w:val="2F5496"/>
        </w:rPr>
        <w:t>ATTESTATION D'INSCRIPTION</w:t>
      </w:r>
    </w:p>
    
    <!-- Reference number with accent color -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:after="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:color w:val="C00000"/>
          <w:sz w:val="22"/>
        </w:rPr>
        <w:t>Référence: ${refNumber}</w:t>
      </w:r>
    </w:p>

    <!-- Introduction paragraph with better spacing -->
    <w:p>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto"/>
        <w:ind w:left="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Le Directeur de l'École Supérieure de Technologie d'Agadir atteste que l'étudiant(e) :</w:t>
      </w:r>
    </w:p>

    <!-- Student information with tabbed alignment -->
    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Nom</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.nomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Prénom</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.prenomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>CNE</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.cne}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Date de naissance</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.dateNaissance || "N/A"}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Lieu de naissance</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.lieuNaissance || "N/A"}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Code National de l'Étudiant</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.cne}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="280" w:lineRule="auto"/>
        <w:ind w:left="720" w:hanging="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Code d'Inscription</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:color w:val="C00000"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${refNumber}</w:t>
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

    <!-- Main content with better spacing -->
    <w:p>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto"/>
        <w:ind w:left="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Est dûment inscrit(e) en </w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${anneeLabel}</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t> à l'École Supérieure de Technologie d'Agadir, pour l'année universitaire </w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${academicYear}</w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>.</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto"/>
        <w:ind w:left="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Filière : </w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.parcours || "Non spécifiée"}</w:t>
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
        <w:t></w:t>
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

    <!-- Closing paragraph with better spacing -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="360" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
          <w:i/>
        </w:rPr>
        <w:t>Cette attestation est délivrée à l'intéressé(e), sur sa demande, pour servir et valoir ce que de droit.</w:t>
      </w:r>
    </w:p>

    <!-- Signature section -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="720" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="1800"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Fait à Agadir, le ${today.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:before="360" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="1800"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>Le Directeur,</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto"/>
        <w:ind w:left="1800"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="1"/>
        </w:rPr>
        <w:ptab w:relativeTo="margin" w:alignment="left" w:leader="none" w:relativeAnchor="text"/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="1"/>
        </w:rPr>
        <w:ptab w:relativeTo="margin" w:alignment="left" w:leader="none" w:relativeAnchor="text"/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto"/>
        <w:ind w:left="1800"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="360" w:lineRule="auto"/>
        <w:ind w:left="1800"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
          <w:u w:val="single"/>
        </w:rPr>
        <w:tab/>
        <w:t> </w:t>
        <w:tab/>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:tab/>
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

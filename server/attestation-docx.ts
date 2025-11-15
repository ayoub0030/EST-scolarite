import { type Inscrit } from "@shared/schema";
import JSZip from "jszip";

/**
 * Generate a proper DOCX attestation file for a student
 * Creates a valid ZIP-based DOCX structure compatible with Word 2019
 */
export async function generateAttestationDOCX(student: Inscrit, type: "inscription" | "scolarité"): Promise<Buffer> {
  // Get current date in French format
  const today = new Date();
  const dateStr = today.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const refNumber = `${today.getFullYear()}/CDL/${student.code}`;
  const currentYear = today.getFullYear();
  const academicYear = `${currentYear}-${currentYear + 1}`;
  const anneeLabel = student.niveau || "1ère Année";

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
        <w:shd w:val="clear" w:color="auto" w:fill="F8F9FA"/>
        <w:pBdr>
          <w:bottom w:val="double" w:sz="12" w:space="1" w:color="2F5496"/>
        </w:pBdr>
        <w:spacing w:before="240" w:after="80" w:line="360" w:lineRule="auto"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="32"/>
          <w:color w:val="1F4E79"/>
          <w:spacing w:val="20"/>
        </w:rPr>
        <w:t>ÉCOLE SUPÉRIEURE DE TECHNOLOGIE D'AGADIR</w:t>
      </w:r>
    </w:p>

    <!-- Main title with decorative elements -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:before="160" w:after="160"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="28"/>
          <w:color w:val="C00000"/>
          <w:u w:val="single" w:color="C00000" w:sz="12" w:space="0"/>
          <w:spacing w:val="10"/>
        </w:rPr>
        <w:t>ATTESTATION D'INSCRIPTION</w:t>
      </w:r>
    </w:p>
    
    <!-- Reference number with badge style -->
    <w:p>
      <w:pPr>
        <w:jc w:val="center"/>
        <w:spacing w:before="40" w:after="200"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:color w:val="FFFFFF"/>
          <w:sz w:val="20"/>
          <w:shd w:val="clear" w:color="auto" w:fill="2F5496"/>
          <w:spacing w:val="4"/>
        </w:rPr>
        <w:t> </w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:color w:val="FFFFFF"/>
          <w:sz w:val="20"/>
          <w:shd w:val="clear" w:color="auto" w:fill="2F5496"/>
          <w:spacing w:val="4"/>
        </w:rPr>
        <w:t> Référence: ${refNumber} </w:t>
      </w:r>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:color w:val="FFFFFF"/>
          <w:sz w:val="20"/>
          <w:shd w:val="clear" w:color="auto" w:fill="2F5496"/>
          <w:spacing w:val="4"/>
        </w:rPr>
        <w:t> </w:t>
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

    <!-- Student information with modern layout -->
    <w:tbl>
      <w:tblPr>
        <w:tblStyle w:val="TableGrid"/>
        <w:tblW w:w="0" w:type="auto"/>
        <w:tblBorders>
          <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
          <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
          <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
          <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
          <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
          <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
        </w:tblBorders>
        <w:tblLook w:val="04A0"/>
      </w:tblPr>
      <w:tr>
        <w:tc>
          <w:tcPr>
            <w:tcW w:w="3000" w:type="dxa"/>
          </w:tcPr>
          <w:p>
            <w:pPr>
              <w:spacing w:line="300" w:lineRule="auto"/>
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
<<<<<<< HEAD
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
        </w:rPr>
        <w:t>${student.parcours || "Non spécifiée"}</w:t>
=======
        <w:t>Prénom                : ${student.prenomFr}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>CNIE                    : ${student.code}</w:t>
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
        <w:t>Code National de l'Étudiant : ${student.code}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:line="240"/>
      </w:pPr>
      <w:r>
        <w:t>Code d'Inscription        :${refNumber}</w:t>
>>>>>>> 5da44c5 (Update student management to use "Inscrit" entity and related fields)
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

    <!-- Enhanced closing paragraph with decorative elements -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="360" w:after="120" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="360" w:right="360"/>
        <w:pBdr>
          <w:top w:val="single" w:sz="4" w:space="1" w:color="D9D9D9"/>
          <w:left w:val="single" w:sz="4" w:space="1" w:color="D9D9D9"/>
          <w:bottom w:val="single" w:sz="4" w:space="1" w:color="D9D9D9"/>
          <w:right w:val="single" w:sz="4" w:space="1" w:color="D9D9D9"/>
        </w:pBdr>
        <w:shd w:val="clear" w:color="auto" w:fill="F8F9FA"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
          <w:i/>
          <w:color w:val="2F5496"/>
        </w:rPr>
        <w:t>Cette attestation est délivrée à l'intéressé(e), sur sa demande, pour servir et valoir ce que de droit.</w:t>
      </w:r>
    </w:p>

    <!-- Enhanced signature section with watermark -->
    <w:p>
      <w:pPr>
        <w:spacing w:before="480" w:after="40" w:line="360" w:lineRule="auto"/>
      </w:pPr>
    </w:p>
    
    <w:p>
      <w:pPr>
        <w:spacing w:after="0" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="3600" w:right="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:sz w:val="20"/>
          <w:color w:val="2F5496"/>
        </w:rPr>
        <w:t>Fait à Agadir, le ${today.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</w:t>
      </w:r>
    </w:p>

    <w:p>
      <w:pPr>
        <w:spacing w:before="40" w:after="0" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="3600" w:right="360"/>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>
          <w:b/>
          <w:sz w:val="20"/>
          <w:color w:val="2F5496"/>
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
        <w:spacing w:before="20" w:after="0" w:line="360" w:lineRule="auto"/>
        <w:ind w:left="3600" w:right="360"/>
      </w:pPr>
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
          <w:u w:val="single"/>
        </w:rPr>
        <w:t>                                                                 </w:t>
      </w:r>
    </w:p>
    
    <!-- Watermark -->
    <w:p>
      <w:pPr>
        <w:framePr w:w="0" w:h="0" w:hRule="exact" w:space="0" w:anchorLock="1"/>
        <w:rPr>
          <w:color w:val="E6E6E6"/>
          <w:sz w:val="80"/>
          <w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>
        </w:rPr>
      </w:pPr>
      <w:r>
        <w:rPr>
          <w:color w:val="F0F0F0"/>
          <w:sz w:val="80"/>
          <w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>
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
  student: Inscrit,
  type: "inscription" | "scolarité"
): string {
  const typeLabel = type === "inscription" ? "Inscription" : "Scolarité";
  const timestamp = new Date().toISOString().split("T")[0];
  return `Attestation_${typeLabel}_${student.code}_${student.nomFr}_${timestamp}.docx`;
}

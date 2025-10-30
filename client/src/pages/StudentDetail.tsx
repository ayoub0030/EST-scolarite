import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, FileText, Download } from "lucide-react";
import { useState } from "react";
import { RetireStudentDialog } from "@/components/RetireStudentDialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Etudiant, AttestationHistorique } from "@shared/schema";

export default function StudentDetail() {
  const [, params] = useRoute("/students/:id");
  const studentId = params?.id;
  const [retireOpen, setRetireOpen] = useState(false);
  const [generating, setGenerating] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: student, isLoading } = useQuery<Etudiant>({
    queryKey: [`/api/students/${studentId}`],
    enabled: !!studentId,
  });

  const { data: attestations = [] } = useQuery<AttestationHistorique[]>({
    queryKey: [`/api/students/${studentId}/attestations`],
    enabled: !!studentId,
  });

  const handleGenerateAttestation = async (type: "inscription" | "scolarité") => {
    if (!studentId) return;
    
    setGenerating(type);
    try {
      console.log(`📄 Generating ${type} attestation (Excel) for student ${studentId}`);
      
      const response = await fetch(`/api/students/${studentId}/attestation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate attestation");
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `attestation_${type}_${student?.cne}.xlsx`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log(`✓ Excel attestation downloaded: ${filename}`);
      
      toast({
        title: "Attestation générée",
        description: `L'attestation ${type} a été téléchargée en Excel`,
      });
    } catch (error: any) {
      console.error("Error generating Excel attestation:", error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de générer l'attestation",
        variant: "destructive",
      });
    } finally {
      setGenerating(null);
    }
  };

  const handleGenerateAttestationPDF = async (type: "inscription" | "scolarité") => {
    if (!studentId) return;
    
    setGenerating(`${type}-pdf`);
    try {
      console.log(`📄 Generating ${type} attestation (PDF) for student ${studentId}`);
      
      const response = await fetch(`/api/students/${studentId}/attestation-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate PDF attestation");
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `attestation_${type}_${student?.cne}.pdf`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log(`✓ PDF attestation downloaded: ${filename}`);
      
      toast({
        title: "Attestation générée",
        description: `L'attestation ${type} a été téléchargée en PDF`,
      });
    } catch (error: any) {
      console.error("Error generating PDF attestation:", error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de générer l'attestation PDF",
        variant: "destructive",
      });
    } finally {
      setGenerating(null);
    }
  };

  const handleGenerateAttestationDOCX = async (type: "inscription" | "scolarité") => {
    if (!studentId) return;
    
    setGenerating(`${type}-docx`);
    try {
      console.log(`📄 Generating ${type} attestation (Word) for student ${studentId}`);
      
      const response = await fetch(`/api/students/${studentId}/attestation-docx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to generate Word attestation");
      }

      // Get filename from Content-Disposition header
      const contentDisposition = response.headers.get("Content-Disposition");
      let filename = `attestation_${type}_${student?.cne}.docx`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?([^"]+)"?/);
        if (match) filename = match[1];
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      console.log(`✓ Word attestation downloaded: ${filename}`);
      
      toast({
        title: "Attestation générée",
        description: `L'attestation ${type} a été téléchargée en Word`,
      });
    } catch (error: any) {
      console.error("Error generating Word attestation:", error);
      toast({
        title: "Erreur",
        description: error.message || "Impossible de générer l'attestation Word",
        variant: "destructive",
      });
    } finally {
      setGenerating(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground">
          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          Chargement...
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Étudiant non trouvé</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link 
            href="/"
            className="hover:text-foreground transition-colors"
            data-testid="link-back"
          >
            Étudiants
          </Link>
          <ChevronLeft className="w-4 h-4 rotate-180" />
          <span className="text-foreground font-medium">
            {student.nomFr} {student.prenomFr}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-8 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Informations Personnelles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoField label="CNE" value={student.cne} mono />
                  <InfoField label="CIN" value={student.cin || "-"} mono />
                  <InfoField label="Nom (FR)" value={`${student.nomFr} ${student.prenomFr}`} />
                  <InfoField 
                    label="Nom (AR)" 
                    value={student.nomAr ? `${student.nomAr} ${student.prenomAr}` : "-"} 
                    rtl 
                  />
                  <InfoField label="Genre" value={student.genre || "-"} />
                  <InfoField label="Date de Naissance" value={student.dateNaissance || "-"} />
                  <InfoField label="Lieu de Naissance" value={student.lieuNaissance || "-"} />
                  <InfoField label="Téléphone" value={student.telephone || "-"} />
                  <InfoField label="Email" value={student.email || "-"} />
                </div>
              </CardContent>
            </Card>

            {/* Academic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Informations Académiques</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoField label="Année d'Inscription" value={student.anneeInscription} />
                  <InfoField label="Parcours/Filière" value={student.parcours} />
                  <InfoField label="Année" value={student.annee} />
                  <InfoField label="Itération" value={student.iteration || "-"} />
                </div>
              </CardContent>
            </Card>

            {/* Retire Button */}
            {!student.isRetired && (
              <Button
                variant="destructive"
                onClick={() => setRetireOpen(true)}
                data-testid="button-retire-student"
              >
                Retirer l'étudiant
              </Button>
            )}
          </div>

          {/* Right Column - Actions & History */}
          <div className="lg:col-span-4 space-y-6">
            {/* Generate Attestations */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Attestations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Attestation d'Inscription</p>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 justify-start"
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateAttestation("inscription")}
                      disabled={!!generating}
                      data-testid="button-generate-inscription"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {generating === "inscription" ? "..." : "Excel"}
                    </Button>
                    <Button
                      className="flex-1 justify-start"
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateAttestationPDF("inscription")}
                      disabled={!!generating}
                      data-testid="button-generate-inscription-pdf"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {generating === "inscription-pdf" ? "..." : "PDF"}
                    </Button>
                    <Button
                      className="flex-1 justify-start"
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateAttestationDOCX("inscription")}
                      disabled={!!generating}
                      data-testid="button-generate-inscription-docx"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {generating === "inscription-docx" ? "..." : "Word"}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Attestation de Scolarité</p>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 justify-start"
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateAttestation("scolarité")}
                      disabled={!!generating}
                      data-testid="button-generate-scolarite"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {generating === "scolarité" ? "..." : "Excel"}
                    </Button>
                    <Button
                      className="flex-1 justify-start"
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateAttestationPDF("scolarité")}
                      disabled={!!generating}
                      data-testid="button-generate-scolarite-pdf"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {generating === "scolarité-pdf" ? "..." : "PDF"}
                    </Button>
                    <Button
                      className="flex-1 justify-start"
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateAttestationDOCX("scolarité")}
                      disabled={!!generating}
                      data-testid="button-generate-scolarite-docx"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      {generating === "scolarité-docx" ? "..." : "Word"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Attestation History */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Historique</CardTitle>
              </CardHeader>
              <CardContent>
                {attestations.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Aucune attestation générée
                  </p>
                ) : (
                  <div className="space-y-3">
                    {attestations.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-start justify-between gap-2 p-3 bg-muted/50 rounded-md"
                        data-testid={`attestation-${att.id}`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 text-xs">
                              {att.typeAttestation}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(att.dateGeneration).toLocaleDateString("fr-FR")}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Par: {att.generatedBy}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Téléchargements: {att.downloadCount}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {retireOpen && (
        <RetireStudentDialog
          student={student}
          open={retireOpen}
          onOpenChange={setRetireOpen}
        />
      )}
    </div>
  );
}

function InfoField({ 
  label, 
  value, 
  mono = false, 
  rtl = false 
}: { 
  label: string; 
  value: string; 
  mono?: boolean; 
  rtl?: boolean;
}) {
  return (
    <div>
      <dt className="text-sm font-medium text-muted-foreground mb-1">{label}</dt>
      <dd 
        className={`text-sm text-foreground ${mono ? "font-mono" : ""}`}
        dir={rtl ? "rtl" : "ltr"}
      >
        {value}
      </dd>
    </div>
  );
}

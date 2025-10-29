import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Etudiant } from "@shared/schema";

export default function Retraits() {
  const { toast } = useToast();

  const { data: retiredStudents = [], isLoading } = useQuery<Etudiant[]>({
    queryKey: ["/api/retraits"],
  });

  const handleExport = async () => {
    try {
      const response = await fetch("/api/retraits/export", {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to export");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `etudiants_retires_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export réussi",
        description: "La liste des étudiants retirés a été exportée",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'exporter les données",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-foreground">Étudiants Retirés</h1>
          <Button onClick={handleExport} data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Exporter en Excel
          </Button>
        </div>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground mb-4" data-testid="text-count">
          {isLoading ? "Chargement..." : `${retiredStudents.length} étudiant${retiredStudents.length !== 1 ? 's' : ''} retiré${retiredStudents.length !== 1 ? 's' : ''}`}
        </p>

        {/* Retired Students Table */}
        <div className="bg-card border border-card-border rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    CNE
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Nom Complet
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Filière
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date de Retrait
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Motif
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        Chargement...
                      </div>
                    </td>
                  </tr>
                ) : retiredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-muted-foreground text-base">
                        Aucun étudiant retiré
                      </p>
                    </td>
                  </tr>
                ) : (
                  retiredStudents.map((student) => (
                    <tr 
                      key={student.id}
                      className="hover-elevate"
                      data-testid={`row-retired-${student.id}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm text-foreground">{student.cne}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-foreground">
                          {student.nomFr} {student.prenomFr}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                        {student.parcours}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                        {student.retraitDate 
                          ? new Date(student.retraitDate).toLocaleDateString("fr-FR")
                          : "-"
                        }
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-foreground max-w-md">
                          {student.retraitMotif || "-"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

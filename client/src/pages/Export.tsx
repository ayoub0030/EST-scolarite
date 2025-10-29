import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Download, Search, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Etudiant } from "@shared/schema";

// Column definitions grouped by category
const columnGroups = {
  "Informations Personnelles": [
    { id: "cne", label: "CNE" },
    { id: "nomFr", label: "Nom (FR)" },
    { id: "prenomFr", label: "Prénom (FR)" },
    { id: "nomAr", label: "Nom (AR)" },
    { id: "prenomAr", label: "Prénom (AR)" },
    { id: "cin", label: "CIN" },
    { id: "genre", label: "Genre" },
    { id: "dateNaissance", label: "Date de Naissance" },
    { id: "lieuNaissance", label: "Lieu de Naissance" },
  ],
  "Informations Académiques": [
    { id: "anneeInscription", label: "Année d'Inscription" },
    { id: "parcours", label: "Parcours/Filière" },
    { id: "annee", label: "Année" },
    { id: "iteration", label: "Itération" },
    { id: "serieBac", label: "Série Bac" },
    { id: "moyenneBac", label: "Moyenne Bac" },
    { id: "moyenneNationale", label: "Moyenne Nationale" },
    { id: "moyenneRegionale", label: "Moyenne Régionale" },
  ],
  "Contact et Administratif": [
    { id: "telephone", label: "Téléphone" },
    { id: "email", label: "Email" },
    { id: "adresse", label: "Adresse" },
    { id: "nomPere", label: "Nom du Père" },
    { id: "nomMere", label: "Nom de la Mère" },
    { id: "telephoneParent", label: "Téléphone Parent" },
  ],
};

export default function Export() {
  const [parcours, setParcours] = useState<string>("");
  const [annee, setAnnee] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [selectedColumns, setSelectedColumns] = useState<Set<string>>(
    new Set(["cne", "nomFr", "prenomFr", "parcours", "annee"])
  );
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();

  // Fetch students for preview count
  const queryParams = new URLSearchParams();
  if (parcours) queryParams.append("parcours", parcours);
  if (annee) queryParams.append("annee", annee);
  if (search) queryParams.append("search", search);
  const queryString = queryParams.toString();

  const { data: students = [] } = useQuery<Etudiant[]>({
    queryKey: ["/api/students", queryString],
  });

  const uniqueParcours = [...new Set(students.map(s => s.parcours))].sort();
  const uniqueAnnees = [...new Set(students.map(s => s.annee))].sort();

  const toggleColumn = (columnId: string) => {
    const newSelected = new Set(selectedColumns);
    if (newSelected.has(columnId)) {
      newSelected.delete(columnId);
    } else {
      newSelected.add(columnId);
    }
    setSelectedColumns(newSelected);
  };

  const selectAll = () => {
    const allColumns = Object.values(columnGroups).flat().map(col => col.id);
    setSelectedColumns(new Set(allColumns));
  };

  const deselectAll = () => {
    setSelectedColumns(new Set());
  };

  const handleExport = async () => {
    if (selectedColumns.size === 0) {
      toast({
        title: "Aucune colonne sélectionnée",
        description: "Veuillez sélectionner au moins une colonne",
        variant: "destructive",
      });
      return;
    }

    setExporting(true);
    try {
      const response = await fetch("/api/export/excel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filters: {
            parcours: parcours || undefined,
            annee: annee || undefined,
            search: search || undefined,
          },
          columns: Array.from(selectedColumns),
        }),
      });

      if (!response.ok) throw new Error("Failed to export");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `export_etudiants_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Export réussi",
        description: `${students.length} étudiants exportés`,
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d'exporter les données",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setParcours("");
    setAnnee("");
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* Page Header */}
        <h1 className="text-3xl font-bold text-foreground mb-6">
          Export Personnalisé
        </h1>

        {/* Filter Configuration */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Recherche
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="CNE, Nom, CIN..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
              </div>

              <div className="w-[200px]">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Parcours
                </label>
                <Select value={parcours || "all"} onValueChange={(value) => setParcours(value === "all" ? "" : value)}>
                  <SelectTrigger data-testid="select-parcours">
                    <SelectValue placeholder="Tous" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous</SelectItem>
                    {uniqueParcours.map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-[200px]">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Année
                </label>
                <Select value={annee || "all"} onValueChange={(value) => setAnnee(value === "all" ? "" : value)}>
                  <SelectTrigger data-testid="select-annee">
                    <SelectValue placeholder="Toutes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    {uniqueAnnees.map(a => (
                      <SelectItem key={a} value={a}>{a}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {(parcours || annee || search) && (
                <Button 
                  variant="outline" 
                  onClick={clearFilters}
                  data-testid="button-clear-filters"
                >
                  <X className="w-4 h-4 mr-2" />
                  Effacer
                </Button>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-4" data-testid="text-student-count">
              {students.length} étudiant{students.length !== 1 ? 's' : ''} correspondant{students.length !== 1 ? 's' : ''} aux filtres
            </p>
          </CardContent>
        </Card>

        {/* Column Selector */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">Colonnes à Exporter</CardTitle>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={selectAll}
                  data-testid="button-select-all"
                >
                  Tout Sélectionner
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={deselectAll}
                  data-testid="button-deselect-all"
                >
                  Tout Désélectionner
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(columnGroups).map(([groupName, columns]) => (
                <div key={groupName}>
                  <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-3 pb-2 border-b border-border">
                    {groupName}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {columns.map((column) => (
                      <div key={column.id} className="flex items-center gap-2">
                        <Checkbox
                          id={column.id}
                          checked={selectedColumns.has(column.id)}
                          onCheckedChange={() => toggleColumn(column.id)}
                          data-testid={`checkbox-${column.id}`}
                        />
                        <Label
                          htmlFor={column.id}
                          className="text-sm text-foreground cursor-pointer"
                        >
                          {column.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-6" data-testid="text-column-count">
              {selectedColumns.size} colonne{selectedColumns.size !== 1 ? 's' : ''} sélectionnée{selectedColumns.size !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        {/* Export Button */}
        <div className="flex justify-center">
          <Button
            size="lg"
            onClick={handleExport}
            disabled={selectedColumns.size === 0 || students.length === 0 || exporting}
            className="min-w-[300px]"
            data-testid="button-export"
          >
            {exporting ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                Export en cours...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Générer l'Excel
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

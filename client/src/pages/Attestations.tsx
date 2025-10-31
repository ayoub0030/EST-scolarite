import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Etudiant } from "@shared/schema";

export default function Attestations() {
  const [parcours, setParcours] = useState<string>("");
  const [annee, setAnnee] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [attestationType, setAttestationType] = useState<"inscription" | "scolarité">("inscription");
  const [fileFormat, setFileFormat] = useState<"pdf" | "docx">("pdf");
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  // Build query params
  const queryParams = new URLSearchParams();
  if (parcours) queryParams.append("parcours", parcours);
  if (annee) queryParams.append("annee", annee);
  const queryString = queryParams.toString();

  const { data: students = [], isLoading } = useQuery<Etudiant[]>({
    queryKey: ["/api/students", queryString],
  });

  // Filter students by search term (CNE or name)
  const filteredStudents = students.filter(s => {
    if (!search) return true;
    const searchLower = search.toLowerCase();
    return (
      s.cne.toLowerCase().includes(searchLower) ||
      s.nomFr.toLowerCase().includes(searchLower) ||
      s.prenomFr.toLowerCase().includes(searchLower) ||
      `${s.nomFr} ${s.prenomFr}`.toLowerCase().includes(searchLower)
    );
  });

  const uniqueParcours = [...new Set(students.map(s => s.parcours))].sort();
  const uniqueAnnees = [...new Set(students.map(s => s.annee))].sort();

  const toggleStudent = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleAll = () => {
    if (selectedIds.size === filteredStudents.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredStudents.map(s => s.id)));
    }
  };

  const handleGenerate = async () => {
    if (selectedIds.size === 0) {
      toast({
        title: "Aucune sélection",
        description: "Veuillez sélectionner au moins un étudiant",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch("/api/attestations/generate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentIds: Array.from(selectedIds),
          type: attestationType,
          format: fileFormat,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate attestations");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      
      // Generate personalized filename with timestamp to avoid duplicates
      const now = new Date();
      const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
      const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-'); // HH-MM-SS
      const typeLabel = attestationType === "inscription" ? "Inscription" : "Scolarité";
      const formatLabel = fileFormat.toUpperCase();
      const studentCount = selectedIds.size;
      
      a.download = `Attestations_${typeLabel}_${formatLabel}_${studentCount}etudiants_${dateStr}_${timeStr}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Attestations générées",
        description: `${selectedIds.size} attestations ont été générées en ${fileFormat.toUpperCase()} et téléchargées`,
      });

      setSelectedIds(new Set());
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de générer les attestations",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* Page Header */}
        <h1 className="text-3xl font-bold text-foreground mb-6">
          Génération d'Attestations en Lot
        </h1>

        {/* Filter Bar */}
        <Card className="p-4 mb-6">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[250px]">
              <label className="block text-sm font-medium text-foreground mb-2">
                Rechercher (CNE ou Nom)
              </label>
              <input
                type="text"
                placeholder="Entrez CNE ou nom d'étudiant..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                data-testid="input-search"
              />
            </div>

            <div className="w-[250px]">
              <label className="block text-sm font-medium text-foreground mb-2">
                Parcours/Filière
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

            <div className="w-[250px]">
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
          </div>
        </Card>

        {/* Attestation Type & Format Selector */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Attestation Type */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Type d'Attestation
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="attestationType"
                    value="inscription"
                    checked={attestationType === "inscription"}
                    onChange={(e) => setAttestationType(e.target.value as any)}
                    className="w-4 h-4 text-primary"
                    data-testid="radio-inscription"
                  />
                  <span className="text-sm text-foreground">Attestation d'Inscription</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="attestationType"
                    value="scolarité"
                    checked={attestationType === "scolarité"}
                    onChange={(e) => setAttestationType(e.target.value as any)}
                    className="w-4 h-4 text-primary"
                    data-testid="radio-scolarite"
                  />
                  <span className="text-sm text-foreground">Attestation de Scolarité</span>
                </label>
              </div>
            </div>

            {/* File Format */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Format de Fichier
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="fileFormat"
                    value="pdf"
                    checked={fileFormat === "pdf"}
                    onChange={(e) => setFileFormat(e.target.value as any)}
                    className="w-4 h-4 text-primary"
                    data-testid="radio-pdf"
                  />
                  <span className="text-sm text-foreground">PDF</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="fileFormat"
                    value="docx"
                    checked={fileFormat === "docx"}
                    onChange={(e) => setFileFormat(e.target.value as any)}
                    className="w-4 h-4 text-primary"
                    data-testid="radio-docx"
                  />
                  <span className="text-sm text-foreground">Word</span>
                </label>
              </div>
            </div>
          </div>
        </Card>

        {/* Students Selection Table */}
        <div className="bg-card border border-card-border rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-4 w-12">
                    <Checkbox
                      checked={filteredStudents.length > 0 && selectedIds.size === filteredStudents.length}
                      onCheckedChange={toggleAll}
                      data-testid="checkbox-select-all"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    CNE
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Nom Complet
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Parcours
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Année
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
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <p className="text-muted-foreground text-base">
                        {search ? "Aucun étudiant correspondant à votre recherche" : "Aucun étudiant trouvé"}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr 
                      key={student.id}
                      className="hover-elevate cursor-pointer"
                      onClick={() => toggleStudent(student.id)}
                      data-testid={`row-student-${student.id}`}
                    >
                      <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={selectedIds.has(student.id)}
                          onCheckedChange={() => toggleStudent(student.id)}
                          data-testid={`checkbox-${student.id}`}
                        />
                      </td>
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
                        {student.annee}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border shadow-lg z-40">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid="text-selected-count">
              {selectedIds.size} étudiant{selectedIds.size !== 1 ? 's' : ''} sélectionné{selectedIds.size !== 1 ? 's' : ''}
            </p>
            <Button
              size="lg"
              onClick={handleGenerate}
              disabled={selectedIds.size === 0 || generating}
              data-testid="button-generate"
            >
              {generating ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                  Génération...
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 mr-2" />
                  Générer les Attestations
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

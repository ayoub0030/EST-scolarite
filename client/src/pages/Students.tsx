import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImportDialog } from "@/components/ImportDialog";
import { EditStudentDialog } from "@/components/EditStudentDialog";
import { RetireStudentDialog } from "@/components/RetireStudentDialog";
import { Upload, Search, Eye, Edit, UserX, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Inscrit } from "@shared/schema";

export default function Students() {
  const [importOpen, setImportOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<Inscrit | null>(null);
  const [retireStudent, setRetireStudent] = useState<Inscrit | null>(null);
  
  // Filters
  const [parcours, setParcours] = useState<string>("");
  const [niveau, setNiveau] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  // Build query params
  const queryParams = new URLSearchParams();
  if (parcours) queryParams.append("parcours", parcours);
  if (niveau) queryParams.append("niveau", niveau);
  if (search) queryParams.append("search", search);
  const queryString = queryParams.toString();

  const { data: students = [], isLoading } = useQuery<Inscrit[]>({
    queryKey: ["/api/inscrits", queryString],
  });

  // Extract unique values for filters
  const uniqueParcours = Array.from(new Set(students.map(s => s.parcours))).sort();
  const uniqueNiveaux = Array.from(new Set(students.map(s => s.niveau))).filter(a => a).sort();

  const clearFilters = () => {
    setParcours("");
    setNiveau("");
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-8 py-6">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-foreground">Gestion des Étudiants</h1>
          <Button onClick={() => setImportOpen(true)} data-testid="button-import">
            <Upload className="w-4 h-4 mr-2" />
            Importer Excel
          </Button>
        </div>

        {/* Filter Bar */}
        <Card className="p-4 mb-6">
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
                Niveau
              </label>
              <Select value={niveau || "all"} onValueChange={(value) => setNiveau(value === "all" ? "" : value)}>
                <SelectTrigger data-testid="select-niveau">
                  <SelectValue placeholder="Tous" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous</SelectItem>
                  {uniqueNiveaux.map(n => (
                    <SelectItem key={n} value={n}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(parcours || niveau || search) && (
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
        </Card>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground mb-4" data-testid="text-count">
          {isLoading ? "Chargement..." : `${students.length} étudiant${students.length !== 1 ? 's' : ''} trouvé${students.length !== 1 ? 's' : ''}`}
        </p>

        {/* Students Table */}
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
                    CIN
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Parcours
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Année
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        Chargement des étudiants...
                      </div>
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <p className="text-muted-foreground text-base mb-2">Aucun étudiant trouvé</p>
                      <p className="text-sm text-muted-foreground">
                        Importez un fichier Excel pour commencer
                      </p>
                    </td>
                  </tr>
                ) : (
                  students.map((student, index) => (
                    <tr 
                      key={student.id}
                      className="hover-elevate"
                      data-testid={`row-student-${student.id}`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm text-foreground">{student.code}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-foreground">
                          {student.nomFr} {student.prenomFr}
                        </div>
                        {student.nomAr && (
                          <div className="text-sm text-muted-foreground" dir="rtl">
                            {student.nomAr} {student.prenomAr}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono text-sm text-foreground">{student.cin || "-"}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                        {student.parcours}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                        {student.niveau}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                          Actif
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/students/${student.id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-view-${student.id}`}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditStudent(student)}
                            data-testid={`button-edit-${student.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setRetireStudent(student)}
                            data-testid={`button-retire-${student.id}`}
                          >
                            <UserX className="w-4 h-4 text-destructive" />
                          </Button>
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

      {/* Dialogs */}
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
      {editStudent && (
        <EditStudentDialog
          student={editStudent}
          open={!!editStudent}
          onOpenChange={(open) => !open && setEditStudent(null)}
        />
      )}
      {retireStudent && (
        <RetireStudentDialog
          student={retireStudent}
          open={!!retireStudent}
          onOpenChange={(open) => !open && setRetireStudent(null)}
        />
      )}
    </div>
  );
}

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateInscritSchema, type UpdateInscrit, type Inscrit } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";

interface EditStudentDialogProps {
  student: Inscrit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditStudentDialog({ student, open, onOpenChange }: EditStudentDialogProps) {
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<UpdateInscrit>({
    resolver: zodResolver(updateInscritSchema),
    defaultValues: {
      code: student.code,
      nomFr: student.nomFr,
      prenomFr: student.prenomFr,
      nomAr: student.nomAr || "",
      prenomAr: student.prenomAr || "",
      cin: student.cin || "",
      genre: student.genre || "",
      dateNaissance: student.dateNaissance || "",
      lieuNaissance: student.lieuNaissance || "",
      anneeInscription: student.anneeInscription || undefined,
      parcours: student.parcours,
      niveau: student.niveau || "",
      annee: student.annee || undefined,
      telephone: student.telephone || "",
      email: student.email || "",
      serieBac: student.serieBac || "",
      typeBac: student.typeBac || "",
      region: student.region || "",
      province: student.province || "",
      commune: student.commune || "",
      score: student.score || "",
      moyenneNationale: student.moyenneNationale || "",
      moyenneRegionale: student.moyenneRegionale || "",
      parcoursAbr: student.parcoursAbr || "",
      anneeUniversitaire: student.anneeUniversitaire || "",
      statut: student.statut || "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: UpdateInscrit) => {
      return await apiRequest("PUT", `/api/inscrits/${student.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inscrits"] });
      queryClient.invalidateQueries({ queryKey: [`/api/inscrits/${student.id}`] });
      toast({
        title: "Étudiant modifié",
        description: "Les informations ont été mises à jour avec succès",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de modifier l'étudiant",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UpdateInscrit) => {
    updateMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-edit-student">
        <DialogHeader>
          <DialogTitle className="text-2xl font-medium">Modifier l'étudiant</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-medium text-foreground mb-4">Informations Personnelles</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nomFr">Nom (Français) *</Label>
                <Input
                  id="nomFr"
                  {...register("nomFr")}
                  data-testid="input-nom-fr"
                />
                {errors.nomFr && (
                  <p className="text-sm text-destructive mt-1">{errors.nomFr.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="prenomFr">Prénom (Français) *</Label>
                <Input
                  id="prenomFr"
                  {...register("prenomFr")}
                  data-testid="input-prenom-fr"
                />
                {errors.prenomFr && (
                  <p className="text-sm text-destructive mt-1">{errors.prenomFr.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="nomAr">Nom (Arabe)</Label>
                <Input
                  id="nomAr"
                  {...register("nomAr")}
                  dir="rtl"
                  data-testid="input-nom-ar"
                />
              </div>

              <div>
                <Label htmlFor="prenomAr">Prénom (Arabe)</Label>
                <Input
                  id="prenomAr"
                  {...register("prenomAr")}
                  dir="rtl"
                  data-testid="input-prenom-ar"
                />
              </div>

              <div>
                <Label htmlFor="cin">CIN</Label>
                <Input
                  id="cin"
                  {...register("cin")}
                  className="font-mono"
                  data-testid="input-cin"
                />
              </div>

              <div>
                <Label htmlFor="genre">Genre</Label>
                <Select
                  value={watch("genre") || "none"}
                  onValueChange={(value) => setValue("genre", value === "none" ? "" : value)}
                >
                  <SelectTrigger data-testid="select-genre">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Non spécifié</SelectItem>
                    <SelectItem value="Masculin">Masculin</SelectItem>
                    <SelectItem value="Féminin">Féminin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="dateNaissance">Date de Naissance</Label>
                <Input
                  id="dateNaissance"
                  type="date"
                  {...register("dateNaissance")}
                  data-testid="input-date-naissance"
                />
              </div>

              <div>
                <Label htmlFor="lieuNaissance">Lieu de Naissance</Label>
                <Input
                  id="lieuNaissance"
                  {...register("lieuNaissance")}
                  data-testid="input-lieu-naissance"
                />
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div>
            <h3 className="text-lg font-medium text-foreground mb-4">Informations Académiques</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cne">CNE *</Label>
                <Input
                  id="cne"
                  {...register("code")}
                  className="font-mono"
                  data-testid="input-cne"
                />
                {errors.code && (
                  <p className="text-sm text-destructive mt-1">{errors.code.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="anneeInscription">Année d'Inscription *</Label>
                <Input
                  id="anneeInscription"
                  {...register("anneeInscription")}
                  placeholder="2024/2025"
                  data-testid="input-annee-inscription"
                />
                {errors.anneeInscription && (
                  <p className="text-sm text-destructive mt-1">{errors.anneeInscription.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="parcours">Parcours/Filière *</Label>
                <Input
                  id="parcours"
                  {...register("parcours")}
                  data-testid="input-parcours"
                />
                {errors.parcours && (
                  <p className="text-sm text-destructive mt-1">{errors.parcours.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="annee">Année *</Label>
                <Input
                  id="annee"
                  {...register("annee")}
                  placeholder="1ère année"
                  data-testid="input-annee"
                />
                {errors.niveau && (
                  <p className="text-sm text-destructive mt-1">{errors.niveau.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="iteration">Itération</Label>
                <Input
                  id="iteration"
                  {...register("iteration")}
                  data-testid="input-iteration"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-medium text-foreground mb-4">Contact</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="telephone">Téléphone</Label>
                <Input
                  id="telephone"
                  type="tel"
                  {...register("telephone")}
                  data-testid="input-telephone"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  data-testid="input-email"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              data-testid="button-cancel-edit"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              data-testid="button-submit-edit"
            >
              {isSubmitting ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

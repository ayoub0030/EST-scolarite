import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { retireEtudiantSchema, type Etudiant } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";

interface RetireStudentDialogProps {
  student: Etudiant;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RetireStudentDialog({ student, open, onOpenChange }: RetireStudentDialogProps) {
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof retireEtudiantSchema>>({
    resolver: zodResolver(retireEtudiantSchema),
  });

  const retireMutation = useMutation({
    mutationFn: async (data: z.infer<typeof retireEtudiantSchema>) => {
      return await apiRequest("POST", `/api/students/${student.id}/retire`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      queryClient.invalidateQueries({ queryKey: [`/api/students/${student.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/retraits"] });
      toast({
        title: "Étudiant retiré",
        description: "L'étudiant a été marqué comme retiré",
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Erreur",
        description: "Impossible de retirer l'étudiant",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof retireEtudiantSchema>) => {
    retireMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="dialog-retire-student">
        <DialogHeader>
          <DialogTitle className="text-2xl font-medium flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-destructive" />
            Retirer l'étudiant
          </DialogTitle>
        </DialogHeader>

        <div className="pt-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-md p-4 mb-6">
            <p className="text-sm text-foreground">
              Vous êtes sur le point de retirer <strong>{student.nomFr} {student.prenomFr}</strong> (CNE: {student.cne}).
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Cette action marquera l'étudiant comme retiré et il n'apparaîtra plus dans la liste des étudiants actifs.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="retraitMotif">Motif du retrait *</Label>
              <Textarea
                id="retraitMotif"
                {...register("retraitMotif")}
                placeholder="Indiquez la raison du retrait..."
                rows={4}
                className="resize-none"
                data-testid="textarea-motif"
              />
              {errors.retraitMotif && (
                <p className="text-sm text-destructive mt-1">{errors.retraitMotif.message}</p>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                data-testid="button-cancel-retire"
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isSubmitting}
                data-testid="button-confirm-retire"
              >
                {isSubmitting ? "Retrait..." : "Retirer l'étudiant"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, X, FileSpreadsheet, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ImportDialog({ open, onOpenChange }: ImportDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ success: number; errors: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || 
          selectedFile.type === "application/vnd.ms-excel" ||
          selectedFile.name.endsWith('.xlsx') ||
          selectedFile.name.endsWith('.xls')) {
        setFile(selectedFile);
        setUploadResult(null);
      } else {
        toast({
          title: "Fichier invalide",
          description: "Veuillez sélectionner un fichier Excel (.xlsx ou .xls)",
          variant: "destructive",
        });
      }
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    try {
      // Read file as base64 and send JSON payload
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          // result is data:*/*;base64,xxxx -> extract after comma
          const commaIdx = result.indexOf(",");
          resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/students/import-json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || (file.name.endsWith(".xlsx") ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : "application/vnd.ms-excel"),
          data: base64,
        }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || res.statusText);
      }
      const result = (await res.json()) as { success: number; errors: number };
      
      setUploadResult(result);
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      
      toast({
        title: "Importation réussie",
        description: `${result.success} étudiants importés avec succès${result.errors > 0 ? `, ${result.errors} erreurs` : ""}`,
      });

      if (result.errors === 0) {
        setTimeout(() => {
          onOpenChange(false);
          setFile(null);
          setUploadResult(null);
        }, 2000);
      }
    } catch (error: any) {
      const message = typeof error?.message === "string" ? error.message : "Impossible d'importer le fichier Excel";
      toast({
        title: "Erreur d'importation",
        description: message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      onOpenChange(false);
      setFile(null);
      setUploadResult(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl" data-testid="dialog-import">
        <DialogHeader>
          <DialogTitle className="text-2xl font-medium">Importer des étudiants depuis Excel</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* File Upload Area */}
          <div
            className={`
              border-2 border-dashed rounded-md p-8 text-center
              transition-colors cursor-pointer hover-elevate
              ${file ? "border-primary bg-primary/5" : "border-border"}
            `}
            onClick={() => fileInputRef.current?.click()}
            data-testid="dropzone-import"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
              data-testid="input-file"
            />
            
            {file ? (
              <div className="flex flex-col items-center gap-3">
                <FileSpreadsheet className="w-12 h-12 text-primary" />
                <div>
                  <p className="text-base font-medium text-foreground">{file.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                    setUploadResult(null);
                  }}
                  data-testid="button-clear-file"
                >
                  <X className="w-4 h-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="w-12 h-12 text-muted-foreground" />
                <div>
                  <p className="text-base font-medium text-foreground">
                    Cliquez pour sélectionner un fichier Excel
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Formats acceptés: .xlsx, .xls
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Upload Result */}
          {uploadResult && (
            <div className="bg-card border border-card-border rounded-md p-4">
              <div className="flex items-start gap-3">
                {uploadResult.errors === 0 ? (
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {uploadResult.success} étudiants importés avec succès
                  </p>
                  {uploadResult.errors > 0 && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {uploadResult.errors} lignes n'ont pas pu être importées
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={uploading}
              data-testid="button-cancel-import"
            >
              Annuler
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              data-testid="button-submit-import"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                  Importation...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Importer
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

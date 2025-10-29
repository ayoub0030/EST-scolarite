import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Etudiant (Student) Table
export const etudiants = pgTable("etudiants", {
  id: serial("id").primaryKey(),
  cne: varchar("cne", { length: 50 }).notNull().unique(),
  
  // French names
  nomFr: text("nom_fr").notNull(),
  prenomFr: text("prenom_fr").notNull(),
  
  // Arabic names
  nomAr: text("nom_ar"),
  prenomAr: text("prenom_ar"),
  
  // Identity
  cin: varchar("cin", { length: 50 }),
  genre: varchar("genre", { length: 20 }),
  
  // Birth information
  dateNaissance: text("date_naissance"),
  lieuNaissance: text("lieu_naissance"),
  
  // Academic information
  anneeInscription: varchar("annee_inscription", { length: 20 }).notNull(),
  parcours: text("parcours").notNull(), // filière
  annee: varchar("annee", { length: 50 }).notNull(), // e.g., "1ère année"
  iteration: varchar("iteration", { length: 20 }),
  
  // Additional academic fields from Excel
  serieBac: text("serie_bac"),
  moyenneBac: text("moyenne_bac"),
  moyenneNationale: text("moyenne_nationale"),
  moyenneRegionale: text("moyenne_regionale"),
  
  // Contact information
  telephone: varchar("telephone", { length: 50 }),
  email: text("email"),
  adresse: text("adresse"),
  
  // Parent/Guardian information
  nomPere: text("nom_pere"),
  nomMere: text("nom_mere"),
  telephoneParent: varchar("telephone_parent", { length: 50 }),
  
  // Retirement tracking
  isRetired: boolean("is_retired").notNull().default(false),
  retraitDate: timestamp("retrait_date"),
  retraitMotif: text("retrait_motif"),
  
  // Timestamps
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// AttestationHistorique (Attestation History) Table
export const attestationHistorique = pgTable("attestation_historique", {
  id: serial("id").primaryKey(),
  etudiantId: integer("etudiant_id").notNull().references(() => etudiants.id),
  typeAttestation: varchar("type_attestation", { length: 50 }).notNull(), // "inscription" or "scolarité"
  dateGeneration: timestamp("date_generation").notNull().defaultNow(),
  generatedBy: text("generated_by").notNull(),
  downloadCount: integer("download_count").notNull().default(1),
});

// Relations
export const etudiantsRelations = relations(etudiants, ({ many }) => ({
  attestations: many(attestationHistorique),
}));

export const attestationHistoriqueRelations = relations(attestationHistorique, ({ one }) => ({
  etudiant: one(etudiants, {
    fields: [attestationHistorique.etudiantId],
    references: [etudiants.id],
  }),
}));

// Insert schemas (for validation)
export const insertEtudiantSchema = createInsertSchema(etudiants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAttestationHistoriqueSchema = createInsertSchema(attestationHistorique).omit({
  id: true,
  dateGeneration: true,
});

// Update schema for students (allows partial updates)
export const updateEtudiantSchema = insertEtudiantSchema.partial();

// Retirement schema
export const retireEtudiantSchema = z.object({
  retraitMotif: z.string().min(1, "Le motif de retrait est requis"),
});

// Attestation generation schema
export const generateAttestationSchema = z.object({
  type: z.enum(["inscription", "scolarité"]),
});

// Batch attestation schema
export const batchAttestationSchema = z.object({
  studentIds: z.array(z.number()).min(1, "Au moins un étudiant doit être sélectionné"),
  type: z.enum(["inscription", "scolarité"]),
});

// Export schema
export const exportExcelSchema = z.object({
  filters: z.object({
    parcours: z.string().optional(),
    annee: z.string().optional(),
    search: z.string().optional(),
  }).optional(),
  columns: z.array(z.string()).min(1, "Au moins une colonne doit être sélectionnée"),
});

// TypeScript types
export type Etudiant = typeof etudiants.$inferSelect;
export type InsertEtudiant = z.infer<typeof insertEtudiantSchema>;
export type UpdateEtudiant = z.infer<typeof updateEtudiantSchema>;
export type AttestationHistorique = typeof attestationHistorique.$inferSelect;
export type InsertAttestationHistorique = z.infer<typeof insertAttestationHistoriqueSchema>;

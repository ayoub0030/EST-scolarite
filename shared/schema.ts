import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, serial, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Table des inscrits (Registered Students)
export const inscrits = pgTable("inscrits", {
  id: serial("id").primaryKey(),
  
  // Identifiants
  code: varchar("code", { length: 50 }).notNull().unique(),
  cin: varchar("cin", { length: 50 }),
  
  // Noms français
  nomFr: text("nom_fr").notNull(),
  prenomFr: text("prenom_fr").notNull(),
  
  // Noms arabes
  nomAr: text("nom_ar"),
  prenomAr: text("prenom_ar"),
  
  // Informations personnelles
  genre: varchar("genre", { length: 10 }),
  dateNaissance: text("date_naissance"),
  lieuNaissance: text("lieu_naissance"),
  
  // Informations Bac
  serieBac: text("serie_bac"),
  annee: integer("annee"),
  typeBac: varchar("type_bac", { length: 100 }),
  
  // Localisation
  region: text("region"),
  province: text("province"),
  commune: text("commune"),
  
  // Contact
  telephone: varchar("telephone", { length: 50 }),
  email: text("email"),
  
  // Notes et scores
  score: text("score"),
  moyenneNationale: text("moyenne_nationale"),
  moyenneRegionale: text("moyenne_regionale"),
  
  // Parcours universitaire
  parcours: text("parcours").notNull(),
  parcoursAbr: varchar("parcours_abr", { length: 20 }),
  anneeUniversitaire: varchar("annee_universitaire", { length: 20 }),
  niveau: varchar("niveau", { length: 50 }),
  statut: text("statut"),
  anneeInscription: integer("annee_inscription"),
  
  // Timestamps
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Table d'historique des attestations
export const attestationHistorique = pgTable("attestation_historique", {
  id: serial("id").primaryKey(),
  inscritId: integer("inscrit_id").notNull().references(() => inscrits.id),
  typeAttestation: varchar("type_attestation", { length: 50 }).notNull(),
  dateGeneration: timestamp("date_generation").notNull().defaultNow(),
  generatedBy: text("generated_by").notNull(),
  downloadCount: integer("download_count").notNull().default(1),
});

// Relations
export const inscritsRelations = relations(inscrits, ({ many }) => ({
  attestations: many(attestationHistorique),
}));

export const attestationHistoriqueRelations = relations(attestationHistorique, ({ one }) => ({
  inscrit: one(inscrits, {
    fields: [attestationHistorique.inscritId],
    references: [inscrits.id],
  }),
}));

// Schémas de validation
export const insertInscritSchema = createInsertSchema(inscrits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateInscritSchema = insertInscritSchema.partial();

export const retireInscritSchema = z.object({
  retraitMotif: z.string().min(1, "Le motif de retrait est requis"),
});

export const insertAttestationHistoriqueSchema = createInsertSchema(attestationHistorique).omit({
  id: true,
  dateGeneration: true,
});

// Schémas pour les opérations
export const generateAttestationSchema = z.object({
  type: z.enum(["inscription", "scolarité"]),
});

export const batchAttestationSchema = z.object({
  studentIds: z.array(z.number()).min(1, "Au moins un étudiant doit être sélectionné"),
  type: z.enum(["inscription", "scolarité"]),
});

export const exportExcelSchema = z.object({
  filters: z.object({
    parcours: z.string().optional(),
    niveau: z.string().optional(),
    annee: z.number().optional(),
    search: z.string().optional(),
  }).optional(),
  columns: z.array(z.string()).min(1, "Au moins une colonne doit être sélectionnée"),
});

// Types TypeScript
export type Inscrit = typeof inscrits.$inferSelect;
export type InsertInscrit = z.infer<typeof insertInscritSchema>;
export type UpdateInscrit = z.infer<typeof updateInscritSchema>;
export type AttestationHistorique = typeof attestationHistorique.$inferSelect;
export type InsertAttestationHistorique = z.infer<typeof insertAttestationHistoriqueSchema>;

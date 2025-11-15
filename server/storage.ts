import { 
  inscrits, 
  attestationHistorique,
  type Inscrit, 
  type InsertInscrit,
  type UpdateInscrit,
  type AttestationHistorique,
  type InsertAttestationHistorique
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, like, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Opérations sur les inscrits
  getInscrits(filters?: {
    parcours?: string;
    niveau?: string;
    annee?: number;
    search?: string;
  }): Promise<Inscrit[]>;
  getInscritById(id: number): Promise<Inscrit | undefined>;
  getInscritByCode(code: string): Promise<Inscrit | undefined>;
  createInscrit(inscrit: InsertInscrit): Promise<Inscrit>;
  updateInscrit(id: number, inscrit: UpdateInscrit): Promise<Inscrit | undefined>;
  deleteInscrit(id: number): Promise<boolean>;
  
  // Opérations sur les attestations
  createAttestation(attestation: InsertAttestationHistorique): Promise<AttestationHistorique>;
  getAttestationsByInscrit(inscritId: number): Promise<AttestationHistorique[]>;
  
  // Statistiques
  getStats(): Promise<{
    total: number;
    parParcours: { parcours: string; count: number }[];
    parNiveau: { niveau: string; count: number }[];
  }>;
}

export class DatabaseStorage implements IStorage {
  async getInscrits(filters?: {
    parcours?: string;
    niveau?: string;
    annee?: number;
    search?: string;
  }): Promise<Inscrit[]> {
    const conditions = [];
    
    if (filters?.parcours) {
      conditions.push(eq(inscrits.parcours, filters.parcours));
    }
    
    if (filters?.niveau) {
      conditions.push(eq(inscrits.niveau, filters.niveau));
    }
    
    if (filters?.annee) {
      conditions.push(eq(inscrits.annee, filters.annee));
    }
    
    if (filters?.search) {
      const searchPattern = `%${filters.search}%`;
      conditions.push(
        or(
          like(inscrits.code, searchPattern),
          like(inscrits.nomFr, searchPattern),
          like(inscrits.prenomFr, searchPattern),
          like(inscrits.cin, searchPattern),
          like(inscrits.email, searchPattern)
        )!
      );
    }
    
    if (conditions.length === 0) {
      return await db
        .select()
        .from(inscrits)
        .orderBy(inscrits.nomFr, inscrits.prenomFr);
    }
    
    return await db
      .select()
      .from(inscrits)
      .where(and(...conditions))
      .orderBy(inscrits.nomFr, inscrits.prenomFr);
  }

  async getInscritById(id: number): Promise<Inscrit | undefined> {
    const [inscrit] = await db
      .select()
      .from(inscrits)
      .where(eq(inscrits.id, id));
    return inscrit || undefined;
  }

  async getInscritByCode(code: string): Promise<Inscrit | undefined> {
    const [inscrit] = await db
      .select()
      .from(inscrits)
      .where(eq(inscrits.code, code));
    return inscrit || undefined;
  }

  async createInscrit(insertInscrit: InsertInscrit): Promise<Inscrit> {
    const [inscrit] = await db
      .insert(inscrits)
      .values(insertInscrit)
      .returning();
    return inscrit;
  }

  async updateInscrit(id: number, updateData: UpdateInscrit): Promise<Inscrit | undefined> {
    const [inscrit] = await db
      .update(inscrits)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(inscrits.id, id))
      .returning();
    return inscrit || undefined;
  }

  async deleteInscrit(id: number): Promise<boolean> {
    const result = await db
      .delete(inscrits)
      .where(eq(inscrits.id, id));
    return true;
  }

  async createAttestation(attestation: InsertAttestationHistorique): Promise<AttestationHistorique> {
    const [created] = await db
      .insert(attestationHistorique)
      .values(attestation)
      .returning();
    return created;
  }

  async getAttestationsByInscrit(inscritId: number): Promise<AttestationHistorique[]> {
    return await db
      .select()
      .from(attestationHistorique)
      .where(eq(attestationHistorique.inscritId, inscritId))
      .orderBy(desc(attestationHistorique.dateGeneration));
  }

  async getStats(): Promise<{
    total: number;
    parParcours: { parcours: string; count: number }[];
    parNiveau: { niveau: string; count: number }[];
  }> {
    const total = await db
      .select({ count: sql<number>`count(*)` })
      .from(inscrits)
      .then(rows => Number(rows[0].count));

    const parParcours = await db
      .select({
        parcours: inscrits.parcours,
        count: sql<number>`count(*)`,
      })
      .from(inscrits)
      .groupBy(inscrits.parcours)
      .then(rows => rows.map(r => ({ parcours: r.parcours, count: Number(r.count) })));

    const parNiveau = await db
      .select({
        niveau: inscrits.niveau,
        count: sql<number>`count(*)`,
      })
      .from(inscrits)
      .groupBy(inscrits.niveau)
      .then(rows => rows.map(r => ({ niveau: r.niveau || "Non spécifié", count: Number(r.count) })));

    return { total, parParcours, parNiveau };
  }
}

export const storage = new DatabaseStorage();

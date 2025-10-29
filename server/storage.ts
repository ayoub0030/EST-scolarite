// Referenced from blueprint:javascript_database - updated for school management system
import { 
  etudiants, 
  attestationHistorique,
  type Etudiant, 
  type InsertEtudiant,
  type UpdateEtudiant,
  type AttestationHistorique,
  type InsertAttestationHistorique
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, like, desc, sql } from "drizzle-orm";

export interface IStorage {
  // Student operations
  getStudents(filters?: {
    parcours?: string;
    annee?: string;
    search?: string;
    isRetired?: boolean;
  }): Promise<Etudiant[]>;
  getStudentById(id: number): Promise<Etudiant | undefined>;
  getStudentByCNE(cne: string): Promise<Etudiant | undefined>;
  createStudent(student: InsertEtudiant): Promise<Etudiant>;
  updateStudent(id: number, student: UpdateEtudiant): Promise<Etudiant | undefined>;
  retireStudent(id: number, motif: string): Promise<Etudiant | undefined>;
  
  // Attestation operations
  createAttestation(attestation: InsertAttestationHistorique): Promise<AttestationHistorique>;
  getAttestationsByStudent(studentId: number): Promise<AttestationHistorique[]>;
}

export class DatabaseStorage implements IStorage {
  async getStudents(filters?: {
    parcours?: string;
    annee?: string;
    search?: string;
    isRetired?: boolean;
  }): Promise<Etudiant[]> {
    const conditions = [];
    
    // Default to active students only
    conditions.push(eq(etudiants.isRetired, filters?.isRetired ?? false));
    
    if (filters?.parcours) {
      conditions.push(eq(etudiants.parcours, filters.parcours));
    }
    
    if (filters?.annee) {
      conditions.push(eq(etudiants.annee, filters.annee));
    }
    
    if (filters?.search) {
      const searchPattern = `%${filters.search}%`;
      conditions.push(
        or(
          like(etudiants.cne, searchPattern),
          like(etudiants.nomFr, searchPattern),
          like(etudiants.prenomFr, searchPattern),
          like(etudiants.cin, searchPattern)
        )!
      );
    }
    
    return await db
      .select()
      .from(etudiants)
      .where(and(...conditions))
      .orderBy(etudiants.nomFr, etudiants.prenomFr);
  }

  async getStudentById(id: number): Promise<Etudiant | undefined> {
    const [student] = await db
      .select()
      .from(etudiants)
      .where(eq(etudiants.id, id));
    return student || undefined;
  }

  async getStudentByCNE(cne: string): Promise<Etudiant | undefined> {
    const [student] = await db
      .select()
      .from(etudiants)
      .where(eq(etudiants.cne, cne));
    return student || undefined;
  }

  async createStudent(insertStudent: InsertEtudiant): Promise<Etudiant> {
    const [student] = await db
      .insert(etudiants)
      .values(insertStudent)
      .returning();
    return student;
  }

  async updateStudent(id: number, updateData: UpdateEtudiant): Promise<Etudiant | undefined> {
    const [student] = await db
      .update(etudiants)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(etudiants.id, id))
      .returning();
    return student || undefined;
  }

  async retireStudent(id: number, motif: string): Promise<Etudiant | undefined> {
    const [student] = await db
      .update(etudiants)
      .set({
        isRetired: true,
        retraitDate: new Date(),
        retraitMotif: motif,
        updatedAt: new Date(),
      })
      .where(eq(etudiants.id, id))
      .returning();
    return student || undefined;
  }

  async createAttestation(attestation: InsertAttestationHistorique): Promise<AttestationHistorique> {
    const [created] = await db
      .insert(attestationHistorique)
      .values(attestation)
      .returning();
    return created;
  }

  async getAttestationsByStudent(studentId: number): Promise<AttestationHistorique[]> {
    return await db
      .select()
      .from(attestationHistorique)
      .where(eq(attestationHistorique.etudiantId, studentId))
      .orderBy(desc(attestationHistorique.dateGeneration));
  }
}

export const storage = new DatabaseStorage();

import type {
  AssetRecord,
  BusinessOutcome,
  ClientRecord,
  LegalPageRecord,
  ProjectRecord,
  SupportingEvidence,
} from '../schemas/content.ts';

export interface ContentRegistry {
  clients: readonly ClientRecord[];
  assets: readonly AssetRecord[];
  outcomes: readonly BusinessOutcome[];
  evidence: readonly SupportingEvidence[];
  projects: readonly ProjectRecord[];
  legal: LegalPageRecord | null;
}

/**
 * Approved production content registry.
 * Intentionally empty until verified client records, approved original photography/media,
 * reviewed bilingual copy, supporting evidence, and legal privacy approval are supplied.
 */
export const productionRegistry: ContentRegistry = {
  clients: [],
  assets: [],
  outcomes: [],
  evidence: [],
  projects: [],
  legal: null,
};

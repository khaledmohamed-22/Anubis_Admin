// Document upload and preview. Never writes documents to localStorage.
import { backend } from "./backend";
import { currentActor } from "./actor";
import { DOCUMENT_REQUIREMENTS, DOCUMENT_RULES } from "../../config";

export const documentService = {
  requirements: () => DOCUMENT_REQUIREMENTS,
  rules: () => DOCUMENT_RULES,
  validate: (file, requirementKey) =>
    backend.validateFileFor(file, requirementKey),
  upload: ({ file, requirementKey, onProgress }) =>
    backend.uploadFile({ file, requirementKey, onProgress }),
  discard: (id) => backend.discardUpload(id),
  // Returns { url, name, type }. The caller must URL.revokeObjectURL(url).
  preview: ({ applicationId, documentId }) =>
    backend.getDocumentPreview(currentActor(), { applicationId, documentId }),
};

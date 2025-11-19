/**
 * DTOs para el endpoint GET /positions/:id/candidates
 * 
 * Estos DTOs definen la estructura de datos para obtener
 * la lista de candidatos en proceso para una posición específica.
 */

/**
 * DTO que representa un candidato en el kanban de una posición
 */
export interface PositionCandidateDto {
  /** ID del candidato */
  candidateId: number;
  
  /** Nombre completo del candidato (firstName + lastName) */
  fullName: string;
  
  /** ID del paso actual en el proceso de entrevista */
  currentInterviewStep: number;
  
  /** Nombre del paso actual para mostrar en la UI */
  currentInterviewStepName: string;
  
  /** Promedio de scores de todas las entrevistas del candidato.
   *  Será null si el candidato no tiene entrevistas realizadas */
  averageScore: number | null;
  
  /** ID de la aplicación */
  applicationId: number;
  
  /** Fecha en que se realizó la aplicación */
  applicationDate: Date;
}

/**
 * DTO para la respuesta completa del endpoint
 */
export interface PositionCandidatesResponseDto {
  /** ID de la posición */
  positionId: number;
  
  /** Título de la posición */
  positionTitle: string;
  
  /** Lista de candidatos en proceso para esta posición */
  candidates: PositionCandidateDto[];
  
  /** Total de candidatos (útil para paginación futura) */
  total: number;
}


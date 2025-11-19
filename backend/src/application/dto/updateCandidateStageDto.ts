/**
 * DTOs para el endpoint PUT /candidates/:id/stage
 * 
 * Estos DTOs definen la estructura de datos para actualizar
 * la etapa del proceso de entrevista de un candidato.
 */

/**
 * DTO para el request de actualización de etapa
 */
export interface UpdateCandidateStageDto {
  /** ID del nuevo paso (stage) al que se mueve el candidato */
  interviewStepId: number;
}

/**
 * DTO para la respuesta después de actualizar la etapa
 */
export interface UpdatedCandidateStageResponseDto {
  /** ID de la aplicación actualizada */
  applicationId: number;
  
  /** ID del candidato */
  candidateId: number;
  
  /** Nombre completo del candidato */
  candidateName: string;
  
  /** Información del paso anterior */
  previousInterviewStep: {
    /** ID del paso anterior */
    id: number;
    /** Nombre del paso anterior */
    name: string;
  };
  
  /** Información del paso actual (nuevo) */
  currentInterviewStep: {
    /** ID del paso actual */
    id: number;
    /** Nombre del paso actual */
    name: string;
  };
  
  /** Fecha y hora de la actualización */
  updatedAt: Date;
}


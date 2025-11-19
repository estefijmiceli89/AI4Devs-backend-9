import { PrismaClient } from '@prisma/client';
import { ValidationError, NotFoundError } from '../utils/errors';
import { UpdateCandidateStageDto } from '../dto/updateCandidateStageDto';

const prisma = new PrismaClient();

/**
 * Validador para operaciones relacionadas con la actualización de etapas de candidatos
 * 
 * Implementa validaciones en cascada: primero formato, luego existencia,
 * finalmente reglas de negocio.
 */
export class CandidateStageValidator {
  /**
   * Valida el formato del DTO de actualización de etapa
   * 
   * @param data - Datos del request a validar
   * @returns DTO validado
   * @throws ValidationError si el formato es inválido
   */
  static validateUpdateStageDto(data: any): UpdateCandidateStageDto {
    if (!data || typeof data !== 'object') {
      throw new ValidationError('Request body must be an object');
    }

    if (data.interviewStepId === undefined || data.interviewStepId === null) {
      throw new ValidationError('interviewStepId is required');
    }

    const interviewStepId = this.validateInterviewStepId(data.interviewStepId);

    return {
      interviewStepId,
    };
  }

  /**
   * Valida que el candidateId tenga el formato correcto
   * 
   * @param candidateId - ID del candidato a validar
   * @returns El ID validado como número
   * @throws ValidationError si el formato es inválido
   */
  static validateCandidateId(candidateId: any): number {
    if (typeof candidateId !== 'number' && typeof candidateId !== 'string') {
      throw new ValidationError('Candidate ID must be a number or string');
    }

    const id = typeof candidateId === 'string' ? parseInt(candidateId, 10) : candidateId;

    if (isNaN(id) || !Number.isInteger(id) || id <= 0) {
      throw new ValidationError('Candidate ID must be a positive integer');
    }

    return id;
  }

  /**
   * Valida que el candidato existe en la base de datos
   * 
   * @param candidateId - ID del candidato a verificar
   * @throws NotFoundError si el candidato no existe
   */
  static async validateCandidateExists(candidateId: number): Promise<void> {
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
    });

    if (!candidate) {
      throw new NotFoundError('Candidate', candidateId);
    }
  }

  /**
   * Valida que el interviewStepId tenga el formato correcto
   * 
   * @param interviewStepId - ID del paso de entrevista a validar
   * @returns El ID validado como número
   * @throws ValidationError si el formato es inválido
   */
  static validateInterviewStepId(interviewStepId: any): number {
    if (typeof interviewStepId !== 'number' && typeof interviewStepId !== 'string') {
      throw new ValidationError('Interview Step ID must be a number or string');
    }

    const id = typeof interviewStepId === 'string' ? parseInt(interviewStepId, 10) : interviewStepId;

    if (isNaN(id) || !Number.isInteger(id) || id <= 0) {
      throw new ValidationError('Interview Step ID must be a positive integer');
    }

    return id;
  }

  /**
   * Valida que el paso de entrevista existe en la base de datos
   * 
   * @param interviewStepId - ID del paso de entrevista a verificar
   * @throws NotFoundError si el paso no existe
   */
  static async validateInterviewStepExists(interviewStepId: number): Promise<void> {
    const interviewStep = await prisma.interviewStep.findUnique({
      where: { id: interviewStepId },
    });

    if (!interviewStep) {
      throw new NotFoundError('Interview Step', interviewStepId);
    }
  }

  /**
   * Valida que el candidato tiene una aplicación activa
   * 
   * @param candidateId - ID del candidato
   * @returns ID de la aplicación encontrada
   * @throws NotFoundError si el candidato no tiene aplicación
   */
  static async validateCandidateHasApplication(candidateId: number): Promise<number> {
    const application = await prisma.application.findFirst({
      where: { candidateId },
    });

    if (!application) {
      throw new NotFoundError('Application for candidate', candidateId);
    }

    return application.id;
  }

  /**
   * Valida que el nuevo stage pertenece al flujo correcto de la posición
   * 
   * Esta es una validación de regla de negocio: el candidato solo puede
   * moverse a un stage que pertenece al mismo flujo de entrevistas
   * de la posición para la cual aplicó.
   * 
   * @param candidateId - ID del candidato
   * @param interviewStepId - ID del nuevo paso de entrevista
   * @throws ValidationError si el stage no pertenece al flujo correcto
   */
  static async validateStageBelongsToPositionFlow(
    candidateId: number,
    interviewStepId: number
  ): Promise<void> {
    // Obtener la aplicación del candidato
    const application = await prisma.application.findFirst({
      where: { candidateId },
      include: {
        position: {
          include: {
            interviewFlow: {
              include: {
                interviewSteps: true,
              },
            },
          },
        },
      },
    });

    if (!application) {
      throw new NotFoundError('Application for candidate', candidateId);
    }

    // Verificar que el nuevo interviewStep pertenece al mismo flujo
    const flowId = application.position.interviewFlowId;
    const validStepIds = application.position.interviewFlow.interviewSteps.map(step => step.id);

    if (!validStepIds.includes(interviewStepId)) {
      throw new ValidationError(
        `Interview Step ${interviewStepId} does not belong to the interview flow ` +
        `(flowId: ${flowId}) for this candidate's position`
      );
    }
  }

  /**
   * Valida todo el proceso de actualización de etapa
   * Método de conveniencia que ejecuta todas las validaciones en orden
   * 
   * @param candidateId - ID del candidato
   * @param data - Datos del request
   * @returns DTO validado y ID de la aplicación
   * @throws ValidationError o NotFoundError según corresponda
   */
  static async validateUpdateStage(
    candidateId: any,
    data: any
  ): Promise<{ dto: UpdateCandidateStageDto; applicationId: number }> {
    // 1. Validar formato de IDs
    const validatedCandidateId = this.validateCandidateId(candidateId);
    const dto = this.validateUpdateStageDto(data);

    // 2. Validar existencia de recursos
    await this.validateCandidateExists(validatedCandidateId);
    await this.validateInterviewStepExists(dto.interviewStepId);

    // 3. Validar reglas de negocio
    const applicationId = await this.validateCandidateHasApplication(validatedCandidateId);
    await this.validateStageBelongsToPositionFlow(validatedCandidateId, dto.interviewStepId);

    return { dto, applicationId };
  }
}


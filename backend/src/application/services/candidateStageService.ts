import { PrismaClient } from '@prisma/client';
import { CandidateStageValidator } from '../validators/candidateStageValidator';
import {
  UpdateCandidateStageDto,
  UpdatedCandidateStageResponseDto,
} from '../dto/updateCandidateStageDto';

const prisma = new PrismaClient();

/**
 * Servicio para actualizar la etapa de un candidato en el proceso de entrevistas
 * 
 * Sigue el principio de responsabilidad única (SRP):
 * - Solo se encarga de actualizar la etapa de un candidato
 * - Delega validaciones a CandidateStageValidator
 * - Retorna DTOs, no entidades de dominio
 */
export class CandidateStageService {
  /**
   * Actualiza la etapa (currentInterviewStep) de un candidato
   * 
   * @param candidateId - ID del candidato
   * @param data - Datos del request con el nuevo interviewStepId
   * @returns Información de la actualización con datos anteriores y nuevos
   * @throws ValidationError si los datos son inválidos
   * @throws NotFoundError si el candidato, aplicación o step no existen
   */
  static async updateCandidateStage(
    candidateId: any,
    data: any
  ): Promise<UpdatedCandidateStageResponseDto> {
    // Validar todos los datos (formato, existencia, reglas de negocio)
    const { dto, applicationId } = await CandidateStageValidator.validateUpdateStage(
      candidateId,
      data
    );

    // Obtener aplicación actual con información completa del paso anterior
    const currentApplication = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        interviewStep: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!currentApplication) {
      throw new Error('Application not found after validation'); // No debería pasar
    }

    // Guardar información del paso anterior para la respuesta
    const previousInterviewStep = {
      id: currentApplication.interviewStep.id,
      name: currentApplication.interviewStep.name,
    };

    const candidateName = `${currentApplication.candidate.firstName} ${currentApplication.candidate.lastName}`;

    // Actualizar la etapa del candidato
    const updatedApplication = await prisma.application.update({
      where: { id: applicationId },
      data: {
        currentInterviewStep: dto.interviewStepId,
      },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
        interviewStep: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Construir respuesta con información anterior y nueva
    return {
      applicationId: updatedApplication.id,
      candidateId: updatedApplication.candidate.id,
      candidateName,
      previousInterviewStep,
      currentInterviewStep: {
        id: updatedApplication.interviewStep.id,
        name: updatedApplication.interviewStep.name,
      },
      updatedAt: new Date(),
    };
  }
}

// Exportar función de conveniencia para mantener compatibilidad
export const updateCandidateStage = CandidateStageService.updateCandidateStage.bind(
  CandidateStageService
);


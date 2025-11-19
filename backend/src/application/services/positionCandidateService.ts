import { PrismaClient } from '@prisma/client';
import { PositionValidator } from '../validators/positionValidator';
import {
  PositionCandidateDto,
  PositionCandidatesResponseDto,
} from '../dto/positionCandidatesDto';
import { calculateAverageScore } from '../utils/scoreUtils';

const prisma = new PrismaClient();

/**
 * Tipo para la aplicación con todas las relaciones necesarias
 */
type ApplicationWithRelations = {
  id: number;
  candidateId: number;
  currentInterviewStep: number;
  applicationDate: Date;
  candidate: {
    id: number;
    firstName: string;
    lastName: string;
  };
  interviewStep: {
    id: number;
    name: string;
  };
  interviews: Array<{
    score: number | null;
  }>;
  position: {
    id: number;
    title: string;
  };
};

/**
 * Servicio para obtener candidatos en proceso de una posición
 * 
 * Sigue el principio de responsabilidad única (SRP):
 * - Solo se encarga de obtener y formatear candidatos de una posición
 * - Delega validaciones a PositionValidator
 * - Retorna DTOs, no entidades de dominio
 */
export class PositionCandidateService {
  /**
   * Construye un DTO de candidato a partir de una aplicación con relaciones
   * 
   * @param application - Aplicación con todas las relaciones cargadas
   * @returns DTO del candidato para el kanban
   */
  private static buildPositionCandidateDto(
    application: ApplicationWithRelations
  ): PositionCandidateDto {
    const fullName = `${application.candidate.firstName} ${application.candidate.lastName}`;
    const averageScore = calculateAverageScore(application.interviews);

    return {
      candidateId: application.candidate.id,
      fullName,
      currentInterviewStep: application.currentInterviewStep,
      currentInterviewStepName: application.interviewStep.name,
      averageScore,
      applicationId: application.id,
      applicationDate: application.applicationDate,
    };
  }

  /**
   * Obtiene todos los candidatos en proceso para una posición específica
   * 
   * @param positionId - ID de la posición
   * @returns Lista de candidatos con información para el kanban
   * @throws ValidationError si el positionId es inválido
   * @throws NotFoundError si la posición no existe
   */
  static async getPositionCandidates(
    positionId: any
  ): Promise<PositionCandidatesResponseDto> {
    // Validar positionId (formato y existencia)
    const validatedPositionId = await PositionValidator.validatePosition(positionId);

    // Consulta optimizada: una sola query con todos los includes necesarios
    // Evita N+1 queries usando includes y select
    const applications = await prisma.application.findMany({
      where: {
        positionId: validatedPositionId,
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
        interviews: {
          where: {
            score: {
              not: null, // Solo entrevistas con score
            },
          },
          select: {
            score: true,
          },
        },
        position: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        applicationDate: 'desc', // Más recientes primero
      },
    });

    // Si no hay candidatos, retornar array vacío (no es un error)
    if (applications.length === 0) {
      // Necesitamos obtener el título de la posición aunque no haya candidatos
      const position = await prisma.position.findUnique({
        where: { id: validatedPositionId },
        select: { title: true },
      });

      return {
        positionId: validatedPositionId,
        positionTitle: position?.title || 'Unknown Position',
        candidates: [],
        total: 0,
      };
    }

    // Construir DTOs para cada candidato
    const candidates: PositionCandidateDto[] = applications.map((application) =>
      this.buildPositionCandidateDto(application as ApplicationWithRelations)
    );

    // Construir respuesta
    return {
      positionId: validatedPositionId,
      positionTitle: applications[0].position.title,
      candidates,
      total: candidates.length,
    };
  }
}

// Exportar función de conveniencia para mantener compatibilidad
export const getPositionCandidates = PositionCandidateService.getPositionCandidates.bind(
  PositionCandidateService
);


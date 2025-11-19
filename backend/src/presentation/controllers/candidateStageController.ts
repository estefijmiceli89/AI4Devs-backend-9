import { Request, Response } from 'express';
import { updateCandidateStage } from '../../application/services/candidateStageService';
import { ErrorHandler } from '../../application/utils/errorHandler';

/**
 * Controlador para el endpoint PUT /candidates/:id/stage
 * 
 * Sigue el principio de responsabilidad única (SRP):
 * - Solo maneja HTTP (request/response)
 * - Delega toda la lógica de negocio al servicio
 * - Maneja errores usando ErrorHandler centralizado
 */
export const updateCandidateStageController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Extraer candidateId de los parámetros de la ruta
    const candidateId = req.params.id;

    // Extraer body del request (contiene interviewStepId)
    const body = req.body;

    // Llamar al servicio (este se encarga de validar y actualizar)
    const result = await updateCandidateStage(candidateId, body);

    // Enviar respuesta exitosa
    res.status(200).json({
      data: result,
    });
  } catch (error) {
    // Manejar errores de forma centralizada
    ErrorHandler.handle(error, res);
  }
};


import { Request, Response } from 'express';
import { getPositionCandidates } from '../../application/services/positionCandidateService';
import { ErrorHandler } from '../../application/utils/errorHandler';

/**
 * Controlador para el endpoint GET /positions/:id/candidates
 * 
 * Sigue el principio de responsabilidad única (SRP):
 * - Solo maneja HTTP (request/response)
 * - Delega toda la lógica de negocio al servicio
 * - Maneja errores usando ErrorHandler centralizado
 */
export const getPositionCandidatesController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Extraer positionId de los parámetros de la ruta
    const positionId = req.params.id;

    // Llamar al servicio (este se encarga de validar y obtener los datos)
    const result = await getPositionCandidates(positionId);

    // Enviar respuesta exitosa
    res.status(200).json({
      data: result,
    });
  } catch (error) {
    // Manejar errores de forma centralizada
    ErrorHandler.handle(error, res);
  }
};


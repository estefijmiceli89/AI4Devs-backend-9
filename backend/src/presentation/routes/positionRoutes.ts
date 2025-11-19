import { Router } from 'express';
import { getPositionCandidatesController } from '../controllers/positionCandidateController';

const router = Router();

/**
 * GET /positions/:id/candidates
 * 
 * Obtiene todos los candidatos en proceso para una posición específica.
 * Retorna información básica de cada candidato incluyendo:
 * - Nombre completo
 * - Etapa actual del proceso
 * - Puntuación media de entrevistas
 */
router.get('/:id/candidates', getPositionCandidatesController);

export default router;


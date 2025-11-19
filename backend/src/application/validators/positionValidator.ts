import { PrismaClient } from '@prisma/client';
import { ValidationError, NotFoundError } from '../utils/errors';

const prisma = new PrismaClient();

/**
 * Validador para operaciones relacionadas con posiciones
 * 
 * Sigue el principio de responsabilidad única (SRP) al separar
 * las validaciones de formato y existencia.
 */
export class PositionValidator {
  /**
   * Valida que el positionId tenga el formato correcto
   * (número entero positivo)
   * 
   * @param positionId - ID de la posición a validar
   * @returns El ID validado como número
   * @throws ValidationError si el formato es inválido
   */
  static validatePositionId(positionId: any): number {
    if (typeof positionId !== 'number' && typeof positionId !== 'string') {
      throw new ValidationError('Position ID must be a number or string');
    }

    const id = typeof positionId === 'string' ? parseInt(positionId, 10) : positionId;

    if (isNaN(id) || !Number.isInteger(id) || id <= 0) {
      throw new ValidationError('Position ID must be a positive integer');
    }

    return id;
  }

  /**
   * Valida que la posición existe en la base de datos
   * 
   * @param positionId - ID de la posición a verificar
   * @throws NotFoundError si la posición no existe
   */
  static async validatePositionExists(positionId: number): Promise<void> {
    const position = await prisma.position.findUnique({
      where: { id: positionId },
    });

    if (!position) {
      throw new NotFoundError('Position', positionId);
    }
  }

  /**
   * Valida tanto el formato como la existencia de la posición
   * Método de conveniencia que combina ambas validaciones
   * 
   * @param positionId - ID de la posición a validar
   * @returns El ID validado como número
   * @throws ValidationError si el formato es inválido
   * @throws NotFoundError si la posición no existe
   */
  static async validatePosition(positionId: any): Promise<number> {
    const id = this.validatePositionId(positionId);
    await this.validatePositionExists(id);
    return id;
  }
}


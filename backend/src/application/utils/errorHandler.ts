import { Response } from 'express';
import { ValidationError, NotFoundError } from './errors';

/**
 * Manejo centralizado de errores para toda la aplicación
 * 
 * Sigue el principio DRY al centralizar el manejo de errores
 * y garantiza respuestas HTTP consistentes en todos los endpoints.
 */
export class ErrorHandler {
  /**
   * Maneja errores y envía la respuesta HTTP apropiada
   * 
   * @param error - Error capturado (puede ser de cualquier tipo)
   * @param res - Objeto Response de Express
   */
  static handle(error: unknown, res: Response): void {
    // ValidationError: errores de validación (400 Bad Request)
    if (error instanceof ValidationError) {
      res.status(400).json({
        error: 'Validation Error',
        message: error.message,
      });
      return;
    }

    // NotFoundError: recurso no encontrado (404 Not Found)
    if (error instanceof NotFoundError) {
      res.status(404).json({
        error: 'Not Found',
        message: error.message,
      });
      return;
    }

    // Error genérico de JavaScript/TypeScript
    if (error instanceof Error) {
      // Log del error para debugging (en producción usar un logger apropiado)
      console.error('Unexpected error:', error);
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' 
          ? error.message 
          : 'An unexpected error occurred',
      });
      return;
    }

    // Error desconocido (no es una instancia de Error)
    console.error('Unknown error:', error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Unknown error',
    });
  }
}


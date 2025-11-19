/**
 * Clases de error personalizadas para el manejo de errores en la aplicación
 * 
 * Estas clases permiten un manejo centralizado y consistente de errores
 * siguiendo las mejores prácticas de manejo de excepciones.
 */

/**
 * Error de validación: se lanza cuando los datos de entrada no son válidos
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
    // Mantiene el stack trace para debugging
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error de recurso no encontrado: se lanza cuando un recurso solicitado no existe
 */
export class NotFoundError extends Error {
  constructor(resource: string, id: number) {
    super(`${resource} with id ${id} not found`);
    this.name = 'NotFoundError';
    Error.captureStackTrace(this, this.constructor);
  }
}


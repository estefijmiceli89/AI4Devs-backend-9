/**
 * Utilidades para cálculos relacionados con scores de entrevistas
 * 
 * Funciones helper reutilizables que siguen el principio DRY
 */

/**
 * Calcula el promedio de scores de una lista de entrevistas
 * 
 * @param interviews - Lista de entrevistas con scores
 * @returns Promedio de scores o null si no hay entrevistas con score
 */
export const calculateAverageScore = (interviews: Array<{ score: number | null }>): number | null => {
  if (!interviews || interviews.length === 0) {
    return null;
  }

  const scoresWithValues = interviews
    .map(interview => interview.score)
    .filter((score): score is number => score !== null && score !== undefined);

  if (scoresWithValues.length === 0) {
    return null;
  }

  const sum = scoresWithValues.reduce((acc, score) => acc + score, 0);
  return Math.round((sum / scoresWithValues.length) * 100) / 100; // Redondear a 2 decimales
};


# Prompts Utilizados en el Proyecto

Este archivo contiene los prompts que se han utilizado durante el desarrollo del proyecto para mantener un registro de las decisiones y solicitudes realizadas.

---

## Prompt 1: Documentación de Mejores Prácticas

**Prompt:**
```
Como expert backend engineer quiero que crees un markdown en backend con las mejores practicas a usar para la creacion de nuevos endpoints listadas a continuacion. Por favor completalo para que que este completo y eficiente. tambien crea un archivo prompts.md en la raiz del proyecto con los prompts que voy utilizando a partir de ahora.

1. Domain-Driven Design (DDD)
2. Principios SOLID y DRY
3. Patrones de Diseño
   - Singleton: Garantiza que una clase tenga solo una instancia y proporciona un punto de acceso global a ella.
   - Factory: Crea objetos sin especificar la clase exacta del objeto que se creará.
   - Observer: Permite que un objeto notifique a otros objetos sobre cambios en su estado.
   - Strategy: Permite definir una familia de algoritmos, encapsular cada uno de ellos y hacerlos intercambiables.
```

---

## Prompt 2: Endpoints para Kanban de Candidatos

**Prompt:**
```
Ahora crea el prompt perfecto para realizar esta actividad aplicando las mejores practicas de @BEST_PRACTICES.md. Poner que sea por etapas, y que primero plantee la estrategia a seguir por etapa y luego espere confirmacion para refactor de codigo. Estapa por etapa

Tu misión en este ejercicio es crear dos nuevos endpoints que nos permitirán manipular la lista de candidatos de una aplicación en una interfaz tipo kanban.

GET /positions/:id/candidates

Este endpoint recogerá todos los candidatos en proceso para una determinada posición, es decir, todas las aplicaciones para un determinado positionID. Debe proporcionar la siguiente información básica:

Nombre completo del candidato (de la tabla candidate).

current_interview_step: en qué fase del proceso está el candidato (de la tabla application).

La puntuación media del candidato. Recuerda que cada entrevist (interview) realizada por el candidato tiene un score

PUT /candidates/:id/stage

Este endpoint actualizará la etapa del candidato movido. Permite modificar la fase actual del proceso de entrevista en la que se encuentra un candidato específico.
```

---

## Prompt 3: Implementación de Endpoints Kanban con Mejores Prácticas

**Prompt:**
```
Como expert backend engineer, implementa los siguientes endpoints siguiendo estrictamente las mejores prácticas documentadas en backend/BEST_PRACTICES.md. IMPORTANTE: Trabaja por ETAPAS, primero plantea la estrategia y espera confirmación antes de implementar el código.

ENDPOINT 1: GET /positions/:id/candidates
- Obtener todos los candidatos en proceso para una posición específica
- Retornar: nombre completo del candidato, current_interview_step (de application), y puntuación media (promedio de scores de todas las interviews del candidato)
- Validar que el positionId existe
- Manejar casos donde no hay candidatos o no hay entrevistas

ENDPOINT 2: PUT /candidates/:id/stage
- Actualizar la etapa (currentInterviewStep) de un candidato específico
- Validar que el candidateId y el nuevo interviewStepId existen
- Validar que el nuevo stage es válido para el flujo de entrevistas
- Retornar la aplicación actualizada con información completa

METODOLOGÍA DE TRABAJO POR ETAPAS:

Para cada etapa, debes:
1. PRIMERO: Plantear la estrategia detallada de implementación
   - Explicar qué archivos se crearán/modificarán
   - Describir la estructura de cada componente
   - Justificar las decisiones de diseño según DDD, SOLID y DRY
   - Mostrar la estructura de datos (DTOs, interfaces)
   - Explicar las validaciones necesarias
   - Describir el manejo de errores
   
2. ESPERAR: Confirmación del usuario antes de continuar

3. LUEGO: Implementar el código solo después de recibir confirmación

ETAPAS DE IMPLEMENTACIÓN:

ETAPA 1: Análisis y Diseño de DTOs
- Analizar los datos necesarios para cada endpoint
- Diseñar los DTOs de request y response
- Plantear la estrategia de estructura de datos
- ESPERAR CONFIRMACIÓN antes de crear archivos

ETAPA 2: Validadores
- Diseñar las validaciones necesarias para cada endpoint
- Planificar las clases de validación siguiendo DRY
- Explicar cómo se reutilizarán las validaciones
- ESPERAR CONFIRMACIÓN antes de implementar

ETAPA 3: Servicios de Aplicación
- Implementar servicios como CLASES con métodos estáticos (siguiendo SRP - Single Responsibility Principle)
- Cada servicio será una clase dedicada a una responsabilidad específica:
  * PositionCandidateService: solo maneja la obtención de candidatos de una posición
  * CandidateStageService: solo maneja la actualización de etapa de un candidato
- Diseñar la lógica de negocio para cada endpoint dentro de los métodos estáticos
- Planificar las consultas a la base de datos (optimizadas, evitando N+1 queries)
- Explicar el cálculo del promedio de scores (usar función utilitaria reutilizable)
- Diseñar el manejo de casos edge (sin candidatos, sin entrevistas)
- Exportar funciones de conveniencia al final para mantener compatibilidad con código existente
- ESPERAR CONFIRMACIÓN antes de implementar

ETAPA 4: Controladores
- Diseñar los controladores HTTP
- Planificar el manejo de errores centralizado
- Explicar los códigos HTTP y formatos de respuesta
- ESPERAR CONFIRMACIÓN antes de implementar

ETAPA 5: Rutas
- Diseñar la estructura de rutas
- Planificar rutas anidadas si es necesario
- Explicar cómo se registrarán en index.ts
- ESPERAR CONFIRMACIÓN antes de implementar

ETAPA 6: Integración y Refactor Final
- Revisar que todo sigue las mejores prácticas
- Verificar principios SOLID y DRY
- Asegurar que no hay código duplicado
- Optimizar consultas si es necesario
- Probar endpoints
- Actualizar readme
- ESPERAR CONFIRMACIÓN antes de finalizar

REQUISITOS DE IMPLEMENTACIÓN (aplicar en cada etapa):

1. DOMAIN-DRIVEN DESIGN (DDD):
   - Crear/actualizar modelos de dominio en domain/models/ si es necesario
   - Lógica de negocio en los modelos, no en controladores
   - Servicios de aplicación en application/services/ para orquestar operaciones

2. PRINCIPIOS SOLID Y DRY:
   - Separar responsabilidades: validadores, servicios, controladores
   - Reutilizar código común (cálculo de promedio, validaciones)
   - Crear DTOs en application/dto/ para request/response
   - Manejo centralizado de errores

3. ESTRUCTURA DE ARCHIVOS:
   - DTOs: 
     * application/dto/positionCandidatesDto.ts (para GET /positions/:id/candidates)
     * application/dto/updateCandidateStageDto.ts (para PUT /candidates/:id/stage)
   - Validadores: 
     * application/validators/positionValidator.ts (validaciones para positionId)
     * application/validators/candidateStageValidator.ts (validaciones para actualización de etapa)
   - Servicios (implementados como clases con métodos estáticos):
     * application/services/positionCandidateService.ts (clase PositionCandidateService)
     * application/services/candidateStageService.ts (clase CandidateStageService)
   - Utilidades:
     * application/utils/scoreUtils.ts (función calculateAverageScore reutilizable)
     * application/utils/errors.ts (clases de error personalizadas)
   - Controladores: Se pueden agregar en presentation/controllers/ o integrar en controladores existentes
   - Rutas: Actualizar candidateRoutes.ts para agregar PUT /candidates/:id/stage y crear/actualizar positionRoutes.ts para GET /positions/:id/candidates

4. VALIDACIONES:
   - Validar que positionId existe y es válido
   - Validar que candidateId existe
   - Validar que interviewStepId existe y pertenece al flujo correcto
   - Validar formato de IDs (números enteros)

5. MANEJO DE ERRORES:
   - Usar clases de error personalizadas (NotFoundError, ValidationError)
   - Manejo centralizado con ErrorHandler
   - Mensajes de error claros y descriptivos

6. CONSULTAS OPTIMIZADAS:
   - Usar Prisma includes para traer relaciones necesarias
   - Calcular promedio de scores eficientemente (usar agregación de Prisma cuando sea posible)
   - Evitar N+1 queries

7. RESPUESTAS:
   - Formato consistente: { data: ... } para éxito
   - Códigos HTTP apropiados (200, 201, 400, 404, 500)
   - Incluir información completa pero no excesiva

INICIA CON LA ETAPA 1: Plantea la estrategia completa para los DTOs y espera mi confirmación antes de crear cualquier archivo.
```

---

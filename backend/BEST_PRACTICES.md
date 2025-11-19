# Mejores Prácticas para Creación de Endpoints

Este documento describe las mejores prácticas y patrones de diseño a seguir al crear nuevos endpoints en el backend.

## Tabla de Contenidos

1. [Domain-Driven Design (DDD)](#domain-driven-design-ddd)
2. [Principios SOLID y DRY](#principios-solid-y-dry)
3. [Patrones de Diseño](#patrones-de-diseño)
4. [Estructura de Archivos](#estructura-de-archivos)
5. [Flujo de Creación de Endpoints](#flujo-de-creación-de-endpoints)
6. [Ejemplos Prácticos](#ejemplos-prácticos)

---

## Domain-Driven Design (DDD)

### Conceptos Fundamentales

**DDD** organiza el código alrededor del dominio del negocio, separando la lógica de negocio de la infraestructura.

### Capas de la Arquitectura

```
src/
├── domain/           # Capa de Dominio (Lógica de Negocio)
│   └── models/      # Entidades del dominio
├── application/     # Capa de Aplicación (Casos de Uso)
│   ├── services/    # Servicios de aplicación
│   └── validator.ts # Validaciones
└── presentation/    # Capa de Presentación (Interfaz)
    ├── controllers/ # Controladores HTTP
    └── routes/      # Rutas HTTP
```

### Reglas de DDD

1. **Entidades del Dominio** (`domain/models/`)
   - Contienen la lógica de negocio
   - Son independientes de la infraestructura
   - Ejemplo: `Candidate`, `Company`, `Position`

2. **Servicios de Aplicación** (`application/services/`)
   - Orquestan las operaciones de negocio
   - Coordinan múltiples entidades
   - No contienen lógica de negocio directa

3. **Controladores** (`presentation/controllers/`)
   - Manejan HTTP requests/responses
   - Delegan a los servicios de aplicación
   - No contienen lógica de negocio

### Ejemplo de Separación

```typescript
// ❌ MAL: Lógica de negocio en el controlador
export const addCandidateController = async (req: Request, res: Response) => {
    if (req.body.email.includes('@')) {
        // Validación y lógica mezclada
        const candidate = await prisma.candidate.create({...});
    }
};

// ✅ BIEN: Separación correcta
// Controller (presentation/controllers/candidateController.ts)
export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidate = await addCandidate(req.body);
        res.status(201).json({ data: candidate });
    } catch (error) {
        handleError(error, res);
    }
};

// Service (application/services/candidateService.ts)
export const addCandidate = async (candidateData: any) => {
    validateCandidateData(candidateData);
    const candidate = new Candidate(candidateData);
    return await candidate.save();
};

// Domain Model (domain/models/Candidate.ts)
export class Candidate {
    async save() {
        // Lógica de negocio aquí
        return await prisma.candidate.create({...});
    }
}
```

---

## Principios SOLID y DRY

### SOLID

#### 1. **S - Single Responsibility Principle (SRP)**

Cada clase/función debe tener una sola razón para cambiar.

```typescript
// ❌ MAL: Múltiples responsabilidades
class CandidateManager {
    async create(data: any) { /* ... */ }
    async validate(data: any) { /* ... */ }
    async sendEmail(data: any) { /* ... */ }
    async generateReport(data: any) { /* ... */ }
}

// ✅ BIEN: Responsabilidades separadas
class CandidateService {
    async create(data: any) { /* ... */ }
}

class CandidateValidator {
    validate(data: any) { /* ... */ }
}

class EmailService {
    async send(data: any) { /* ... */ }
}
```

#### 2. **O - Open/Closed Principle (OCP)**

Abierto para extensión, cerrado para modificación.

```typescript
// ✅ BIEN: Extensible sin modificar código existente
interface ValidationStrategy {
    validate(data: any): boolean;
}

class EmailValidationStrategy implements ValidationStrategy {
    validate(data: any): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
    }
}

class PhoneValidationStrategy implements ValidationStrategy {
    validate(data: any): boolean {
        return /^\+?\d{10,15}$/.test(data.phone);
    }
}

class Validator {
    constructor(private strategies: ValidationStrategy[]) {}
    
    validate(data: any): boolean {
        return this.strategies.every(strategy => strategy.validate(data));
    }
}
```

#### 3. **L - Liskov Substitution Principle (LSP)**

Las clases derivadas deben poder sustituir a sus clases base.

```typescript
// ✅ BIEN: Cualquier implementación de Repository puede usarse
interface Repository<T> {
    findById(id: number): Promise<T | null>;
    save(entity: T): Promise<T>;
}

class CandidateRepository implements Repository<Candidate> {
    async findById(id: number) { /* ... */ }
    async save(entity: Candidate) { /* ... */ }
}

class CompanyRepository implements Repository<Company> {
    async findById(id: number) { /* ... */ }
    async save(entity: Company) { /* ... */ }
}
```

#### 4. **I - Interface Segregation Principle (ISP)**

No forzar a las clases a implementar interfaces que no usan.

```typescript
// ❌ MAL: Interface demasiado grande
interface DataManager {
    create(data: any): Promise<any>;
    update(id: number, data: any): Promise<any>;
    delete(id: number): Promise<void>;
    sendEmail(data: any): Promise<void>;
    generateReport(data: any): Promise<string>;
}

// ✅ BIEN: Interfaces segregadas
interface Repository<T> {
    create(data: T): Promise<T>;
    update(id: number, data: Partial<T>): Promise<T>;
    delete(id: number): Promise<void>;
}

interface EmailService {
    send(data: any): Promise<void>;
}

interface ReportService {
    generate(data: any): Promise<string>;
}
```

#### 5. **D - Dependency Inversion Principle (DIP)**

Depender de abstracciones, no de concreciones.

```typescript
// ❌ MAL: Dependencia directa de Prisma
class CandidateService {
    private prisma = new PrismaClient();
    
    async findById(id: number) {
        return this.prisma.candidate.findUnique({ where: { id } });
    }
}

// ✅ BIEN: Dependencia de abstracción
interface ICandidateRepository {
    findById(id: number): Promise<Candidate | null>;
}

class PrismaCandidateRepository implements ICandidateRepository {
    constructor(private prisma: PrismaClient) {}
    
    async findById(id: number) {
        return this.prisma.candidate.findUnique({ where: { id } });
    }
}

class CandidateService {
    constructor(private repository: ICandidateRepository) {}
    
    async findById(id: number) {
        return this.repository.findById(id);
    }
}
```

### DRY (Don't Repeat Yourself)

#### Ejemplos de Aplicación

```typescript
// ❌ MAL: Código duplicado
export const addCandidate = async (data: any) => {
    if (!data.email || !data.email.includes('@')) {
        throw new Error('Invalid email');
    }
    // ...
};

export const updateCandidate = async (id: number, data: any) => {
    if (!data.email || !data.email.includes('@')) {
        throw new Error('Invalid email');
    }
    // ...
};

// ✅ BIEN: Validación reutilizable
class CandidateValidator {
    static validateEmail(email: string): void {
        if (!email || !email.includes('@')) {
            throw new Error('Invalid email');
        }
    }
}

export const addCandidate = async (data: any) => {
    CandidateValidator.validateEmail(data.email);
    // ...
};

export const updateCandidate = async (id: number, data: any) => {
    CandidateValidator.validateEmail(data.email);
    // ...
};
```

```typescript
// ✅ BIEN: Manejo de errores centralizado
class ErrorHandler {
    static handle(error: unknown, res: Response): void {
        if (error instanceof ValidationError) {
            res.status(400).json({ error: error.message });
        } else if (error instanceof NotFoundError) {
            res.status(404).json({ error: error.message });
        } else {
            console.error(error);
            res.status(500).json({ error: 'Internal server error' });
        }
    }
}

// Uso en controladores
export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const candidate = await findCandidateById(parseInt(req.params.id));
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};
```

---

## Patrones de Diseño

### 1. Singleton

Garantiza que una clase tenga solo una instancia y proporciona un punto de acceso global.

#### Uso en el Proyecto

```typescript
// ✅ Implementación Singleton para PrismaClient
// src/infrastructure/database/PrismaClient.ts
import { PrismaClient } from '@prisma/client';

class DatabaseClient {
    private static instance: PrismaClient;

    private constructor() {}

    static getInstance(): PrismaClient {
        if (!DatabaseClient.instance) {
            DatabaseClient.instance = new PrismaClient({
                log: ['query', 'error', 'warn'],
            });
        }
        return DatabaseClient.instance;
    }
}

export default DatabaseClient.getInstance();

// Uso en servicios
import prisma from '../infrastructure/database/PrismaClient';

class CandidateService {
    async findById(id: number) {
        return prisma.candidate.findUnique({ where: { id } });
    }
}
```

#### Cuándo Usar Singleton

- ✅ Cliente de base de datos (PrismaClient)
- ✅ Configuración global
- ✅ Logger
- ❌ Evitar para servicios de negocio (usar inyección de dependencias)

### 2. Factory

Crea objetos sin especificar la clase exacta del objeto que se creará.

#### Ejemplo: Factory para Validadores

```typescript
// ✅ Factory Pattern para crear validadores
interface Validator {
    validate(data: any): ValidationResult;
}

class EmailValidator implements Validator {
    validate(data: any): ValidationResult {
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email);
        return {
            isValid,
            errors: isValid ? [] : ['Invalid email format']
        };
    }
}

class PhoneValidator implements Validator {
    validate(data: any): ValidationResult {
        const isValid = /^\+?\d{10,15}$/.test(data.phone);
        return {
            isValid,
            errors: isValid ? [] : ['Invalid phone format']
        };
    }
}

class ValidatorFactory {
    static create(type: 'email' | 'phone'): Validator {
        switch (type) {
            case 'email':
                return new EmailValidator();
            case 'phone':
                return new PhoneValidator();
            default:
                throw new Error(`Unknown validator type: ${type}`);
        }
    }
}

// Uso
const emailValidator = ValidatorFactory.create('email');
const result = emailValidator.validate({ email: 'test@example.com' });
```

#### Ejemplo: Factory para Repositorios

```typescript
// ✅ Factory para crear repositorios
interface Repository<T> {
    findById(id: number): Promise<T | null>;
    findAll(): Promise<T[]>;
}

class RepositoryFactory {
    static create<T>(entity: string): Repository<T> {
        const prisma = DatabaseClient.getInstance();
        
        switch (entity) {
            case 'candidate':
                return new PrismaCandidateRepository(prisma);
            case 'company':
                return new PrismaCompanyRepository(prisma);
            default:
                throw new Error(`Unknown entity: ${entity}`);
        }
    }
}
```

### 3. Observer

Permite que un objeto notifique a otros objetos sobre cambios en su estado.

#### Ejemplo: Observer para Eventos de Candidatos

```typescript
// ✅ Observer Pattern para eventos
interface Observer {
    update(event: string, data: any): void;
}

interface Subject {
    subscribe(observer: Observer): void;
    unsubscribe(observer: Observer): void;
    notify(event: string, data: any): void;
}

class CandidateEventEmitter implements Subject {
    private observers: Observer[] = [];

    subscribe(observer: Observer): void {
        this.observers.push(observer);
    }

    unsubscribe(observer: Observer): void {
        const index = this.observers.indexOf(observer);
        if (index > -1) {
            this.observers.splice(index, 1);
        }
    }

    notify(event: string, data: any): void {
        this.observers.forEach(observer => observer.update(event, data));
    }
}

// Observadores concretos
class EmailNotificationService implements Observer {
    update(event: string, data: any): void {
        if (event === 'candidate.created') {
            this.sendWelcomeEmail(data);
        }
    }

    private sendWelcomeEmail(candidate: Candidate): void {
        console.log(`Sending welcome email to ${candidate.email}`);
    }
}

class AuditLogService implements Observer {
    update(event: string, data: any): void {
        console.log(`[AUDIT] ${event}:`, data);
    }
}

// Uso en el servicio
class CandidateService {
    constructor(private eventEmitter: CandidateEventEmitter) {}

    async create(data: any): Promise<Candidate> {
        const candidate = await this.saveCandidate(data);
        
        // Notificar a los observadores
        this.eventEmitter.notify('candidate.created', candidate);
        
        return candidate;
    }
}

// Configuración
const eventEmitter = new CandidateEventEmitter();
eventEmitter.subscribe(new EmailNotificationService());
eventEmitter.subscribe(new AuditLogService());

const candidateService = new CandidateService(eventEmitter);
```

### 4. Strategy

Permite definir una familia de algoritmos, encapsular cada uno de ellos y hacerlos intercambiables.

#### Ejemplo: Strategy para Validación

```typescript
// ✅ Strategy Pattern para validaciones
interface ValidationStrategy {
    validate(data: any): ValidationResult;
}

class EmailValidationStrategy implements ValidationStrategy {
    validate(data: any): ValidationResult {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return {
            isValid: emailRegex.test(data.email),
            error: emailRegex.test(data.email) ? null : 'Invalid email format'
        };
    }
}

class PhoneValidationStrategy implements ValidationStrategy {
    validate(data: any): ValidationResult {
        const phoneRegex = /^\+?\d{10,15}$/;
        return {
            isValid: phoneRegex.test(data.phone),
            error: phoneRegex.test(data.phone) ? null : 'Invalid phone format'
        };
    }
}

class RequiredFieldValidationStrategy implements ValidationStrategy {
    constructor(private field: string) {}

    validate(data: any): ValidationResult {
        const value = data[this.field];
        return {
            isValid: value !== undefined && value !== null && value !== '',
            error: value ? null : `${this.field} is required`
        };
    }
}

class Validator {
    private strategies: ValidationStrategy[] = [];

    addStrategy(strategy: ValidationStrategy): Validator {
        this.strategies.push(strategy);
        return this;
    }

    validate(data: any): ValidationResult {
        for (const strategy of this.strategies) {
            const result = strategy.validate(data);
            if (!result.isValid) {
                return result;
            }
        }
        return { isValid: true, error: null };
    }
}

// Uso
const validator = new Validator()
    .addStrategy(new RequiredFieldValidationStrategy('email'))
    .addStrategy(new EmailValidationStrategy())
    .addStrategy(new RequiredFieldValidationStrategy('phone'))
    .addStrategy(new PhoneValidationStrategy());

const result = validator.validate({ email: 'test@example.com', phone: '+1234567890' });
```

#### Ejemplo: Strategy para Algoritmos de Búsqueda

```typescript
// ✅ Strategy para diferentes algoritmos de búsqueda
interface SearchStrategy {
    search(query: string, data: any[]): any[];
}

class ExactMatchSearchStrategy implements SearchStrategy {
    search(query: string, data: any[]): any[] {
        return data.filter(item => 
            item.name.toLowerCase() === query.toLowerCase()
        );
    }
}

class PartialMatchSearchStrategy implements SearchStrategy {
    search(query: string, data: any[]): any[] {
        return data.filter(item => 
            item.name.toLowerCase().includes(query.toLowerCase())
        );
    }
}

class FuzzySearchStrategy implements SearchStrategy {
    search(query: string, data: any[]): any[] {
        // Implementación de búsqueda difusa
        return data.filter(item => {
            const similarity = this.calculateSimilarity(query, item.name);
            return similarity > 0.7;
        });
    }

    private calculateSimilarity(str1: string, str2: string): number {
        // Algoritmo de similitud (Levenshtein, etc.)
        return 0.8; // Simplificado
    }
}

class SearchService {
    constructor(private strategy: SearchStrategy) {}

    setStrategy(strategy: SearchStrategy): void {
        this.strategy = strategy;
    }

    search(query: string, data: any[]): any[] {
        return this.strategy.search(query, data);
    }
}

// Uso
const searchService = new SearchService(new PartialMatchSearchStrategy());
const results = searchService.search('john', candidates);

// Cambiar estrategia dinámicamente
searchService.setStrategy(new FuzzySearchStrategy());
const fuzzyResults = searchService.search('jon', candidates);
```

---

## Estructura de Archivos

### Estructura Recomendada para un Nuevo Endpoint

```
src/
├── domain/
│   └── models/
│       └── [Entity].ts          # Entidad del dominio
├── application/
│   ├── services/
│   │   └── [entity]Service.ts   # Lógica de aplicación
│   ├── validators/
│   │   └── [entity]Validator.ts # Validaciones específicas
│   └── dto/
│       └── [entity]Dto.ts       # Data Transfer Objects
└── presentation/
    ├── controllers/
    │   └── [entity]Controller.ts # Controladores HTTP
    └── routes/
        └── [entity]Routes.ts     # Rutas HTTP
```

### Ejemplo Completo: Endpoint para Companies

```
src/
├── domain/
│   └── models/
│       └── Company.ts
├── application/
│   ├── services/
│   │   └── companyService.ts
│   ├── validators/
│   │   └── companyValidator.ts
│   └── dto/
│       └── createCompanyDto.ts
└── presentation/
    ├── controllers/
    │   └── companyController.ts
    └── routes/
        └── companyRoutes.ts
```

---

## Flujo de Creación de Endpoints

### Paso 1: Definir el Modelo de Dominio

```typescript
// domain/models/Company.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class Company {
    id?: number;
    name: string;

    constructor(data: any) {
        this.id = data.id;
        this.name = data.name;
    }

    async save() {
        if (this.id) {
            return await prisma.company.update({
                where: { id: this.id },
                data: { name: this.name }
            });
        } else {
            return await prisma.company.create({
                data: { name: this.name }
            });
        }
    }

    static async findOne(id: number): Promise<Company | null> {
        const data = await prisma.company.findUnique({
            where: { id }
        });
        return data ? new Company(data) : null;
    }

    static async findAll(): Promise<Company[]> {
        const data = await prisma.company.findMany();
        return data.map(item => new Company(item));
    }
}
```

### Paso 2: Crear el DTO (Data Transfer Object)

```typescript
// application/dto/createCompanyDto.ts
export interface CreateCompanyDto {
    name: string;
}

export interface UpdateCompanyDto {
    name?: string;
}
```

### Paso 3: Crear el Validador

```typescript
// application/validators/companyValidator.ts
import { CreateCompanyDto, UpdateCompanyDto } from '../dto/createCompanyDto';

export class CompanyValidator {
    static validateCreate(data: CreateCompanyDto): void {
        if (!data.name || data.name.trim().length === 0) {
            throw new Error('Company name is required');
        }
        
        if (data.name.length < 2 || data.name.length > 100) {
            throw new Error('Company name must be between 2 and 100 characters');
        }
    }

    static validateUpdate(data: UpdateCompanyDto): void {
        if (data.name !== undefined) {
            if (data.name.trim().length === 0) {
                throw new Error('Company name cannot be empty');
            }
            if (data.name.length < 2 || data.name.length > 100) {
                throw new Error('Company name must be between 2 and 100 characters');
            }
        }
    }
}
```

### Paso 4: Crear el Servicio de Aplicación

```typescript
// application/services/companyService.ts
import { Company } from '../../domain/models/Company';
import { CreateCompanyDto, UpdateCompanyDto } from '../dto/createCompanyDto';
import { CompanyValidator } from '../validators/companyValidator';

export const createCompany = async (data: CreateCompanyDto) => {
    CompanyValidator.validateCreate(data);
    const company = new Company(data);
    return await company.save();
};

export const getCompanyById = async (id: number) => {
    const company = await Company.findOne(id);
    if (!company) {
        throw new Error('Company not found');
    }
    return company;
};

export const getAllCompanies = async () => {
    return await Company.findAll();
};

export const updateCompany = async (id: number, data: UpdateCompanyDto) => {
    CompanyValidator.validateUpdate(data);
    const company = await Company.findOne(id);
    if (!company) {
        throw new Error('Company not found');
    }
    Object.assign(company, data);
    return await company.save();
};

export const deleteCompany = async (id: number) => {
    const company = await Company.findOne(id);
    if (!company) {
        throw new Error('Company not found');
    }
    // Implementar lógica de eliminación
    return { success: true };
};
```

### Paso 5: Crear el Controlador

```typescript
// presentation/controllers/companyController.ts
import { Request, Response } from 'express';
import {
    createCompany,
    getCompanyById,
    getAllCompanies,
    updateCompany,
    deleteCompany
} from '../../application/services/companyService';
import { ErrorHandler } from '../../application/utils/errorHandler';

export const createCompanyController = async (req: Request, res: Response) => {
    try {
        const company = await createCompany(req.body);
        res.status(201).json({ data: company });
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};

export const getCompanyByIdController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const company = await getCompanyById(id);
        res.json({ data: company });
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};

export const getAllCompaniesController = async (req: Request, res: Response) => {
    try {
        const companies = await getAllCompanies();
        res.json({ data: companies });
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};

export const updateCompanyController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const company = await updateCompany(id, req.body);
        res.json({ data: company });
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};

export const deleteCompanyController = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        await deleteCompany(id);
        res.status(204).send();
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};
```

### Paso 6: Crear las Rutas

```typescript
// presentation/routes/companyRoutes.ts
import { Router } from 'express';
import {
    createCompanyController,
    getCompanyByIdController,
    getAllCompaniesController,
    updateCompanyController,
    deleteCompanyController
} from '../controllers/companyController';

const router = Router();

router.post('/', createCompanyController);
router.get('/', getAllCompaniesController);
router.get('/:id', getCompanyByIdController);
router.put('/:id', updateCompanyController);
router.delete('/:id', deleteCompanyController);

export default router;
```

### Paso 7: Registrar las Rutas en index.ts

```typescript
// src/index.ts
import companyRoutes from './presentation/routes/companyRoutes';

// ... código existente ...

app.use('/companies', companyRoutes);
```

---

## Ejemplos Prácticos

### Ejemplo 1: Endpoint con Validación Compleja

```typescript
// application/validators/candidateValidator.ts
export class CandidateValidator {
    static validate(data: any): void {
        this.validateEmail(data.email);
        this.validateName(data.firstName, 'firstName');
        this.validateName(data.lastName, 'lastName');
        this.validatePhone(data.phone);
    }

    private static validateEmail(email: string): void {
        if (!email) {
            throw new Error('Email is required');
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new Error('Invalid email format');
        }
    }

    private static validateName(name: string, field: string): void {
        if (!name || name.trim().length < 2) {
            throw new Error(`${field} must be at least 2 characters`);
        }
        if (name.length > 100) {
            throw new Error(`${field} must be less than 100 characters`);
        }
    }

    private static validatePhone(phone?: string): void {
        if (phone && !/^\+?\d{10,15}$/.test(phone)) {
            throw new Error('Invalid phone format');
        }
    }
}
```

### Ejemplo 2: Endpoint con Manejo de Errores Robusto

```typescript
// application/utils/errorHandler.ts
import { Response } from 'express';

export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'ValidationError';
    }
}

export class NotFoundError extends Error {
    constructor(resource: string, id: number) {
        super(`${resource} with id ${id} not found`);
        this.name = 'NotFoundError';
    }
}

export class ErrorHandler {
    static handle(error: unknown, res: Response): void {
        if (error instanceof ValidationError) {
            res.status(400).json({
                error: 'Validation Error',
                message: error.message
            });
        } else if (error instanceof NotFoundError) {
            res.status(404).json({
                error: 'Not Found',
                message: error.message
            });
        } else if (error instanceof Error) {
            console.error('Unexpected error:', error);
            res.status(500).json({
                error: 'Internal Server Error',
                message: 'An unexpected error occurred'
            });
        } else {
            res.status(500).json({
                error: 'Internal Server Error',
                message: 'Unknown error'
            });
        }
    }
}
```

### Ejemplo 3: Endpoint con Paginación

```typescript
// application/services/candidateService.ts
export const getCandidatesPaginated = async (
    page: number = 1,
    limit: number = 10
) => {
    const skip = (page - 1) * limit;
    const [candidates, total] = await Promise.all([
        prisma.candidate.findMany({
            skip,
            take: limit,
            orderBy: { id: 'asc' }
        }),
        prisma.candidate.count()
    ]);

    return {
        data: candidates,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

// presentation/controllers/candidateController.ts
export const getCandidatesPaginatedController = async (
    req: Request,
    res: Response
) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const result = await getCandidatesPaginated(page, limit);
        res.json(result);
    } catch (error) {
        ErrorHandler.handle(error, res);
    }
};
```

---

## Checklist para Nuevos Endpoints

- [ ] ✅ Modelo de dominio creado con lógica de negocio
- [ ] ✅ DTOs definidos para request/response
- [ ] ✅ Validaciones implementadas y reutilizables
- [ ] ✅ Servicio de aplicación orquesta la lógica
- [ ] ✅ Controlador maneja HTTP sin lógica de negocio
- [ ] ✅ Rutas definidas y registradas
- [ ] ✅ Manejo de errores centralizado
- [ ] ✅ Código sigue principios SOLID
- [ ] ✅ No hay duplicación de código (DRY)
- [ ] ✅ Patrones de diseño aplicados cuando es apropiado
- [ ] ✅ Tests unitarios (opcional pero recomendado)

---

## Recursos Adicionales

- [Domain-Driven Design](https://martinfowler.com/bliki/DomainDrivenDesign.html)
- [SOLID Principles](https://en.wikipedia.org/wiki/SOLID)
- [Design Patterns](https://refactoring.guru/design-patterns)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)

---

**Última actualización:** 2024-11-19


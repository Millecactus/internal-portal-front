// Types de contrats disponibles
export enum ContractType {
    CDI = 'CDI',
    CDD = 'CDD',
    APPRENTICESHIP = 'Contrat d\'apprentissage',
    PROFESSIONAL = 'Contrat pro',
    INTERNSHIP = 'Stage',
    FREELANCE = 'Freelance'
}

// Types de temps de travail
export enum WorkTimeType {
    HOURS_35 = '35h',
    HOURS_37_5 = '37.5h',
    DAYS_FORFAIT = 'Forfait jours'
}

// Interface pour un utilisateur
export interface User {
    _id: string;
    firstname: string;
    lastname: string;
    isActive: boolean;
    workContracts: string[];
    createdAt: string;
    updatedAt: string;
}

// Interface pour un contrat de travail
export interface WorkContract {
    _id: string;
    user: string | User;
    contractType: ContractType;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    annualCost: number;
    monthlyCost: number;
    dailyCost: number;
    annualSalary?: number; // Nouveau champ pour le salaire brut annuel (CDI/CDD)
    annualSalaryToDailyCostCoefficient?: number; // Coefficient pour calculer le coût journalier
    weeklyHours: WorkTimeType;
    hasRTT: boolean;
    documents: string[];
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

// Interface pour la réponse paginée des utilisateurs
export interface UsersResponse {
    data: User[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        itemsPerPage: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

// Interface pour la réponse paginée des contrats
export interface ContractsResponse {
    data: WorkContract[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        itemsPerPage: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

// Interface pour les options disponibles
export interface ContractOptions {
    contractTypes: ContractType[];
    workTimeTypes: WorkTimeType[];
}

// Interface pour créer un nouveau contrat
export interface CreateContractData {
    user: string;
    contractType: ContractType;
    startDate: string;
    endDate?: string;
    annualCost: number;
    monthlyCost: number;
    dailyCost: number;
    annualSalary?: number; // Nouveau champ pour le salaire brut annuel (CDI/CDD)
    annualSalaryToDailyCostCoefficient?: number; // Coefficient pour calculer le coût journalier
    weeklyHours: WorkTimeType;
    notes?: string;
}

// Interface pour clôturer un contrat
export interface CloseContractData {
    endDate: string;
    newContract: CreateContractData;
}

// Interface pour les paramètres de recherche des utilisateurs
export interface UserSearchParams {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

// Interface pour les paramètres de recherche des contrats
export interface ContractSearchParams {
    page?: number;
    limit?: number;
    contractType?: string;
    isActive?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

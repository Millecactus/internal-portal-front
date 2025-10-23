import { fetchAPI } from './api-request-utils';
import {
    User,
    WorkContract,
    UsersResponse,
    ContractsResponse,
    ContractOptions,
    CreateContractData,
    CloseContractData,
    UserSearchParams,
    ContractSearchParams
} from '@/types/work-contract';

// Réexporter les types pour faciliter l'importation
export type { WorkContract, User, ContractOptions, CreateContractData, CloseContractData };

// API pour les utilisateurs
export const userAPI = {
    // Récupérer tous les utilisateurs avec leurs contrats
    async getUsers(params: UserSearchParams = {}): Promise<UsersResponse> {
        const searchParams = new URLSearchParams();

        if (params.page) searchParams.append('page', params.page.toString());
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.search) searchParams.append('search', params.search);
        if (params.sortBy) searchParams.append('sortBy', params.sortBy);
        if (params.sortOrder) searchParams.append('sortOrder', params.sortOrder);

        const response = await fetchAPI(`/work-contract-admin/users?${searchParams.toString()}`);
        return response.json();
    },

    // Récupérer un utilisateur par ID avec ses contrats
    async getUserById(id: string): Promise<User> {
        const response = await fetchAPI(`/work-contract-admin/users/${id}`);
        return response.json();
    },

    // Récupérer les contrats d'un utilisateur
    async getUserContracts(userId: string): Promise<WorkContract[]> {
        const response = await fetchAPI(`/work-contract-admin/users/${userId}/contracts`);
        return response.json();
    },

    // Créer un nouvel utilisateur
    async createUser(userData: Partial<User>): Promise<User> {
        const response = await fetchAPI('/work-contract-admin/users', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        return response.json();
    },

    // Modifier un utilisateur
    async updateUser(id: string, userData: Partial<User>): Promise<User> {
        const response = await fetchAPI(`/work-contract-admin/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
        return response.json();
    }
};

// API pour les contrats
export const contractAPI = {
    // Récupérer tous les contrats
    async getContracts(params: ContractSearchParams = {}): Promise<ContractsResponse> {
        const searchParams = new URLSearchParams();

        if (params.page) searchParams.append('page', params.page.toString());
        if (params.limit) searchParams.append('limit', params.limit.toString());
        if (params.contractType) searchParams.append('contractType', params.contractType);
        if (params.isActive) searchParams.append('isActive', params.isActive);
        if (params.sortBy) searchParams.append('sortBy', params.sortBy);
        if (params.sortOrder) searchParams.append('sortOrder', params.sortOrder);

        const response = await fetchAPI(`/work-contract-admin/contracts?${searchParams.toString()}`);
        return response.json();
    },

    // Récupérer un contrat par ID
    async getContractById(id: string): Promise<WorkContract> {
        const response = await fetchAPI(`/work-contract-admin/contracts/${id}`);
        return response.json();
    },

    // Créer un nouveau contrat
    async createContract(contractData: CreateContractData): Promise<WorkContract> {
        const response = await fetchAPI('/work-contract-admin/contracts', {
            method: 'POST',
            body: JSON.stringify(contractData)
        });
        return response.json();
    },

    // Clôturer un contrat (créer un avenant)
    async closeContract(id: string, closeData: CloseContractData): Promise<{ oldContract: WorkContract; newContract: WorkContract }> {
        const response = await fetchAPI(`/work-contract-admin/contracts/${id}/close`, {
            method: 'POST',
            body: JSON.stringify(closeData)
        });
        return response.json();
    },

    // Supprimer un contrat
    async deleteContract(id: string): Promise<void> {
        await fetchAPI(`/work-contract-admin/contracts/${id}`, {
            method: 'DELETE'
        });
    },

    // Ajouter un document à un contrat
    async addDocument(contractId: string, documentId: string): Promise<{ message: string; contract: WorkContract }> {
        const response = await fetchAPI(`/work-contract-admin/contracts/${contractId}/documents`, {
            method: 'POST',
            body: JSON.stringify({ documentId })
        });
        return response.json();
    },

    // Supprimer un document d'un contrat
    async removeDocument(contractId: string, documentId: string): Promise<{ message: string; contract: WorkContract }> {
        const response = await fetchAPI(`/work-contract-admin/contracts/${contractId}/documents/${documentId}`, {
            method: 'DELETE'
        });
        return response.json();
    },

    // Télécharger un document de contrat
    async downloadDocument(documentId: string): Promise<Blob> {
        const response = await fetchAPI(`/edrm-storage/files/${documentId}/download`);
        return response.blob();
    }
};

// API pour les options
export const optionsAPI = {
    // Récupérer les options disponibles
    async getOptions(): Promise<ContractOptions> {
        const response = await fetchAPI('/work-contract-admin/options');
        return response.json();
    }
};

// Fonctions utilitaires
export const workContractUtils = {
    // Formater une date pour l'affichage
    formatDate(dateString: string): string {
        return new Date(dateString).toLocaleDateString('fr-FR');
    },

    // Formater un montant pour l'affichage
    formatAmount(amount: number): string {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(amount);
    },

    // Obtenir le statut d'un contrat
    getContractStatus(contract: WorkContract): string {
        if (!contract.isActive) {
            return 'Clôturé';
        }

        const now = new Date();
        const startDate = new Date(contract.startDate);
        const endDate = contract.endDate ? new Date(contract.endDate) : null;

        if (startDate > now) {
            return 'À venir';
        } else if (endDate && endDate < now) {
            return 'Expiré';
        } else {
            return 'Actif';
        }
    },

    // Obtenir la couleur du statut
    getStatusColor(status: string): string {
        switch (status) {
            case 'Actif':
                return 'bg-green-100 text-green-800';
            case 'Clôturé':
                return 'bg-gray-100 text-gray-800';
            case 'À venir':
                return 'bg-blue-100 text-blue-800';
            case 'Expiré':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    }
};


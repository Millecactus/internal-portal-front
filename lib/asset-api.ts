import { fetchAPI } from './api-request-utils';
import { Asset, AssetFilters, AssetListResponse, AssetFormData, AssetNotesResponse } from '@/types/asset';

export class AssetAPI {
    /**
     * Récupère la liste des assets avec filtres et pagination
     */
    static async getAssets(filters: AssetFilters = {}): Promise<AssetListResponse> {
        const params = new URLSearchParams();

        if (filters.search) params.append('search', filters.search);
        if (filters.status && filters.status !== 'all') params.append('status', filters.status);
        if (filters.category && filters.category !== 'all') params.append('category', filters.category);
        if (filters.assignedUser && filters.assignedUser !== 'all') params.append('assignedUser', filters.assignedUser);
        if (filters.sortBy) params.append('sortBy', filters.sortBy);
        if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());

        const queryString = params.toString();
        const url = `/assets${queryString ? `?${queryString}` : ''}`;

        const response = await fetchAPI(url, { method: 'GET' });
        return response.json();
    }

    /**
     * Récupère un asset par son ID
     */
    static async getAsset(id: string): Promise<Asset> {
        const response = await fetchAPI(`/assets/${id}`, { method: 'GET' });
        return response.json();
    }

    /**
     * Crée un nouvel asset
     */
    static async createAsset(assetData: AssetFormData): Promise<Asset> {
        const response = await fetchAPI('/assets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(assetData),
        });
        return response.json();
    }

    /**
     * Met à jour un asset
     */
    static async updateAsset(id: string, assetData: Partial<AssetFormData>): Promise<Asset> {
        const response = await fetchAPI(`/assets/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(assetData),
        });
        return response.json();
    }

    /**
     * Supprime un asset
     */
    static async deleteAsset(id: string): Promise<void> {
        await fetchAPI(`/assets/${id}`, { method: 'DELETE' });
    }

    /**
     * Récupère les catégories existantes
     */
    static async getCategories(): Promise<{ categories: string[] }> {
        const response = await fetchAPI('/assets/categories/list', { method: 'GET' });
        return response.json();
    }

    /**
     * Affecte un asset à un utilisateur
     */
    static async assignAsset(assetId: string, userId: string): Promise<Asset> {
        const response = await fetchAPI(`/assets/${assetId}/assign`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId }),
        });
        return response.json();
    }

    /**
     * Retire l'affectation d'un asset
     */
    static async unassignAsset(assetId: string): Promise<Asset> {
        const response = await fetchAPI(`/assets/${assetId}/unassign`, { method: 'POST' });
        return response.json();
    }

    /**
     * Déclare un incident sur un asset
     */
    static async reportIncident(assetId: string, description: string): Promise<Asset> {
        const response = await fetchAPI(`/assets/${assetId}/incident`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ description }),
        });
        return response.json();
    }

    /**
     * Récupère les notes d'un asset
     */
    static async getAssetNotes(assetId: string, page: number = 1, limit: number = 10): Promise<AssetNotesResponse> {
        const params = new URLSearchParams({
            page: page.toString(),
            limit: limit.toString(),
        });

        const response = await fetchAPI(`/assets/${assetId}/notes?${params}`, { method: 'GET' });
        return response.json();
    }

    /**
     * Ajoute une note à un asset
     */
    static async addAssetNote(assetId: string, content: string): Promise<any> {
        const response = await fetchAPI(`/assets/${assetId}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ content }),
        });
        return response.json();
    }
}

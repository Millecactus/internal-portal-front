import { fetchAPI } from './api-request-utils'
import { Organization, OrganizationResponse, OrganizationStats } from '@/types/organization'

export interface OrganizationFilters {
    search?: string
    city?: string
    industry?: string
    sortBy?: string
    sortOrder?: 'asc' | 'desc'
    page?: number
    limit?: number
}

export class OrganizationAPI {
    /**
     * Récupère la liste des organisations avec pagination et filtres
     */
    static async getOrganizations(filters: OrganizationFilters = {}): Promise<OrganizationResponse> {
        const queryParams = new URLSearchParams()

        if (filters.search) queryParams.append('search', filters.search)
        if (filters.city && filters.city !== 'all') queryParams.append('city', filters.city)
        if (filters.industry && filters.industry !== 'all') queryParams.append('industry', filters.industry)
        if (filters.sortBy) queryParams.append('sortBy', filters.sortBy)
        if (filters.sortOrder) queryParams.append('sortOrder', filters.sortOrder)
        if (filters.page) queryParams.append('page', filters.page.toString())
        if (filters.limit) queryParams.append('limit', filters.limit.toString())

        const response = await fetchAPI(`/organization-admin?${queryParams.toString()}`)
        return response.json()
    }

    /**
     * Récupère une organisation par son ID
     */
    static async getOrganization(id: string): Promise<Organization> {
        const response = await fetchAPI(`/organization-admin/${id}`)
        return response.json()
    }

    /**
     * Crée une nouvelle organisation
     */
    static async createOrganization(organizationData: Partial<Organization>): Promise<Organization> {
        const response = await fetchAPI('/organization-admin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(organizationData),
        })
        return response.json()
    }

    /**
     * Met à jour une organisation existante
     */
    static async updateOrganization(id: string, organizationData: Partial<Organization>): Promise<Organization> {
        const response = await fetchAPI(`/organization-admin/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(organizationData),
        })
        return response.json()
    }

    /**
     * Supprime une organisation
     */
    static async deleteOrganization(id: string): Promise<void> {
        await fetchAPI(`/organization-admin/${id}`, {
            method: 'DELETE',
        })
    }

    /**
     * Ajoute un contact à une organisation
     */
    static async addContactToOrganization(organizationId: string, contactId: string): Promise<void> {
        await fetchAPI(`/organization-admin/${organizationId}/contacts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ contactId }),
        })
    }

    /**
     * Retire un contact d'une organisation
     */
    static async removeContactFromOrganization(organizationId: string, contactId: string): Promise<void> {
        await fetchAPI(`/organization-admin/${organizationId}/contacts/${contactId}`, {
            method: 'DELETE',
        })
    }

    /**
     * Récupère les statistiques des organisations
     */
    static async getOrganizationStats(): Promise<OrganizationStats> {
        const response = await fetchAPI('/organization-admin/stats/overview')
        return response.json()
    }
}

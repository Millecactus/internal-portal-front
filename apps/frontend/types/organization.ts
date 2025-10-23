export interface Organization {
    _id: string
    name: string
    email: string
    phone: string
    website: string
    address: string
    city: string
    postalCode: string
    country: string
    industry: string
    siret: string
    description: string
    contacts: Array<{
        _id: string
        firstname: string
        lastname: string
        email: string
        phone: string
        city: string
    }>
    createdAt: string
    updatedAt: string
}

export interface OrganizationResponse {
    data: Organization[]
    pagination: {
        currentPage: number
        totalPages: number
        totalItems: number
        itemsPerPage: number
        hasNextPage: boolean
        hasPreviousPage: boolean
    }
}

export interface OrganizationStats {
    totalOrganizations: number
    totalContacts: number
    organizationsWithContacts: number
    topIndustries: Array<{
        _id: string
        count: number
    }>
    topCities: Array<{
        _id: string
        count: number
    }>
}

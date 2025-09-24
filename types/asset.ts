export enum AssetStatus {
    ORDERED = 'ORDERED',
    ACTIVE = 'ACTIVE',
    ARCHIVED = 'ARCHIVED',
    INCIDENT = 'INCIDENT'
}

export interface Asset {
    _id: string;
    name: string;
    description?: string;
    serialNumber?: string;
    image?: string;
    assignedUser?: {
        _id: string;
        firstname: string;
        lastname: string;
        email: string;
    };
    notes: string[];
    status: AssetStatus;
    categories: string[];
    documents: string[];
    createdAt: string;
    updatedAt: string;
}

export interface AssetNote {
    _id: string;
    content: string;
    createdAt: string;
    createdBy: {
        firstname: string;
        lastname: string;
    };
}

export interface AssetFilters {
    search?: string;
    status?: string;
    category?: string;
    assignedUser?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
}

export interface AssetPagination {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface AssetListResponse {
    data: Asset[];
    pagination: AssetPagination;
}

export interface AssetNotesResponse {
    data: AssetNote[];
    pagination: AssetPagination;
}

export interface AssetFormData {
    name: string;
    description?: string;
    serialNumber?: string;
    status: AssetStatus;
    categories: string[];
    assignedUser?: string;
    image?: string;
    documents?: string[];
}

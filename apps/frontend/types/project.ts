export interface Project {
    _id: string
    title: string
    description: string
    startDate: string
    endDate?: string
    accountManager: {
        _id: string
        firstname: string
        lastname: string
        email: string
    }
    client: {
        _id: string
        name: string
        email?: string
        phone?: string
        address?: string
    }
    clientSponsor?: {
        _id: string
        firstname: string
        lastname: string
        email: string
        phone?: string
    }
    categories: string[]
    tags: string[]
    notes: string[]
    pnl?: string
    team?: string
    billingType: 'TIME_AND_MATERIALS' | 'FIXED_PRICE'
    fixedPrice?: number
    assignedUsers: ProjectUser[]
    tasks: ProjectTask[]
    status: 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED'
    progress: number
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface ProjectUser {
    _id: string
    project: string
    user: {
        _id: string
        firstname: string
        lastname: string
        email: string
    }
    dailyRate: number
    startDate: string
    endDate?: string
    status: 'ACTIVE' | 'INACTIVE' | 'COMPLETED'
    role?: string
    allocation: number
    notes?: string
    createdAt: string
    updatedAt: string
}

export interface ProjectTask {
    _id: string
    project: string
    title: string
    description: string
    startDate: string
    endDate?: string
    estimatedHours?: number
    actualHours: number
    assignedTo?: {
        _id: string
        firstname: string
        lastname: string
        email: string
    }
    contributors: Array<{
        _id: string
        firstname: string
        lastname: string
        email: string
    }>
    notes: string[]
    tags: string[]
    categories: string[]
    status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'TESTING' | 'COMPLETED' | 'CANCELLED'
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    progress: number
    parentTask?: {
        _id: string
        title: string
    }
    subtasks: Array<{
        _id: string
        title: string
        status: string
        progress: number
    }>
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface ProjectTaskTimeTracking {
    _id: string
    task: {
        _id: string
        title: string
    }
    user: {
        _id: string
        firstname: string
        lastname: string
        email: string
    }
    date: string
    hours: number
    description?: string
    workType: 'DEVELOPMENT' | 'TESTING' | 'REVIEW' | 'MEETING' | 'DOCUMENTATION' | 'OTHER'
    isBillable: boolean
    notes?: string
    createdAt: string
    updatedAt: string
}

export interface ProjectCategory {
    _id: string
    name: string
    description?: string
    color?: string
    isActive: boolean
    createdAt: string
    updatedAt: string
}

export interface ProjectResponse {
    projects: Project[]
    pagination: {
        currentPage: number
        totalPages: number
        totalItems: number
        itemsPerPage: number
    }
}

export interface ProjectTaskResponse {
    tasks: ProjectTask[]
    pagination: {
        currentPage: number
        totalPages: number
        totalItems: number
        itemsPerPage: number
    }
}

export interface ProjectTaskTimeTrackingResponse {
    timeEntries: ProjectTaskTimeTracking[]
    totals: {
        totalHours: number
        totalBillableHours: number
        totalEntries: number
    }
    pagination: {
        currentPage: number
        totalPages: number
        totalItems: number
        itemsPerPage: number
    }
}

export interface ProjectCategoryResponse {
    categories: ProjectCategory[]
    pagination: {
        currentPage: number
        totalPages: number
        totalItems: number
        itemsPerPage: number
    }
}

export interface ProjectStats {
    totalTasks: number
    completedTasks: number
    inProgressTasks: number
    todoTasks: number
    completionRate: number
    timeStats: {
        totalEstimatedHours: number
        totalActualHours: number
    }
    priorityStats: Array<{
        _id: string
        count: number
    }>
    statusStats: Array<{
        _id: string
        count: number
    }>
}

export interface ProjectTaskStats {
    userStats: Array<{
        _id: string
        user: {
            firstname: string
            lastname: string
            email: string
        }
        totalHours: number
        totalBillableHours: number
        entriesCount: number
    }>
    workTypeStats: Array<{
        _id: string
        totalHours: number
        entriesCount: number
    }>
    monthlyStats: Array<{
        _id: {
            year: number
            month: number
        }
        totalHours: number
        entriesCount: number
    }>
    estimatedHours: number
    actualHours: number
}

export interface CreateProjectData {
    title: string
    description: string
    startDate: string
    endDate?: string
    accountManager: string
    client: string
    clientSponsor?: string
    categories?: string[]
    tags?: string[]
    pnl?: string
    team?: string
    billingType?: 'TIME_AND_MATERIALS' | 'FIXED_PRICE'
    fixedPrice?: number
}

export interface UpdateProjectData {
    title?: string
    description?: string
    startDate?: string
    endDate?: string
    accountManager?: string
    client?: string
    clientSponsor?: string
    categories?: string[]
    tags?: string[]
    pnl?: string
    team?: string
    billingType?: 'TIME_AND_MATERIALS' | 'FIXED_PRICE'
    fixedPrice?: number
    status?: 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED'
    progress?: number
}

export interface CreateProjectUserData {
    user: string
    dailyRate: number
    startDate: string
    endDate?: string
    role?: string
    allocation?: number
    notes?: string
}

export interface UpdateProjectUserData {
    dailyRate?: number
    endDate?: string
    role?: string
    allocation?: number
    notes?: string
    status?: 'ACTIVE' | 'INACTIVE' | 'COMPLETED'
}

export interface CreateProjectTaskData {
    project: string
    title: string
    description: string
    startDate: string
    endDate?: string
    estimatedHours?: number
    assignedTo?: string
    contributors?: string[]
    tags?: string[]
    categories?: string[]
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    parentTask?: string
}

export interface UpdateProjectTaskData {
    title?: string
    description?: string
    startDate?: string
    endDate?: string
    estimatedHours?: number
    actualHours?: number
    assignedTo?: string
    contributors?: string[]
    tags?: string[]
    categories?: string[]
    status?: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'TESTING' | 'COMPLETED' | 'CANCELLED'
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    progress?: number
    parentTask?: string
}

export interface CreateProjectTaskTimeTrackingData {
    task: string
    user: string
    date: string
    hours: number
    description?: string
    workType?: 'DEVELOPMENT' | 'TESTING' | 'REVIEW' | 'MEETING' | 'DOCUMENTATION' | 'OTHER'
    isBillable?: boolean
    notes?: string
}

export interface UpdateProjectTaskTimeTrackingData {
    date?: string
    hours?: number
    description?: string
    workType?: 'DEVELOPMENT' | 'TESTING' | 'REVIEW' | 'MEETING' | 'DOCUMENTATION' | 'OTHER'
    isBillable?: boolean
    notes?: string
}

export interface CreateProjectCategoryData {
    name: string
    description?: string
    color?: string
}

export interface UpdateProjectCategoryData {
    name?: string
    description?: string
    color?: string
    isActive?: boolean
}

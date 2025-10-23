import { fetchAPI } from './api-request-utils'
import {
    Project,
    ProjectResponse,
    CreateProjectData,
    UpdateProjectData,
    ProjectUser,
    CreateProjectUserData,
    UpdateProjectUserData,
    ProjectTask,
    ProjectTaskResponse,
    CreateProjectTaskData,
    UpdateProjectTaskData,
    ProjectTaskTimeTracking,
    ProjectTaskTimeTrackingResponse,
    CreateProjectTaskTimeTrackingData,
    UpdateProjectTaskTimeTrackingData,
    ProjectCategory,
    ProjectCategoryResponse,
    CreateProjectCategoryData,
    UpdateProjectCategoryData,
    ProjectStats,
    ProjectTaskStats
} from '@/types/project'

// ===== PROJECTS =====

export async function getProjects(params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
    client?: string
    sortBy?: string
    sortOrder?: string
}): Promise<ProjectResponse> {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.search) searchParams.append('search', params.search)
    if (params?.status) searchParams.append('status', params.status)
    if (params?.client) searchParams.append('client', params.client)
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)

    const response = await fetchAPI(`/project-admin?${searchParams.toString()}`)
    return response.json()
}

export async function getProject(id: string): Promise<Project> {
    const response = await fetchAPI(`/project-admin/${id}`)
    return response.json()
}

export async function createProject(data: CreateProjectData): Promise<Project> {
    const response = await fetchAPI('/project-admin', {
        method: 'POST',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function updateProject(id: string, data: UpdateProjectData): Promise<Project> {
    const response = await fetchAPI(`/project-admin/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function deleteProject(id: string): Promise<void> {
    await fetchAPI(`/project-admin/${id}`, {
        method: 'DELETE'
    })
}

// ===== PROJECT USERS =====

export async function getProjectUsers(projectId: string): Promise<ProjectUser[]> {
    const response = await fetchAPI(`/project-admin/${projectId}/users`)
    return response.json()
}

export async function assignUserToProject(projectId: string, data: CreateProjectUserData): Promise<ProjectUser> {
    const response = await fetchAPI(`/project-admin/${projectId}/users`, {
        method: 'POST',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function updateProjectUser(projectId: string, userId: string, data: UpdateProjectUserData): Promise<ProjectUser> {
    const response = await fetchAPI(`/project-admin/${projectId}/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function removeUserFromProject(projectId: string, userId: string): Promise<void> {
    await fetchAPI(`/project-admin/${projectId}/users/${userId}`, {
        method: 'DELETE'
    })
}

// ===== PROJECT TASKS =====

export async function getProjectTasks(projectId: string, params?: {
    page?: number
    limit?: number
    search?: string
    status?: string
    priority?: string
    assignedTo?: string
    sortBy?: string
    sortOrder?: string
}): Promise<ProjectTaskResponse> {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.search) searchParams.append('search', params.search)
    if (params?.status) searchParams.append('status', params.status)
    if (params?.priority) searchParams.append('priority', params.priority)
    if (params?.assignedTo) searchParams.append('assignedTo', params.assignedTo)
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)

    const response = await fetchAPI(`/project-task-admin/project/${projectId}?${searchParams.toString()}`)
    return response.json()
}

export async function getProjectTask(id: string): Promise<ProjectTask> {
    const response = await fetchAPI(`/project-task-admin/${id}`)
    return response.json()
}

export async function createProjectTask(data: CreateProjectTaskData): Promise<ProjectTask> {
    const response = await fetchAPI('/project-task-admin', {
        method: 'POST',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function updateProjectTask(id: string, data: UpdateProjectTaskData): Promise<ProjectTask> {
    const response = await fetchAPI(`/project-task-admin/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function deleteProjectTask(id: string): Promise<void> {
    await fetchAPI(`/project-task-admin/${id}`, {
        method: 'DELETE'
    })
}

export async function getProjectTaskStats(projectId: string): Promise<ProjectStats> {
    const response = await fetchAPI(`/project-task-admin/project/${projectId}/stats`)
    return response.json()
}

// ===== PROJECT TASK TIME TRACKING =====

export async function getProjectTaskTimeTracking(taskId: string, params?: {
    page?: number
    limit?: number
    userId?: string
    startDate?: string
    endDate?: string
    workType?: string
    sortBy?: string
    sortOrder?: string
}): Promise<ProjectTaskTimeTrackingResponse> {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.userId) searchParams.append('userId', params.userId)
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.workType) searchParams.append('workType', params.workType)
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)

    const response = await fetchAPI(`/project-task-time-tracking/task/${taskId}?${searchParams.toString()}`)
    return response.json()
}

export async function getProjectUserTimeTracking(projectId: string, userId: string, params?: {
    page?: number
    limit?: number
    startDate?: string
    endDate?: string
    workType?: string
}): Promise<ProjectTaskTimeTrackingResponse> {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.startDate) searchParams.append('startDate', params.startDate)
    if (params?.endDate) searchParams.append('endDate', params.endDate)
    if (params?.workType) searchParams.append('workType', params.workType)

    const response = await fetchAPI(`/project-task-time-tracking/project/${projectId}/user/${userId}?${searchParams.toString()}`)
    return response.json()
}

export async function createProjectTaskTimeTracking(data: CreateProjectTaskTimeTrackingData): Promise<ProjectTaskTimeTracking> {
    const response = await fetchAPI('/project-task-time-tracking', {
        method: 'POST',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function updateProjectTaskTimeTracking(id: string, data: UpdateProjectTaskTimeTrackingData): Promise<ProjectTaskTimeTracking> {
    const response = await fetchAPI(`/project-task-time-tracking/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function deleteProjectTaskTimeTracking(id: string): Promise<void> {
    await fetchAPI(`/project-task-time-tracking/${id}`, {
        method: 'DELETE'
    })
}

export async function getProjectTaskTimeTrackingStats(taskId: string): Promise<ProjectTaskStats> {
    const response = await fetchAPI(`/project-task-time-tracking/task/${taskId}/stats`)
    return response.json()
}

// ===== PROJECT CATEGORIES =====

export async function getProjectCategories(params?: {
    page?: number
    limit?: number
    search?: string
    sortBy?: string
    sortOrder?: string
}): Promise<ProjectCategoryResponse> {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.append('page', params.page.toString())
    if (params?.limit) searchParams.append('limit', params.limit.toString())
    if (params?.search) searchParams.append('search', params.search)
    if (params?.sortBy) searchParams.append('sortBy', params.sortBy)
    if (params?.sortOrder) searchParams.append('sortOrder', params.sortOrder)

    const response = await fetchAPI(`/project-category-admin?${searchParams.toString()}`)
    return response.json()
}

export async function getProjectCategory(id: string): Promise<ProjectCategory> {
    const response = await fetchAPI(`/project-category-admin/${id}`)
    return response.json()
}

export async function createProjectCategory(data: CreateProjectCategoryData): Promise<ProjectCategory> {
    const response = await fetchAPI('/project-category-admin', {
        method: 'POST',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function updateProjectCategory(id: string, data: UpdateProjectCategoryData): Promise<ProjectCategory> {
    const response = await fetchAPI(`/project-category-admin/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    })
    return response.json()
}

export async function deleteProjectCategory(id: string): Promise<void> {
    await fetchAPI(`/project-category-admin/${id}`, {
        method: 'DELETE'
    })
}

export async function getActiveProjectCategories(): Promise<ProjectCategory[]> {
    const response = await fetchAPI('/project-category-admin/active/list')
    return response.json()
}

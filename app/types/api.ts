export interface Permission {
    id: number;
    codename: string;
    name: string;
}

export interface PermissionRequest {
    codename: string;
    name: string;
}

export interface PaginatedPermissionList {
    count: number;
    next: string | null;
    previous: string | null;
    results: Permission[];
}

export interface Role {
    id: number;
    name: string;
    permissions: Permission[];
}

export interface RoleList {
    id: number;
    name: string;
    permissions_count: string;
}

export interface RoleRequest {
    name: string;
    permission_ids: number[];
}

export interface PatchedRoleRequest {
    name?: string;
    permission_ids?: number[];
}

export interface PaginatedRoleListList {
    count: number;
    next: string | null;
    previous: string | null;
    results: RoleList[];
}

export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    is_active: boolean;
    roles: string; // Describes roles as comma separated string or specific format from API
}

export interface UserDetail extends User {
    date_joined: string;
    last_login: string | null;
}

export interface UserRequest {
    username: string;
    email: string;
    first_name?: string;
    last_name?: string;
    is_active?: boolean;
    role_ids?: number[];
}

export interface PatchedUserRequest {
    username?: string;
    email?: string;
    first_name?: string;
    last_name?: string;
    is_active?: boolean;
    role_ids?: number[];
}

export interface PaginatedUserList {
    count: number;
    next: string | null;
    previous: string | null;
    results: User[];
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    first_name: string;
    last_name: string;
}

export interface CustomTokenObtainPairRequest {
    username: string;
    password: string;
}

export interface TokenRefreshRequest {
    refresh: string;
}

export interface TokenRefresh {
    access: string;
}

export interface ApiResponse<T> {
    status: boolean;
    code: number;
    message: string;
    data: T;
    detail: string | null;
}

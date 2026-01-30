import type { Role, PaginatedRoleListList, ApiResponse, RoleRequest } from "~/types/api";

export const useRoles = () => {

    const getRoles = async (page: number = 1, pageSize: number = 10) => {
        return useAPI<ApiResponse<PaginatedRoleListList>>('/api/accounts/roles/', {
            params: {
                page,
                page_size: pageSize
            }
        });
    };

    const getRole = async (id: number) => {
        return useAPI<ApiResponse<Role>>(`/api/accounts/roles/${id}/`);
    };

    const createRole = async (roleData: RoleRequest) => {
        return useAPI<ApiResponse<Role>>('/api/accounts/roles/', {
            method: 'POST',
            body: roleData
        });
    };

    const updateRole = async (id: number, roleData: RoleRequest) => {
        return useAPI<ApiResponse<Role>>(`/api/accounts/roles/${id}/`, {
            method: 'PUT',
            body: roleData
        });
    };

    const deleteRole = async (id: number) => {
        return useAPI(`/api/accounts/roles/${id}/`, {
            method: 'DELETE'
        });
    };

    return {
        getRoles,
        getRole,
        createRole,
        updateRole,
        deleteRole
    };
};

import type { User, PaginatedUserList, ApiResponse, UserRequest, UserDetail, PatchedUserRequest } from "~/types/api";

export const useUsers = () => {

    const getUsers = async (page: number = 1, pageSize: number = 10, query?: Partial<UserRequest>) => {
        return useAPI<ApiResponse<PaginatedUserList>>('/api/accounts/users/', {
            params: {
                page,
                page_size: pageSize,
                ...query
            }
        });
    };

    const getUser = async (id: number) => {
        return useAPI<ApiResponse<UserDetail>>(`/api/accounts/users/${id}/`);
    };

    const createUser = async (userData: UserRequest) => {
        return useAPI<ApiResponse<User>>('/api/accounts/users/', {
            method: 'POST',
            body: userData
        });
    };

    const updateUser = async (id: number, userData: UserRequest) => {
        return useAPI<ApiResponse<User>>(`/api/accounts/users/${id}/`, {
            method: 'PUT',
            body: userData
        });
    };

    const patchUser = async (id: number, userData: PatchedUserRequest) => {
        return useAPI<ApiResponse<User>>(`/api/accounts/users/${id}/`, {
            method: 'PATCH',
            body: userData
        });
    };

    const deleteUser = async (id: number) => {
        return useAPI(`/api/accounts/users/${id}/`, {
            method: 'DELETE'
        });
    };

    const toggleActive = async (id: number, isActive: boolean) => {
        const action = isActive ? 'activate' : 'deactivate';
        return useAPI<ApiResponse<User>>(`/api/accounts/users/${id}/${action}/`, {
            method: 'POST'
        });
    };

    return {
        getUsers,
        getUser,
        createUser,
        updateUser,
        patchUser,
        deleteUser,
        toggleActive
    };
};

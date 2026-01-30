import type { Permission, PaginatedPermissionList, ApiResponse } from "~/types/api";

export const usePermissions = () => {

    const getPermissions = async (page: number = 1, pageSize: number = 10) => {
        return useAPI<ApiResponse<PaginatedPermissionList>>('/api/accounts/permissions/', {
            params: {
                page,
                page_size: pageSize
            }
        });
    };

    return {
        getPermissions
    };
};

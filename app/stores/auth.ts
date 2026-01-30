import { defineStore } from 'pinia';
import type { User, UserDetail, CustomTokenObtainPairRequest, ApiResponse, RegisterRequest } from "~/types/api";

export const useAuthStore = defineStore('auth', () => {
    const user = useState<User | null>('user', () => null);
    const loading = useState<boolean>('auth_loading', () => false);

    const { $api } = useNuxtApp();

    const login = async (credentials: CustomTokenObtainPairRequest) => {
        try {
            loading.value = true;
            await $api('/api/accounts/login/', {
                method: 'POST',
                body: credentials
            });
            // After successful login cookie set, fetch profile
            await fetchProfile();
            return true;
        } catch (error) {
            console.error('Login failed:', error);
            return false;
        } finally {
            loading.value = false;
        }
    };

    const register = async (data: RegisterRequest) => {
        try {
            loading.value = true;
            const response = await $api<ApiResponse<any>>('/api/accounts/register/', {
                method: 'POST',
                body: data
            });

            return true;
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        } finally {
            loading.value = false;
        }
    }

    const logout = async () => {
        try {
            await $api('/api/accounts/logout/', { method: 'POST' });
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            user.value = null;
            const router = useRouter();
            router.push('/auth/login');
        }
    };

    const fetchProfile = async () => {
        try {
            const response = await $api<ApiResponse<UserDetail>>('/api/accounts/profile/');
            if (response?.status && response.data) {
                user.value = response.data;
            }
        } catch (error) {
            console.error('Fetch profile failed:', error);
            user.value = null;
        }
    };

    return {
        user,
        loading,
        login,
        register,
        logout,
        fetchProfile
    };
});

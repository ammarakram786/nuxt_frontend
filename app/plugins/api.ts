export default defineNuxtPlugin((nuxtApp) => {
    const config = useRuntimeConfig();

    const api = $fetch.create({
        baseURL: config.public.apiBase,
        onRequest({ request, options, error }) {
            // Include credentials for cookie-based auth
            options.credentials = 'include';
        },
        async onResponseError({ response }) {
            if (response.status === 401) {
                // Prevent infinite loops if the refresh endpoint itself returns 401
                if (response.url.includes('/api/accounts/refresh/')) {
                    const router = useRouter();
                    if (router.currentRoute.value.path !== '/auth/login') {
                        router.push('/auth/login');
                    }
                    return;
                }

                try {
                    await api('/api/accounts/refresh/', { method: 'POST' });
                } catch (refreshError) {
                    const router = useRouter();
                    if (router.currentRoute.value.path !== '/auth/login') {
                        router.push('/auth/login');
                    }
                }
            }
        }
    });

    // Wrapper to handle retry logic
    const wrappedApi = async <T>(url: string, options: any = {}) => {
        try {
            return await api<T>(url, options);
        } catch (error: any) {
            if (error.response?.status === 401 && !url.includes('/api/accounts/refresh/')) {
                try {
                    await api('/api/accounts/refresh/', { method: 'POST' });
                    return await api<T>(url, options);
                } catch (refreshError) {
                    throw error;
                }
            }
            throw error;
        }
    };

    return {
        provide: {
            api: wrappedApi
        }
    };
});

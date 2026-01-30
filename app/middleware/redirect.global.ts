import { useAuthStore } from '~/stores/auth';
import { storeToRefs } from 'pinia';

export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore();
    const { user } = storeToRefs(authStore);

    // Handle root path redirect
    if (to.path === '/') {
        if (user.value) {
            return navigateTo('/admin/users');
        } else {
            return navigateTo('/auth/login');
        }
    }
});

import { useAuthStore } from '~/stores/auth';
import { storeToRefs } from 'pinia';

export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore();
    const { user } = storeToRefs(authStore);

    // Convert to boolean to check if user is logged in
    if (!user.value) {
        return navigateTo('/auth/login');
    }
});

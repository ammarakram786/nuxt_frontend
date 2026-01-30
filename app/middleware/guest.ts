import { useAuthStore } from '~/stores/auth';
import { storeToRefs } from 'pinia';

export default defineNuxtRouteMiddleware((to, from) => {
    const authStore = useAuthStore();
    const { user } = storeToRefs(authStore);

    // If user is already authenticated, redirect to admin/users
    if (user.value) {
        return navigateTo('/admin/users');
    }
});

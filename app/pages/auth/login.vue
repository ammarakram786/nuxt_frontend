<template>
    <div class="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div class="w-full max-w-md p-6">
            <Card>
                <template #title>
                    <div class="text-center mb-4">
                        <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Welcome Back</h1>
                        <p class="text-surface-600 dark:text-surface-400 font-normal text-base mt-2">Sign in to your account</p>
                    </div>
                </template>
                <template #content>
                    <form @submit.prevent="handleLogin" class="flex flex-col gap-4">
                        <div class="flex flex-col gap-2">
                            <label for="username" class="font-medium text-surface-900 dark:text-surface-0">Username / Email</label>
                            <InputText id="username" v-model="form.username" :class="{ 'p-invalid': errors.username }" placeholder="Enter your username" fluid />
                            <small class="text-red-500" v-if="errors.username">{{ errors.username }}</small>
                        </div>
                        
                        <div class="flex flex-col gap-2">
                            <label for="password" class="font-medium text-surface-900 dark:text-surface-0">Password</label>
                            <Password id="password" v-model="form.password" :feedback="false" toggleMask :class="{ 'p-invalid': errors.password }" placeholder="Enter your password" fluid />
                             <small class="text-red-500" v-if="errors.password">{{ errors.password }}</small>
                        </div>

                        <div class="flex items-center justify-between mt-2">
                            <div class="flex items-center gap-2">
                                <Checkbox v-model="rememberMe" inputId="remember" binary />
                                <label for="remember" class="text-sm cursor-pointer">Remember me</label>
                            </div>
                            <a href="#" class="text-sm text-primary-500 hover:text-primary-600 font-medium">Forgot password?</a>
                        </div>

                        <Button type="submit" label="Sign In" :loading="loading" class="w-full mt-2" />
                    </form>

                     <div class="mt-6 text-center text-sm">
                        <span class="text-surface-600 dark:text-surface-400">Don't have an account?</span>
                        <NuxtLink to="/auth/register" class="ml-1 font-bold text-primary-500 hover:text-primary-600">Sign up</NuxtLink>
                    </div>
                </template>
            </Card>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useToast } from 'primevue/usetoast';

import { useAuthStore } from '~/stores/auth';
import { storeToRefs } from 'pinia';

definePageMeta({
    layout: 'auth',
    middleware: 'guest'
});

const authStore = useAuthStore();
const { loading } = storeToRefs(authStore);
const { login } = authStore;
const toast = useToast();
const router = useRouter();

const form = ref({
    username: '',
    password: ''
});

const rememberMe = ref(false);
const errors = ref<Record<string, string>>({});

const validate = () => {
    errors.value = {};
    let isValid = true;
    
    if (!form.value.username) {
        errors.value.username = 'Username is required';
        isValid = false;
    }
    
    if (!form.value.password) {
        errors.value.password = 'Password is required';
        isValid = false;
    }
    
    return isValid;
};

const handleLogin = async () => {
    if (!validate()) return;

    const success = await login(form.value);

    if (success) {
        toast.add({ severity: 'success', summary: 'Success', detail: 'Logged in successfully', life: 3000 });
        router.push('/admin/users');
    } else {
        toast.add({ severity: 'error', summary: 'Error', detail: 'Invalid credentials', life: 3000 });
    }
};
</script>

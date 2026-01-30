<template>
    <div class="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div class="w-full max-w-md p-6">
            <Card>
                <template #title>
                    <div class="text-center mb-4">
                        <h1 class="text-2xl font-bold text-surface-900 dark:text-surface-0">Create Account</h1>
                        <p class="text-surface-600 dark:text-surface-400 font-normal text-base mt-2">Join us today</p>
                    </div>
                </template>
                <template #content>
                    <form @submit.prevent="handleRegister" class="flex flex-col gap-4">
                        <div class="grid grid-cols-2 gap-4">
                             <div class="flex flex-col gap-2">
                                <label for="firstName" class="font-medium">First Name</label>
                                <InputText id="firstName" v-model="form.first_name" fluid />
                            </div>
                            <div class="flex flex-col gap-2">
                                <label for="lastName" class="font-medium">Last Name</label>
                                <InputText id="lastName" v-model="form.last_name" fluid />
                            </div>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="username" class="font-medium">Username</label>
                            <InputText id="username" v-model="form.username" fluid />
                        </div>
                        
                        <div class="flex flex-col gap-2">
                            <label for="email" class="font-medium">Email</label>
                            <InputText id="email" v-model="form.email" fluid />
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="password" class="font-medium">Password</label>
                            <Password id="password" v-model="form.password" toggleMask fluid :feedback="true" />
                        </div>

                        <Button type="submit" label="Register" :loading="loading" class="w-full mt-2" />
                    </form>

                     <div class="mt-6 text-center text-sm">
                        <span class="text-surface-600 dark:text-surface-400">Already have an account?</span>
                        <NuxtLink to="/auth/login" class="ml-1 font-bold text-primary-500 hover:text-primary-600">Sign in</NuxtLink>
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
const { register } = authStore;
const toast = useToast();
const router = useRouter();

const form = ref({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: ''
});

const handleRegister = async () => {
    try {
        await register(form.value);
        toast.add({ severity: 'success', summary: 'Success', detail: 'Account created successfully. Please login.', life: 3000 });
        router.push('/auth/login');
    } catch (error) {
         toast.add({ severity: 'error', summary: 'Error', detail: 'Registration failed', life: 3000 });
    }
};
</script>

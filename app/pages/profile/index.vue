<template>
    <div class="space-y-6">
        <div>
            <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Profile</h1>
            <p class="text-surface-600 dark:text-surface-400">Manage your account information</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Profile Info Card -->
            <Card class="lg:col-span-1">
                <template #content>
                    <div class="flex flex-col items-center text-center space-y-4">
                        <Avatar :label="user?.username?.[0]?.toUpperCase() || 'U'" size="xlarge" shape="circle" class="text-4xl" />
                        <div>
                            <h2 class="text-xl font-bold text-surface-900 dark:text-surface-0">
                                {{ user?.first_name }} {{ user?.last_name }}
                            </h2>
                            <p class="text-surface-600 dark:text-surface-400">@{{ user?.username }}</p>
                        </div>
                        <Tag :value="user?.is_active ? 'Active' : 'Inactive'"
                            :severity="user?.is_active ? 'success' : 'danger'" />
                    </div>
                </template>
            </Card>

            <!-- Edit Profile Form -->
            <Card class="lg:col-span-2">
                <template #title>Personal Information</template>
                <template #content>
                    <form @submit.prevent="handleUpdate" class="space-y-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div class="flex flex-col gap-2">
                                <label for="first_name" class="font-medium text-surface-900 dark:text-surface-0">First Name</label>
                                <InputText id="first_name" v-model="form.first_name"
                                    :class="{ 'p-invalid': errors.first_name }" fluid />
                                <small class="text-red-500" v-if="errors.first_name">{{ errors.first_name }}</small>
                            </div>

                            <div class="flex flex-col gap-2">
                                <label for="last_name" class="font-medium text-surface-900 dark:text-surface-0">Last Name</label>
                                <InputText id="last_name" v-model="form.last_name"
                                    :class="{ 'p-invalid': errors.last_name }" fluid />
                                <small class="text-red-500" v-if="errors.last_name">{{ errors.last_name }}</small>
                            </div>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="username" class="font-medium text-surface-900 dark:text-surface-0">Username</label>
                            <InputText id="username" v-model="form.username"
                                :class="{ 'p-invalid': errors.username }" fluid />
                            <small class="text-red-500" v-if="errors.username">{{ errors.username }}</small>
                        </div>

                        <div class="flex flex-col gap-2">
                            <label for="email" class="font-medium text-surface-900 dark:text-surface-0">Email</label>
                            <InputText id="email" v-model="form.email" type="email"
                                :class="{ 'p-invalid': errors.email }" fluid />
                            <small class="text-red-500" v-if="errors.email">{{ errors.email }}</small>
                        </div>

                        <div class="flex justify-end gap-2">
                            <Button label="Cancel" severity="secondary" variant="outlined" @click="resetForm" />
                            <Button type="submit" label="Save Changes" icon="pi pi-save" :loading="loading" />
                        </div>
                    </form>
                </template>
            </Card>
        </div>

        <!-- Account Details Card -->
        <Card v-if="userDetail">
            <template #title>Account Details</template>
            <template #content>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <p class="text-sm text-surface-600 dark:text-surface-400 mb-1">Roles</p>
                        <p class="font-medium text-surface-900 dark:text-surface-0">{{ userDetail.roles || 'No roles assigned' }}</p>
                    </div>
                    <div>
                        <p class="text-sm text-surface-600 dark:text-surface-400 mb-1">Member Since</p>
                        <p class="font-medium text-surface-900 dark:text-surface-0">
                            {{ formatDate(userDetail.date_joined) }}
                        </p>
                    </div>
                    <div>
                        <p class="text-sm text-surface-600 dark:text-surface-400 mb-1">Last Login</p>
                        <p class="font-medium text-surface-900 dark:text-surface-0">
                            {{ userDetail.last_login ? formatDate(userDetail.last_login) : 'Never' }}
                        </p>
                    </div>
                    <div>
                        <p class="text-sm text-surface-600 dark:text-surface-400 mb-1">Account Status</p>
                        <Tag :value="userDetail.is_active ? 'Active' : 'Inactive'"
                            :severity="userDetail.is_active ? 'success' : 'danger'" />
                    </div>
                </div>
            </template>
        </Card>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useToast } from 'primevue/usetoast';
import { useAuthStore } from '~/stores/auth';
import { storeToRefs } from 'pinia';
import type { UserDetail, PatchedUserRequest } from '~/types/api';

definePageMeta({
    middleware: 'auth',
    layout: 'default'
});

const authStore = useAuthStore();
const { user } = storeToRefs(authStore);
const { fetchProfile } = authStore;
const toast = useToast();
const { $api } = useNuxtApp();

const loading = ref(false);
const userDetail = ref<UserDetail | null>(null);
const errors = ref<Record<string, string>>({});

const form = ref({
    username: '',
    email: '',
    first_name: '',
    last_name: ''
});

const loadProfile = async () => {
    try {
        const response = await $api<any>('/api/accounts/profile/');
        if (response?.status && response.data) {
            userDetail.value = response.data;
            form.value = {
                username: response.data.username,
                email: response.data.email,
                first_name: response.data.first_name,
                last_name: response.data.last_name
            };
        }
    } catch (error) {
        console.error('Failed to load profile', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load profile', life: 3000 });
    }
};

const validate = () => {
    errors.value = {};
    let isValid = true;

    if (!form.value.username) {
        errors.value.username = 'Username is required';
        isValid = false;
    }

    if (!form.value.email) {
        errors.value.email = 'Email is required';
        isValid = false;
    }

    if (!form.value.first_name) {
        errors.value.first_name = 'First name is required';
        isValid = false;
    }

    if (!form.value.last_name) {
        errors.value.last_name = 'Last name is required';
        isValid = false;
    }

    return isValid;
};

const handleUpdate = async () => {
    if (!validate()) return;

    loading.value = true;
    try {
        const response = await $api<any>('/api/accounts/profile/', {
            method: 'PATCH',
            body: form.value
        });

        if (response?.status) {
            await fetchProfile();
            await loadProfile();
            toast.add({ severity: 'success', summary: 'Success', detail: 'Profile updated successfully', life: 3000 });
        }
    } catch (error) {
        console.error('Failed to update profile', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to update profile', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const resetForm = () => {
    if (userDetail.value) {
        form.value = {
            username: userDetail.value.username,
            email: userDetail.value.email,
            first_name: userDetail.value.first_name,
            last_name: userDetail.value.last_name
        };
    }
    errors.value = {};
};

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

onMounted(() => {
    loadProfile();
});
</script>

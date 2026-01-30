<template>
    <div class="space-y-6">
        <div class="flex items-center justify-between">
            <div>
                <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Users</h1>
                <p class="text-surface-600 dark:text-surface-400">Manage system access and roles</p>
            </div>
            <Button label="New User" icon="pi pi-plus" @click="openCreateDialog" />
        </div>

        <Card>
            <template #content>
                <DataTable :value="users" lazy :totalRecords="totalRecords" :loading="loading" 
                    @page="onPage" :rows="pageSize" paginator
                    tableStyle="min-width: 50rem"
                    dataKey="id"
                >
                    <Column field="username" header="Username" style="width: 20%">
                        <template #body="slotProps">
                            <div class="flex items-center gap-2">
                                <Avatar :label="slotProps.data.username[0].toUpperCase()" shape="circle" size="small" />
                                <span class="font-medium">{{ slotProps.data.username }}</span>
                            </div>
                        </template>
                    </Column>
                    <Column field="email" header="Email" style="width: 25%"></Column>
                    <Column field="first_name" header="Name" style="width: 20%">
                        <template #body="slotProps">
                            {{ slotProps.data.first_name }} {{ slotProps.data.last_name }}
                        </template>
                    </Column>
                    <Column field="is_active" header="Status" style="width: 15%">
                        <template #body="slotProps">
                            <Tag :value="slotProps.data.is_active ? 'Active' : 'Inactive'" 
                                :severity="slotProps.data.is_active ? 'success' : 'danger'" />
                        </template>
                    </Column>
                     <Column field="roles" header="Roles" style="width: 15%"></Column>
                    <Column header="Actions" style="width: 5%">
                        <template #body="slotProps">
                            <div class="flex gap-2">
                                <Button icon="pi pi-pencil" text rounded severity="secondary" size="small" aria-label="Edit" @click="editUser(slotProps.data)" />
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </template>
        </Card>

        <!-- Create/Edit User Dialog -->
        <Dialog v-model:visible="displayDialog" :header="editingUser ? 'Edit User' : 'Create User'"
            :style="{ width: '50vw' }" :modal="true" class="p-fluid">
            <form @submit.prevent="saveUser" class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="flex flex-col gap-2">
                        <label for="firstName" class="font-medium">First Name</label>
                        <InputText id="firstName" v-model="userForm.first_name"
                            :class="{ 'p-invalid': errors.first_name }" fluid />
                        <small class="text-red-500" v-if="errors.first_name">{{ errors.first_name }}</small>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="lastName" class="font-medium">Last Name</label>
                        <InputText id="lastName" v-model="userForm.last_name"
                            :class="{ 'p-invalid': errors.last_name }" fluid />
                        <small class="text-red-500" v-if="errors.last_name">{{ errors.last_name }}</small>
                    </div>
                </div>

                <div class="flex flex-col gap-2">
                    <label for="username" class="font-medium">Username</label>
                    <InputText id="username" v-model="userForm.username"
                        :class="{ 'p-invalid': errors.username }" fluid />
                    <small class="text-red-500" v-if="errors.username">{{ errors.username }}</small>
                </div>

                <div class="flex flex-col gap-2">
                    <label for="email" class="font-medium">Email</label>
                    <InputText id="email" v-model="userForm.email" type="email"
                        :class="{ 'p-invalid': errors.email }" fluid />
                    <small class="text-red-500" v-if="errors.email">{{ errors.email }}</small>
                </div>

                <div class="flex flex-col gap-2">
                    <label class="font-medium">Roles</label>
                    <MultiSelect v-model="userForm.role_ids" :options="allRoles"
                        optionLabel="name" optionValue="id" placeholder="Select roles"
                        :loading="rolesLoading" display="chip" fluid />
                </div>

                <div class="flex items-center gap-2">
                    <Checkbox v-model="userForm.is_active" inputId="isActive" binary />
                    <label for="isActive" class="cursor-pointer">Active</label>
                </div>

                <div class="flex justify-end gap-2 pt-4">
                    <Button label="Cancel" severity="secondary" variant="outlined"
                        @click="displayDialog = false" type="button" />
                    <Button type="submit" :label="editingUser ? 'Update' : 'Create'"
                        icon="pi pi-save" :loading="submitting" />
                </div>
            </form>
        </Dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useToast } from 'primevue/usetoast';
import type { User, RoleList } from '~/types/api';

definePageMeta({
    middleware: 'auth',
    layout: 'default'
});

const { getUsers, createUser, updateUser, getUser } = useUsers();
const { getRoles } = useRoles();
const toast = useToast();

const users = ref<User[]>([]);
const totalRecords = ref(0);
const loading = ref(false);
const pageSize = ref(10);
const currentPage = ref(1);

const displayDialog = ref(false);
const editingUser = ref<User | null>(null);
const submitting = ref(false);
const rolesLoading = ref(false);

const allRoles = ref<RoleList[]>([]);
const userForm = ref({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    is_active: true,
    role_ids: [] as number[]
});
const errors = ref<Record<string, string>>({});

const loadUsers = async () => {
    loading.value = true;
    try {
        const { data } = await getUsers(currentPage.value, pageSize.value);
        if (data.value) {
            users.value = data.value.data.results;
            totalRecords.value = data.value.data.count;
        }
    } catch (error) {
        console.error('Failed to load users', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const loadAllRoles = async () => {
    rolesLoading.value = true;
    try {
        const { data } = await getRoles(1, 1000);
        if (data.value) {
            allRoles.value = data.value.data.results;
        }
    } catch (error) {
        console.error('Failed to load roles', error);
    } finally {
        rolesLoading.value = false;
    }
};

const onPage = (event: any) => {
    currentPage.value = event.page + 1;
    loadUsers();
};

const openCreateDialog = () => {
    editingUser.value = null;
    userForm.value = {
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        is_active: true,
        role_ids: []
    };
    errors.value = {};
    displayDialog.value = true;
    loadAllRoles();
};

const editUser = async (user: User) => {
    editingUser.value = user;
    userForm.value = {
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        is_active: user.is_active,
        role_ids: []
    };
    displayDialog.value = true;
    loadAllRoles();
};

const validate = () => {
    errors.value = {};
    let isValid = true;

    if (!userForm.value.username) {
        errors.value.username = 'Username is required';
        isValid = false;
    }

    if (!userForm.value.email) {
        errors.value.email = 'Email is required';
        isValid = false;
    }

    if (!userForm.value.first_name) {
        errors.value.first_name = 'First name is required';
        isValid = false;
    }

    if (!userForm.value.last_name) {
        errors.value.last_name = 'Last name is required';
        isValid = false;
    }

    return isValid;
};

const saveUser = async () => {
    if (!validate()) return;

    submitting.value = true;
    try {
        if (editingUser.value) {
            await updateUser(editingUser.value.id, userForm.value);
            toast.add({ severity: 'success', summary: 'Success', detail: 'User updated successfully', life: 3000 });
        } else {
            await createUser(userForm.value);
            toast.add({ severity: 'success', summary: 'Success', detail: 'User created successfully', life: 3000 });
        }
        displayDialog.value = false;
        loadUsers();
    } catch (error) {
        console.error('Failed to save user', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save user', life: 3000 });
    } finally {
        submitting.value = false;
    }
};

onMounted(() => {
    loadUsers();
});
</script>

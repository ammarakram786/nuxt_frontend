<template>
    <div class="space-y-6">
        <div class="flex items-center justify-between">
            <div>
                <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Roles</h1>
                <p class="text-surface-600 dark:text-surface-400">Manage user roles and permissions</p>
            </div>
            <Button label="New Role" icon="pi pi-plus" @click="openCreateDialog" />
        </div>

        <Card>
            <template #content>
                <DataTable :value="roles" lazy :totalRecords="totalRecords" :loading="loading"
                    @page="onPage" :rows="pageSize" paginator
                    tableStyle="min-width: 50rem"
                    dataKey="id"
                >
                    <Column field="name" header="Role Name" style="width: 40%">
                        <template #body="slotProps">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-shield text-primary-500"></i>
                                <span class="font-medium">{{ slotProps.data.name }}</span>
                            </div>
                        </template>
                    </Column>
                    <Column field="permissions_count" header="Permissions" style="width: 30%">
                        <template #body="slotProps">
                            <Tag :value="`${slotProps.data.permissions_count} permissions`" severity="info" />
                        </template>
                    </Column>
                    <Column header="Actions" style="width: 30%">
                        <template #body="slotProps">
                            <div class="flex gap-2">
                                <Button icon="pi pi-eye" text rounded severity="secondary" size="small"
                                    aria-label="View" @click="viewRole(slotProps.data)" />
                                <Button icon="pi pi-pencil" text rounded severity="secondary" size="small"
                                    aria-label="Edit" @click="editRole(slotProps.data)" />
                                <Button icon="pi pi-trash" text rounded severity="danger" size="small"
                                    aria-label="Delete" @click="confirmDelete(slotProps.data)" />
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </template>
        </Card>

        <!-- Create/Edit Role Dialog -->
        <Dialog v-model:visible="displayDialog" :header="editingRole ? 'Edit Role' : 'Create Role'"
            :style="{ width: '50vw' }" :modal="true" class="p-fluid">
            <form @submit.prevent="saveRole" class="space-y-4">
                <div class="flex flex-col gap-2">
                    <label for="roleName" class="font-medium">Role Name</label>
                    <InputText id="roleName" v-model="roleForm.name"
                        :class="{ 'p-invalid': errors.name }"
                        placeholder="Enter role name" fluid />
                    <small class="text-red-500" v-if="errors.name">{{ errors.name }}</small>
                </div>

                <div class="flex flex-col gap-2">
                    <label class="font-medium">Permissions</label>
                    <MultiSelect v-model="roleForm.permission_ids" :options="allPermissions"
                        optionLabel="name" optionValue="id" placeholder="Select permissions"
                        :loading="permissionsLoading" display="chip" fluid
                        filter :maxSelectedLabels="3" />
                    <small class="text-red-500" v-if="errors.permission_ids">{{ errors.permission_ids }}</small>
                </div>

                <div class="flex justify-end gap-2 pt-4">
                    <Button label="Cancel" severity="secondary" variant="outlined"
                        @click="displayDialog = false" type="button" />
                    <Button type="submit" :label="editingRole ? 'Update' : 'Create'"
                        icon="pi pi-save" :loading="submitting" />
                </div>
            </form>
        </Dialog>

        <!-- View Role Dialog -->
        <Dialog v-model:visible="displayViewDialog" header="Role Details"
            :style="{ width: '50vw' }" :modal="true">
            <div class="space-y-4" v-if="viewingRole">
                <div>
                    <p class="text-sm text-surface-600 dark:text-surface-400 mb-1">Role Name</p>
                    <p class="font-medium text-lg text-surface-900 dark:text-surface-0">{{ viewingRole.name }}</p>
                </div>
                <div>
                    <p class="text-sm text-surface-600 dark:text-surface-400 mb-2">Permissions</p>
                    <div class="flex flex-wrap gap-2">
                        <Tag v-for="permission in viewingRole.permissions" :key="permission.id"
                            :value="permission.name" severity="info" />
                    </div>
                </div>
            </div>
        </Dialog>

        <!-- Delete Confirmation Dialog -->
        <Dialog v-model:visible="displayDeleteDialog" header="Confirm Delete" :modal="true"
            :style="{ width: '400px' }">
            <div class="flex items-center gap-3">
                <i class="pi pi-exclamation-triangle text-red-500 text-2xl"></i>
                <span>Are you sure you want to delete the role <strong>{{ deletingRole?.name }}</strong>?</span>
            </div>
            <template #footer>
                <Button label="Cancel" severity="secondary" variant="outlined"
                    @click="displayDeleteDialog = false" />
                <Button label="Delete" severity="danger" icon="pi pi-trash"
                    @click="deleteRole" :loading="deleting" />
            </template>
        </Dialog>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useToast } from 'primevue/usetoast';
import type { Role, RoleList, Permission } from '~/types/api';

definePageMeta({
    middleware: 'auth',
    layout: 'default'
});

const { getRoles, getRole, createRole, updateRole, deleteRole: deleteRoleApi } = useRoles();
const { getPermissions } = usePermissions();
const toast = useToast();

const roles = ref<RoleList[]>([]);
const totalRecords = ref(0);
const loading = ref(false);
const pageSize = ref(10);
const currentPage = ref(1);

const displayDialog = ref(false);
const displayViewDialog = ref(false);
const displayDeleteDialog = ref(false);
const editingRole = ref<RoleList | null>(null);
const viewingRole = ref<Role | null>(null);
const deletingRole = ref<RoleList | null>(null);
const submitting = ref(false);
const deleting = ref(false);
const permissionsLoading = ref(false);

const allPermissions = ref<Permission[]>([]);
const roleForm = ref({
    name: '',
    permission_ids: [] as number[]
});
const errors = ref<Record<string, string>>({});

const loadRoles = async () => {
    loading.value = true;
    try {
        const { data } = await getRoles(currentPage.value, pageSize.value);
        if (data.value) {
            roles.value = data.value.data.results;
            totalRecords.value = data.value.data.count;
        }
    } catch (error) {
        console.error('Failed to load roles', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load roles', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const loadAllPermissions = async () => {
    permissionsLoading.value = true;
    try {
        const { data } = await getPermissions(1, 1000);
        if (data.value) {
            allPermissions.value = data.value.data.results;
        }
    } catch (error) {
        console.error('Failed to load permissions', error);
    } finally {
        permissionsLoading.value = false;
    }
};

const onPage = (event: any) => {
    currentPage.value = event.page + 1;
    loadRoles();
};

const openCreateDialog = () => {
    editingRole.value = null;
    roleForm.value = { name: '', permission_ids: [] };
    errors.value = {};
    displayDialog.value = true;
    loadAllPermissions();
};

const editRole = async (role: RoleList) => {
    editingRole.value = role;
    try {
        const { data } = await getRole(role.id);
        if (data.value) {
            roleForm.value = {
                name: data.value.data.name,
                permission_ids: data.value.data.permissions.map(p => p.id)
            };
            displayDialog.value = true;
            loadAllPermissions();
        }
    } catch (error) {
        console.error('Failed to load role details', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load role details', life: 3000 });
    }
};

const viewRole = async (role: RoleList) => {
    try {
        const { data } = await getRole(role.id);
        if (data.value) {
            viewingRole.value = data.value.data;
            displayViewDialog.value = true;
        }
    } catch (error) {
        console.error('Failed to load role details', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load role details', life: 3000 });
    }
};

const validate = () => {
    errors.value = {};
    let isValid = true;

    if (!roleForm.value.name) {
        errors.value.name = 'Role name is required';
        isValid = false;
    }

    if (roleForm.value.permission_ids.length === 0) {
        errors.value.permission_ids = 'At least one permission is required';
        isValid = false;
    }

    return isValid;
};

const saveRole = async () => {
    if (!validate()) return;

    submitting.value = true;
    try {
        if (editingRole.value) {
            await updateRole(editingRole.value.id, roleForm.value);
            toast.add({ severity: 'success', summary: 'Success', detail: 'Role updated successfully', life: 3000 });
        } else {
            await createRole(roleForm.value);
            toast.add({ severity: 'success', summary: 'Success', detail: 'Role created successfully', life: 3000 });
        }
        displayDialog.value = false;
        loadRoles();
    } catch (error) {
        console.error('Failed to save role', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to save role', life: 3000 });
    } finally {
        submitting.value = false;
    }
};

const confirmDelete = (role: RoleList) => {
    deletingRole.value = role;
    displayDeleteDialog.value = true;
};

const deleteRole = async () => {
    if (!deletingRole.value) return;

    deleting.value = true;
    try {
        await deleteRoleApi(deletingRole.value.id);
        toast.add({ severity: 'success', summary: 'Success', detail: 'Role deleted successfully', life: 3000 });
        displayDeleteDialog.value = false;
        loadRoles();
    } catch (error) {
        console.error('Failed to delete role', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete role', life: 3000 });
    } finally {
        deleting.value = false;
    }
};

onMounted(() => {
    loadRoles();
});
</script>

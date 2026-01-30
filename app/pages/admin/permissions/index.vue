<template>
    <div class="space-y-6">
        <div>
            <h1 class="text-3xl font-bold text-surface-900 dark:text-surface-0">Permissions</h1>
            <p class="text-surface-600 dark:text-surface-400">View all system permissions</p>
        </div>

        <Card>
            <template #content>
                <DataTable :value="permissions" lazy :totalRecords="totalRecords" :loading="loading"
                    @page="onPage" :rows="pageSize" paginator
                    tableStyle="min-width: 50rem"
                    dataKey="id"
                    filterDisplay="row"
                    v-model:filters="filters"
                >
                    <Column field="name" header="Permission Name" style="width: 50%">
                        <template #body="slotProps">
                            <div class="flex items-center gap-2">
                                <i class="pi pi-key text-primary-500"></i>
                                <span class="font-medium">{{ slotProps.data.name }}</span>
                            </div>
                        </template>
                    </Column>
                    <Column field="codename" header="Code Name" style="width: 40%">
                        <template #body="slotProps">
                            <code class="px-2 py-1 bg-surface-100 dark:bg-surface-800 rounded text-sm">
                                {{ slotProps.data.codename }}
                            </code>
                        </template>
                    </Column>
                    <Column field="id" header="ID" style="width: 10%">
                        <template #body="slotProps">
                            <Tag :value="slotProps.data.id.toString()" severity="secondary" />
                        </template>
                    </Column>
                </DataTable>
            </template>
        </Card>

        <div class="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
            <div class="flex items-start gap-3">
                <i class="pi pi-info-circle text-blue-500 text-xl"></i>
                <div>
                    <h3 class="font-bold text-blue-900 dark:text-blue-100 mb-1">About Permissions</h3>
                    <p class="text-sm text-blue-800 dark:text-blue-200">
                        Permissions are system-defined and control access to specific features and resources.
                        They can be assigned to roles, which are then assigned to users.
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useToast } from 'primevue/usetoast';
import type { Permission } from '~/types/api';
import { FilterMatchMode } from '@primevue/core/api';

definePageMeta({
    middleware: 'auth',
    layout: 'default'
});

const { getPermissions } = usePermissions();
const toast = useToast();

const permissions = ref<Permission[]>([]);
const totalRecords = ref(0);
const loading = ref(false);
const pageSize = ref(10);
const currentPage = ref(1);

const filters = ref({
    name: { value: null, matchMode: FilterMatchMode.CONTAINS }
});

const loadPermissions = async () => {
    loading.value = true;
    try {
        const { data } = await getPermissions(currentPage.value, pageSize.value);
        if (data.value) {
            permissions.value = data.value.data.results;
            totalRecords.value = data.value.data.count;
        }
    } catch (error) {
        console.error('Failed to load permissions', error);
        toast.add({ severity: 'error', summary: 'Error', detail: 'Failed to load permissions', life: 3000 });
    } finally {
        loading.value = false;
    }
};

const onPage = (event: any) => {
    currentPage.value = event.page + 1;
    loadPermissions();
};

onMounted(() => {
    loadPermissions();
});
</script>

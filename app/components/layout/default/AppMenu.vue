<script setup lang="ts">
import { ref } from 'vue';

const model = ref([
    {
        label: 'Home',
        items: [
            { label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/admin/users' }
        ]
    },
    {
        label: 'Administration',
        icon: 'pi pi-fw pi-cog',
        items: [
            {
                label: 'Users',
                icon: 'pi pi-fw pi-users',
                to: '/admin/users'
            },
            {
                label: 'Roles',
                icon: 'pi pi-fw pi-shield',
                to: '/admin/roles'
            },
            {
                label: 'Permissions',
                icon: 'pi pi-fw pi-key',
                to: '/admin/permissions'
            }
        ]
    },
    {
        label: 'Account',
        icon: 'pi pi-fw pi-user',
        items: [
            {
                label: 'Profile',
                icon: 'pi pi-fw pi-user-edit',
                to: '/profile'
            }
        ]
    }
]);
</script>

<template>
    <ul class="layout-menu">
        <template v-for="(item, i) in model" :key="item.label">
            <LayoutDefaultAppMenuItem :item="item" :index="i" />
            <li v-if="item.separator" class="menu-separator"></li>
        </template>
    </ul>
</template>

<style lang="scss" scoped></style>

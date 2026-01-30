<script setup lang="ts">
import { useLayout } from '@/composables/useLayout';

const { layoutState } = useLayout();
</script>

<template>
    <div class="layout-sidebar">
        <LayoutDefaultAppMenu />
    </div>
</template>

<style lang="scss" scoped></style>

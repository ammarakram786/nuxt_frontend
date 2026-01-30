<script setup lang="ts">
import { useLayout } from '@/composables/useLayout';
import AppFooter from '@/components/layout/default/AppFooter.vue';
import AppSidebar from '@/components/layout/default/AppSidebar.vue';
import AppTopbar from '@/components/layout/default/AppTopbar.vue';
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';

const { layoutConfig, layoutState, isDesktop, hideMobileMenu } = useLayout();
const route = useRoute();

const containerClass = computed(() => {
    return {
        'layout-overlay': layoutConfig.menuMode === 'overlay',
        'layout-static': layoutConfig.menuMode === 'static',
        'layout-overlay-active': layoutState.overlayMenuActive,
        'layout-mobile-active': layoutState.mobileMenuActive,
        'layout-static-inactive': layoutState.staticMenuInactive
    };
});

watch(
    () => route.path,
    () => {
        if (!isDesktop()) {
            hideMobileMenu();
        }
    }
);
</script>

<template>
    <div class="layout-wrapper" :class="containerClass">
        <AppTopbar />
        <AppSidebar />
        <div class="layout-main-container">
            <div class="layout-main">
                <slot />
            </div>
            <AppFooter />
        </div>
        <div class="layout-mask animate-fadein" @click="hideMobileMenu" />
    </div>
    <Toast />
</template>

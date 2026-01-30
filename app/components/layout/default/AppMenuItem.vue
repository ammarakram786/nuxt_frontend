<script setup lang="ts">
import { useLayout } from '@/composables/useLayout';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const { layoutConfig, layoutState, isDesktop } = useLayout();

const props = defineProps({
    item: {
        type: Object,
        default: () => ({})
    },
    index: {
        type: Number,
        default: 0
    },
    root: {
        type: Boolean,
        default: true
    },
    parentItemKey: {
        type: String,
        default: null
    }
});

const isActiveMenu = ref(false);
const itemKey = computed(() => {
    return props.parentItemKey ? props.parentItemKey + '-' + props.index : String(props.index);
});

const active = computed(() => {
    return props.item.to ? route.path === props.item.to : isActiveMenu.value;
});

const isActive = computed(() => {
    return props.item.items ? isActiveMenu.value : active.value;
});

watch(
    () => layoutConfig.activeMenuItem,
    (newVal) => {
        isActiveMenu.value = newVal === itemKey.value || newVal?.startsWith(itemKey.value + '-');
    }
);

const itemClick = (event: Event, item: any) => {
    if (item.disabled) {
        event.preventDefault();
        return;
    }

    const { overlayMenuActive, staticMenuInactive } = layoutState;

    if ((item.to || item.url) && (staticMenuInactive || overlayMenuActive)) {
        layoutState.mobileMenuActive = false;
        layoutState.overlayMenuActive = false;
        layoutState.staticMenuInactive = false;
        layoutState.menuHoverActive = false;
    }

    if (item.command) {
        item.command({ originalEvent: event, item: item });
    }

    if (item.items) {
        if (isActiveMenu.value) {
            isActiveMenu.value = false;
        } else {
            isActiveMenu.value = true;
        }
    }
};
</script>

<template>
    <li :class="{ 'layout-root-menuitem': root, 'active-menuitem': isActive }">
        <div v-if="root && item.visible !== false" class="layout-menuitem-root-text">{{ item.label }}</div>
        <a v-if="(!item.to || item.items) && item.visible !== false" :href="item.url" @click="itemClick($event, item)" :class="item.class" :target="item.target" tabindex="0">
            <i :class="item.icon" class="layout-menuitem-icon"></i>
            <span class="layout-menuitem-text">{{ item.label }}</span>
            <i class="pi pi-fw pi-angle-down layout-submenu-toggler" v-if="item.items"></i>
        </a>
        <NuxtLink v-if="item.to && !item.items && item.visible !== false" @click="itemClick($event, item)" :class="[item.class, { 'active-route': active }]" tabindex="0" :to="item.to">
            <i :class="item.icon" class="layout-menuitem-icon"></i>
            <span class="layout-menuitem-text">{{ item.label }}</span>
            <i class="pi pi-fw pi-angle-down layout-submenu-toggler" v-if="item.items"></i>
        </NuxtLink>
        <Transition v-if="item.items && item.visible !== false" name="layout-submenu">
            <ul v-show="root ? true : isActiveMenu" class="layout-submenu">
                <LayoutDefaultAppMenuItem v-for="(child, i) in item.items" :key="child" :index="i" :item="child" :parentItemKey="itemKey" :root="false" />
            </ul>
        </Transition>
    </li>
</template>

<style lang="scss" scoped></style>

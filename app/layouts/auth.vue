<template>
    <div class="min-h-screen bg-surface-50 dark:bg-surface-950 flex flex-col">
        <!-- Simple Header -->
        <header class="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
            <div class="container mx-auto px-4 py-4">
                <NuxtLink to="/auth/login" class="flex items-center gap-2">
                    <i class="pi pi-box text-2xl text-primary-500"></i>
                    <span class="text-xl font-bold text-surface-900 dark:text-surface-0">My App</span>
                </NuxtLink>
            </div>
        </header>

        <!-- Main Content -->
        <main class="flex-1">
            <slot />
        </main>

        <!-- Simple Footer -->
        <footer class="border-t border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900">
            <div class="container mx-auto px-4 py-6 text-center text-sm text-surface-600 dark:text-surface-400">
                <p>&copy; {{ new Date().getFullYear() }} My App. All rights reserved.</p>
            </div>
        </footer>
    </div>
    <Toast />
</template>

<script setup lang="ts">
// Simple auth layout without sidebar and topbar
</script>

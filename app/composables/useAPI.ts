import type { UseFetchOptions } from 'nuxt/app';

export function useAPI<T>(
    url: string | (() => string),
    options: UseFetchOptions<T> = {}
) {

    return useAsyncData(url as string, () => {
        const actualUrl = typeof url === 'function' ? url() : url;
        return useNuxtApp().$api(actualUrl, options as any);
    });
}

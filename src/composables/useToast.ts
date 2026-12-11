import { ref } from "vue";

export type ToastType = "success" | "error" | "info";

export type Toast = {
    id: number;
    type: ToastType;
    title: string;
    message?: string;
    duration: number;
};

// Estado compartido: cualquier componente puede lanzar una notificación
const toasts = ref<Toast[]>([]);
let nextId = 1;

export function useToast() {
    function dismiss(id: number): void {
        toasts.value = toasts.value.filter((t) => t.id !== id);
    }

    function show(type: ToastType, title: string, message?: string, duration = 4000): void {
        const id = nextId++;
        toasts.value.push({ id, type, title, message, duration });
        window.setTimeout(() => dismiss(id), duration);
    }

    return {
        toasts,
        dismiss,
        success: (title: string, message?: string) => show("success", title, message),
        error: (title: string, message?: string) => show("error", title, message, 6000),
        info: (title: string, message?: string) => show("info", title, message),
    };
}

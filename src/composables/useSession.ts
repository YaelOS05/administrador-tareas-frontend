import { computed, ref } from "vue";
import api from "@/api";
import { clearToken } from "@/api/AuthToken";
import type { UserResponse } from "@/types/response/userResponse";
import { useToast } from "./useToast";

// Estado compartido por toda la app (se declara fuera de la función)
const user = ref<UserResponse | null>(null);
const loadingUser = ref(false);

export function useSession() {
    const initials = computed(() => {
        const name = user.value?.name.trim() ?? "";
        if (!name) return "?";
        return name
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase() ?? "")
            .join("");
    });

    function setUser(value: UserResponse | null): void {
        user.value = value;
    }

    // Pide el usuario al backend solo si aún no lo tenemos (o si se fuerza)
    async function loadUser(force = false): Promise<UserResponse | null> {
        if (user.value && !force) return user.value;
        loadingUser.value = true;
        try {
            user.value = await api.auth.me();
            return user.value;
        } finally {
            loadingUser.value = false;
        }
    }

    async function logout(): Promise<void> {
        try {
            await api.auth.logout();
        } catch {
            // Aunque falle el backend, el token local ya se borró en authApi.logout
            clearToken();
        } finally {
            user.value = null;
            useToast().info("Sesión cerrada", "¡Vuelve pronto!");
        }
    }

    return { user, loadingUser, initials, setUser, loadUser, logout };
}

import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/api";
import { handleApiError } from "@/api/HandleApiError";
import type { LoginRequest } from "@/types/request/authRequest";
import { hasErrors, isEmail, required, toFieldErrors, validateForm } from "@/utils/validators";
import { useSession } from "./useSession";
import { useToast } from "./useToast";

type LoginErrors = Partial<Record<keyof LoginRequest, string>>;

export function useLogin() {
    const router = useRouter();
    const route = useRoute();
    const { setUser } = useSession();
    const toast = useToast();

    // Si viene del registro, el correo llega en la URL
    const form = reactive<LoginRequest>({
        email: typeof route.query.email === "string" ? route.query.email : "",
        password: "",
    });
    const errors = ref<LoginErrors>({});
    const generalError = ref<string | null>(null);
    const successMessage = ref<string | null>(
        route.query.registrado ? "¡Tu cuenta se creó con éxito! Inicia sesión para continuar." : null,
    );
    const loading = ref(false);

    const rules = {
        email: [required("El correo electrónico es obligatorio."), isEmail()],
        password: [required("La contraseña es obligatoria.")],
    };

    async function submit(): Promise<void> {
        generalError.value = null;
        errors.value = validateForm(form, rules);
        if (hasErrors(errors.value)) return;

        loading.value = true;
        try {
            const { user } = await api.auth.login(form);
            setUser(user);
            toast.success(`¡Hola, ${user.name}!`, "Iniciaste sesión correctamente.");
            successMessage.value = null;
            await router.push({ name: "tablero" });
        } catch (err) {
            const apiError = handleApiError(err);
            errors.value = toFieldErrors<LoginRequest>(apiError);
            // Sin errores por campo (p. ej. demasiados intentos): aviso general
            if (!hasErrors(errors.value)) generalError.value = apiError.message;
        } finally {
            loading.value = false;
        }
    }

    return { form, errors, generalError, successMessage, loading, submit };
}

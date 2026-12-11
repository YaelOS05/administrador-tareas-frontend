import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import api from "@/api";
import { handleApiError } from "@/api/HandleApiError";
import type { RegisterRequest } from "@/types/request/authRequest";
import { hasErrors, isEmail, minLength, required, sameAs, toFieldErrors, validateForm } from "@/utils/validators";

type RegisterErrors = Partial<Record<keyof RegisterRequest, string>>;

export function useRegister() {
    const router = useRouter();

    const form = reactive<RegisterRequest>({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
    });
    const errors = ref<RegisterErrors>({});
    const generalError = ref<string | null>(null);
    const loading = ref(false);

    // Validaciones rápidas antes de llamar al backend (el backend vuelve a validar)
    const rules = {
        name: [required("El nombre es obligatorio.")],
        email: [required("El correo electrónico es obligatorio."), isEmail()],
        password: [
            required("La contraseña es obligatoria."),
            minLength(8, "La contraseña debe tener al menos 8 caracteres."),
        ],
        password_confirmation: [
            sameAs(() => form.password, "La confirmación de la contraseña no coincide."),
        ],
    };

    async function submit(): Promise<void> {
        generalError.value = null;
        errors.value = validateForm(form, rules);
        if (hasErrors(errors.value)) return;

        loading.value = true;
        try {
            await api.auth.register(form);
            // Cuenta creada: se manda al login con el correo ya escrito
            await router.push({ name: "login", query: { registrado: "1", email: form.email } });
        } catch (err) {
            const apiError = handleApiError(err);
            errors.value = toFieldErrors<RegisterRequest>(apiError);
            if (!hasErrors(errors.value)) generalError.value = apiError.message;
        } finally {
            loading.value = false;
        }
    }

    return { form, errors, generalError, loading, submit };
}

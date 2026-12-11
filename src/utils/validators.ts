import type ApiError from "@/api/ApiError";

// Cada regla recibe el valor del campo y devuelve un mensaje si es inválido,
// o null si está bien.
export type Rule = (value: string) => string | null;

export const required = (message: string): Rule =>
    (value) => (value.trim() === "" ? message : null);

export const isEmail = (message = "El correo electrónico no es válido."): Rule =>
    (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : message);

export const minLength = (min: number, message: string): Rule =>
    (value) => (value.length < min ? message : null);

export const maxLength = (max: number, message: string): Rule =>
    (value) => (value.length > max ? message : null);

// Fechas 'YYYY-MM-DD': se comparan como texto. Un valor vacío se acepta.
export const notBefore = (minIso: string, message: string): Rule =>
    (value) => (value !== "" && value < minIso ? message : null);

export const sameAs =(getOther: () => string, message: string): Rule =>
    (value) => (value === getOther() ? null : message);

// Recorre las reglas de cada campo y se queda con el primer error que encuentre.
export function validateForm<T extends Record<string, string>>(
    form: T,
    rules: Partial<Record<keyof T, Rule[]>>,
): Partial<Record<keyof T, string>> {
    const errors: Partial<Record<keyof T, string>> = {};

    for (const field in rules) {
        for (const rule of rules[field] ?? []) {
            const message = rule(form[field] ?? "");
            if (message) {
                errors[field] = message;
                break;
            }
        }
    }

    return errors;
}

// Convierte los errores 422 de Laravel ({ campo: ["msg", ...] }) a { campo: "msg" }.
export function toFieldErrors<T>(apiError: ApiError): Partial<Record<keyof T, string>> {
    const errors: Partial<Record<keyof T, string>> = {};

    for (const [field, messages] of Object.entries(apiError.errors)) {
        errors[field as keyof T] = messages[0];
    }

    return errors;
}

export const hasErrors = (errors: object): boolean => Object.keys(errors).length > 0;

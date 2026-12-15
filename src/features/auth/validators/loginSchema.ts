import { LoginModel } from "@/features/auth/models/login";

export const loginSchemaValidator = (values: LoginModel) => {
    const errors: LoginModel = {};
    if (!values.username) {
        errors.username = 'El usuario es obligatorio';
    } else if (
        !/^[A-Z0-9._]+$/i.test(values.username)
    ) {
        errors.username = 'Usuario no válido: solo letras, números, punto y guion bajo';
    }
    if (!values.password) {
        errors.password = 'La contraseña es obligatoria';
    }
    return errors;
}


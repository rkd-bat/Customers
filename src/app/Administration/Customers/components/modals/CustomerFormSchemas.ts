/**
 * Esquemas de validación compartidos para los modales de crear y editar clientes
 */

import * as Yup from "yup";
import type { AnyObjectSchema } from "yup";

/* ========= Esquemas de validación por paso ========= */

/**
 * Paso 1: Datos generales
 * Campos obligatorios: sCustomer, iIdCustomerType, GroupCode, GLControlCode, SalesRepCode, Character01
 */
export const step1Schema: AnyObjectSchema = Yup.object({
    sCustomer: Yup.string()
        .trim()
        .required("El nombre del cliente es obligatorio")
        .max(50, "El nombre del cliente no puede exceder 50 caracteres"),
    iIdCustomerType: Yup.number()
        .typeError("Selecciona el tipo de cliente")
        .required("Selecciona el tipo de cliente")
        .moreThan(0, "Selecciona el tipo de cliente"),
    GroupCode: Yup.string()
        .trim()
        .required("Selecciona el grupo"),
    GLControlCode: Yup.string()
        .trim()
        .required("Selecciona el general control"),
    SalesRepCode: Yup.string()
        .trim()
        .required("Selecciona el operador CDC")
        .test(
            "no-inactive-when-active",
            function (value) {
                const { bActive } = this.parent;
                if (bActive === true && ["INACTIVO", "INAC APO"].includes(value)) {
                    return this.createError({
                        message: "No se puede usar INACTIVO con un cliente activo"
                    });
                }
                return true;
            }
        ),
    Character01: Yup.string()
        .trim()
        .required("Selecciona el vendedor de campo")
        .test(
            "no-inactive-when-active",
            function (value) {
                const { bActive } = this.parent;
                if (bActive === true && ["INACTIVO", "INAC APO"].includes(value)) {
                    return this.createError({
                        message: "No se puede usar INACTIVO con un cliente activo"
                    });
                }
                return true;
            }
        ),
});

/**
 * Paso 2: Datos fiscales
 * Campos obligatorios: sRFC, iIdPersonType, iIdTaxRegimen, PMUID, TaxRegionCode, CurrencyCode, iIdCFDIUse, TermsCode
 */
export const step2Schema: AnyObjectSchema = Yup.object({
    sRFC: Yup.string()
        .trim()
        .required("El RFC es obligatorio")
        .test(
            "rfc-length",
            function (value) {
                const { iIdPersonType } = this.parent;
                if (!value) return true; // La validación required lo cubre
                
                // Persona Física (value: 1) = 13 caracteres
                // Persona Moral (value: 2) = 12 caracteres
                if (iIdPersonType === 1) {
                    return value.length === 13 ? true : this.createError({
                        message: "RFC de Persona Física debe tener exactamente 13 caracteres"
                    });
                } else if (iIdPersonType === 2) {
                    return value.length === 12 ? true : this.createError({
                        message: "RFC de Persona Moral debe tener exactamente 12 caracteres"
                    });
                }
                return true;
            }
        )
        .matches(
            /^([A-ZÑ&]{3,4})(\d{2})(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])[A-Z\d]{3}$/i,
            "RFC inválido. Formato: 3-4 letras + 6 dígitos (fecha YYMMDD) + 3 alfanuméricos. Ejemplo: FLY960905M2M"
        ),
    iIdPersonType: Yup.number()
        .typeError("Selecciona el tipo de persona")
        .required("Selecciona el tipo de persona")
        .moreThan(0, "Selecciona el tipo de persona"),
    iIdTaxRegimen: Yup.number()
        .typeError("Selecciona el régimen fiscal")
        .required("Selecciona el régimen fiscal")
        .moreThan(0, "Selecciona el régimen fiscal"),
    PMUID: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Selecciona el método de pago")
        .required("Selecciona el método de pago")
        .min(0, "Selecciona el método de pago"),
    TaxRegionCode: Yup.string()
        .trim()
        .required("Selecciona el tipo de impuesto"),
    CurrencyCode: Yup.string()
        .trim()
        .required("Selecciona el tipo de moneda"),
    iIdCFDIUse: Yup.number()
        .typeError("Selecciona el uso de CFDI")
        .required("Selecciona el uso de CFDI")
        .moreThan(0, "Selecciona el uso de CFDI"),
    TermsCode: Yup.string()
        .trim()
        .required("Selecciona los términos de crédito"),
});

/**
 * Paso 3: Crédito
 * Campos opcionales: CreditLimit, DiscountPercent
 */
export const step3Schema: AnyObjectSchema = Yup.object({
    CreditLimit: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Ingresa un número válido")
        .min(0, "Debe ser mayor o igual a 0")
        .notRequired(),
    DiscountPercent: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Ingresa un número válido")
        .min(0, "Debe ser mayor o igual a 0")
        .max(100, "Debe ser menor o igual a 100")
        .notRequired(),
    CreditHold: Yup.boolean(),
    CheckBox04: Yup.boolean(),
});

/**
 * Paso 4: Lista de precios
 * Campos obligatorios: SelectedPriceLists (mínimo 1)
 */
export const step4Schema: AnyObjectSchema = Yup.object({
    SelectedPriceLists: Yup.array()
        .min(1, "Debe agregar al menos una lista de precios para continuar"),
});

/**
 * Paso 5: Ubicaciones (solo en crear cliente)
 * Campos obligatorios: tipo de dirección, calle, número, código postal, estado, ciudad, colonia, ShipVia, coordenadas
 */
export const step5Schema: AnyObjectSchema = Yup.object({
    iIdAddressType: Yup.number()
        .typeError("Selecciona el tipo de dirección")
        .required("Selecciona el tipo de dirección")
        .moreThan(0, "Selecciona el tipo de dirección"),
    sStreet: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("La calle es obligatoria")
        .max(50, "La calle no puede exceder 50 caracteres"),
    sExtNumber: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("El número exterior es obligatorio"),
    sPostalCode: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("El código postal es obligatorio")
        .max(10, "El código postal no puede exceder 10 caracteres"),
    iIdState: Yup.number()
        .typeError("Selecciona el estado")
        .required("Selecciona el estado")
        .moreThan(0, "Selecciona el estado"),
    iIdMunicipality: Yup.number()
        .typeError("Selecciona la ciudad")
        .required("Selecciona la ciudad")
        .moreThan(0, "Selecciona la ciudad"),
    iIdSettlement: Yup.number()
        .typeError("Selecciona la colonia")
        .required("Selecciona la colonia")
        .moreThan(0, "Selecciona la colonia"),
    ShipViaCode: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("Selecciona el tipo de envío"),
    fLat: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Ingresa una latitud válida")
        .min(-90, "La latitud debe estar entre -90 y 90")
        .max(90, "La latitud debe estar entre -90 y 90")
        .required("La latitud es obligatoria"),
    fLatConfirm: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Ingresa una latitud válida")
        .min(-90, "La latitud debe estar entre -90 y 90")
        .max(90, "La latitud debe estar entre -90 y 90")
        .required("Confirma la latitud")
        .oneOf([Yup.ref("fLat")], "Las latitudes no coinciden"),
    fLon: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Ingresa una longitud válida")
        .min(-180, "La longitud debe estar entre -180 y 180")
        .max(180, "La longitud debe estar entre -180 y 180")
        .required("La longitud es obligatoria"),
    fLonConfirm: Yup.number()
        .transform((value, originalValue) => {
            return originalValue === "" || originalValue === null ? undefined : value;
        })
        .typeError("Ingresa una longitud válida")
        .min(-180, "La longitud debe estar entre -180 y 180")
        .max(180, "La longitud debe estar entre -180 y 180")
        .required("Confirma la longitud")
        .oneOf([Yup.ref("fLon")], "Las longitudes no coinciden"),
});

/**
 * Paso 6: Contactos (solo en crear cliente)
 * Campos obligatorios: sContactName, sCellPhone, sCellPhoneConfirm, sEmail, sEmailConfirm, iIdContactType
 */
export const step6Schema: AnyObjectSchema = Yup.object({
    sContactName: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("El nombre del contacto es obligatorio")
        .max(50, "El nombre del contacto no puede exceder 50 caracteres"),
    sCellPhone: Yup.string()
        .trim()
        .transform((value) => (value ? value.replace(/\s/g, "") : value))
        .matches(/^\d{10}$/g, "Celular no válido (10 dígitos)")
        .required("El celular es obligatorio"),
    sCellPhoneConfirm: Yup.string()
        .trim()
        .transform((value) => (value ? value.replace(/\s/g, "") : value))
        .matches(/^\d{10}$/g, "Celular no válido (10 dígitos)")
        .required("Confirma el celular")
        .oneOf([Yup.ref("sCellPhone")], "Los celulares no coinciden"),
    sEmail: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .email("Correo electrónico inválido")
        .max(50, "El correo electrónico no puede exceder 50 caracteres")
        .required("El correo de contacto es obligatorio"),
    sEmailConfirm: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .max(50, "El correo electrónico no puede exceder 50 caracteres")
        .required("Confirma el correo electrónico")
        .oneOf([Yup.ref("sEmail")], "Los correos no coinciden"),
    iIdContactType: Yup.number()
        .typeError("Selecciona el tipo de contacto")
        .required("Selecciona el tipo de contacto")
        .moreThan(0, "Selecciona el tipo de contacto"),
});

/**
 * Schema para formulario de contactos (modal de edición de contactos)
 * Incluye todos los campos del paso 6 + campo active para estado
 */
export const contactFormSchema: AnyObjectSchema = Yup.object({
    sContactName: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("El nombre del contacto es obligatorio")
        .max(50, "El nombre del contacto no puede exceder 50 caracteres"),
    sCellPhone: Yup.string()
        .trim()
        .transform((value) => (value ? value.replace(/\s/g, "") : value))
        .matches(/^\d{10}$/g, "Celular no válido (10 dígitos)")
        .required("El celular es obligatorio"),
    sCellPhoneConfirm: Yup.string()
        .trim()
        .transform((value) => (value ? value.replace(/\s/g, "") : value))
        .matches(/^\d{10}$/g, "Celular no válido (10 dígitos)")
        .required("Confirma el celular")
        .oneOf([Yup.ref("sCellPhone")], "Los celulares no coinciden"),
    sEmail: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .email("Correo electrónico inválido")
        .max(50, "El correo electrónico no puede exceder 50 caracteres")
        .required("El correo de contacto es obligatorio"),
    sEmailConfirm: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .max(50, "El correo electrónico no puede exceder 50 caracteres")
        .required("Confirma el correo electrónico")
        .oneOf([Yup.ref("sEmail")], "Los correos no coinciden"),
    iIdContactType: Yup.number()
        .typeError("Selecciona el tipo de contacto")
        .required("Selecciona el tipo de contacto")
        .moreThan(0, "Selecciona el tipo de contacto"),
    active: Yup.string(),
});

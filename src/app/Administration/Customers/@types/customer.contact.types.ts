/**
 * Tipos para el modal de contactos del cliente
 */

import type { BaseContactFormValues } from "./customer.form.types";

export interface Contact {
    id: number;
    custNum?: number;
    iIdCustomer?: number;
    sContactName?: string;
    sCellPhone?: string;
    sPhoneNumber?: string;
    sExtension?: string;
    sEmail?: string;
    iIdContactType?: number;
    sContactType?: string;
    active: boolean;
    bDelete?: boolean;
    iIdUser?: number;
}

/**
 * Valores del formulario de contacto
 */
export type ContactFormValues = BaseContactFormValues;

export const initialContactValues: ContactFormValues = {
    sContactName: "",
    sCellPhone: "",
    sCellPhoneConfirm: "",
    sEmail: "",
    sEmailConfirm: "",
    iIdContactType: "",
    active: "true",
};

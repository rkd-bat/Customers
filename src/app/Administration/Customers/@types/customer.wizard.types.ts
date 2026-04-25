/**
 * Tipos y valores iniciales para el wizard de creación de clientes
 */

import type { BaseCustomerFormValues } from "./customer.form.types";

/**
 * Valores del formulario del wizard de creación
 * Incluye datos generales, fiscales, crédito, precios, ubicaciones y contactos
 */
export interface CreateCustomerWizardFormValues extends BaseCustomerFormValues {
    // Paso 5: Ubicaciones/Direcciones
    iIdAddressType: number;
    sStreet: string;
    sExtNumber: string;
    sIntNumber: string;
    iIdSettlement: number;
    iIdMunicipality: number;
    iIdState: number;
    sPostalCode: string;
    ShipViaCode: string;
    fLat: number | null;
    fLatConfirm: number | null;
    fLon: number | null;
    fLonConfirm: number | null;

    // Paso 6: Contactos
    sContactName: string;
    sCellPhone: string;
    sCellPhoneConfirm: string;
    sEmail: string;
    sEmailConfirm: string;
    iIdContactType: number;
}

export const initialWizardValues: CreateCustomerWizardFormValues = {
    // Paso 1: Datos generales
    sCustomer: "",
    iIdCustomerType: 0,
    GroupCode: "",
    GLControlCode: "",
    SalesRepCode: "",
    Character01: "",
    ValidPayer: false,
    ValidSoldTo: false,
    ValidShipTo: false,
    AllowOTS: false,
    AllowShipTo3: false,
    CheckBox04: false,
    CreditIncludeOrders: false,

    // Paso 2: Datos fiscales
    sRFC: "",
    iIdPersonType: 0,
    iIdTaxRegimen: 0,
    PMUID: -1,
    TaxRegionCode: "",
    CurrencyCode: "",
    iIdCFDIUse: 0,
    TermsCode: "",

    // Paso 3: Condiciones de crédito
    CreditLimit: 0,
    DiscountPercent: 0,
    CreditHold: false,
    CheckBox06: false,
    bCredit: "false",

    // Paso 4: Lista de precios
    PriceLists: "",
    SelectedPriceLists: [],

    // Paso 5: Ubicaciones/Direcciones (iIdAddressType siempre Fiscal - hardcodeado)
    iIdAddressType: 1,
    sStreet: "",
    sExtNumber: "",
    sIntNumber: "",
    iIdSettlement: 0,
    iIdMunicipality: 0,
    iIdState: 0,
    sPostalCode: "",
    ShipViaCode: "",
    fLat: null,
    fLatConfirm: null,
    fLon: null,
    fLonConfirm: null,

    // Paso 6: Contactos
    sContactName: "",
    sCellPhone: "",
    sCellPhoneConfirm: "",
    sEmail: "",
    sEmailConfirm: "",
    iIdContactType: 0,
    
    // Estado del cliente
    bActive: true,
};
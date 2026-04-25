/**
 * Tipos base compartidos para formularios de cliente
 */

/**
 * Datos base comunes a todos los formularios de cliente
 * (Paso 1: Datos generales + Paso 2: Datos fiscales + Paso 3: Crédito + Paso 4: Precios)
 */
export interface BaseCustomerFormValues {
    // Paso 1: Datos generales
    sCustomer: string;
    iIdCustomerType: number;
    GroupCode: string;
    GLControlCode: string;
    SalesRepCode: string;
    Character01: string;
    ValidPayer?: boolean;
    ValidSoldTo?: boolean;
    ValidShipTo?: boolean;
    AllowOTS?: boolean;
    AllowShipTo3?: boolean;
    CheckBox04?: boolean;
    CreditIncludeOrders?: boolean;

    // Paso 2: Datos fiscales
    sRFC: string;
    iIdPersonType: number;
    iIdTaxRegimen: number;
    PMUID: number;
    TaxRegionCode: string;
    CurrencyCode: string;
    iIdCFDIUse: number;
    TermsCode: string;

    // Paso 3: Condiciones de crédito
    CreditLimit: string | number;
    DiscountPercent: string | number;
    CreditHold?: boolean;
    CheckBox06?: boolean;
    bCredit?: "true" | "false";

    // Paso 4: Lista de precios
    PriceLists: string;
    SelectedPriceLists: { value: string; label: string }[];
    
    // Estado del cliente
    bActive: boolean;
}

/**
 * Datos base para contactos
 */
export interface BaseContactFormValues {
    sContactName: string;
    sCellPhone: string;
    sCellPhoneConfirm: string;
    sEmail: string;
    sEmailConfirm: string;
    iIdContactType: string;
    active?: "true" | "false";
}

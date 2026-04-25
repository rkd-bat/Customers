/**
 * Tipos de entidades y respuestas del backend para Clientes
 */

export interface Customer {
  // Identificadores
  iIdCustomer: number;
  custNum?: number; 
  iCustNum: number;
  sCustomer: string;
  sCustomerCode: string;

  // Información fiscal
  sRFC: string;
  iIdPersonType?: number;
  iIdTaxRegimen?: number;
  sPersonType: string;
  sTaxRegimen: string;

  // Clasificación
  sCustomerType: string;
  sGroupCode: string;
  sGroupName?: string; 
  generalControl: string;
  sSalesRepCode: string;
  sSalesRepName?: string; 
  sDeliveryBlock: string;

  // Estado y condiciones
  bCredit: boolean;
  bActive: boolean;
  bDelete?: boolean;

  // Información de crédito
  creditLimit: number;
  discount: string;
  discountPercent?: number | string | null;
  creditRetention: boolean;
  amountsAndTerms: boolean;

  // Resumen financiero global
  globalInvoice: number;
  globalOrder: number;
  globalPayment: number;
  globalCreditTotal: number;
  openInvoices: number;
}

/**
 * Valores del formulario de filtros y búsqueda de clientes
 */
export interface CustomerFilterFormValues {
  iIdCustomer: number | null;
  sCustomerCode: string; // Buscar por código
  sRFC: string | null;
  iIdCustomerType: number | null;
  CustomerBySales?: string;
  bloc?: string;
}

/**
 * Item de lista de precios asociado a un cliente
 */
export interface CustomerPriceList {
  custNum?: number;
  listCode: string;
  listDescription: string;
  seqNum: number;
  startDate: string | null;
  endDate: string | null;
}

/**
 * Dirección de cliente desde el API
 */
export interface CustomerAddressAPI {
  custNum?: number;
  iIdCustomerAddress: number;
  iIdCustomer: number;
  iIdAddressType: number;
  sAddressType: string;
  sStreet: string;
  sExtNumber: string;
  sIntNumber: string;
  sPostalCode: string;
  iIdState: number;
  sState: string;
  iIdMunicipality: number;
  sMunicipality: string;
  iIdSettlement: number;
  sSettlement: string;
  iIdDeliveryBlock?: number;
  sDeliveryBlock?: string;
  shipViaCode: string;
  shipVia: string;
  fLon: number;
  fLat: number;
  bDefault: boolean;
  bActive: boolean;
}

/**
 * Contacto de cliente desde el API
 */
export interface CustomerContactAPI {
  custNum?: number;
  iIdContact: number;
  sContactName?: string;
  iIdCustomer: number;
  sCellPhone: string;
  sPhoneNumber?: string;
  sExtension?: string;
  sEmail: string;
  iIdContactType: number;
  sContactType: string;
  bActive: boolean;
  bDelete?: boolean;
  iIdUser?: number;
}

export interface CustomerContactUpsertItem {
  iIdContact: number;
  sContactName?: string;
  sCellPhone: string;
  sPhoneNumber?: string;
  sExtension?: string;
  sEmail: string;
  iIdContactType: number;
  bActive: boolean;
  iIdCustomer: number;
  bDelete: boolean;
  iIdUser: number;
}

export interface CustomerContactUpsertRequest {
  custNum: number;
  contact: CustomerContactUpsertItem[];
}

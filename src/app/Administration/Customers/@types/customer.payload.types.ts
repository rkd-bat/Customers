import type { EpicorCustomer } from "./epicor.types";

export interface CustomerAddressPayload {
    iIdCustomerAddress: number;
    sStreet: string;
    sExtNumber: string;
    sIntNumber: string;
    sReference: string;
    iIdAddressType: number;
    iIdSettlement: number;
    bDefault: boolean;
    fLat: number;
    fLon: number;
    bActive: boolean;
    iIdCustomer: number;
    bDelete: boolean;
    iIdUser: number;
}

export interface CustomerContactPayload {
    iIdContact: number;
    sContactName?: string;
    sCellPhone: string;
    // sPhoneNumber: string;
    // sExtension: string;
    sEmail: string;
    iIdContactType: number;
    bActive: boolean;
    iIdCustomer: number;
    bDelete: boolean;
    iIdUser: number;
}

export interface InternalCustomerPayload {
    iIdCustomer: number;
    sCustomer: string;
    sRFC: string;
    iIdPersonType: number;
    iIdTaxRegimen: number;
    iIdCustomerType: number;
    bCredit: boolean;
    bActive: boolean;
    bDelete: boolean;
    iIdUser: number;
    iIdCustomerParent: number;
    addresses: CustomerAddressPayload[];
    contacts: CustomerContactPayload[];
}

export interface CreateCustomerRequest {
    customer: InternalCustomerPayload;
    epicor?: EpicorCustomer;
}

/**
 * Tipos para el modal de direcciones del cliente
 */

export interface Address {
    id: number;
    custNum?: number;
    alias: string;
    iIdAddressType?: number;
    sStreet: string;
    sExtNumber: string;
    sIntNumber?: string;
    iIdDeliveryBlock?: number;
    sDeliveryBlock?: string;
    iIdSettlement: number;
    iIdMunicipality: number;
    iIdState: number;
    sSettlement?: string;
    sMunicipality?: string;
    sState?: string;
    sPostalCode: string;
    ShipViaCode?: string;
    fLat?: number;
    fLon?: number;
    bDefault?: boolean;
    bActive?: boolean;
}

export interface AddressFormValues {
    alias: string;
    iIdAddressType: string;
    sStreet: string;
    sExtNumber: string;
    sIntNumber: string;
    iIdSettlement: string;
    iIdMunicipality: string;
    iIdState: string;
    sPostalCode: string;
    ShipViaCode: string;
    fLat: string;
    fLatConfirm: string;
    fLon: string;
    fLonConfirm: string;
    bDefault: boolean;
    active: "true" | "false";
}

export const initialAddressValues: AddressFormValues = {
    alias: "",
    iIdAddressType: "",
    sStreet: "",
    sExtNumber: "",
    sIntNumber: "",
    iIdSettlement: "",
    iIdMunicipality: "",
    iIdState: "",
    sPostalCode: "",
    ShipViaCode: "",
    fLat: "",
    fLatConfirm: "",
    fLon: "",
    fLonConfirm: "",
    bDefault: false,
    active: "true" as const,
};

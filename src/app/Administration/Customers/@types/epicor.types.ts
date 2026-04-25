/**
 * Tipos para el payload de Epicor
 */

export interface EpicorPriceList {
    listCode: string;
    seqNum: number;
}

export interface EpicorCustomer {
    custID: string;
    custNum: number;
    name: string;
    customerType: 'CUS' | 'PRO';
    address1: string;
    address2: string;
    state: string;
    city: string;
    zip: string;
    shipViaCode: string;
    salesRepCode: string;
    character01: string;
    phoneNum: string;
    eMailAddress: string;
    validPayer: boolean;
    validSoldTo: boolean;
    validShipTo: boolean;
    allowOTS: boolean;
    allowShipTo3: boolean;
    checkBox04: boolean;
    checkBox06: boolean;
    resaleID: string;
    taxRegionCode: string;
    currencyCode: string;
    groupCode: string;
    pmuid: number;
    shortChar06: string;
    shortChar07: string;
    termsCode: string;
    discountPercent: number;
    creditLimit: number;
    creditIncludeOrders: boolean;
    creditHold: boolean;
    glControlCode: string;
    priceLists: EpicorPriceList[];
}

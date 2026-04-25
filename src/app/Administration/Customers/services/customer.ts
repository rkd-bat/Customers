import { API } from "./general-list.service";
import type { CreateCustomerWizardFormValues } from "../@types/customer.wizard.types";
import { toEpicorPayload, type MapperOptions } from "./epicor.mapper";
import type {
    Customer,
    CustomerFilterFormValues,
    CustomerPriceList,
    CustomerAddressAPI,
    CustomerContactAPI,
    CustomerContactUpsertRequest,
} from "../@types/customer.types";
import { CUSTOMER_ENDPOINTS, ERROR_MESSAGES } from "../constants";
import { getCurrentUserId } from "../utils";
import { toNumber } from "../utils";
import type { InternalCustomerPayload } from "../@types/customer.payload.types";

export interface ApiErrorResponse {
    ErrorNumber?: number | null;
    ErrorMessage?: string;
    iId?: number | null;
    errorNumber?: number | null;
    errorMessage?: string;
}

export function checkApiError(response: ApiErrorResponse, requireId: boolean = true): void {
    const errorNumber = response.errorNumber ?? response.ErrorNumber ?? 0;
    
    if (errorNumber > 0) {
        const errorMessage = response.errorMessage || response.ErrorMessage || "Error desconocido del servidor";
        throw new Error(errorMessage);
    }
    
    if (requireId) {
        if (response.iId === null || response.iId === undefined || response.iId === 0) {
            const errorMessage = response.errorMessage || response.ErrorMessage || "No se pudo completar la operación. El servidor no retornó un ID válido.";
            throw new Error(errorMessage);
        }
    }
}

export async function postCustomer(
    values: CreateCustomerWizardFormValues,
    epicorMapperOptions?: MapperOptions
): Promise<number> {
    const iIdUser = getCurrentUserId();
    const normalizedCellPhone = values.sCellPhone ? values.sCellPhone.replace(/\s/g, "") : "";

    const payload: InternalCustomerPayload = {
        iIdCustomer: 0,
        sCustomer: values.sCustomer,
        sRFC: values.sRFC,
        iIdPersonType: toNumber(values.iIdPersonType),
        iIdTaxRegimen: toNumber(values.iIdTaxRegimen),
        iIdCustomerType: toNumber(values.iIdCustomerType),
        bCredit: values.CreditHold || false,
        bActive: true,
        bDelete: false,
        iIdUser: iIdUser,
        iIdCustomerParent: 0,

        addresses: [
            {
                iIdCustomerAddress: 0,
                sStreet: values.sStreet,
                sExtNumber: values.sExtNumber,
                sIntNumber: values.sIntNumber,
                sReference: values.ShipViaCode,
                iIdAddressType: toNumber(values.iIdAddressType),
                iIdSettlement: toNumber(values.iIdSettlement),
                bDefault: true,
                fLat: toNumber(values.fLat),
                fLon: toNumber(values.fLon),
                bActive: true,
                iIdCustomer: 0,
                bDelete: false,
                iIdUser: iIdUser,
            },
        ],

        contacts: [
            {
                iIdContact: 0,
                sContactName: values.sContactName,
                sCellPhone: normalizedCellPhone,
                sEmail: values.sEmail,
                iIdContactType: toNumber(values.iIdContactType),
                bActive: true,
                iIdCustomer: 0,
                bDelete: false,
                iIdUser: iIdUser,
            },
        ],
    };

    const epicorPayload = epicorMapperOptions ? toEpicorPayload(values, epicorMapperOptions) : undefined;

    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.POST_CUSTOMER}`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            customer: payload,
            epicor: epicorPayload,
        }),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.CREATE_CUSTOMER_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    
    const response = Array.isArray(data) && data.length > 0 ? data[0] : data;
    checkApiError(response, true);
    
    return response.iId;
}

export async function getCustomerForEdit(iIdCustomer: number): Promise<Record<string, unknown>> {
    const params = new URLSearchParams();
    params.set("iIdCustomer", String(iIdCustomer));

    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.GET_CUSTOMER_FOR_EDIT}?${params.toString()}`, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_CUSTOMERS_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    const result = Array.isArray(data) ? data[0] : data;
    
    return result;
}

export async function getCustomerPriceLists(iIdCustomer: number): Promise<CustomerPriceList[]> {
    const params = new URLSearchParams();
    params.set("iIdCustomer", String(iIdCustomer));

    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.GET_CUSTOMER_PRICE_LIST}?${params.toString()}`, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_CUSTOMERS_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    return data;
}

export async function getCustomerAddresses(iIdCustomer: number): Promise<CustomerAddressAPI[]> {
    const params = new URLSearchParams();
    params.set("iIdCustomer", String(iIdCustomer));

    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.GET_CUSTOMER_ADDRESSES}?${params.toString()}`, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_CUSTOMERS_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    return data;
}

export async function getCustomerContacts(iIdCustomer: number): Promise<CustomerContactAPI[]> {
    const params = new URLSearchParams();
    params.set("iIdCustomer", String(iIdCustomer));

    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.GET_CUSTOMER_CONTACTS}?${params.toString()}`, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_CUSTOMERS_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    return data;
}

export async function postCustomerContacts(payload: CustomerContactUpsertRequest): Promise<void> {
    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.POST_CUSTOMER_CONTACTS}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.UPDATE_CUSTOMER_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    
    if (Array.isArray(data) && data.length > 0) {
        checkApiError(data[0]);
    } else {
        checkApiError(data);
    }
}

export async function getCustomers(
    filters: CustomerFilterFormValues
): Promise<Customer[]> {
    const iIdUser = getCurrentUserId();
    const params = new URLSearchParams();
    params.set("iIdUser", String(iIdUser));

    if (filters.iIdCustomer !== null && filters.iIdCustomer !== undefined) {
        params.set("iIdCustomer", String(filters.iIdCustomer));
    }
    if (filters.sCustomerCode) {
        params.set("sCustomerCode", filters.sCustomerCode);
    }
    if (filters.sRFC) {
        params.set("sRFC", filters.sRFC);
    }
    if (filters.iIdCustomerType !== null && filters.iIdCustomerType !== undefined) {
        params.set("iIdCustomerType", String(filters.iIdCustomerType));
    }
    if (filters.CustomerBySales) {
        params.set("SalesRepCode", filters.CustomerBySales);
    }
    if (filters.bloc) {
        params.set("iIdDeliveryBlock", filters.bloc);
    }

    const fullUrl = `${API}${CUSTOMER_ENDPOINTS.GET_CUSTOMER}?${params.toString()}`;

    const res = await fetch(fullUrl, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_CUSTOMERS_FAILED}: ${res.status} ${text}`);
    }

    return res.json();
}

export async function putCustomer(payload: { customer: Record<string, unknown>; epicor: Record<string, unknown> }): Promise<void> {
    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.POST_CUSTOMER}`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.UPDATE_CUSTOMER_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    
    if (Array.isArray(data) && data.length > 0) {
        checkApiError(data[0]);
        return data[0];
    }
    
    checkApiError(data);
    return data;
}

export async function postCustomerAddresses(payload: Record<string, unknown>): Promise<void> {
    const res = await fetch(`${API}${CUSTOMER_ENDPOINTS.POST_CUSTOMER_ADDRESSES}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.UPDATE_CUSTOMER_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    
    if (Array.isArray(data) && data.length > 0) {
        checkApiError(data[0]);
    } else {
        checkApiError(data);
    }
}


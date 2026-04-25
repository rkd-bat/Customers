export const API = import.meta.env.VITE_API_URL as string;

import type {
    GeneralListRequest,
    GeneralListItem,
} from "../@types/general-list.types";
import { ERROR_MESSAGES } from "../constants";
import { getCurrentUserId } from "../utils";

const fetchGeneralList = async (
    endpoint: "GetCustomer" | "GetFiscal" | "GetGeography",
    params: GeneralListRequest
): Promise<GeneralListItem[]> => {
    const { sGeneralList, id } = params;
    const iIdUser = getCurrentUserId();

    let url = `${API}/GeneralList/${endpoint}?iIdUser=${iIdUser}&sGeneralList=${sGeneralList}`;

    if (id !== undefined && id !== null) {
        url += `&iId=${encodeURIComponent(String(id))}`;
    }

    const res = await fetch(url, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_GENERAL_LIST_FAILED} (${endpoint}): ${res.status} ${text}`);
    }

    return res.json();
};

export const generalListCustomer = (params: GeneralListRequest): Promise<GeneralListItem[]> => {
    return fetchGeneralList("GetCustomer", params);
};

export const generalListFiscal = (params: GeneralListRequest): Promise<GeneralListItem[]> => {
    return fetchGeneralList("GetFiscal", params);
};

export const generalListGeography = (params: GeneralListRequest): Promise<GeneralListItem[]> => {
    return fetchGeneralList("GetGeography", params);
};

export async function generalListEpicor(params: GeneralListRequest): Promise<GeneralListItem[]> {
    const iIdUser = getCurrentUserId();
    let url = `${API}/GeneralList/GetEpicor?iIdUser=${iIdUser}&sGeneralList=${params.sGeneralList}`;

    if (params.id !== undefined && params.id !== null) {
        url += `&sValue=${encodeURIComponent(String(params.id))}`;
    }
    
    const res = await fetch(url, {
        method: "GET",
        credentials: "include",
    });

    if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`${ERROR_MESSAGES.FETCH_EPICOR_FAILED}: ${res.status} ${text}`);
    }

    const data = await res.json();
    
    const stringValueLists = ['SHIP_VIA_LIST', 'TERMS_LIST', 'CURRENCY_LIST', 'TAX_REGION_LIST'];
    
    if (stringValueLists.includes(params.sGeneralList)) {
        return data;
    }
    
    return data.map((item: GeneralListItem) => ({
        ...item,
        value: typeof item.value === 'string' && !isNaN(Number(item.value)) ? Number(item.value) : item.value,
    }));
}







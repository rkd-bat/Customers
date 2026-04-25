/**
 * Constantes globales del módulo de Clientes
 */

// Endpoints de API
export const CUSTOMER_ENDPOINTS = {
    POST_CUSTOMER: "/Customer/PostCustomer",
    GET_CUSTOMER: "/Customer/GetCustomer",
    GET_CUSTOMER_BY_ID: "/Customer/GetCustomerById",
    GET_CUSTOMER_FOR_EDIT: "/Customer/GetCustomerByiId",
    GET_CUSTOMER_PRICE_LIST: "/Customer/GetCustomerPriceListByiId",
    GET_CUSTOMER_ADDRESSES: "/Customer/GetCustomerAddressesByiId",
    GET_CUSTOMER_CONTACTS: "/Customer/GetCustomerContactsByiId",
    POST_CUSTOMER_CONTACTS: "/Customer/PostContacs",
    POST_CUSTOMER_ADDRESSES: "/Customer/PostAddresses",
    UPDATE_CUSTOMER: "/Customer/UpdateCustomer",
    DELETE_CUSTOMER: "/Customer/DeleteCustomer",
} as const;

// Listas generales disponibles
export const GENERAL_LISTS = {
    // Customer
    CUSTOMER_LIST: "CUSTOMER_LIST",
    CUSTOMER_TYPE_LIST: "CUSTOMER_TYPE_LIST",
    ADDRESS_TYPE_LIST: "ADDRESS_TYPE_LIST",
    SALES_CUSTOMER_LIST: "SALES_CUSTOMER_LIST",
    CONTACT_TYPE_LIST: "CONTACT_TYPE_LIST",

    // Fiscal
    PERSON_TYPE_LIST: "PERSON_TYPE_LIST",
    TAX_REGIMENS_LIST: "TAX_REGIMENS_LIST",
    CFDI_LIST: "CFDI_LIST",

    // Epicor
    CUSTOMER_GROUP_LIST: "CUSTOMER_GROUP_LIST",
    GLC_LIST: "GLC_LIST",
    PAYMENT_METHOD_LIST: "PAYMENT_METHOD_LIST",
    TAX_REGION_LIST: "TAX_REGION_LIST",
    CURRENCY_LIST: "CURRENCY_LIST",
    TERMS_LIST: "TERMS_LIST",
    PRICE_LTS_LIST: "PRICE_LTS_LIST",
    SHIP_VIA_LIST: "SHIP_VIA_LIST",
    SALES_REP_LIST: "SALES_REP_LIST",
    DISTRIBUTION_BLOCKS_LIST: "DISTRIBUTION_BLOCKS_LIST",

    // Geography
    STATE_BY_POSTAL_CODE_PC_LIST: "STATE_BY_POSTAL_CODE_PC_LIST",
    MUNICIPALITY_BY_POSTAL_CODE_PC_LIST: "MUNICIPALITY_BY_POSTAL_CODE_PC_LIST",
    SETTLEMENTS_BY_POSTAL_CODE_PC_LIST: "SETTLEMENTS_BY_POSTAL_CODE_PC_LIST",
} as const;

export const ERROR_MESSAGES = {
    FETCH_CUSTOMERS_FAILED: "Error al obtener clientes",
    CREATE_CUSTOMER_FAILED: "Error al crear cliente",
    UPDATE_CUSTOMER_FAILED: "Error al actualizar cliente",
    DELETE_CUSTOMER_FAILED: "Error al eliminar cliente",
    FETCH_GENERAL_LIST_FAILED: "Error al cargar lista general",
    FETCH_EPICOR_FAILED: "Error al cargar datos de Epicor",
    LOAD_LISTS_FAILED: "Error al cargar opciones",
    INVALID_FORM_DATA: "Por favor verifica los datos del formulario",
    REQUIRED_FIELD: "Este campo es requerido",
} as const;

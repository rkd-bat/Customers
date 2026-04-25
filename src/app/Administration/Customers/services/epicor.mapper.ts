import type { CreateCustomerWizardFormValues } from "../@types/customer.wizard.types";
import type { EpicorCustomer, EpicorPriceList } from "../@types/epicor.types";
import type { GeneralListItem } from "../@types/general-list.types";

export const mapCustomerTypeToCode = (iIdCustomerType: number): 'CUS' | 'PRO' => {
    return iIdCustomerType === 6 ? 'CUS' : 'PRO';
};

const findLabelByValue = (value: string | number, options: GeneralListItem[]): string => {
    const item = options.find(opt => opt.value === value || opt.value === String(value) || opt.value === Number(value));
    return item?.label || '';
};

const getTaxRegimenPrefix = (iIdTaxRegimen: number, taxRegimensOptions: GeneralListItem[]): string => {
    const label = findLabelByValue(iIdTaxRegimen, taxRegimensOptions);
    return label.substring(0, 3);
};

const mapPriceLists = (selectedPriceLists: { value: string; label: string }[]): EpicorPriceList[] => {
    return selectedPriceLists.map((item, index) => ({
        listCode: item.value,
        seqNum: index + 1,
    }));
};

const buildAddress1 = (street: string, extNumber: string, intNumber: string): string => {
    const parts = [street];
    if (extNumber) parts.push(`Ext. ${extNumber}`);
    if (intNumber) parts.push(`Int. ${intNumber}`);
    return parts.join(' ').trim();
};

const ensureString = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    return String(value);
};

export interface MapperOptions {
    settlementOptions: GeneralListItem[];
    stateOptions: GeneralListItem[];
    municipalityOptions: GeneralListItem[];
    cfdiOptions: GeneralListItem[];
    taxRegimensOptions: GeneralListItem[];
}

export function toEpicorPayload(
    values: CreateCustomerWizardFormValues,
    options: MapperOptions
): EpicorCustomer {
    const {
        settlementOptions,
        stateOptions,
        municipalityOptions,
        cfdiOptions,
        taxRegimensOptions
    } = options;

    return {
        custID: '',
        custNum: 0,
        name: values.sCustomer,
        customerType: mapCustomerTypeToCode(values.iIdCustomerType),
        address1: buildAddress1(values.sStreet, values.sExtNumber, values.sIntNumber),
        address2: findLabelByValue(values.iIdSettlement, settlementOptions),
        state: findLabelByValue(values.iIdState, stateOptions),
        city: findLabelByValue(values.iIdMunicipality, municipalityOptions),
        zip: String(values.sPostalCode || '').trim(),
        shipViaCode: values.ShipViaCode,
        salesRepCode: ensureString(values.SalesRepCode),
        character01: ensureString(values.Character01),
        phoneNum: values.sCellPhone || '',
        eMailAddress: values.sEmail || '',
        validPayer: values.ValidPayer || false,
        validSoldTo: values.ValidSoldTo || false,
        validShipTo: values.ValidShipTo || false,
        allowOTS: values.AllowOTS || false,
        allowShipTo3: values.AllowShipTo3 || false,
        checkBox04: values.CheckBox04 || false,
        checkBox06: values.CheckBox06 || false,
        resaleID: values.sRFC || '',
        taxRegionCode: values.TaxRegionCode,
        currencyCode: values.CurrencyCode,
        groupCode: values.GroupCode,
        pmuid: values.PMUID,
        shortChar06: findLabelByValue(values.iIdCFDIUse, cfdiOptions),
        shortChar07: getTaxRegimenPrefix(values.iIdTaxRegimen, taxRegimensOptions),
        termsCode: values.TermsCode,
        discountPercent: parseFloat(String(values.DiscountPercent)) || 0,
        creditLimit: parseFloat(String(values.CreditLimit)) || 0,
        creditIncludeOrders: values.CreditIncludeOrders || false,
        creditHold: values.CreditHold || false,
        glControlCode: values.GLControlCode,
        priceLists: mapPriceLists(values.SelectedPriceLists),
    };
}

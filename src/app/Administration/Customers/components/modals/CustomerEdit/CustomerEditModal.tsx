import { useState, useEffect, useCallback } from "react";
import { Formik, Form } from "formik";
import { FiTrash2 } from "react-icons/fi";
import { AlertTriangle } from "lucide-react";
import Swal from "sweetalert2";
import { Modal } from "@/components/ui/Modal";
import { FormikTextInput } from "@/components/form/TextInput";
import { FormikSelectInput } from "@/components/form/Select";
import { FormikCheckbox } from "@/components/form/Checkbox";
import { FormikButton } from "@/components/form/Button";
import type { Customer } from "../../../@types/customer.types";
import type { EditCustomerFormValues } from "../../../@types/customer.edit.types";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import {
    generalListCustomer,
    generalListEpicor,
    generalListFiscal,
} from "../../../services/general-list.service";
import { GENERAL_LISTS } from "../../../constants";
import { useAuthStore } from "@/stores/auth.store";
import type { GeneralListItem } from "../../../@types/general-list.types";
import { getCustomerForEdit, getCustomerPriceLists } from "../../../services/customer";
import { extractApiErrorMessage } from "../../../utils";
import {
    step1Schema,
    step2Schema,
    step3Schema,
    step4Schema,
} from "../CustomerFormSchemas";

/* ========= Configuración de pasos ========= */

type Step = 1 | 2 | 3 | 4;
const TOTAL_STEPS = 4 as const;

const stepSchemas = {
    1: step1Schema,
    2: step2Schema,
    3: step3Schema,
    4: step4Schema,
};

const STEP_FIELDS: Record<Step, string[]> = {
    1: [
        "sCustomer",
        "iIdCustomerType",
        "GroupCode",
        "GLControlCode",
        "SalesRepCode",
        "Character01",
    ],
    2: [
        "sRFC",
        "iIdPersonType",
        "iIdTaxRegimen",
        "PMUID",
        "TaxRegionCode",
        "CurrencyCode",
        "iIdCFDIUse",
        "TermsCode",
    ],
    3: ["CreditLimit", "DiscountPercent"],
    4: ["PriceLists", "SelectedPriceLists"],
};

// Efectos vinculados a GLControlCode (mismas reglas que en creación)
const EditCustomerFormikEffects = ({
    values,
    setFieldValue,
}: {
    values: EditCustomerFormValues;
    setFieldValue: (field: string, value: unknown, shouldValidate?: boolean) => void;
}) => {
    useEffect(() => {
        if (values.SalesRepCode !== undefined && values.SalesRepCode !== null) {
            setFieldValue("Character01", values.SalesRepCode);
        }
    }, [values.SalesRepCode, setFieldValue]);

    useEffect(() => {
        if (Number(values.iIdCustomerType) === 5) {
            setFieldValue("GLControlCode", "CXCM");
        }
    }, [values.iIdCustomerType, setFieldValue]);

    useEffect(() => {
        if (values.bActive === false) {
            setFieldValue("SalesRepCode", "INACTIVO");
            setFieldValue("Character01", "INACTIVO");
        }
    }, [values.bActive, setFieldValue]);

    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("iIdCFDIUse", 1);
        }
    }, [values.GLControlCode, setFieldValue]);

    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("iIdTaxRegimen", 12);
        }
    }, [values.GLControlCode, setFieldValue]);

    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("TaxRegionCode", "IVM");
        } else if (values.GLControlCode === "CxC") {
            setFieldValue("TaxRegionCode", "V16%");
        } else {
            setFieldValue("TaxRegionCode", "");
        }
    }, [values.GLControlCode, setFieldValue]);

    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("sRFC", "XAXX010101000");
        }
    }, [values.GLControlCode, setFieldValue]);

    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("iIdPersonType", 1);
        }
    }, [values.GLControlCode, setFieldValue]);

    useEffect(() => {
        if (values.GLControlCode === "CxC") {
            setFieldValue("ValidPayer", true);
            setFieldValue("ValidSoldTo", true);
            setFieldValue("ValidShipTo", true);
            if (values.CheckBox06) {
                setFieldValue("CheckBox06", false);
            }
        } else if (values.GLControlCode === "CXCM") {
            setFieldValue("CheckBox06", true);
            setFieldValue("ValidPayer", true);
            setFieldValue("ValidSoldTo", true);
            setFieldValue("ValidShipTo", true);
        } else if (values.GLControlCode === "" || values.GLControlCode === null) {
            setFieldValue("ValidPayer", false);
            setFieldValue("ValidSoldTo", false);
            setFieldValue("ValidShipTo", false);
            setFieldValue("AllowOTS", false);
            setFieldValue("AllowShipTo3", false);
            setFieldValue("CheckBox06", false);
            setFieldValue("CreditIncludeOrders", false);
        }
    }, [values.GLControlCode, values.CheckBox06, setFieldValue]);

    return null;
};

interface Props {
    client: Customer | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (v: { customer: Record<string, unknown>; epicor: Record<string, unknown> }) => void;
}

export const EditCustomerModal = ({
    client,
    isOpen,
    onClose,
    onSave,
}: Props) => {
    useLockBodyScroll(isOpen);
    const user = useAuthStore((state) => state.user);

    const [currentStep, setCurrentStep] = useState<Step>(1);
    const totalSteps = TOTAL_STEPS;

    const [customerData, setCustomerData] = useState<Record<string, unknown> | null>(null);
    const [loadingData, setLoadingData] = useState(false);

    const [listsLoaded, setListsLoaded] = useState<Record<number, boolean>>({ 1: false, 2: false, 3: true, 4: false });
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [customerTypeOptions, setCustomerTypeOptions] = useState<GeneralListItem[]>([]);
    const [groupCodeOptions, setGroupCodeOptions] = useState<GeneralListItem[]>([]);
    const [glControlCodeOptions, setGlControlCodeOptions] = useState<GeneralListItem[]>([]);
    const [salesRepOptions, setSalesRepOptions] = useState<GeneralListItem[]>([]);
    const [personTypesOptions, setPersonTypesOptions] = useState<GeneralListItem[]>([]);
    const [taxRegimensOptions, setTaxRegimensOptions] = useState<GeneralListItem[]>([]);
    const [pmuidOptions, setPmuidOptions] = useState<GeneralListItem[]>([]);
    const [taxRegionOptions, setTaxRegionOptions] = useState<GeneralListItem[]>([]);
    const [currencyOptions, setCurrencyOptions] = useState<GeneralListItem[]>([]);
    const [cfdiOptions, setCfdiOptions] = useState<GeneralListItem[]>([]);
    const [termsOptions, setTermsOptions] = useState<GeneralListItem[]>([]);
    const [priceListsOptions, setPriceListsOptions] = useState<GeneralListItem[]>([]);

    const loadListsForStep = useCallback(async (step: number) => {
        try {
            if (step === 1) {
                // Paso 1: Datos generales
                const customerTypeOptionsPromise = generalListCustomer({ sGeneralList: GENERAL_LISTS.CUSTOMER_TYPE_LIST }).catch(() => []);
                const groupCodeOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.CUSTOMER_GROUP_LIST }).catch(() => []);
                const glControlCodeOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.GLC_LIST }).catch(() => []);
                const salesRepOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.SALES_REP_LIST }).catch(() => []);

                const [customerTypesData, GroupCodeData, GLControlCodeData, salesRepData] = await Promise.all([
                    customerTypeOptionsPromise,
                    groupCodeOptionsPromise,
                    glControlCodeOptionsPromise,
                    salesRepOptionsPromise,
                ]);

                setCustomerTypeOptions(customerTypesData);
                setGroupCodeOptions(GroupCodeData);
                setGlControlCodeOptions(GLControlCodeData);
                setSalesRepOptions(
                    salesRepData.map((option) => ({
                        ...option,
                        value: String(option.value ?? ""),
                    }))
                );
            } else if (step === 2) {
                // Paso 2: Datos fiscales
                const personTypesOptionsPromise = generalListFiscal({ sGeneralList: GENERAL_LISTS.PERSON_TYPE_LIST }).catch(() => []);
                const taxRegimensOptionsPromise = generalListFiscal({ sGeneralList: GENERAL_LISTS.TAX_REGIMENS_LIST }).catch(() => []);
                const pmuidOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.PAYMENT_METHOD_LIST }).catch(() => []);
                const taxRegionOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.TAX_REGION_LIST }).catch(() => []);
                const currencyOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.CURRENCY_LIST }).catch(() => []);
                const cfdiOptionsPromise = generalListFiscal({ sGeneralList: GENERAL_LISTS.CFDI_LIST }).catch(() => []);
                const termsOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.TERMS_LIST }).catch(() => []);

                const [personTypesData, taxRegimensData, PMUIDsData, TaxRegionCodeData, CurrencyCodeData, ShortChar06Data, termsData] = await Promise.all([
                    personTypesOptionsPromise,
                    taxRegimensOptionsPromise,
                    pmuidOptionsPromise,
                    taxRegionOptionsPromise,
                    currencyOptionsPromise,
                    cfdiOptionsPromise,
                    termsOptionsPromise,
                ]);

                setPersonTypesOptions(personTypesData);
                setTaxRegimensOptions(taxRegimensData);
                setPmuidOptions(PMUIDsData);
                setTaxRegionOptions(TaxRegionCodeData);
                setCurrencyOptions(CurrencyCodeData);
                setCfdiOptions(ShortChar06Data);
                setTermsOptions(termsData);
            } else if (step === 4) {
                // Paso 4: Lista de precios
                const priceListsOptionsPromise = generalListEpicor({ sGeneralList: GENERAL_LISTS.PRICE_LTS_LIST }).catch(() => []);
                const priceListsData = await priceListsOptionsPromise;

                setPriceListsOptions(priceListsData);
            }

            setListsLoaded(prev => ({ ...prev, [step]: true }));
        } catch {
            // Error
        }
    }, []);

    useEffect(() => {
        if (isOpen) {
            setCurrentStep(1);
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && !listsLoaded[currentStep]) {
            loadListsForStep(currentStep);
        }
    }, [isOpen, currentStep, listsLoaded, loadListsForStep]);

    useEffect(() => {
        if (isOpen && client?.iIdCustomer) {
            setLoadingData(true);
            Promise.all([
                getCustomerForEdit(client.iIdCustomer),
                getCustomerPriceLists(client.iIdCustomer),
            ])
                .then(([data, priceLists]) => {
                    setCustomerData(data);
                    if (priceLists && priceLists.length > 0) {
                        setCustomerData((prev: Record<string, unknown> | null) => ({
                            ...prev,
                            priceLists: priceLists.map((pl) => ({
                                value: pl.listCode,
                                label: pl.listDescription || pl.listCode,
                            })),
                        }));
                    }
                    setLoadingData(false);
                })
                .catch(() => {
                    setLoadingData(false);
                });
        }
    }, [isOpen, client?.iIdCustomer]);

    if (!isOpen || !client) return null;

    if (loadingData) {
        return (
            <Modal
                title="Editar cliente"
                isOpen={isOpen}
                size="2xl"
            >
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        <p className="mt-4 text-slate-600">Cargando datos del cliente...</p>
                    </div>
                </div>
            </Modal>
        );
    }

    const toBool = (value: unknown): boolean => {
        if (typeof value === "boolean") return value;
        if (typeof value === "number") return value === 1;
        if (typeof value === "string") {
            const v = value.toLowerCase();
            return v === "true" || v === "1" || v === "y";
        }
        return false;
    };

    const getValue = (obj: Record<string, unknown> | null, ...keys: string[]): unknown => {
        if (!obj) return undefined;
        for (const key of keys) {
            if (key in obj) return obj[key];
        }
        return undefined;
    };

    const initialValues: EditCustomerFormValues = {
        // Paso 1: Datos generales
        sCustomer: String(getValue(customerData as Record<string, unknown> | null, "sCustomer", "Customer") || client.sCustomer || ""),
        iIdCustomerType: Number(getValue(customerData as Record<string, unknown> | null, "iIdCustomerType", "IdCustomerType") ?? 0),
        GroupCode: String(getValue(customerData as Record<string, unknown> | null, "GroupCode", "groupCode") || client.sGroupCode || ""),
        GLControlCode: String(getValue(customerData as Record<string, unknown> | null, "GLControlCode", "glControlCode") || client.generalControl || ""),
        SalesRepCode: String(getValue(customerData as Record<string, unknown> | null, "SalesRepCode", "salesRepCode") || client.sSalesRepCode || ""),
        Character01: String(getValue(customerData as Record<string, unknown> | null, "Character01", "character01") || ""),
        ValidPayer: toBool(getValue(customerData as Record<string, unknown> | null, "ValidPayer", "validPayer")),
        ValidSoldTo: toBool(getValue(customerData as Record<string, unknown> | null, "ValidSoldTo", "validSoldTo")),
        ValidShipTo: toBool(getValue(customerData as Record<string, unknown> | null, "ValidShipTo", "validShipTo")),
        AllowOTS: toBool(getValue(customerData as Record<string, unknown> | null, "AllowOTS", "allowOTS")),
        AllowShipTo3: toBool(getValue(customerData as Record<string, unknown> | null, "AllowShipTo3", "allowShipTo3")),
        CheckBox04: toBool(getValue(customerData as Record<string, unknown> | null, "CheckBox04", "checkBox04")),
        CreditIncludeOrders: toBool(getValue(customerData as Record<string, unknown> | null, "CreditIncludeOrders", "creditIncludeOrders")),

        // Paso 2: Datos fiscales
        sRFC: String(getValue(customerData as Record<string, unknown> | null, "sRFC", "RFC") || client.sRFC || ""),
        iIdPersonType: Number(getValue(customerData as Record<string, unknown> | null, "iIdPersonType", "IdPersonType") ?? 0),
        iIdTaxRegimen: Number(getValue(customerData as Record<string, unknown> | null, "iIdTaxRegimen", "iIdTaxRegimen", "IdTaxRegimen") ?? 0),
        PMUID: Number(getValue(customerData as Record<string, unknown> | null, "PMUID", "pmuid") ?? -1),
        TaxRegionCode: String(getValue(customerData as Record<string, unknown> | null, "TaxRegionCode", "taxRegionCode") || ""),
        CurrencyCode: String(getValue(customerData as Record<string, unknown> | null, "CurrencyCode", "currencyCode") || ""),
        iIdCFDIUse: Number(getValue(customerData as Record<string, unknown> | null, "iIdCFDIUse", "IdCFDIUse") ?? 0),
        TermsCode: String(getValue(customerData as Record<string, unknown> | null, "TermsCode", "termsCode") || ""),

        // Paso 3: Condiciones de crédito
        CreditLimit: Number(getValue(customerData as Record<string, unknown> | null, "CreditLimit", "creditLimit") ?? client.creditLimit ?? 0),
        DiscountPercent: Number(getValue(customerData as Record<string, unknown> | null, "DiscountPercent", "discountPercent") ?? 0),
        CreditHold: toBool(getValue(customerData as Record<string, unknown> | null, "CreditHold", "creditHold")),
        CheckBox06: toBool(getValue(customerData as Record<string, unknown> | null, "CheckBox06", "checkBox06")),
        bCredit: toBool(getValue(customerData as Record<string, unknown> | null, "bCredit", "CreditHold", "creditHold")) ? "true" : "false",

        // Paso 4: Lista de precios
        PriceLists: "",
        SelectedPriceLists: (getValue(customerData as Record<string, unknown> | null, "priceLists") as Array<{ value: string; label: string }>) || [],
        
        bActive: client.bActive ?? true,
    };

    return (
        <Modal
            title="Editar cliente"
            isOpen={isOpen}
            size="2xl"
        >
            <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={stepSchemas[currentStep]}
                validateOnChange={false}
                validateOnBlur={false}
                onSubmit={async (values) => {
                    const user = useAuthStore.getState().user;
                    if (!user) {
                        throw new Error("Usuario no autenticado");
                    }

                    const customerPayload = {
                        iIdCustomer: client.iIdCustomer,
                        sCustomer: values.sCustomer,
                        sRFC: values.sRFC,
                        iIdPersonType: Number(values.iIdPersonType) || 0,
                        iIdTaxRegimen: Number(values.iIdTaxRegimen) || 0,
                        iIdCustomerType: Number(values.iIdCustomerType) || 0,
                        bCredit: values.bCredit === "true",
                        bActive: values.bActive ?? true,
                        bDelete: false,
                        iIdUser: user.iIdUser,
                        iIdCustomerParent: 0,
                        addresses: [], // Vacío en actualización
                        contacts: [],  // Vacío en actualización
                    };

                    const cfdiOption = cfdiOptions.find(opt => String(opt.value) === String(values.iIdCFDIUse));
                    const shortChar06 = String(cfdiOption?.label || cfdiOption?.value || values.iIdCFDIUse || "");

                    const regimenOption = taxRegimensOptions.find(opt => String(opt.value) === String(values.iIdTaxRegimen));
                    const shortChar07 = String(regimenOption?.label || regimenOption?.value || values.iIdTaxRegimen || "").substring(0, 3);

                    const epicorPayload = {
                        CustID: String(getValue(customerData, "sCustomerCode", "custID", "CustID") || ""),
                        CustNum: Number(getValue(customerData, "iCustNum", "custNum", "CustNum") || 0),
                        Name: values.sCustomer,
                        CustomerType: Number(values.iIdCustomerType) === 6 ? "CUS" : "PRO",
                        Address1: String(getValue(customerData, "address1", "Address1") || ""),
                        Address2: String(getValue(customerData, "address2", "Address2") || ""),
                        State: String(getValue(customerData, "state", "State") || ""),
                        City: String(getValue(customerData, "city", "City") || ""),
                        Zip: String(getValue(customerData, "zip", "Zip") || ""),
                        ShipViaCode: String(getValue(customerData, "shipViaCode", "ShipViaCode") || ""),
                        SalesRepCode: String(values.SalesRepCode ?? ""),
                        Character01: String(values.Character01 ?? ""),
                        PhoneNum: String(getValue(customerData, "phoneNum", "PhoneNum") || ""),
                        EMailAddress: String(getValue(customerData, "eMailAddress", "EMailAddress") || ""),
                        ValidPayer: values.ValidPayer || false,
                        ValidSoldTo: values.ValidSoldTo || false,
                        ValidShipTo: values.ValidShipTo || false,
                        AllowOTS: values.AllowOTS || false,
                        AllowShipTo3: values.AllowShipTo3 || false,
                        CheckBox04: values.CheckBox04 || false,
                        CheckBox06: values.CheckBox06 || false,
                        ResaleID: values.sRFC || "",
                        TaxRegionCode: values.TaxRegionCode || "",
                        CurrencyCode: values.CurrencyCode || "",
                        GroupCode: values.GroupCode || "",
                        PMUID: Number(values.PMUID) || 0,
                        ShortChar06: shortChar06,
                        ShortChar07: shortChar07,
                        TermsCode: values.TermsCode || "",
                        DiscountPercent: Number(values.DiscountPercent) || 0,
                        CreditLimit: Number(values.CreditLimit) || 0,
                        CreditIncludeOrders: values.CreditIncludeOrders || false,
                        CreditHold: values.CreditHold || false,
                        GLControlCode: values.GLControlCode || "",
                        PriceLists: values.SelectedPriceLists.map((pl, idx) => ({
                            ListCode: pl.value,
                            SeqNum: idx + 1,
                        })),
                    };

                    const finalPayload = {
                        customer: customerPayload,
                        epicor: epicorPayload,
                    };

                    Swal.fire({
                        title: "Guardando cliente...",
                        text: "Por favor espera mientras guardamos los cambios.",
                        allowOutsideClick: false,
                        allowEscapeKey: false,
                        showConfirmButton: false,
                        didOpen: () => {
                            Swal.showLoading();
                        },
                    });

                    try {
                        await Promise.resolve(onSave(finalPayload));
                        Swal.close();
                        await Swal.fire({
                            icon: "success",
                            title: "Cliente actualizado",
                            text: "Los cambios se guardaron correctamente.",
                            confirmButtonText: "OK",
                        });
                    } catch (error) {
                        const errorMessage = extractApiErrorMessage(error, "Error desconocido al guardar el cliente");
                        const limitedMessage = errorMessage.length > 200
                            ? `${errorMessage.slice(0, 200)}...`
                            : errorMessage;

                        Swal.close();
                        await Swal.fire({
                            icon: "error",
                            title: "Error al guardar cliente",
                            text: limitedMessage,
                            confirmButtonText: "OK",
                        });
                    } finally {
                        Swal.close();
                    }
                }}
            >
                {({ setFieldValue, values, errors, touched, setFieldTouched, validateForm, dirty, initialValues }) => {
                    const selectedPriceListsError = touched.SelectedPriceLists && errors.SelectedPriceLists;

                    const hasRealChanges = dirty && 
                        Object.entries(values).some(([key, value]) => {
                            if (key === 'PriceLists') return false;

                            const initialValue = initialValues[key as keyof typeof initialValues];
                            if (Array.isArray(value) && Array.isArray(initialValue)) {
                                return JSON.stringify(value) !== JSON.stringify(initialValue);
                            }
                            return value !== initialValue;
                        });
                    
                    const showActiveCheckbox = !client.bActive;
                    
                    const canSave = hasRealChanges && (!showActiveCheckbox || values.bActive);

                    const isCheckBox06Disabled = values.GLControlCode === "CxC";
                    const isCheckBox06DisabledByMostrador = values.GLControlCode === "CXCM";
                    const isValidPayerDisabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";
                    const isValidSoldToDisabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";
                    const isValidShipToDisabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";
                    const canUseCreditHold = [9, 11, 12, 15].includes(Number(user?.iIdUser));

                    const handleNextStep = async () => {
                        if (!listsLoaded[currentStep]) {
                            Swal.fire({
                                icon: "warning",
                                title: "Campos en carga",
                                text: "Por favor espera a que se carguen todos los campos antes de continuar.",
                                confirmButtonText: "OK",
                            });
                            return;
                        }

                        const fieldsToValidate = STEP_FIELDS[currentStep];
                        
                        fieldsToValidate.forEach(field => {
                            setFieldTouched(field, true, false);
                        });
                        
                        const stepErrors = await validateForm();
                        const hasErrors = fieldsToValidate.some(field => stepErrors[field as keyof typeof stepErrors]);

                        if (!hasErrors) {
                            const nextStep = (currentStep + 1) as Step;
                            setCurrentStep(Math.min(TOTAL_STEPS, nextStep) as Step);
                        }
                    };

                    const handlePreviousStep = () => {
                        setCurrentStep(Math.max(1, currentStep - 1) as Step);
                    };

                    const handleAddPriceList = () => {
                        if (!values.PriceLists) return;
                        const selectedOption = priceListsOptions.find(opt => opt.value === values.PriceLists);
                        if (!selectedOption) return;
                        const exists = values.SelectedPriceLists.some(item => item.value === selectedOption.value);
                        if (!exists) {
                            const newList = [...values.SelectedPriceLists, selectedOption];
                            setFieldValue("SelectedPriceLists", newList, true);
                            if (values.SelectedPriceLists.length === 0) {
                                setSelectedIndex(0);
                            }

                            setFieldTouched("SelectedPriceLists", true, false);
                        }
                        setFieldValue("PriceLists", "");
                    };

                    const handleDelete = (index: number) => {
                        const newList = values.SelectedPriceLists.filter((_, i) => i !== index);
                        setFieldValue("SelectedPriceLists", newList, true);
                        if (selectedIndex === index) {
                            setSelectedIndex(null);
                        } else if (selectedIndex !== null && selectedIndex > index) {
                            setSelectedIndex(selectedIndex - 1);
                        }
                        setFieldTouched("SelectedPriceLists", true, false);
                    };

                    const moveUp = () => {
                        if (selectedIndex === null || selectedIndex === 0) return;
                        const newList = [...values.SelectedPriceLists];
                        [newList[selectedIndex], newList[selectedIndex - 1]] = [newList[selectedIndex - 1], newList[selectedIndex]];
                        setFieldValue("SelectedPriceLists", newList, true);
                        setSelectedIndex(selectedIndex - 1);
                        setFieldTouched("SelectedPriceLists", true, false);
                    };

                    const moveDown = () => {
                        if (selectedIndex === null || selectedIndex === values.SelectedPriceLists.length - 1) return;
                        const newList = [...values.SelectedPriceLists];
                        [newList[selectedIndex], newList[selectedIndex + 1]] = [newList[selectedIndex + 1], newList[selectedIndex]];
                        setFieldValue("SelectedPriceLists", newList, true);
                        setSelectedIndex(selectedIndex + 1);
                        setFieldTouched("SelectedPriceLists", true, false);
                    };

                    return (
                        <div className="max-h-[80vh] overflow-y-auto">
                            <EditCustomerFormikEffects values={values} setFieldValue={setFieldValue} />
                            <Form className="space-y-6 px-6">
                                <>
                                    <p className="text-xs text-slate-500">
                                        Cliente:{" "}
                                        <span className="font-medium">
                                            {client.sCustomer}
                                        </span>
                                    </p>

                                    {/* Paso 1: Datos generales */}
                                    {currentStep === 1 && (<>
                                        <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                                            <h3 className="mb-6 text-base font-semibold text-slate-900">
                                                Datos generales
                                            </h3>
                                            <div className="grid grid-cols-1 justify-items-center gap-4 md:grid-cols-2">
                                                <div className="space-y-4 w-full">
                                                    <FormikTextInput
                                                        name="sCustomer"
                                                        label="Nombre del cliente"
                                                        placeholder="Ingresa el nombre"
                                                        size="full"
                                                    />
                                                    <FormikSelectInput
                                                        name="iIdCustomerType"
                                                        label="Tipo de cliente"
                                                        placeholder="Selecciona el tipo de cliente"
                                                        options={customerTypeOptions}
                                                        opcionNull
                                                        size="full"
                                                    />
                                                    <FormikSelectInput
                                                        name="GroupCode"
                                                        label="Grupo"
                                                        placeholder="Selecciona la grupo"
                                                        options={groupCodeOptions}
                                                        opcionNull
                                                        size="full"
                                                    />
                                                    <FormikSelectInput
                                                        name="GLControlCode"
                                                        label="General Control"
                                                        placeholder="Selecciona"
                                                        options={glControlCodeOptions}
                                                        opcionNull
                                                        size="full"
                                                    />
                                                    <FormikSelectInput
                                                        name="SalesRepCode"
                                                        label="Operador CDC"
                                                        placeholder="Selecciona operador CDC"
                                                        options={salesRepOptions}
                                                        opcionNull
                                                        size="full"
                                                        disabled={values.bActive === false}
                                                    />
                                                    <FormikSelectInput
                                                        name="Character01"
                                                        label="Vendedor de campo"
                                                        placeholder="Selecciona vendedor de campo"
                                                        options={salesRepOptions}
                                                        opcionNull
                                                        size="full"
                                                        disabled={true}
                                                    />
                                                    
                                                    {showActiveCheckbox && (
                                                        <div className="mt-4 pt-4 border-t border-slate-200">
                                                            <FormikCheckbox
                                                                name="bActive"
                                                                label="Cliente activo"
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <FormikCheckbox
                                                        name="ValidPayer"
                                                        label="Pagador válido"
                                                        disabled={isValidPayerDisabled}
                                                    />
                                                    <FormikCheckbox
                                                        name="ValidSoldTo"
                                                        label="Cliente comprador válido"
                                                        disabled={isValidSoldToDisabled}
                                                    />
                                                    <FormikCheckbox
                                                        name="ValidShipTo"
                                                        label="Dirección de envío válida"
                                                        disabled={isValidShipToDisabled}
                                                    />
                                                    <FormikCheckbox
                                                        name="AllowOTS"
                                                        label="Permitir envío único"
                                                    />
                                                    <FormikCheckbox
                                                        name="AllowShipTo3"
                                                        label="Permitir envío a terceros"
                                                    />
                                                    <FormikCheckbox
                                                        name="CheckBox06"
                                                        label="Cliente mostrador"
                                                        disabled={isCheckBox06Disabled || isCheckBox06DisabledByMostrador}
                                                    />
                                                    <FormikCheckbox
                                                        name="CreditIncludeOrders"
                                                        label="Incluir ordenes"
                                                    />
                                                </div>
                                            </div>
                                        </section>
                                    </>)}

                                    {/* Paso 2: Datos fiscales */}
                                    {currentStep === 2 && (<>
                                        <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                                            <h3 className="mb-6 text-base font-semibold text-slate-900">
                                                Datos fiscales
                                            </h3>
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <FormikTextInput
                                                    name="sRFC"
                                                    label="RFC"
                                                    placeholder="XAXX010101000"
                                                    size="full"
                                                    disabled={values.GLControlCode === "CXCM"}
                                                />
                                                <FormikSelectInput
                                                    name="iIdPersonType"
                                                    label="Tipo de persona"
                                                    placeholder="Selecciona tipo de persona"
                                                    options={personTypesOptions}
                                                    opcionNull
                                                    size="full"
                                                    disabled={values.GLControlCode === "CXCM"}
                                                />
                                                <FormikSelectInput
                                                    name="iIdTaxRegimen"
                                                    label="Régimen fiscal"
                                                    placeholder="Selecciona régimen fiscal"
                                                    options={taxRegimensOptions}
                                                    opcionNull
                                                    size="full"
                                                    disabled={values.GLControlCode === "CXCM"}
                                                />
                                                <FormikSelectInput
                                                    name="PMUID"
                                                    label="Método de pago"
                                                    placeholder="Selecciona método de pago"
                                                    options={pmuidOptions}
                                                    opcionNull
                                                    size="full"
                                                />
                                                <FormikSelectInput
                                                    name="TaxRegionCode"
                                                    label="Tipo de impuesto"
                                                    placeholder="Selecciona tipo de impuesto"
                                                    options={taxRegionOptions}
                                                    opcionNull
                                                    size="full"
                                                    disabled={values.GLControlCode === "CXCM" || values.GLControlCode === "CxC"}
                                                />
                                                <FormikSelectInput
                                                    name="CurrencyCode"
                                                    label="Tipo de moneda"
                                                    placeholder="Selecciona tipo de moneda"
                                                    options={currencyOptions}
                                                    opcionNull
                                                    size="full"
                                                />
                                                <FormikSelectInput
                                                    name="iIdCFDIUse"
                                                    label="CFDI"
                                                    placeholder="Selecciona CFDI"
                                                    options={cfdiOptions}
                                                    opcionNull
                                                    size="full"
                                                    disabled={values.GLControlCode === "CXCM"}
                                                />
                                                <FormikSelectInput
                                                    name="TermsCode"
                                                    label="Términos y Condiciones"
                                                    placeholder="Selecciona una opción"
                                                    options={termsOptions}
                                                    opcionNull={true}
                                                    size="full"
                                                />
                                            </div>
                                        </section>
                                    </>)}

                                    {/* Paso 3: Crédito */}
                                    {currentStep === 3 && (<>
                                        <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                                            <h3 className="mb-6 text-base font-semibold text-slate-900">
                                                Condiciones de crédito
                                            </h3>
                                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                                <FormikTextInput
                                                    name="CreditLimit"
                                                    label="Límite de crédito"
                                                    placeholder="150000"
                                                    size="full"
                                                />
                                                <FormikTextInput
                                                    name="DiscountPercent"
                                                    label="Descuento (%)"
                                                    placeholder="Ej. 10"
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    step={0.01}
                                                    size="full"
                                                />

                                                <div className="flex gap-5">
                                                    <FormikCheckbox
                                                        name="CreditHold"
                                                        label="Retención de crédito"
                                                        disabled={!canUseCreditHold}
                                                    />

                                                    <FormikCheckbox
                                                        name="CheckBox04"
                                                        label="Montos y plazos" />
                                                </div>

                                            </div>
                                        </section>
                                    </>)}

                                    {/* Paso 4: Lista de precios */}
                                    {currentStep === 4 && (<>
                                        <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                                            <h3 className="mb-6 text-base font-semibold text-slate-900">
                                                Lista de precios
                                            </h3>

                                            {/* Select + Botón Agregar */}
                                            <div className="flex gap-3 mb-4">
                                                <div className="flex-1">
                                                    <FormikSelectInput
                                                        name="PriceLists"
                                                        label="Lista de precios"
                                                        placeholder="Selecciona"
                                                        options={priceListsOptions}
                                                        opcionNull
                                                        size="full"
                                                    />
                                                    {selectedPriceListsError && (
                                                        <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                                                            <AlertTriangle size={16} />
                                                            <span>{typeof selectedPriceListsError === 'string' ? selectedPriceListsError : 'Error en la lista de precios'}</span>
                                                        </div>
                                                    )}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={handleAddPriceList}
                                                    className="cursor-pointer rounded-lg bg-(--primary-an) px-20 py-1.5 text-xs font-semibold text-white hover:brightness-110"
                                                >
                                                    Agregar
                                                </button>
                                            </div>

                                            <div className="flex gap-4">
                                                <div className="flex-1 rounded-lg border border-slate-200 bg-white overflow-hidden">
                                                    <table className="min-w-full border-collapse text-sm">
                                                        <thead className="bg-[hsl(var(--background-hsl))] text-xs uppercase text-(--quinary)">
                                                            <tr>
                                                                <th className="px-3 py-3 w-8"></th>
                                                                <th className="px-4 py-3 text-left">Descripción</th>
                                                                <th className="px-4 py-3 text-center w-20">Acciones</th>
                                                            </tr>
                                                        </thead>

                                                        <tbody>
                                                            {values.SelectedPriceLists.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan={3} className="px-4 py-8 text-center text-slate-500">
                                                                        Sin lista de precio
                                                                    </td>
                                                                </tr>
                                                            ) : (
                                                                values.SelectedPriceLists.map((item, index) => (
                                                                    <tr
                                                                        key={item.value}
                                                                        onClick={() => setSelectedIndex(index)}
                                                                        className={`border-t border-slate-200 cursor-pointer transition ${selectedIndex === index
                                                                            ? "bg-blue-50 hover:bg-blue-100"
                                                                            : "hover:bg-slate-50"
                                                                            }`}
                                                                    >
                                                                        <td className="px-3 py-3 text-center">
                                                                            {selectedIndex === index && (
                                                                                <span className="text-sky-600 font-bold text-lg">▶</span>
                                                                            )}
                                                                        </td>
                                                                        <td className="px-4 py-3">{item.label}</td>
                                                                        <td className="px-4 py-3 text-center">
                                                                            <button
                                                                                type="button"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    handleDelete(index);
                                                                                }}
                                                                                className="cursor-pointer inline-flex items-center justify-center rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                                                                                title="Eliminar"
                                                                            >
                                                                                <FiTrash2 className="text-sm" />
                                                                            </button>
                                                                        </td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <div className="flex flex-col gap-2 justify-start">
                                                    <button
                                                        type="button"
                                                        onClick={moveUp}
                                                        disabled={selectedIndex === null || selectedIndex === 0}
                                                        className="cursor-pointer rounded-md border bg-white border-slate-300 px-10 py-1.5 text-sm text-slate-600 hover:bg-white/80 transition disabled:opacity-50 disabled:cursor-not-allowed">
                                                        Subir
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={moveDown}
                                                        disabled={selectedIndex === null || selectedIndex === values.SelectedPriceLists.length - 1}
                                                        className="cursor-pointer rounded-md border bg-white border-slate-300 px-10 py-1.5 text-sm text-slate-600 hover:bg-white/80 transition disabled:opacity-50 disabled:cursor-not-allowed">
                                                        Bajar
                                                    </button>
                                                </div>
                                            </div>
                                        </section>
                                    </>)}

                                    <div className="flex justify-between gap-2 pt-6 border-t border-slate-200">
                                        <div className="flex gap-2 pt-4">
                                            <button
                                                type="button"
                                                onClick={handlePreviousStep}
                                                disabled={currentStep === 1}
                                                className="cursor-pointer rounded-lg px-4 py-1.5 text-sm border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                            >
                                                Anterior
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleNextStep}
                                                disabled={currentStep === TOTAL_STEPS}
                                                className="cursor-pointer rounded-lg px-4 py-1.5 text-sm border border-slate-300 text-slate-600 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                            >
                                                Siguiente
                                            </button>
                                        </div>
                                        <div className="text-xs text-slate-500 py-1.5 pt-4">
                                            Paso {currentStep} de {TOTAL_STEPS}
                                        </div>
                                        <div className="flex gap-2 pt-4">
                                            <button
                                                type="button"
                                                className="cursor-pointer rounded-lg px-4 py-1.5 text-sm border border-slate-300 text-slate-600 hover:bg-slate-100 transition"
                                                onClick={onClose}
                                            >
                                                Cancelar
                                            </button>
                                            {currentStep === totalSteps && (
                                                <FormikButton
                                                    label="Guardar"
                                                    loadingLabel="Guardando..."
                                                    disabled={!canSave}
                                                    size="sm"
                                                />
                                            )}
                                        </div>
                                    </div>
                                </>
                            </Form>
                        </div>
                    );
                }}
            </Formik>
        </Modal>
    );
};

export default EditCustomerModal;

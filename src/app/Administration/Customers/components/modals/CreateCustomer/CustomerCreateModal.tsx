import { useState, useEffect, useCallback } from "react";
import { Formik, Form } from "formik";
import type { FormikErrors } from "formik";
import Swal from "sweetalert2";

import { Modal } from "@/components/ui/Modal";
import { FormikButton } from "@/components/form/Button";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";

import { postCustomer } from "../../../services/customer";
import {
    generalListCustomer,
    generalListFiscal,
    generalListEpicor,
    generalListGeography,
} from "../../../services/general-list.service";
import type { GeneralListItem } from "../../../@types/general-list.types";

import { CustomerStepper } from "./CustomerCreateStepper";
import { CustomerStepContent } from "./CustomerCreateStepContent";
import type { CreateCustomerWizardFormValues } from "../../../@types/customer.wizard.types";
import { initialWizardValues } from "../../../@types/customer.wizard.types";
import {
    step1Schema,
    step2Schema,
    step3Schema,
    step4Schema,
    step5Schema,
    step6Schema,
} from "../CustomerFormSchemas";
import { GENERAL_LISTS } from "../../../constants";
import { extractApiErrorMessage } from "../../../utils";

/* ========= Configuración del wizard ========= */
type Step = 1 | 2 | 3 | 4 | 5 | 6;
const TOTAL_STEPS = 6 as const;
const initialValues = initialWizardValues;

const stepSchemas = {
    1: step1Schema,
    2: step2Schema,
    3: step3Schema,
    4: step4Schema,
    5: step5Schema,
    6: step6Schema,
};

type StepFieldsType = Record<Step, (keyof CreateCustomerWizardFormValues)[]>;
const STEP_FIELDS: StepFieldsType = {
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
    5: [
        "iIdAddressType",
        "sStreet",
        "sExtNumber",
        "sPostalCode",
        "iIdState",
        "iIdMunicipality",
        "iIdSettlement",
        "ShipViaCode",
        "fLat",
        "fLatConfirm",
        "fLon",
        "fLonConfirm",
    ],
    6: [
        "sContactName",
        "sCellPhone",
        "sCellPhoneConfirm",
        "sEmail",
        "sEmailConfirm",
        "iIdContactType",
    ],
};

/* ================== Tipos de payload ================== */
export interface WizardLocation {
    id?: number;
    name?: string;
}

export interface WizardContact {
    id?: number;
    name?: string;
    email?: string;
}

export interface CreateCustomerWizardData {
    formValues: CreateCustomerWizardFormValues;
    locations: WizardLocation[];
    contacts: WizardContact[];
}

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: CreateCustomerWizardData) => void;
}

/* ================== Componente ================== */
export const CreateCustomerModal = ({ open, onClose, onSave }: Props) => {
    const [currentStep, setCurrentStep] = useState<Step>(1);
    const [customerTypeOptions, setCustomerTypeOptions] = useState<GeneralListItem[]>([]);
    const [personTypesOptions, setPersonTypesOptions] = useState<GeneralListItem[]>([]);
    const [taxRegimensOptions, setTaxRegimensOptions] = useState<GeneralListItem[]>([]);
    const [cfdiOptions, setCfdiOptions] = useState<GeneralListItem[]>([]);
    const [pmuidOptions, setPmuidOptions] = useState<GeneralListItem[]>([]);
    const [groupCodeOptions, setGroupCodeOptions] = useState<GeneralListItem[]>([]);
    const [currencyOptions, setCurrencyOptions] = useState<GeneralListItem[]>([]);
    const [termsOptions, setTermsOptions] = useState<GeneralListItem[]>([]);
    const [shipViaOptions, setShipViaOptions] = useState<GeneralListItem[]>([]);
    const [taxRegionOptions, setTaxRegionOptions] = useState<GeneralListItem[]>([]);
    const [contactTypes, setContactTypes] = useState<GeneralListItem[]>([]);
    const [addressTypes, setAddressTypes] = useState<GeneralListItem[]>([]);
    const [glControlCodeOptions, setGlControlCodeOptions] = useState<GeneralListItem[]>([]);
    const [salesRepOptions, setSalesRepOptions] = useState<GeneralListItem[]>([]);
    const [priceListsOptions, setPriceListsOptions] = useState<GeneralListItem[]>([]);
    const [states, setStates] = useState<GeneralListItem[]>([]);
    const [municipality, setMunicipality] = useState<GeneralListItem[]>([]);
    const [settlements, setSettlements] = useState<GeneralListItem[]>([]);

    const showErrorAlert = useCallback(async (error: unknown, title: string, fallback: string) => {
        const errorMessage = extractApiErrorMessage(error, fallback);
        await Swal.fire({
            icon: "error",
            title,
            text: errorMessage,
            confirmButtonText: "OK",
        });
    }, []);

    /* ---------- Carga de listas generales (lazy por paso) ---------- */

    // Paso 1: tipos de cliente, grupo y general control
    const loadStep1Filters = useCallback(async () => {
        try {
            const [customerTypesData, customerGroupsData, generalControlData, salesRepData] = await Promise.all([
                generalListCustomer({ sGeneralList: GENERAL_LISTS.CUSTOMER_TYPE_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.CUSTOMER_GROUP_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.GLC_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.SALES_REP_LIST }),
            ]);

            setCustomerTypeOptions(customerTypesData);
            setGroupCodeOptions(customerGroupsData);
            setGlControlCodeOptions(generalControlData);
            setSalesRepOptions(
                salesRepData.map((option) => ({
                    ...option,
                    value: String(option.value ?? ""),
                }))
            );
        } catch (error) {
            await showErrorAlert(error, "Error al cargar catálogos", "No se pudieron cargar los catálogos del cliente");
        }
    }, [showErrorAlert]);

    // Paso 2: datos fiscales + términos de crédito
    const loadStep2Filters = useCallback(async () => {
        try {
            const [
                personTypesData,
                taxRegimensData,
                cfdiData,
                paymentMethodsData,
                taxRegionsData,
                currenciesData,
                termsData,
            ] = await Promise.all([
                generalListFiscal({ sGeneralList: GENERAL_LISTS.PERSON_TYPE_LIST }),
                generalListFiscal({ sGeneralList: GENERAL_LISTS.TAX_REGIMENS_LIST }),
                generalListFiscal({ sGeneralList: GENERAL_LISTS.CFDI_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.PAYMENT_METHOD_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.TAX_REGION_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.CURRENCY_LIST }),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.TERMS_LIST }),
            ]);

            setPersonTypesOptions(personTypesData);
            setTaxRegimensOptions(taxRegimensData);
            setCfdiOptions(cfdiData);
            setPmuidOptions(paymentMethodsData);
            setTaxRegionOptions(taxRegionsData);
            setCurrencyOptions(currenciesData);
            setTermsOptions(termsData);
        } catch (error) {
            await showErrorAlert(error, "Error al cargar datos fiscales", "No se pudieron cargar los catálogos fiscales");
        }
    }, [showErrorAlert]);

    // Paso 4: lista de precios
    const loadStep4Filters = useCallback(async () => {
        try {
            const [priceListData] = await Promise.all([
                generalListEpicor({ sGeneralList: GENERAL_LISTS.PRICE_LTS_LIST }),
            ]);

            setPriceListsOptions(priceListData);
        } catch (error) {
            await showErrorAlert(error, "Error al cargar lista de precios", "No se pudieron cargar las listas de precios");
        }
    }, [showErrorAlert]);

    // Paso 5: ubicaciones (tipos de envío y tipo de dirección)
    const loadStep5LocationFilters = useCallback(async () => {
        try {
            const [shipViaData, addressTypeData] = await Promise.all([
                generalListEpicor({ sGeneralList: GENERAL_LISTS.SHIP_VIA_LIST }),
                generalListCustomer({ sGeneralList: GENERAL_LISTS.ADDRESS_TYPE_LIST }),
            ]);
            setShipViaOptions(shipViaData);
            setAddressTypes(addressTypeData);
        } catch (error) {
            await showErrorAlert(error, "Error al cargar ubicaciones", "No se pudieron cargar los catálogos de ubicaciones");
        }
    }, [showErrorAlert]);

    // Paso 6: tipos de contacto
    const loadStep6Filters = useCallback(async () => {
        try {
            const [contactTypesData] = await Promise.all([
                generalListCustomer({ sGeneralList: GENERAL_LISTS.CONTACT_TYPE_LIST }),
            ]);

            setContactTypes(contactTypesData);
        } catch (error) {
            await showErrorAlert(error, "Error al cargar contactos", "No se pudieron cargar los catálogos de contactos");
        }
    }, [showErrorAlert]);

    const onChangeZipCode = async (zipCode: number | null | undefined) => {
        if (!zipCode || zipCode.toString().length !== 5) {
            setStates([]);
            setMunicipality([]);
            setSettlements([]);
            return;
        }

        try {
            const [statesData, municipalityData, settlementsData] = await Promise.all([
                generalListGeography({
                    sGeneralList: GENERAL_LISTS.STATE_BY_POSTAL_CODE_PC_LIST,
                    id: zipCode,
                }),
                generalListGeography({
                    sGeneralList: GENERAL_LISTS.MUNICIPALITY_BY_POSTAL_CODE_PC_LIST,
                    id: zipCode,
                }),
                generalListGeography({
                    sGeneralList: GENERAL_LISTS.SETTLEMENTS_BY_POSTAL_CODE_PC_LIST,
                    id: zipCode,
                }),
            ]);

            setStates(statesData);
            setMunicipality(municipalityData);
            setSettlements(settlementsData);
        } catch (error) {
            setStates([]);
            setMunicipality([]);
            setSettlements([]);
            await showErrorAlert(error, "Error al buscar código postal", "No se pudieron cargar las ubicaciones para el código postal");
        }
    };

    useEffect(() => {
        if (!open) {
            setCurrentStep(1);
            return;
        }

        setCurrentStep(1);
        void loadStep1Filters();
    }, [open, loadStep1Filters]);

    useEffect(() => {
        if (!open) return;

        switch (currentStep) {
            case 2: {
                if (
                    personTypesOptions.length === 0 ||
                    taxRegimensOptions.length === 0 ||
                    cfdiOptions.length === 0 ||
                    pmuidOptions.length === 0 ||
                    taxRegionOptions.length === 0 ||
                    currencyOptions.length === 0 ||
                    termsOptions.length === 0
                ) {
                    void loadStep2Filters();
                }
                break;
            }

            // Paso 4 (Lista de precios)
            case 4: {
                if (priceListsOptions.length === 0) {
                    void loadStep4Filters();
                }
                break;
            }

            case 5: {
                // Ubicaciones: tipos de envío y tipo de dirección
                if (shipViaOptions.length === 0 || addressTypes.length === 0) {
                    void loadStep5LocationFilters();
                }
                break;
            }

            case 6: {
                // Contactos
                if (contactTypes.length === 0) {
                    void loadStep6Filters();
                }
                break;
            }

            default:
                break;
        }
    }, [
        open,
        currentStep,
        loadStep2Filters,
        loadStep4Filters,
        loadStep5LocationFilters,
        loadStep6Filters,
        personTypesOptions.length,
        taxRegimensOptions.length,
        cfdiOptions.length,
        pmuidOptions.length,
        taxRegionOptions.length,
        currencyOptions.length,
        termsOptions.length,
        shipViaOptions.length,
        contactTypes.length,
        addressTypes.length,
        priceListsOptions.length,
    ]);

    /* ---------- Submit ---------- */

    const handleSubmit = async (values: CreateCustomerWizardFormValues) => {
        const epicorMapperOptions = {
            settlementOptions: settlements,
            stateOptions: states,
            municipalityOptions: municipality,
            cfdiOptions: cfdiOptions,
            taxRegimensOptions: taxRegimensOptions,
        };

        Swal.fire({
            title: "Creando cliente...",
            text: "Por favor espera mientras se guarda la información.",
            allowOutsideClick: false,
            allowEscapeKey: false,
            showConfirmButton: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        try {
            const customerId = await postCustomer(values, epicorMapperOptions);

            Swal.close();
            await Swal.fire({
                icon: "success",
                title: "Cliente creado exitosamente",
                text: `El cliente ha sido creado con el ID: ${customerId}`,
                confirmButtonText: "OK",
            });

            const wizardData: CreateCustomerWizardData = {
                formValues: values,
                locations: [],
                contacts: [],
            };

            onSave(wizardData);
            onClose();
        } catch (error) {
            Swal.close();
            await showErrorAlert(error, "Error al crear cliente", "Error desconocido al crear el cliente");
        }
    };

    useLockBodyScroll(open);

    if (!open) return null;

    return (
        <Modal isOpen={open} size="3xl" title="Nuevo cliente">
            <Formik
                initialValues={initialValues}
                validationSchema={stepSchemas[currentStep]}
                onSubmit={handleSubmit}
                validateOnBlur={false}
                validateOnChange={false}
            >
                {(formik) => {
                    const goNext = () => {
                        setCurrentStep((s) => (s < TOTAL_STEPS ? ((s + 1) as Step) : s));
                    };

                    const goBack = () => {
                        setCurrentStep((s) => (s > 1 ? ((s - 1) as Step) : s));
                    };

                    const handleNext = async () => {
                        const errors =
                            (await formik.validateForm()) as FormikErrors<CreateCustomerWizardFormValues>;

                        const stepFields = STEP_FIELDS[currentStep];

                        const hasErrorsInStep = stepFields.some((field) => !!errors[field]);

                        if (!hasErrorsInStep) {
                            goNext();
                        } else {
                            await Promise.all(
                                stepFields.map((field) =>
                                    formik.setFieldTouched(field as string, true, true)
                                )
                            );
                        }
                    };

                    const isLastStep = currentStep === TOTAL_STEPS;

                    return (
                        <Form className="flex flex-col max-h-[80vh]">
                            <div className="border-b border-slate-400 px-6 pb-3 pt-1">
                                <p className="text-sm text-slate-500">
                                    Completa la información en cada sección.
                                </p>
                            </div>

                            <CustomerStepper currentStep={currentStep} />

                            <CustomerStepContent
                                currentStep={currentStep}
                                customerTypeOptions={customerTypeOptions}
                                personTypesOptions={personTypesOptions}
                                taxRegimensOptions={taxRegimensOptions}
                                cfdiOptions={cfdiOptions}
                                pmuidOptions={pmuidOptions}
                                taxRegionOptions={taxRegionOptions}
                                groupCodeOptions={groupCodeOptions}
                                currencyOptions={currencyOptions}
                                termsOptions={termsOptions}
                                shipViaOptions={shipViaOptions}
                                contactTypes={contactTypes}
                                states={states}
                                municipality={municipality}
                                settlements={settlements}
                                addressTypes={addressTypes}
                                glControlCodeOptions={glControlCodeOptions}
                                salesRepOptions={salesRepOptions}
                                priceListsOptions={priceListsOptions}
                                onChangeZipCode={onChangeZipCode}
                            />

                            <div className="flex items-center justify-between border-t bg-slate-50 px-6 py-4 rounded-b-2xl">
                                <button
                                    type="button"
                                    onClick={goBack}
                                    disabled={currentStep === 1}
                                    className="cursor-pointer inline-flex items-center rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/70 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    ← Atrás
                                </button>

                                <div className="space-x-2">
                                    <button
                                        type="button"
                                        className="cursor-pointer rounded-lg px-3 py-1.5 text-sm border border-slate-300 hover:bg-slate-100"
                                        onClick={onClose}
                                    >
                                        Cancelar
                                    </button>

                                    {!isLastStep && (
                                        <button
                                            type="button"
                                            onClick={handleNext}
                                            className="cursor-pointer rounded-lg px-3 py-1.5 text-sm bg-(--primary-an) text-white hover:brightness-110"
                                        >
                                            Siguiente
                                        </button>
                                    )}

                                    {isLastStep && (
                                        <FormikButton
                                            label="Guardar cliente"
                                            loadingLabel="Guardando..."
                                            size="sm"
                                        />
                                    )}
                                </div>
                            </div>
                        </Form>
                    );
                }}
            </Formik>
        </Modal>
    );
};

export default CreateCustomerModal;

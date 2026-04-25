import React, { useState, useRef } from "react";
import { FormikTextInput } from "@/components/form/TextInput";
import { FormikSelectInput } from "@/components/form/Select";
import { FormikCheckbox } from "@/components/form/Checkbox";
import type { GeneralListItem } from "../../../@types/general-list.types";
import { useFormikContext, useField } from "formik";
import type { CreateCustomerWizardFormValues } from "../../../@types/customer.wizard.types";
import { AlertTriangle } from "lucide-react";
import { FiTrash2 } from "react-icons/fi";
import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth.store";

interface CustomerStepContentProps {
    currentStep: number;
    customerTypeOptions: GeneralListItem[];
    personTypesOptions: GeneralListItem[];
    taxRegimensOptions: GeneralListItem[];
    cfdiOptions: GeneralListItem[];
    pmuidOptions: GeneralListItem[];
    taxRegionOptions: GeneralListItem[];
    groupCodeOptions: GeneralListItem[];
    currencyOptions: GeneralListItem[];
    termsOptions: GeneralListItem[];
    shipViaOptions: GeneralListItem[];
    contactTypes: GeneralListItem[];
    states: GeneralListItem[];
    municipality: GeneralListItem[];
    settlements: GeneralListItem[];
    addressTypes: GeneralListItem[];
    glControlCodeOptions: GeneralListItem[];
    salesRepOptions: GeneralListItem[];
    priceListsOptions: GeneralListItem[];
    onChangeZipCode: (zipCode: number | null | undefined) => void;
}

export const CustomerStepContent: React.FC<CustomerStepContentProps> = ({
    currentStep,
    customerTypeOptions,
    personTypesOptions,
    taxRegimensOptions,
    cfdiOptions,
    pmuidOptions,
    taxRegionOptions,
    groupCodeOptions,
    currencyOptions,
    termsOptions,
    shipViaOptions,
    contactTypes,
    states,
    municipality,
    settlements,
    addressTypes,
    glControlCodeOptions,
    salesRepOptions,
    priceListsOptions,
    onChangeZipCode,
}) => {
    const { setFieldValue, values, setFieldTouched } = useFormikContext<CreateCustomerWizardFormValues>();
    const user = useAuthStore((state) => state.user);
    const { GLControlCode } = values;
    const [, meta] = useField("SelectedPriceLists");
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

    useEffect(() => {
        if (values.SalesRepCode !== undefined && values.SalesRepCode !== null) {
            setFieldValue("Character01", values.SalesRepCode);
        }
    }, [values.SalesRepCode, setFieldValue]);

    // Autoseleccionar GLControlCode = CXCM cuando el tipo de cliente es Prospectos (5)
    useEffect(() => {
        if (Number(values.iIdCustomerType) === 5) {
            setFieldValue("GLControlCode", "CXCM");
        }
    }, [values.iIdCustomerType, setFieldValue]);

    // Autoseleccionar INACTIVO cuando el cliente está inactivo
    useEffect(() => {
        if (values.bActive === false) {
            setFieldValue("SalesRepCode", "INACTIVO");
            setFieldValue("Character01", "INACTIVO");
        }
    }, [values.bActive, setFieldValue]);

    // Autoseleccionar y bloquear CFDI si es CXCM
    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("iIdCFDIUse", 1);
        } else {
            setFieldValue("iIdCFDIUse", "");
        }
    }, [values.GLControlCode, setFieldValue]);

    // Autoseleccionar y bloquear régimen fiscal si es CXCM
    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("iIdTaxRegimen", 12);
        } else {
            setFieldValue("iIdTaxRegimen", "");
        }
    }, [values.GLControlCode, setFieldValue]);

    // Autoseleccionar y bloquear tipo de impuesto si es CXCM o CxC
    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("TaxRegionCode", "IVM");
        } else if (values.GLControlCode === "CxC") {
            setFieldValue("TaxRegionCode", "V16%");
        } else {
            setFieldValue("TaxRegionCode", "");
        }
    }, [values.GLControlCode, setFieldValue]);

    // Autollenar RFC si General Control es 'CXCM'
    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("sRFC", "XAXX010101000");
        } else {
            setFieldValue("sRFC", "");
        }
    }, [values.GLControlCode, setFieldValue]);

    // Autoseleccionar y bloquear tipo de persona si es CXCM
    useEffect(() => {
        if (values.GLControlCode === "CXCM") {
            setFieldValue("iIdPersonType", 1);
        }
    }, [values.GLControlCode, setFieldValue]);

    // Lógica de deshabilitación según GLControlCode
    // CheckBox06 (Cliente mostrador) solo se deshabilita cuando hay una selección explícita (CxC o CXCM)
    const isCheckBox06Disabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";
    const canUseCreditHold = [9, 11, 12, 15].includes(Number(user?.iIdUser));
    
    // ValidPayer, ValidSoldTo, ValidShipTo se deshabilitan para ambos CxC y CXCM
    const isValidPayerDisabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";
    const isValidSoldToDisabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";
    const isValidShipToDisabled = values.GLControlCode === "CxC" || values.GLControlCode === "CXCM";

    const prevGLControlCode = useRef<string | null | undefined>(values.GLControlCode);
    useEffect(() => {
        if (GLControlCode === "CxC") {
            setFieldValue("ValidPayer", true);
            setFieldValue("ValidSoldTo", true);
            setFieldValue("ValidShipTo", true);
            if (values.CheckBox06) {
                setFieldValue("CheckBox06", false);
            }
        } else if (GLControlCode === "CXCM") {
            setFieldValue("CheckBox06", true);
            setFieldValue("ValidPayer", true);
            setFieldValue("ValidSoldTo", true);
            setFieldValue("ValidShipTo", true);
            setFieldValue("CreditLimit", 0);
            setFieldValue("DiscountPercent", 0);
            setFieldValue("CreditHold", false);
            setFieldValue("CheckBox04", false);
        } else if ((GLControlCode === "" || GLControlCode === null) && prevGLControlCode.current && prevGLControlCode.current !== "" && prevGLControlCode.current !== null) {
            setFieldValue("ValidPayer", false);
            setFieldValue("ValidSoldTo", false);
            setFieldValue("ValidShipTo", false);
            setFieldValue("AllowOTS", false);
            setFieldValue("AllowShipTo3", false);
            setFieldValue("CheckBox06", false);
            setFieldValue("CreditIncludeOrders", false);
        }
        prevGLControlCode.current = GLControlCode;
    }, [GLControlCode, setFieldValue, values.CheckBox06]);

    const preventPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
    };

    const formatPhone = (raw: string) => {
        const digits = raw.replace(/\D/g, "").slice(0, 10);
        const parts = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 10)].filter(Boolean);
        return parts.join(" ");
    };

    const handlePhoneChange = (field: "sCellPhone" | "sCellPhoneConfirm", raw: string) => {
        const formatted = formatPhone(raw);
        setFieldValue(field, formatted, false);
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
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
            {/* Paso 1: Datos generales */}
            {currentStep === 1 && (
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-base font-semibold text-slate-900">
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
                                disabled={isCheckBox06Disabled}
                            />
                            <FormikCheckbox
                                name="CreditIncludeOrders"
                                label="Incluir ordenes"
                            />
                        </div>
                    </div>
                </section>
            )}

            {/* Paso 2: Datos fiscales */}
            {currentStep === 2 && (
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-base font-semibold text-slate-900">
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
            )}

            {/* Paso 3: Crédito */}
            {currentStep === 3 && (
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-base font-semibold text-slate-900">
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
                            <FormikCheckbox name="CheckBox04" label="Montos y plazos" />
                        </div>
                    </div>
                </section>
            )}

            {/* Paso 4: Lista de precios */}
            {currentStep === 4 && (
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-base font-semibold text-slate-900">
                        Lista de precios
                    </h3>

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
                            {meta.touched && meta.error && (
                                <div className="flex items-center gap-2 mt-1 text-sm text-red-600">
                                    <AlertTriangle size={16} />
                                    <span>{meta.error}</span>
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
                                className="cursor-pointer rounded-md border bg-white border-slate-300 px-10 py-1.5 text-sm text-slate-600 hover:bg-white/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Subir
                            </button>

                            <button
                                type="button"
                                onClick={moveDown}
                                disabled={selectedIndex === null || selectedIndex === values.SelectedPriceLists.length - 1}
                                className="cursor-pointer rounded-md border bg-white border-slate-300 px-10 py-1.5 text-sm text-slate-600 hover:bg-white/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Bajar
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* Paso 5: Ubicaciones */}
            {currentStep === 5 && (
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-base font-semibold text-slate-900">
                        Ubicaciones del cliente
                    </h3>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="md:col-span-2">
                            <FormikSelectInput
                                name="iIdAddressType"
                                label="Tipo de dirección"
                                placeholder="Fiscal"
                                options={addressTypes}
                                opcionNull={false}
                                size="full"
                                disabled={true}
                            />
                        </div>

                        <FormikTextInput
                            name="sStreet"
                            label="Calle"
                            placeholder="Ingresa la calle"
                            size="full"
                        />

                        <FormikTextInput
                            name="sExtNumber"
                            label="Núm. exterior"
                            placeholder="Ej. 123"
                            size="full"
                        />

                        <FormikTextInput
                            name="sIntNumber"
                            label="Núm. interior"
                            placeholder="Ej. 4B (opcional)"
                            size="full"
                        />

                        <FormikTextInput
                            name="sPostalCode"
                            label="Código Postal"
                            placeholder="Ej. 64000"
                            size="full"
                            type="number"
                            min={1}
                            onBlur={(e) => {
                                const value = e.target.value;

                                if (!value) {
                                    setFieldValue("iIdState", 0);
                                    setFieldValue("iIdMunicipality", 0);
                                    setFieldValue("iIdSettlement", 0);
                                    onChangeZipCode(null);
                                    return;
                                }

                                const zipCode = Number(value);

                                if (isNaN(zipCode) || zipCode <= 0) {
                                    setFieldValue("iIdState", 0);
                                    setFieldValue("iIdMunicipality", 0);
                                    setFieldValue("iIdSettlement", 0);
                                    onChangeZipCode(null);
                                    return;
                                }

                                onChangeZipCode(zipCode);
                            }}
                        />

                        <FormikSelectInput
                            name="iIdState"
                            label="Estado"
                            placeholder="Selecciona un estado"
                            options={states}
                            opcionNull
                            size="full"
                        />

                        <FormikSelectInput
                            name="iIdMunicipality"
                            label="Ciudad"
                            placeholder="Selecciona una ciudad"
                            options={municipality}
                            opcionNull
                            size="full"
                        />

                        <FormikSelectInput
                            name="iIdSettlement"
                            label="Colonia"
                            placeholder="Selecciona una colonia"
                            options={settlements}
                            opcionNull
                            size="full"
                        />

                        <FormikSelectInput
                            name="ShipViaCode"
                            label="Tipo de envío"
                            placeholder="Selecciona tipo de envío"
                            options={shipViaOptions}
                            opcionNull
                            size="full"
                        />

                        <FormikTextInput
                            name="fLat"
                            label="Latitud"
                            placeholder="Ej. 25.6866"
                            type="number"
                            size="full"
                        />
                        <FormikTextInput
                            name="fLatConfirm"
                            label="Confirmar latitud"
                            placeholder="Repite la latitud"
                            type="number"
                            size="full"
                        />

                        <FormikTextInput
                            name="fLon"
                            label="Longitud"
                            placeholder="Ej. -100.3161"
                            type="number"
                            size="full"
                        />
                        <FormikTextInput
                            name="fLonConfirm"
                            label="Confirmar longitud"
                            placeholder="Repite la longitud"
                            type="number"
                            size="full"
                        />
                    </div>
                </section>
            )}

            {/* Paso 6: Contactos */}
            {currentStep === 6 && (
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-base font-semibold text-slate-900">
                        Contactos del cliente
                    </h3>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                        <FormikTextInput
                            name="sContactName"
                            label="Nombre"
                            placeholder="Nombre del contacto"
                            size="full"
                        />

                        <FormikSelectInput
                            name="iIdContactType"
                            label="Tipo de contacto"
                            placeholder="Selecciona tipo"
                            options={contactTypes}
                            opcionNull
                            size="full"
                        />

                        <FormikTextInput
                            name="sEmail"
                            label="Correo electrónico"
                            placeholder="contacto@cliente.com"
                            size="full"
                            onPaste={preventPaste}
                        />
                        <FormikTextInput
                            name="sEmailConfirm"
                            label="Confirmar correo electrónico"
                            placeholder="Repite el correo"
                            size="full"
                            onPaste={preventPaste}
                        />
                        <FormikTextInput
                            name="sCellPhone"
                            label="Celular"
                            placeholder="+52 81 0000 0000"
                            size="full"
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9 ]{0,12}"
                            maxLength={12}
                            onChange={(e) => handlePhoneChange("sCellPhone", e.target.value)}
                            onPaste={preventPaste}
                        />
                        <FormikTextInput
                            name="sCellPhoneConfirm"
                            label="Confirmar celular"
                            placeholder="Repite el celular"
                            size="full"
                            type="tel"
                            inputMode="numeric"
                            pattern="[0-9 ]{0,12}"
                            maxLength={12}
                            onChange={(e) => handlePhoneChange("sCellPhoneConfirm", e.target.value)}
                            onPaste={preventPaste}
                        />
                    </div>
                </section>
            )}
        </div>
    );
};

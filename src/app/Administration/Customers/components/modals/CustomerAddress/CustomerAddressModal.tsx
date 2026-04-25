import { useState, useEffect } from "react";
import * as Yup from "yup";
import { Formik, Form, useFormikContext } from "formik";
import Swal from "sweetalert2";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import type { Customer } from "../../../@types/customer.types";
import {
    type Address,
    type AddressFormValues,
    initialAddressValues,
} from "../../../@types/customer.address.types";
import { Modal } from "@/components/ui/Modal";
import { FormikTextInput } from "@/components/form/TextInput";
import { FormikSelectInput } from "@/components/form/Select";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import {
    generalListCustomer,
    generalListEpicor,
    generalListGeography,
} from "../../../services/general-list.service";
import { getCustomerAddresses, postCustomerAddresses } from "../../../services/customer";
import { GENERAL_LISTS } from "../../../constants";
import { useAuthStore } from "@/stores/auth.store";
import type { Usuario } from "@/app/Login/@types/login";
import type { GeneralListItem } from "../../../@types/general-list.types";
import { showConfirm } from "@/utils/alerts";
import { extractApiErrorMessage } from "../../../utils";

export type { Address };

interface AddressCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    customer?: Customer | null;
}

const initialValues = initialAddressValues;

type AddressWithDelete = Address & { bDelete?: boolean };

const normalizeString = (val: unknown): string =>
    typeof val === "string" ? val.replace(/\s+/g, " ").trim() : "";

const normalizeOptional = (val: unknown): string | undefined => {
    if (typeof val !== "string") return undefined;
    const cleaned = val.replace(/\s+/g, " ").trim();
    return cleaned === "" ? undefined : cleaned;
};

const buildSyncPayload = (list: AddressWithDelete[], customer?: Customer | null, addressTypes: GeneralListItem[] = [], geoLabels?: { states: Record<string, string>; municipalities: Record<string, string>; settlements: Record<string, string> }, iIdUser?: number) => {
    const getTypeLabel = (value: number | string | undefined) =>
        addressTypes.find((opt) => String(opt.value) === String(value))?.label || "";

    const buildAddress1 = (street: string, extNumber: string, intNumber?: string): string => {
        const parts = [street];
        if (extNumber) parts.push(`Ext. ${extNumber}`);
        if (intNumber) parts.push(`Int. ${intNumber}`);
        return parts.join(' ').trim();
    };

    const getSettlementLabel = (iIdSettlement: number | string | undefined): string => {
        if (!iIdSettlement) return "";
        return geoLabels?.settlements[String(iIdSettlement)] || "";
    };

    const getStateLabel = (iIdState: number | string | undefined): string => {
        if (!iIdState) return "";
        return geoLabels?.states[String(iIdState)] || "";
    };

    const getMunicipalityLabel = (iIdMunicipality: number | string | undefined): string => {
        if (!iIdMunicipality) return "";
        return geoLabels?.municipalities[String(iIdMunicipality)] || "";
    };

    const addressesPayload = list.map((addr) => {
        if (addr.bDelete) {
            return {
                iIdCustomerAddress: Number(addr.id) || 0,
                sStreet: "",
                sExtNumber: "",
                sIntNumber: "",
                sReference: "",
                iIdAddressType: 0,
                iIdSettlement: 0,
                bDefault: false,
                fLat: 0,
                fLon: 0,
                bActive: false,
                iIdCustomer: 0,
                bDelete: true,
                iIdUser: iIdUser ?? 0,
            };
        }
        
        return {
            iIdCustomerAddress: addr.id > 100000000 ? 0 : Number(addr.id) || 0,
            sStreet: addr.sStreet || "",
            sExtNumber: addr.sExtNumber || "",
            sIntNumber: addr.sIntNumber || "",
            sReference: "",
            iIdAddressType: Number(addr.iIdAddressType) || 0,
            iIdSettlement: Number(addr.iIdSettlement) || 0,
            bDefault: !!addr.bDefault,
            fLat: Number(addr.fLat ?? 0),
            fLon: Number(addr.fLon ?? 0),
            bActive: addr.bActive !== false,
            iIdCustomer: customer?.iIdCustomer ?? 0,
            bDelete: false,
            iIdUser: iIdUser ?? 0,
        };
    });

    const epicorShipTo = list.map((addr) => ({
        custNum: customer?.iCustNum ?? 0,
        shipToNum: Number(addr.iIdAddressType) === 1 ? "" : getTypeLabel(addr.iIdAddressType),
        name: addr.alias ?? "",
        shipViaCode: addr.ShipViaCode ?? "",
        number01: Number(addr.fLat ?? 0),
        number02: Number(addr.fLon ?? 0),
        character01: addr.sPostalCode ?? "",
        address1: buildAddress1(addr.sStreet ?? "", addr.sExtNumber ?? "", addr.sIntNumber),
        address2: getSettlementLabel(addr.iIdSettlement),
        state: getStateLabel(addr.iIdState),
        city: getMunicipalityLabel(addr.iIdMunicipality),
        zip: addr.sPostalCode ?? "",
        salesRepCode: "",
        taxRegionCode: "",
        bDefault: !!addr.bDefault,
        bDelete: !!addr.bDelete,
    }));

    return { addresses: addressesPayload, epicorShipTo };
};

const addressFormSchema = Yup.object({
    iIdAddressType: Yup.number()
        .typeError("Selecciona el tipo de dirección")
        .required("Selecciona el tipo de dirección")
        .moreThan(0, "Selecciona el tipo de dirección"),
    sStreet: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("La calle es obligatoria")
        .max(50, "La calle no puede exceder 50 caracteres"),
    sExtNumber: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("El número exterior es obligatorio"),
    sIntNumber: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .nullable()
        .notRequired(),
    sPostalCode: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("El código postal es obligatorio")
        .max(10, "El código postal no puede exceder 10 caracteres"),
    iIdState: Yup.number()
        .typeError("Selecciona el estado")
        .required("Selecciona el estado")
        .moreThan(0, "Selecciona el estado"),
    iIdMunicipality: Yup.number()
        .typeError("Selecciona el municipio")
        .required("Selecciona el municipio")
        .moreThan(0, "Selecciona el municipio"),
    iIdSettlement: Yup.number()
        .typeError("Selecciona la colonia")
        .required("Selecciona la colonia")
        .moreThan(0, "Selecciona la colonia"),
    ShipViaCode: Yup.string()
        .transform((v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v))
        .required("Selecciona el tipo de envío"),
    fLat: Yup.number()
        .transform((value, originalValue) => (originalValue === "" || originalValue === null ? undefined : value))
        .typeError("Ingresa una latitud válida")
        .min(-90, "La latitud debe estar entre -90 y 90")
        .max(90, "La latitud debe estar entre -90 y 90")
        .required("La latitud es obligatoria"),
    fLatConfirm: Yup.number()
        .transform((value, originalValue) => (originalValue === "" || originalValue === null ? undefined : value))
        .typeError("Ingresa una latitud válida")
        .min(-90, "La latitud debe estar entre -90 y 90")
        .max(90, "La latitud debe estar entre -90 y 90")
        .required("Confirma la latitud")
        .oneOf([Yup.ref("fLat")], "Las latitudes no coinciden"),
    fLon: Yup.number()
        .transform((value, originalValue) => (originalValue === "" || originalValue === null ? undefined : value))
        .typeError("Ingresa una longitud válida")
        .min(-180, "La longitud debe estar entre -180 y 180")
        .max(180, "La longitud debe estar entre -180 y 180")
        .required("La longitud es obligatoria"),
    fLonConfirm: Yup.number()
        .transform((value, originalValue) => (originalValue === "" || originalValue === null ? undefined : value))
        .typeError("Ingresa una longitud válida")
        .min(-180, "La longitud debe estar entre -180 y 180")
        .max(180, "La longitud debe estar entre -180 y 180")
        .required("Confirma la longitud")
        .oneOf([Yup.ref("fLon")], "Las longitudes no coinciden"),
});

const AddressFormContent = ({
    onChangeZipCode,
    addresses,
    setAddresses,
    editingId,
    setEditingId,
    onClose,
    addressTypes,
    settlements,
    municipality,
    states,
    ShipViaCode,
    geoLabels,
    customer,
    user,
}: {
    onChangeZipCode: (postalCode: string) => Promise<{ states: GeneralListItem[], municipality: GeneralListItem[], settlements: GeneralListItem[] } | void>;
    addresses: AddressWithDelete[];
    setAddresses: React.Dispatch<React.SetStateAction<AddressWithDelete[]>>;
    editingId: number | null;
    setEditingId: React.Dispatch<React.SetStateAction<number | null>>;
    onClose: () => void;
    addressTypes: GeneralListItem[];
    settlements: GeneralListItem[];
    municipality: GeneralListItem[];
    states: GeneralListItem[];
    ShipViaCode: GeneralListItem[];
    geoLabels: { states: Record<string, string>; municipalities: Record<string, string>; settlements: Record<string, string> };
    customer?: Customer | null;
    user: Usuario | null;
}) => {
    const { setValues, resetForm, values } = useFormikContext<AddressFormValues>();

    const isEditing = editingId !== null;
    const editingAddress = isEditing ? addresses.find((a) => a.id === editingId) : undefined;
    const isEditingFiscalAddress = isEditing && Number(editingAddress?.iIdAddressType ?? 0) === 1;
    const isEditingDefault = !!editingAddress?.bDefault;
    const anotherDefaultExists = addresses.some((a) => a.bDefault && a.id !== editingId);
    const disableCheckbox = (addresses.length === 0 && !isEditing) || (isEditing && isEditingDefault && !anotherDefaultExists);

    const usedAddressTypeIds = new Set(addresses.map((a) => String(a.iIdAddressType ?? "")));
    const currentEditingAddressType = editingId !== null
        ? addresses.find((a) => a.id === editingId)?.iIdAddressType
        : undefined;
    const availableAddressTypes = addressTypes.filter((opt) => {
        const val = String(opt.value);
        if (editingId !== null && val === String(currentEditingAddressType ?? "")) return true;
        return !usedAddressTypeIds.has(val);
    });

    const hasChanges = (() => {
        if (!isEditing || !editingAddress) return true; 
        const same =
            normalizeString(editingAddress.alias) === normalizeString(values.alias) &&
            String(editingAddress.iIdAddressType ?? "") === String(values.iIdAddressType ?? "") &&
            normalizeString(editingAddress.sStreet) === normalizeString(values.sStreet) &&
            normalizeString(editingAddress.sExtNumber) === normalizeString(values.sExtNumber) &&
            normalizeString(editingAddress.sIntNumber) === normalizeString(values.sIntNumber) &&
            String(editingAddress.iIdSettlement ?? "") === String(values.iIdSettlement ?? "") &&
            String(editingAddress.iIdMunicipality ?? "") === String(values.iIdMunicipality ?? "") &&
            String(editingAddress.iIdState ?? "") === String(values.iIdState ?? "") &&
            normalizeString(editingAddress.sPostalCode) === normalizeString(values.sPostalCode) &&
            normalizeString(editingAddress.ShipViaCode) === normalizeString(values.ShipViaCode) &&
            (editingAddress.fLat != null ? String(editingAddress.fLat) : "") === (values.fLat ?? "") &&
            (editingAddress.fLat != null ? String(editingAddress.fLat) : "") === (values.fLatConfirm ?? "") &&
            (editingAddress.fLon != null ? String(editingAddress.fLon) : "") === (values.fLon ?? "") &&
            (editingAddress.fLon != null ? String(editingAddress.fLon) : "") === (values.fLonConfirm ?? "") &&
            !!editingAddress.bDefault === !!values.bDefault &&
            (editingAddress.bActive !== false ? "true" : "false") === values.active;
        return !same;
    })();

    const handleEdit = async (addr: AddressWithDelete) => {
        setEditingId(addr.id);
        
        if (addr.sPostalCode) {
            await onChangeZipCode(addr.sPostalCode);
        }
        
        const formValues = {
            alias: addr.alias,
            iIdAddressType: String(addr.iIdAddressType ?? ""),
            sStreet: addr.sStreet,
            sExtNumber: addr.sExtNumber,
            sIntNumber: addr.sIntNumber ?? "",
            iIdSettlement: String(addr.iIdSettlement ?? ""),
            iIdMunicipality: String(addr.iIdMunicipality ?? ""),
            iIdState: String(addr.iIdState ?? ""),
            sPostalCode: addr.sPostalCode ?? "",
            ShipViaCode: addr.ShipViaCode ?? "",
            fLat: addr.fLat?.toString() ?? "",
            fLatConfirm: addr.fLat?.toString() ?? "",
            fLon: addr.fLon?.toString() ?? "",
            fLonConfirm: addr.fLon?.toString() ?? "",
            bDefault: !!addr.bDefault,
            active: (addr.bActive === false ? "false" : "true") as "true" | "false",
        };
        resetForm({ values: formValues, errors: {}, touched: {} });
    };

    const handleDelete = async (id: number) => {
        const toDelete = addresses.find((a) => a.id === id);

        if (toDelete?.bDefault) {
            return;
        }

        if (toDelete?.iIdAddressType === 1) {
            await Swal.fire({
                icon: "warning",
                title: "No se puede eliminar",
                text: "La dirección fiscal no puede ser eliminada.",
                confirmButtonText: "OK",
            });
            return;
        }

        const result = await showConfirm(
            "¿Eliminar dirección?",
            "La dirección se marcará como inactiva y será eliminada al guardar los cambios."
        );

        if (result.isConfirmed) {
            try {
                const updated = addresses.map((a) =>
                    a.id === id
                        ? {
                            ...a,
                            bActive: false,
                            bDelete: true,
                        }
                        : a
                );

                setAddresses(updated);

                if (editingId === id) {
                    setEditingId(null);
                    resetForm();
                }

                const payload = buildSyncPayload(updated, customer, addressTypes, geoLabels, user?.iIdUser);
                
                await postCustomerAddresses(payload);

                await Swal.fire({
                    icon: "success",
                    title: "Dirección eliminada",
                    text: "La dirección se eliminó correctamente.",
                    confirmButtonText: "OK",
                });
            } catch (error) {
                const errorMessage = extractApiErrorMessage(error, "Error desconocido al eliminar la dirección");
                await Swal.fire({
                    icon: "error",
                    title: "Error al eliminar dirección",
                    text: errorMessage,
                    confirmButtonText: "OK",
                });
            }
        }
    };

    const handleCloseModal = () => {
        setEditingId(null);
        resetForm({ values: initialValues, errors: {}, touched: {} });
        onClose();
    };

    return (
        <div className="flex-1 space-y-6 overflow-y-auto pr-1">
            <Form className="mt-4 flex max-h-[70vh] flex-col gap-4 py-2">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 p-5 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <div className="col-span-1 md:col-span-2 lg:col-span-3">
                        <FormikSelectInput
                            name="iIdAddressType"
                            label="Tipo de dirección"
                            placeholder="Selecciona tipo de dirección"
                            options={availableAddressTypes}
                            opcionNull
                            disabled={isEditingFiscalAddress}
                            size="full"
                        />
                        {editingId !== null && (
                            <div className="mt-3 space-y-1">
                                <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                                    <input 
                                        type="checkbox" 
                                        checked={values.bDefault} 
                                        onChange={(e) => setValues({ ...values, bDefault: e.target.checked })}
                                        disabled={disableCheckbox}
                                        className="cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <span>Dirección predeterminada</span>
                                </label>
                                {values.bDefault && !disableCheckbox && (
                                    <p className="text-xs text-blue-600 ml-6">
                                        Al marcar como predeterminada, las demás direcciones se desmarcarán automáticamente
                                    </p>
                                )}
                                {disableCheckbox && isEditingDefault && !anotherDefaultExists && (
                                    <p className="text-xs text-slate-500 ml-6">
                                        Para cambiar la predeterminada, primero marca otra dirección.
                                    </p>
                                )}
                            </div>
                        )}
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
                        onBlur={(e) => {
                            const postalCode = e.target.value;
                            onChangeZipCode(postalCode);
                        }}
                    />

                    <FormikSelectInput
                        name="iIdState"
                        label="Estado"
                        placeholder="Selecciona el estado"
                        options={states}
                        opcionNull
                        size="full"
                    />

                    <FormikSelectInput
                        name="iIdMunicipality"
                        label="Municipio"
                        placeholder="Selecciona el municipio"
                        options={municipality}
                        opcionNull
                        size="full"
                    />

                    <FormikSelectInput
                        name="iIdSettlement"
                        label="Colonia"
                        placeholder="Selecciona la colonia"
                        options={settlements}
                        opcionNull
                        size="full"
                    />

                    <FormikSelectInput
                        name="ShipViaCode"
                        label="Tipo de envío"
                        placeholder="Selecciona tipo de envío"
                        options={ShipViaCode}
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

                    {editingId !== null && addresses.find((a) => a.id === editingId)?.bActive === false && (
                        <FormikSelectInput
                            name="active"
                            label="Estado"
                            placeholder="Selecciona el estado"
                            options={[
                                { value: "true", label: "Activo" },
                                { value: "false", label: "Inactivo" },
                            ]}
                            opcionNull={false}
                            size="full"
                        />
                    )}

                    <div className="col-span-1 flex justify-end gap-2 pt-2 md:col-span-2 lg:col-span-3">
                        {editingId !== null && (
                            <button
                                type="button"
                                onClick={() => {
                                    setEditingId(null);
                                    resetForm({ values: initialValues, errors: {}, touched: {} });
                                }}
                                className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                            >
                                Cancelar edición
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={editingId !== null && !hasChanges}
                            className="cursor-pointer rounded-lg bg-(--primary-an) px-3 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {editingId ? "Guardar cambios" : "Agregar dirección"}
                        </button>
                    </div>
                </div>

                <div className="mt-2 flex-1">
                    <h3 className="mb-2 text-sm font-semibold text-slate-700">
                        Direcciones registradas
                    </h3>

                    <div className="overflow-hidden rounded-xl border border-slate-200">
                        <table className="min-w-full border-collapse text-xs">
                            <thead className="bg-[hsl(var(--background-hsl))] text-left text-[11px] uppercase tracking-wide text-(--quinary)">
                                <tr>
                                    <th className="px-3 py-2">Dirección</th>
                                    <th className="px-3 py-2">Calle</th>
                                    <th className="px-3 py-2">No.</th>
                                    <th className="px-3 py-2">Colonia</th>
                                    <th className="px-3 py-2">Municipio</th>
                                    <th className="px-3 py-2">Entidad</th>
                                    <th className="px-3 py-2">Bloque</th>
                                    <th className="px-3 py-2">C.P.</th>
                                    <th className="px-3 py-2">Predet.</th>
                                    <th className="px-3 py-2 text-center">Estatus</th>
                                    <th className="px-3 py-2 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {addresses.length === 0 && (
                                    <tr>
                                        <td
                                            className="px-3 py-3 text-center text-[11px] text-slate-500"
                                            colSpan={11}
                                        >
                                            No hay direcciones registradas.
                                        </td>
                                    </tr>
                                )}

                                {addresses.map((addr) => {
                                    const isInactive = addr.bActive === false;
                                    const isFiscal = addr.iIdAddressType === 1;
                                    const canDelete = !addr.bDefault && !isInactive && !isFiscal;

                                    return (
                                        <tr
                                            key={addr.id}
                                            className={`border-t border-slate-100 hover:bg-slate-50`}
                                        >
                                            <td className="px-3 py-2">{addr.alias}</td>
                                            <td className="px-3 py-2">{addr.sStreet}</td>
                                            <td className="px-3 py-2">
                                                {addr.sExtNumber}
                                                {addr.sIntNumber ? ` Int. ${addr.sIntNumber}` : ""}
                                            </td>
                                            <td className="px-3 py-2">{addr.sSettlement || geoLabels.settlements[String(addr.iIdSettlement)] || "-"}</td>
                                            <td className="px-3 py-2">{addr.sMunicipality || geoLabels.municipalities[String(addr.iIdMunicipality)] || "-"}</td>
                                            <td className="px-3 py-2">{addr.sState || geoLabels.states[String(addr.iIdState)] || "-"}</td>
                                            <td className="px-3 py-2">{addr.sDeliveryBlock || "-"}</td>
                                            <td className="px-3 py-2">{addr.sPostalCode}</td>
                                            <td className="px-3 py-2">
                                                {addr.bDefault ? (
                                                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                                        Sí
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-500">No</span>
                                                )}
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <span
                                                    className={
                                                        "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium " +
                                                        (!isInactive
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : "bg-red-100 text-red-700")
                                                    }
                                                >
                                                    {!isInactive ? "Activo" : "Inactivo"}
                                                </span>
                                            </td>
                                            <td className="px-3 py-2 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(addr)}
                                                        className="cursor-pointer inline-flex items-center justify-center rounded-full border border-slate-200 p-1.5 text-blue-600 hover:bg-slate-100"
                                                    >
                                                        <FiEdit2 className="text-sm" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => canDelete && handleDelete(addr.id)}
                                                        disabled={!canDelete}
                                                        className="cursor-pointer inline-flex items-center justify-center rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                                                    >
                                                        <FiTrash2 className="text-sm" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            className="cursor-pointer rounded-lg bg-(--primary-an) px-4 py-1.5 text-xs font-semibold text-white hover:brightness-110"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            </Form>
        </div>
    );
};

export default function AddressCustomerModal({
    isOpen,
    onClose,
    customer,
}: AddressCustomerModalProps) {
    const user = useAuthStore((state) => state.user);
    const [addresses, setAddresses] = useState<AddressWithDelete[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [ShipViaCode, setShipViaList] = useState<GeneralListItem[]>([]);
    const [addressTypes, setAddressTypes] = useState<GeneralListItem[]>([]);
    const [states, setStates] = useState<GeneralListItem[]>([]);
    const [municipality, setMunicipality] = useState<GeneralListItem[]>([]);
    const [settlements, setSettlements] = useState<GeneralListItem[]>([]);
    const [geoLabels, setGeoLabels] = useState<{ states: Record<string, string>; municipalities: Record<string, string>; settlements: Record<string, string> }>({
        states: {},
        municipalities: {},
        settlements: {},
    });

    useLockBodyScroll(isOpen);

    useEffect(() => {
        if (isOpen) {
            loadAddressFilters();
            if (customer?.iIdCustomer) {
                loadCustomerAddresses(customer.iIdCustomer);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, customer?.iIdCustomer]);

    const mergeGeoLabels = ({ states = [], municipalities = [], settlements = [] }: {
        states?: GeneralListItem[];
        municipalities?: GeneralListItem[];
        settlements?: GeneralListItem[];
    }) => {
        setGeoLabels((prev) => ({
            states: { ...prev.states, ...Object.fromEntries(states.map((s) => [String(s.value), s.label])) },
            municipalities: { ...prev.municipalities, ...Object.fromEntries(municipalities.map((m) => [String(m.value), m.label])) },
            settlements: { ...prev.settlements, ...Object.fromEntries(settlements.map((c) => [String(c.value), c.label])) },
        }));
    };

    const loadCustomerAddresses = async (iIdCustomer: number) => {
        try {
            const data = await getCustomerAddresses(iIdCustomer);
            const mappedAddresses: AddressWithDelete[] = data.map((addr) => ({
                id: addr.iIdCustomerAddress,
                custNum: addr.custNum,
                alias: addr.sAddressType || "Dirección",
                iIdAddressType: addr.iIdAddressType,
                iIdDeliveryBlock: addr.iIdDeliveryBlock,
                sDeliveryBlock: addr.sDeliveryBlock || undefined,
                sStreet: addr.sStreet,
                sExtNumber: addr.sExtNumber,
                sIntNumber: addr.sIntNumber || undefined,
                iIdSettlement: addr.iIdSettlement,
                sSettlement: addr.sSettlement || undefined,
                iIdMunicipality: addr.iIdMunicipality,
                sMunicipality: addr.sMunicipality || undefined,
                iIdState: addr.iIdState,
                sState: addr.sState || undefined,
                sPostalCode: addr.sPostalCode,
                ShipViaCode: addr.shipViaCode || undefined,
                fLat: addr.fLat || undefined,
                fLon: addr.fLon || undefined,
                bDefault: addr.bDefault,
                bActive: addr.bActive ?? true,
            }));
            
            setAddresses(mappedAddresses);

            const postalCodes = Array.from(new Set(data.map((addr) => addr.sPostalCode).filter(Boolean))) as string[];
            await fetchGeoLabelsForPostalCodes(postalCodes);
        } catch (error) {
            console.error('Error loading customer addresses:', error);
        }
    };

    const loadAddressFilters = async () => {
        try {
            const [shipViaData, addressTypeData] = await Promise.all([
                generalListEpicor({ sGeneralList: GENERAL_LISTS.SHIP_VIA_LIST }),
                generalListCustomer({ sGeneralList: GENERAL_LISTS.ADDRESS_TYPE_LIST }),
            ]);

            setShipViaList(shipViaData.map((opt) => ({ ...opt, value: String(opt.value) })));
            setAddressTypes(addressTypeData.map((opt) => ({ ...opt, value: String(opt.value) })));
        } catch (error) {
            console.error('Error loading address filters:', error);
        }
    };

    const fetchGeoLabelsForPostalCodes = async (postalCodes: string[]) => {
        if (postalCodes.length === 0) return;
        try {
            const requests = postalCodes.map((cp) =>
                Promise.all([
                    generalListGeography({ sGeneralList: GENERAL_LISTS.STATE_BY_POSTAL_CODE_PC_LIST, id: Number(cp) }),
                    generalListGeography({ sGeneralList: GENERAL_LISTS.MUNICIPALITY_BY_POSTAL_CODE_PC_LIST, id: Number(cp) }),
                    generalListGeography({ sGeneralList: GENERAL_LISTS.SETTLEMENTS_BY_POSTAL_CODE_PC_LIST, id: Number(cp) }),
                ]).then(([st, mun, set]) => ({ states: st, municipalities: mun, settlements: set }))
            );

            const results = await Promise.all(requests);
            results.forEach((r) => mergeGeoLabels({
                states: r.states.map((opt) => ({ ...opt, value: String(opt.value) })),
                municipalities: r.municipalities.map((opt) => ({ ...opt, value: String(opt.value) })),
                settlements: r.settlements.map((opt) => ({ ...opt, value: String(opt.value) })),
            }));
        } catch (error) {
            console.error('Error fetching geo labels for postal codes:', error);
        }
    };

    const onChangeZipCode = async (postalCode: string): Promise<{ states: GeneralListItem[], municipality: GeneralListItem[], settlements: GeneralListItem[] } | void> => {
        if (!postalCode || isNaN(Number(postalCode)) || postalCode.length !== 5) {
            setStates([]);
            setMunicipality([]);
            setSettlements([]);
            return;
        }

        try {
            const [statesData, municipalityData, settlementsData] = await Promise.all([
                generalListGeography({
                    sGeneralList: GENERAL_LISTS.STATE_BY_POSTAL_CODE_PC_LIST,
                    id: Number(postalCode),
                }),
                generalListGeography({
                    sGeneralList: GENERAL_LISTS.MUNICIPALITY_BY_POSTAL_CODE_PC_LIST,
                    id: Number(postalCode),
                }),
                generalListGeography({
                    sGeneralList: GENERAL_LISTS.SETTLEMENTS_BY_POSTAL_CODE_PC_LIST,
                    id: Number(postalCode),
                }),
            ]);

            const statesMapped = statesData.map((opt) => ({ ...opt, value: String(opt.value) }));
            const municipalityMapped = municipalityData.map((opt) => ({ ...opt, value: String(opt.value) }));
            const settlementsMapped = settlementsData.map((opt) => ({ ...opt, value: String(opt.value) }));

            setStates(statesMapped);
            setMunicipality(municipalityMapped);
            setSettlements(settlementsMapped);
            mergeGeoLabels({ states: statesMapped, municipalities: municipalityMapped, settlements: settlementsMapped });
            
            return { states: statesMapped, municipality: municipalityMapped, settlements: settlementsMapped };
        } catch (error) {
            console.error('Error changing zip code:', error);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal
            title="Direcciones del cliente"
            isOpen={isOpen}
            size="3xl"
        >
            <div className="space-y-2">
                {customer && (
                    <p className="text-xs text-slate-500">
                        Cliente:{" "}
                        <span className="font-medium">{customer.sCustomer}</span>
                    </p>
                )}
            </div>

            <Formik
                initialValues={initialValues}
                validationSchema={addressFormSchema}
                validateOnChange={false}
                validateOnBlur={false}
                onSubmit={async (values, { resetForm }) => {
                    const isEditing = editingId !== null;
                    const actionLabel = isEditing ? "actualizando" : "creando";
                    const actionLabelCapital = isEditing ? "Actualizar" : "Crear";

                    if (isEditing) {
                        const original = addresses.find((a) => a.id === editingId);
                        if (original) {
                            const current = {
                                alias: normalizeString(values.alias) ?? "",
                                iIdAddressType: Number(values.iIdAddressType) || 0,
                                sStreet: normalizeString(values.sStreet) ?? "",
                                sExtNumber: normalizeString(values.sExtNumber) ?? "",
                                sIntNumber: normalizeOptional(values.sIntNumber),
                                iIdSettlement: Number(values.iIdSettlement) || 0,
                                iIdMunicipality: Number(values.iIdMunicipality) || 0,
                                iIdState: Number(values.iIdState) || 0,
                                sPostalCode: normalizeString(values.sPostalCode) ?? "",
                                ShipViaCode: normalizeOptional(values.ShipViaCode),
                                fLat: values.fLat ? Number(values.fLat) : undefined,
                                fLon: values.fLon ? Number(values.fLon) : undefined,
                                bDefault: !!values.bDefault,
                                active: values.active,
                            };
                            const same =
                                (original.alias ?? "") === current.alias &&
                                Number(original.iIdAddressType || 0) === current.iIdAddressType &&
                                (original.sStreet ?? "") === current.sStreet &&
                                (original.sExtNumber ?? "") === current.sExtNumber &&
                                (original.sIntNumber ?? undefined) === current.sIntNumber &&
                                Number(original.iIdSettlement || 0) === current.iIdSettlement &&
                                Number(original.iIdMunicipality || 0) === current.iIdMunicipality &&
                                Number(original.iIdState || 0) === current.iIdState &&
                                (original.sPostalCode ?? "") === current.sPostalCode &&
                                (original.ShipViaCode ?? undefined) === current.ShipViaCode &&
                                (original.fLat ?? undefined) === current.fLat &&
                                (original.fLon ?? undefined) === current.fLon &&
                                !!original.bDefault === current.bDefault &&
                                (original.bActive !== false ? "true" : "false") === current.active;
                            if (same) {
                                return; 
                            }
                        }
                    }

                    Swal.fire({
                        title: `${actionLabelCapital} dirección...`,
                        text: `Por favor espera mientras se ${actionLabel} la dirección.`,
                        allowOutsideClick: false,
                        allowEscapeKey: false,
                        showConfirmButton: false,
                        didOpen: () => {
                            Swal.showLoading();
                        },
                    });

                    try {
                        if (isEditing) {
                            const addressTypeLabel = addressTypes.find((opt) => String(opt.value) === String(values.iIdAddressType))?.label || "Dirección";
                            
                            let next = addresses.map((addr) =>
                                addr.id === editingId
                                    ? {
                                        ...addr,
                                        alias: addressTypeLabel,
                                        iIdAddressType: Number(values.iIdAddressType) || 0,
                                        sStreet: normalizeString(values.sStreet) as string,
                                        sExtNumber: normalizeString(values.sExtNumber) as string,
                                        sIntNumber: normalizeOptional(values.sIntNumber),
                                        iIdSettlement: Number(values.iIdSettlement) || 0,
                                        iIdMunicipality: Number(values.iIdMunicipality) || 0,
                                        iIdState: Number(values.iIdState) || 0,
                                        sPostalCode: normalizeString(values.sPostalCode) as string,
                                        ShipViaCode: normalizeOptional(values.ShipViaCode),
                                        fLat: values.fLat ? Number(values.fLat) : undefined,
                                        fLon: values.fLon ? Number(values.fLon) : undefined,
                                        bDefault: !!values.bDefault,
                                        bActive: values.active === "true",
                                        bDelete: values.active === "false",
                                    }
                                    : addr
                            );

                            if (values.bDefault) {
                                next = next.map((a) => ({
                                    ...a,
                                    bDefault: a.id === editingId,
                                }));
                            }

                            const hasDefault = next.some((a) => a.bDefault);
                            if (!hasDefault) {
                                next = next.map((a) => ({
                                    ...a,
                                    bDefault: a.id === editingId,
                                }));
                            }

                            const payload = buildSyncPayload(next, customer, addressTypes, geoLabels, user?.iIdUser);
                            await postCustomerAddresses(payload);

                            if (customer?.iIdCustomer) {
                                await loadCustomerAddresses(customer.iIdCustomer);
                            } else {
                                setAddresses(next);
                            }

                            Swal.close();
                            await Swal.fire({
                                icon: "success",
                                title: "Dirección actualizada",
                                text: "Los cambios se guardaron correctamente.",
                                confirmButtonText: "OK",
                            });
                        } else {
                            const addressTypeLabel = addressTypes.find((opt) => String(opt.value) === String(values.iIdAddressType))?.label || "Dirección";
                            
                            const newAddress: Address = {
                                id: Date.now(),
                                alias: addressTypeLabel,
                                iIdAddressType: Number(values.iIdAddressType) || 0,
                                sStreet: normalizeString(values.sStreet) as string,
                                sExtNumber: normalizeString(values.sExtNumber) as string,
                                sIntNumber: normalizeOptional(values.sIntNumber),
                                iIdSettlement: Number(values.iIdSettlement) || 0,
                                iIdMunicipality: Number(values.iIdMunicipality) || 0,
                                iIdState: Number(values.iIdState) || 0,
                                sPostalCode: normalizeString(values.sPostalCode) as string,
                                ShipViaCode: normalizeOptional(values.ShipViaCode),
                                fLat: values.fLat ? Number(values.fLat) : undefined,
                                fLon: values.fLon ? Number(values.fLon) : undefined,
                                bDefault: !!values.bDefault,
                                bActive: true,
                            };
                            let next = [...addresses];
                            if (newAddress.bDefault || addresses.length === 0) {
                                next = next.map((a) => ({ ...a, bDefault: false }));
                                newAddress.bDefault = true;
                            }
                            next.push(newAddress);

                            const payload = buildSyncPayload(next, customer, addressTypes, geoLabels, user?.iIdUser);
                            await postCustomerAddresses(payload);

                            if (customer?.iIdCustomer) {
                                await loadCustomerAddresses(customer.iIdCustomer);
                            } else {
                                setAddresses(next);
                            }

                            Swal.close();
                            await Swal.fire({
                                icon: "success",
                                title: "Dirección creada",
                                text: "La dirección se creó correctamente.",
                                confirmButtonText: "OK",
                            });
                        }
                    } catch (error) {
                        const errorMessage = extractApiErrorMessage(error, "Error desconocido al guardar la dirección");
                        Swal.close();
                        await Swal.fire({
                            icon: "error",
                            title: "Error al guardar dirección",
                            text: errorMessage,
                            confirmButtonText: "OK",
                        });
                    }

                    setEditingId(null);
                    resetForm({ values: initialValues, errors: {}, touched: {} });
                }}
            >
                <AddressFormContent
                    onChangeZipCode={onChangeZipCode}
                    addresses={addresses}
                    setAddresses={setAddresses}
                    editingId={editingId}
                    setEditingId={setEditingId}
                    onClose={onClose}
                    addressTypes={addressTypes}
                    settlements={settlements}
                    municipality={municipality}
                    states={states}
                    ShipViaCode={ShipViaCode}
                    geoLabels={geoLabels}
                    customer={customer}
                    user={user}
                />
            </Formik>
        </Modal>
    );
}

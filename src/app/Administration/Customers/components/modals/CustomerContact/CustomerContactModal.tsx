import { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import type { Customer } from "../../../@types/customer.types";
import type { GeneralListItem } from "../../../@types/general-list.types";
import {
    type Contact,
    initialContactValues,
} from "../../../@types/customer.contact.types";
import { Modal } from "@/components/ui/Modal";
import { FormikTextInput } from "@/components/form/TextInput";
import { FormikSelectInput } from "@/components/form/Select";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { getCustomerContacts, postCustomerContacts } from "../../../services/customer";
import { generalListCustomer } from "../../../services/general-list.service";
import { GENERAL_LISTS } from "../../../constants";
import { useAuthStore } from "@/stores/auth.store";
import { formatPhone } from "../../../utils";
import { showConfirm } from "@/utils/alerts";
import type { CustomerContactUpsertRequest } from "../../../@types/customer.types";
import { contactFormSchema } from "../CustomerFormSchemas";
import { showSuccess, showError } from "@/utils/alerts";
import { extractApiErrorMessage } from "../../../utils";

export type { Contact };

interface ContactCustomerModalProps {
    isOpen: boolean;
    onClose: () => void;
    customer?: Customer | null;
}

const initialValues = initialContactValues;

const normalizeString = (val: unknown): string =>
    typeof val === "string" ? val.replace(/\s+/g, " ").trim() : "";

const normalizeOptional = (val: unknown): string | undefined => {
    if (typeof val !== "string") return undefined;
    const cleaned = val.replace(/\s+/g, " ").trim();
    return cleaned === "" ? undefined : cleaned;
};

export default function ContactCustomerModal({
    isOpen,
    onClose,
    customer,
}: ContactCustomerModalProps) {
    const user = useAuthStore((state) => state.user);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [contactTypes, setContactTypes] = useState<GeneralListItem[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    const persistContacts = async (nextContacts: Contact[], resetFormCb?: () => void) => {
        if (!customer?.iCustNum || !customer?.iIdCustomer) {
            return;
        }

        setIsSaving(true);
        try {

            const payload: CustomerContactUpsertRequest = {
                custNum: customer.iCustNum,
                contact: nextContacts.map((c) => {
                    const isDelete = c.bDelete ?? false;
                    const normalizedName = normalizeOptional(c.sContactName) ?? "";
                    const normalizedPhone = c.sCellPhone ? c.sCellPhone.replace(/\s/g, "") : "";
                    const normalizedEmail = normalizeOptional(c.sEmail) ?? "";
                    return {
                        iIdContact: typeof c.id === "number" && c.id < 1000000 ? c.id : 0,
                        sContactName: isDelete ? "" : normalizedName,
                        sCellPhone: isDelete ? "" : normalizedPhone,
                        sPhoneNumber: "",
                        sExtension: "",
                        sEmail: isDelete ? "" : normalizedEmail,
                        iIdContactType: isDelete ? 0 : c.iIdContactType ?? 0,
                        bActive: isDelete ? false : !!c.active,
                        iIdCustomer: isDelete ? 0 : c.iIdCustomer ?? customer.iIdCustomer ?? 0,
                        bDelete: !!isDelete,
                        iIdUser: c.iIdUser ?? user?.iIdUser ?? 0,
                    };
                }),
            };

            await postCustomerContacts(payload);
            if (customer.iIdCustomer) {
                await loadCustomerContactsData(customer.iIdCustomer);
            }
            setEditingId(null);
            if (resetFormCb) {
                resetFormCb();
            }

            await showSuccess(
                "Contacto guardado",
                "El contacto se ha guardado correctamente."
            );
        } catch (error: unknown) {
            const errorMessage = extractApiErrorMessage(error, "Error desconocido al guardar el contacto");
            await showError("Error al guardar contacto", errorMessage);
        } finally {
            setIsSaving(false);
        }
    };

    useLockBodyScroll(isOpen);

    const preventPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
    };

    const handlePhoneChange = (field: "sCellPhone" | "sCellPhoneConfirm", raw: string, setFieldValue: (field: string, value: string) => void) => {
        const formatted = formatPhone(raw);
        setFieldValue(field, formatted);
    };

    useEffect(() => {
        if (isOpen) {
            loadContactTypes();
            if (customer?.iIdCustomer) {
                loadCustomerContactsData(customer.iIdCustomer);
            }
        }
    }, [isOpen, customer?.iIdCustomer]);

    const loadCustomerContactsData = async (iIdCustomer: number) => {
        try {
            const data = await getCustomerContacts(iIdCustomer);
            const mappedContacts: Contact[] = data.map((contact) => ({
                id: contact.iIdContact,
                custNum: contact.custNum,
                iIdCustomer: contact.iIdCustomer,
                sContactName: normalizeOptional(contact.sContactName) ?? "",
                sCellPhone: contact.sCellPhone ? contact.sCellPhone.replace(/\s/g, "") : "",
                sEmail: normalizeOptional(contact.sEmail) ?? "",
                iIdContactType: contact.iIdContactType,
                sContactType: contact.sContactType,
                active: contact.bActive,
            }));
            setContacts(mappedContacts);
        } catch {
            // Error
        }
    };

    const loadContactTypes = async () => {
        try {
            const list = await generalListCustomer({ sGeneralList: GENERAL_LISTS.CONTACT_TYPE_LIST });
            setContactTypes(list.map((opt) => ({ ...opt, value: String(opt.value) })));
        } catch {
            // Error
        }
    };

    const getContactTypeLabel = (id: number | string) => {
        return contactTypes.find((opt) => String(opt.value) === String(id))?.label || "Sin especificar";
    };

    if (!isOpen) return null;

    return (
        <Modal
            title="Contactos del cliente"
            isOpen={isOpen}
            size="3xl"
        >
            {customer && (
                <p className="text-xs text-slate-500">
                    Cliente: <span className="font-medium">{customer.sCustomer}</span>
                </p>
            )}

            <Formik
                initialValues={initialValues}
                validationSchema={contactFormSchema}
                validateOnChange={false}
                validateOnBlur={false}
                onSubmit={async (values, { resetForm }) => {
                    if (!values.sEmail && !values.sCellPhone) return;

                    const normalizedName = normalizeString(values.sContactName);
                    const normalizedEmail = normalizeOptional(values.sEmail) ?? "";
                    const normalizedPhone = values.sCellPhone.replace(/\s/g, "");

                    const activeBool = values.active === "true";
                    const contactTypeId = Number(values.iIdContactType) || 0;

                    let updatedContacts: Contact[] = [];

                    if (editingId !== null) {
                        const original = contacts.find((c) => c.id === editingId);
                        if (original) {
                            const same =
                                normalizeString(original.sContactName) === normalizedName &&
                                (original.sCellPhone ?? "") === normalizedPhone &&
                                normalizeOptional(original.sEmail) === normalizeOptional(values.sEmail) &&
                                Number(original.iIdContactType ?? 0) === contactTypeId &&
                                !!original.active === activeBool;
                            if (same) {
                                return; 
                            }
                        }

                        updatedContacts = contacts.map((c) =>
                            c.id === editingId
                                ? {
                                    ...c,
                                    sContactName: normalizedName,
                                    sCellPhone: normalizedPhone,
                                    sEmail: normalizedEmail,
                                    iIdContactType: contactTypeId,
                                    sContactType: getContactTypeLabel(contactTypeId),
                                    active: activeBool,
                                }
                                : c
                        );
                    } else {
                        const newContact: Contact = {
                            id: Date.now(),
                            iIdCustomer: customer?.iIdCustomer ?? 0,
                            sContactName: normalizedName,
                            sCellPhone: normalizedPhone,
                            sEmail: normalizedEmail,
                            iIdContactType: contactTypeId,
                            sContactType: getContactTypeLabel(contactTypeId),
                            active: activeBool,
                        };
                        updatedContacts = [...contacts, newContact];
                    }

                    await persistContacts(updatedContacts, () => {
                        resetForm({ values: initialValues, errors: {}, touched: {} });
                    });
                }}
            >
                {({ resetForm, setFieldValue, values }) => {
                    const isEditing = editingId !== null;
                    const editingContact = isEditing ? contacts.find((c) => c.id === editingId) : undefined;
                    const normalizedFormName = normalizeString(values.sContactName);
                    const normalizedFormPhone = values.sCellPhone?.replace(/\s/g, "") ?? "";

                    const hasChanges = (() => {
                        if (!isEditing || !editingContact) return true;
                        const same =
                            normalizeString(editingContact.sContactName) === normalizedFormName &&
                            (editingContact.sCellPhone ?? "") === normalizedFormPhone &&
                            normalizeOptional(editingContact.sEmail) === normalizeOptional(values.sEmail) &&
                            Number(editingContact.iIdContactType ?? 0) === (Number(values.iIdContactType) || 0) &&
                            !!editingContact.active === (values.active === "true");
                        return !same;
                    })();

                    const usedTypeIds = new Set(contacts.map((c) => String(c.iIdContactType ?? "")));
                    const currentEditingType = editingId !== null
                        ? contacts.find((c) => c.id === editingId)?.iIdContactType
                        : undefined;
                    const availableContactTypes = contactTypes.filter((opt) => {
                        const val = String(opt.value);
                        if (editingId !== null && val === String(currentEditingType ?? "")) return true;
                        return !usedTypeIds.has(val);
                    });

                    const handleEdit = (contact: Contact) => {
                        setEditingId(contact.id);
                        const formValues = {
                            sContactName: normalizeString(contact.sContactName),
                            sCellPhone: formatPhone(contact.sCellPhone ?? ""),
                            sCellPhoneConfirm: formatPhone(contact.sCellPhone ?? ""),
                            sEmail: normalizeOptional(contact.sEmail) ?? "",
                            sEmailConfirm: normalizeOptional(contact.sEmail) ?? "",
                            iIdContactType: String(contact.iIdContactType ?? ""),
                            active: contact.active ? "true" as const : "false" as const,
                        };
                        resetForm({ values: formValues, errors: {}, touched: {} });
                    };

                    const handleDelete = async (id: number) => {
                        const result = await showConfirm(
                            "¿Eliminar contacto?",
                            "El contacto se marcará como inactivo y será eliminado al guardar los cambios."
                        );

                        if (result.isConfirmed) {
                            const updated = contacts.map((c) =>
                                c.id === id
                                    ? {
                                        ...c,
                                        sContactName: "",
                                        sCellPhone: "",
                                        sPhoneNumber: "",
                                        sExtension: "",
                                        sEmail: "",
                                        iIdContactType: 0,
                                        sContactType: "",
                                        active: false,
                                        bDelete: true,
                                    }
                                    : c
                            );
                            setContacts(updated);
                            if (editingId === id) {
                                setEditingId(null);
                                resetForm({ values: initialValues, errors: {}, touched: {} });
                            }
                            await persistContacts(updated);
                        }
                    };

                    const handleCloseModal = () => {
                        const hasContact = contacts.some((c) => c.active || c.bDelete);

                        if (!hasContact) {
                            return;
                        }

                        setEditingId(null);
                        resetForm({ values: initialValues, errors: {}, touched: {} });
                        onClose();
                    };

                    return (
                        <Form className="mt-4">
                            <div className="max-h-[70vh] overflow-y-auto flex flex-col gap-4 pr-1 py-5">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 p-5 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">

                                    <FormikTextInput
                                        name="sContactName"
                                        label="Nombre"
                                        placeholder="Nombre del contacto"
                                        size="full"
                                    />

                                    <FormikSelectInput
                                        name="iIdContactType"
                                        label="Tipo de contacto"
                                        placeholder="Selecciona el tipo"
                                        options={availableContactTypes}
                                        opcionNull={true}
                                        size="full"
                                    />

                                    {/* FILA 1: Correo y Confirmación */}
                                    <FormikTextInput
                                        name="sEmail"
                                        label="Correo electrónico"
                                        placeholder="correo@ejemplo.com"
                                        size="full"
                                        onPaste={preventPaste}
                                    />
                                    <FormikTextInput
                                        name="sEmailConfirm"
                                        label="Confirmar correo electrónico"
                                        placeholder="Repite el correo electrónico"
                                        size="full"
                                        onPaste={preventPaste}
                                    />

                                    {/* FILA 2: Celular y Confirmación */}
                                    <FormikTextInput
                                        name="sCellPhone"
                                        label="Celular"
                                        placeholder="Ej. 811 234 5678"
                                        type="tel"
                                        inputMode="numeric"
                                        pattern="[0-9 ]{0,12}"
                                        maxLength={12}
                                        size="full"
                                        onChange={(e) => handlePhoneChange("sCellPhone", e.target.value, setFieldValue)}
                                        onPaste={preventPaste}
                                    />
                                    <FormikTextInput
                                        name="sCellPhoneConfirm"
                                        label="Confirmar celular"
                                        placeholder="Repite el celular"
                                        type="tel"
                                        inputMode="numeric"
                                        pattern="[0-9 ]{0,12}"
                                        maxLength={12}
                                        size="full"
                                        onChange={(e) => handlePhoneChange("sCellPhoneConfirm", e.target.value, setFieldValue)}
                                        onPaste={preventPaste}
                                    />

                                    {/* FILA 3: Tipo y Estado */}
                                    {editingId !== null && contacts.find((c) => c.id === editingId)?.active === false ? (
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
                                    ) : (
                                        <input type="hidden" name="active" value={values.active} />
                                    )}

                                    <div className="col-span-1 flex justify-end gap-2 md:col-span-2">
                                        {editingId !== null && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingId(null);
                                                    resetForm({ values: initialValues, errors: {}, touched: {} });
                                                }}
                                                className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition"
                                            >
                                                Cancelar
                                            </button>
                                        )}
                                        <button
                                            type="submit"
                                            disabled={isSaving || (editingId !== null && !hasChanges)}
                                            className="cursor-pointer rounded-lg bg-(--primary-an) px-6 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                        >
                                            {isSaving ? "Guardando..." : editingId ? "Guardar cambios" : "Agregar contacto"}
                                        </button>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <h3 className="mb-2 text-sm font-semibold text-slate-700">
                                        Contactos registrados
                                    </h3>

                                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                                        <table className="min-w-full border-collapse text-xs">
                                            <thead className="bg-[hsl(var(--background-hsl))] text-left text-[11px] uppercase tracking-wide text-(--quinary)">
                                                <tr>
                                                    <th className="px-3 py-2">Nombre</th>
                                                    <th className="px-3 py-2">Celular</th>
                                                    <th className="px-3 py-2">Correo</th>
                                                    <th className="px-3 py-2">Tipo</th>
                                                    <th className="px-3 py-2 text-center">Estado</th>
                                                    <th className="px-3 py-2 text-center">Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {contacts.length === 0 && (
                                                    <tr>
                                                        <td
                                                            className="px-3 py-3 text-center text-[11px] text-slate-500"
                                                            colSpan={5}
                                                        >
                                                            No hay contactos registrados.
                                                        </td>
                                                    </tr>
                                                )}

                                                {contacts.map((c) => (
                                                    <tr
                                                        key={c.id}
                                                        className="border-t border-slate-100 hover:bg-slate-50"
                                                    >
                                                        <td className="px-3 py-2">{c.sContactName || "-"}</td>
                                                        <td className="px-3 py-2">{formatPhone(c.sCellPhone || "")}</td>
                                                        <td className="px-3 py-2">{c.sEmail}</td>
                                                        <td className="px-3 py-2">{c.sContactType || "Sin especificar"}</td>
                                                        <td className="px-3 py-2 text-center">
                                                            <span
                                                                className={
                                                                    "inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium " +
                                                                    (c.active
                                                                        ? "bg-emerald-100 text-emerald-700"
                                                                        : "bg-red-100 text-red-700")
                                                                }
                                                            >
                                                                {c.active ? "Activo" : "Inactivo"}
                                                            </span>
                                                        </td>
                                                        <td className="px-3 py-2 text-center">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleEdit(c)}
                                                                    className="cursor-pointer inline-flex items-center justify-center rounded-full border border-slate-200 p-1.5 text-blue-600 hover:bg-slate-100"
                                                                >
                                                                    <FiEdit2 className="text-sm" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDelete(c.id)}
                                                                    disabled={c.bDelete || !c.active || (c.active && contacts.filter((contact) => contact.active).length <= 1)}
                                                                    className="cursor-pointer inline-flex items-center justify-center rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                                                                >
                                                                    <FiTrash2 className="text-sm" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="mt-6 flex justify-end">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="cursor-pointer rounded-lg bg-(--primary-an) px-5 py-2 text-sm font-semibold text-white hover:brightness-110"
                                    >
                                        Cerrar
                                    </button>
                                </div>
                            </div>
                        </Form>
                    );
                }}
            </Formik>
        </Modal>
    );
}

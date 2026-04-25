import { type ReactNode, useCallback, useEffect, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { Customer } from "../../@types/customer.types";
import type { Address } from "./CustomerAddress/CustomerAddressModal";
import type { Contact } from "./CustomerContact/CustomerContactModal";
import type { CustomerPriceList } from "../../@types/customer.types";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { getCustomerAddresses, getCustomerContacts, getCustomerForEdit, getCustomerPriceLists } from "../../services/customer";
import { formatPhone } from "../../utils";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    customer: Customer | null;
}

const formatDiscountValue = (val: unknown): string | undefined => {
    if (val === null || val === undefined) return undefined;
    return String(val);
};

export const ViewCustomerModal = ({ isOpen, onClose, customer }: Props) => {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [priceLists, setPriceLists] = useState<CustomerPriceList[]>([]);
    const [customerTypeLabel, setCustomerTypeLabel] = useState<string | undefined>(customer?.sCustomerType);
    const [groupDescLabel, setGroupDescLabel] = useState<string | undefined>(customer?.sGroupCode);
    const [glControlDescLabel, setGlControlDescLabel] = useState<string | undefined>(customer?.generalControl);
    const [taxRegimenLabel, setTaxRegimenLabel] = useState<string | undefined>(customer?.sTaxRegimen);
    const [personTypeLabel, setPersonTypeLabel] = useState<string | undefined>(customer?.sPersonType);
    const [creditLimit, setCreditLimit] = useState<number | undefined>(customer?.creditLimit);
    const [discountValue, setDiscountValue] = useState<string | undefined>(formatDiscountValue(customer?.discountPercent ?? customer?.discount));
    const [creditRetention, setCreditRetention] = useState<boolean>(!!customer?.creditRetention);
    const [amountsAndTerms, setAmountsAndTerms] = useState<boolean>(!!customer?.amountsAndTerms);
    const [bCreditFlag, setBCreditFlag] = useState<boolean>(!!customer?.bCredit);

    const hasCredit = (creditLimit ?? 0) > 0 || bCreditFlag;
    const creditLimitValue = creditLimit && creditLimit > 0
        ? creditLimit.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : undefined;

    useLockBodyScroll(isOpen);

    const loadViewData = useCallback(async (iIdCustomer: number) => {
        try {
            const [addressesData, contactsData, priceListsData, customerData] = await Promise.all([
                getCustomerAddresses(iIdCustomer).catch(() => []),
                getCustomerContacts(iIdCustomer).catch(() => []),
                getCustomerPriceLists(iIdCustomer).catch(() => []),
                getCustomerForEdit(iIdCustomer).catch(() => null),
            ]);

            const mappedAddresses: Address[] = addressesData.map((addr) => ({
                id: addr.iIdCustomerAddress,
                custNum: addr.custNum,
                alias: addr.sAddressType || "Dirección",
                iIdAddressType: addr.iIdAddressType,
                iIdDeliveryBlock: addr.iIdDeliveryBlock,
                sDeliveryBlock: addr.sDeliveryBlock,
                sStreet: addr.sStreet,
                sExtNumber: addr.sExtNumber,
                sIntNumber: addr.sIntNumber || undefined,
                iIdSettlement: addr.iIdSettlement,
                iIdMunicipality: addr.iIdMunicipality,
                iIdState: addr.iIdState,
                sPostalCode: addr.sPostalCode,
                ShipViaCode: addr.shipViaCode || undefined,
                fLat: addr.fLat || undefined,
                fLon: addr.fLon || undefined,
                bDefault: addr.bDefault,
                sSettlement: addr.sSettlement,
                sMunicipality: addr.sMunicipality,
                sState: addr.sState,
                bActive: addr.bActive,
            }));

            const mappedContacts: Contact[] = contactsData.map((contact) => ({
                id: contact.iIdContact,
                custNum: contact.custNum,
                sContactName: contact.sContactName,
                sCellPhone: contact.sCellPhone,
                sEmail: contact.sEmail,
                iIdContactType: contact.iIdContactType,
                sContactType: contact.sContactType,
                active: contact.bActive,
            }));

            setAddresses(mappedAddresses);
            setContacts(mappedContacts);
            setPriceLists(priceListsData);

            if (customerData && typeof customerData === "object") {
                const detail = customerData as {
                    sCustomerType?: string;
                    groupDesc?: string;
                    sGroupCode?: string;
                    glControlDescription?: string;
                    generalControl?: string;
                    sTaxRegimen?: string;
                    sPersonType?: string;
                    CreditLimit?: number;
                    creditLimit?: number;
                    discount?: string;
                    discountPercent?: string;
                    DiscountPercent?: string;
                    creditRetention?: boolean;
                    CreditHold?: boolean;
                    creditHold?: boolean;
                    amountsAndTerms?: boolean;
                    CheckBox04?: boolean;
                    checkBox04?: boolean;
                    bCredit?: boolean;
                };
                setCustomerTypeLabel(detail.sCustomerType ?? customer?.sCustomerType);
                setGroupDescLabel(detail.groupDesc ?? detail.sGroupCode ?? customer?.sGroupCode);
                setGlControlDescLabel(detail.glControlDescription ?? detail.generalControl ?? customer?.generalControl);
                setTaxRegimenLabel(detail.sTaxRegimen ?? customer?.sTaxRegimen);
                setPersonTypeLabel(detail.sPersonType ?? customer?.sPersonType);

                const parsedCreditLimit = Number(detail.CreditLimit ?? detail.creditLimit ?? customer?.creditLimit ?? 0);
                setCreditLimit(Number.isFinite(parsedCreditLimit) ? parsedCreditLimit : undefined);
                setDiscountValue(
                    formatDiscountValue(
                        detail.discount ??
                        detail.discountPercent ??
                        detail.DiscountPercent ??
                        customer?.discountPercent ??
                        customer?.discount
                    )
                );
                setCreditRetention(Boolean(detail.creditRetention ?? detail.CreditHold ?? detail.creditHold ?? customer?.creditRetention));
                setAmountsAndTerms(Boolean(detail.amountsAndTerms ?? detail.CheckBox04 ?? detail.checkBox04 ?? customer?.amountsAndTerms));
                setBCreditFlag(Boolean(detail.bCredit ?? customer?.bCredit ?? ((Number.isFinite(parsedCreditLimit) ? parsedCreditLimit : 0) > 0)));
            }
        } catch {
            // Error
        }
    }, [
        customer?.generalControl,
        customer?.sCustomerType,
        customer?.sGroupCode,
        customer?.sPersonType,
        customer?.sTaxRegimen,
        customer?.creditLimit,
        customer?.discount,
        customer?.discountPercent,
        customer?.creditRetention,
        customer?.amountsAndTerms,
        customer?.bCredit,
    ]);

    useEffect(() => {
        if (isOpen && customer?.iIdCustomer) {
            setCustomerTypeLabel(customer.sCustomerType);
            setGroupDescLabel(customer.sGroupCode);
            setGlControlDescLabel(customer.generalControl);
            setTaxRegimenLabel(customer.sTaxRegimen);
            setPersonTypeLabel(customer.sPersonType);
            setCreditLimit(customer.creditLimit);
            setDiscountValue(formatDiscountValue(customer.discountPercent ?? customer.discount));
            setCreditRetention(!!customer.creditRetention);
            setAmountsAndTerms(!!customer.amountsAndTerms);
            setBCreditFlag(!!customer.bCredit);
            loadViewData(customer.iIdCustomer);
        }
    }, [
        isOpen,
        customer?.iIdCustomer,
        customer?.generalControl,
        customer?.sCustomerType,
        customer?.sGroupCode,
        customer?.sPersonType,
        customer?.sTaxRegimen,
        customer?.creditLimit,
        customer?.discount,
        customer?.discountPercent,
        customer?.creditRetention,
        customer?.amountsAndTerms,
        customer?.bCredit,
        loadViewData,
    ]);

    if (!isOpen || !customer) return null;

    return (
        <Modal
            isOpen={isOpen}
            title="Detalles del cliente"
            size="3xl"
        >
            <div className="max-h-[75vh] overflow-y-auto pr-2 space-y-8">
                {/* DATOS GENERALES */}
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-lg font-bold text-slate-800">
                        Información del cliente
                    </h3>
                    <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 lg:grid-cols-3">
                        <Info label="Cliente" value={customer.sCustomer} />
                        <Info label="Código" value={customer.sCustomerCode} />
                        <Info label="Tipo de cliente" value={customerTypeLabel ?? customer.sCustomerType} />
                        <Info label="Grupo" value={groupDescLabel ?? customer.sGroupCode} />
                        <Info label="General Control" value={glControlDescLabel ?? customer.generalControl} />
                        <Info label="RFC" value={customer.sRFC} />
                        <Info label="Régimen fiscal" value={taxRegimenLabel ?? customer.sTaxRegimen} />
                        <Info label="Tipo de persona" value={personTypeLabel ?? customer.sPersonType} />
                        <Info
                            label="Crédito"
                            value={hasCredit ? "Con crédito" : "Sin crédito"}
                        />
                        <Info
                            label="Estado"
                            value={customer.bActive ? "Activo" : "Inactivo"}
                        />
                    </div>

                </section>

                {/* CRÉDITO*/}
                <section className="p-4 rounded-2xl bg-[hsl(var(--primary-an-hsl)/0.12)] shadow-md shadow-slate-900/10">
                    <h3 className="mb-4 text-lg font-bold text-slate-800">
                        Crédito
                    </h3>
                    <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2 lg:grid-cols-3">
                        <Info 
                            label="Límite de crédito" 
                            value={creditLimitValue}
                        />
                        <Info label="Descuento" value={discountValue ?? customer.discountPercent ?? customer.discount} />
                        <Info 
                            label="Retención de crédito" 
                            value={creditRetention ? "Sí" : "No"}
                        />
                        <Info 
                            label="Montos y plazos" 
                            value={amountsAndTerms ? "Sí" : "No"}
                        />
                    </div>
                </section>

                {/* LISTAS DE PRECIOS */}
                <section>
                    <h3 className="mb-4 text-lg font-bold text-slate-800">
                        Listas de precios
                    </h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full border-collapse text-sm">
                            <thead className="bg-[hsl(var(--background-hsl))] text-[11px] uppercase text-(--quinary)">
                                <tr>
                                    <Th>Código</Th>
                                    <Th>Descripción</Th>
                                    <Th>Fecha inicio</Th>
                                    <Th>Fecha fin</Th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {priceLists.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="py-3 text-center text-xs text-slate-500">
                                            No hay listas de precios registradas.
                                        </td>
                                    </tr>
                                )}
                                {priceLists.map((pl) => (
                                    <tr key={pl.seqNum} className="border-t border-slate-100">
                                        <Td>{pl.listCode}</Td>
                                        <Td>{pl.listDescription}</Td>
                                        <Td>{pl.startDate ? new Date(pl.startDate).toLocaleDateString('es-MX') : "—"}</Td>
                                        <Td>{pl.endDate ? new Date(pl.endDate).toLocaleDateString('es-MX') : "—"}</Td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* DIRECCIONES */}
                <section>
                    <h3 className="mb-4 text-lg font-bold text-slate-800">
                        Direcciones vinculadas
                    </h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full border-collapse text-xs">
                            <thead className="bg-[hsl(var(--background-hsl))] text-[11px] uppercase text-(--quinary)">
                                <tr>
                                    <Th>Dirección</Th>
                                    <Th>Calle</Th>
                                    <Th>No.</Th>
                                    <Th>Colonia</Th>
                                    <Th>Municipio</Th>
                                    <Th>Estado</Th>
                                    <Th>Bloque</Th>
                                    <Th>C.P.</Th>
                                    <Th>Predet.</Th>
                                    <Th>ESTADO</Th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {addresses.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            className="py-3 text-center text-xs text-slate-500"
                                        >
                                            No hay direcciones registradas.
                                        </td>
                                    </tr>
                                )}

                                {addresses.map((a) => (
                                    <tr
                                        key={a.id}
                                        className="border-t border-slate-100"
                                    >
                                        <Td>{a.alias}</Td>
                                        <Td>{a.sStreet}</Td>
                                        <Td>
                                            {a.sExtNumber}
                                            {a.sIntNumber ? ` Int. ${a.sIntNumber}` : ""}
                                        </Td>
                                        <Td>{a.sSettlement ?? a.iIdSettlement}</Td>
                                        <Td>{a.sMunicipality ?? a.iIdMunicipality}</Td>
                                        <Td>{a.sState ?? a.iIdState}</Td>
                                        <Td>{a.sDeliveryBlock ?? "-"}</Td>
                                        <Td>{a.sPostalCode}</Td>
                                        <Td>{a.bDefault ? "Sí" : "No"}</Td>
                                        <Td>
                                            {a.bActive === false ? (
                                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                                                    Inactivo
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-medium text-green-700">
                                                    Activo
                                                </span>
                                            )}
                                        </Td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* CONTACTOS */}
                <section>
                    <h3 className="mb-4 text-lg font-bold text-slate-800">
                        Contactos vinculados
                    </h3>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-full border-collapse text-xs">
                            <thead className="bg-[hsl(var(--background-hsl))] text-[11px] uppercase text-(--quinary)">
                                <tr>
                                    <Th>Nombre</Th>
                                    <Th>Celular</Th>
                                    <Th>Correo</Th>
                                    <Th>Tipo</Th>
                                    <Th>Estado</Th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {contacts.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="py-3 text-center text-xs text-slate-500"
                                        >
                                            No hay contactos registrados.
                                        </td>
                                    </tr>
                                )}

                                {contacts.map((c) => (
                                    <tr
                                        key={c.id}
                                        className="border-t border-slate-100"
                                    >
                                        <Td>{c.sContactName || "-"}</Td>
                                        <Td>{formatPhone(c.sCellPhone || "")}</Td>
                                        <Td>{c.sEmail}</Td>
                                        <Td>{c.sContactType || "Sin especificar"}</Td>
                                        <Td>
                                            {c.active ? (
                                                <span className="rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-medium text-green-700">
                                                    Activo
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                                                    Inactivo
                                                </span>
                                            )}
                                        </Td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <div className="flex justify-end">
                    <button
                        onClick={onClose}
                        className="cursor-pointer rounded-lg bg-(--primary-an) px-4 py-2 text-sm font-semibold text-white hover:brightness-110">
                        Cerrar
                    </button>
                </div>
            </div>
        </Modal>
    );
};

const Info = ({
    label,
    value,
}: {
    label: string;
    value?: string | number | null;
}) => (
    <div className="border-b border-slate-200 pb-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {label}
        </p>
        <p className="mt-1.5 text-sm font-medium text-slate-900">{value ?? "—"}</p>
    </div>
);

const Th = ({ children }: { children: ReactNode }) => (
    <th className="px-3 py-2">{children}</th>
);

const Td = ({ children }: { children: ReactNode }) => (
    <td className="px-3 py-2 text-center">{children}</td>
);

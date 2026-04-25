import { useState, useEffect } from "react";
import type { Customer } from "../../@types/customer.types";
import type { GeneralListItem } from "../../@types/general-list.types";
import { useCustomerModals } from "../../hooks/useCustomerModals";
import { CustomerRow } from "./CustomerRow";
import { Pagination } from "@/components/table/Pagination";
import { EditCustomerModal } from "../modals/CustomerEdit";
import { AddressCustomerModal } from "../modals/CustomerAddress";
import { ContactCustomerModal } from "../modals/CustomerContact";
import { ViewCustomerModal } from "../modals/CustomerViewModal";
import { putCustomer } from "../../services/customer";
import Swal from "sweetalert2";
import { showConfirm, showSuccess, showError } from "@/utils/alerts";
import { useAuthStore } from "@/stores/auth.store";
import { extractApiErrorMessage } from "../../utils";

interface Props {
    data: Customer[];
    hasSearched?: boolean;
    groupCodeOptions?: GeneralListItem[];
    salesRepOptions?: GeneralListItem[];
    onRefresh?: () => void;
}

export default function CustomersTable({
    data,
    hasSearched = true,
    groupCodeOptions = [],
    salesRepOptions = [],
    onRefresh,
}: Props) {
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const {
        editClient,
        addressClient,
        contactClient,
        viewClient,
        openEdit,
        closeEdit,
        openAddresses,
        closeAddresses,
        openContacts,
        closeContacts,
        openView,
        closeView,
    } = useCustomerModals({});

    useEffect(() => {
        setCurrentPage(1);
    }, [data]);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = data.slice(startIndex, endIndex);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        setItemsPerPage(newItemsPerPage);
        setCurrentPage(1);
    };

    const handleSaveEdit = async (payload: { customer: Record<string, unknown>; epicor: Record<string, unknown> }) => {
        try {
            await putCustomer(payload);
            closeEdit();
            if (onRefresh) onRefresh();
        } catch (error) {
            const message = extractApiErrorMessage(error, "No se pudo actualizar el cliente. Intenta de nuevo.");
            throw new Error(message);
        }
    };

    const handleDeleteClick = async (customer: Customer) => {
        const user = useAuthStore.getState().user;
        if (!user) {
            showError("Error", "Usuario no autenticado");
            return;
        }

        const result = await showConfirm(
            "¿Eliminar cliente?",
            `¿Estás seguro de eliminar al cliente "${customer.sCustomer}"?`
        );

        if (result.isConfirmed) {
            try {
                const custNum = customer.custNum ?? customer.iCustNum;
                if (!custNum) {
                    showError("Error", "No se encontró el identificador de Epicor (custNum) del cliente.");
                    return;
                }

                const payload = {
                    customer: {
                        iIdCustomer: customer.iIdCustomer,
                        sCustomer: "",
                        sRFC: "",
                        iIdPersonType: 0,
                        iIdTaxRegimen: 0,
                        iIdCustomerType: 0,
                        bCredit: false,
                        bActive: false,
                        bDelete: true,
                        iIdUser: user.iIdUser,
                        iIdCustomerParent: 0,
                        addresses: [],
                        contacts: [],
                    },
                    epicor: { custNum },
                };

                Swal.fire({
                    title: "Eliminando cliente...",
                    text: "Por favor espera mientras procesamos la eliminación.",
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    showConfirmButton: false,
                    didOpen: () => {
                        Swal.showLoading();
                    },
                });

                await putCustomer(payload);

                Swal.close();
                await showSuccess("Éxito", "Cliente eliminado correctamente");
                if (onRefresh) onRefresh();
            } catch {
                Swal.close();
                showError("Error", "No se pudo eliminar el cliente. Intenta de nuevo.");
            }
        }
    };

    return (
        <>
            <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
                <div className="overflow-x-auto">
                    <table className="min-w-full border-collapse text-xs text-center">
                        <thead className="bg-[#143364] text-white">
                            <tr>
                                <th className="px-3 py-2">Acciones</th>
                                <th className="px-3 py-2">Cliente</th>
                                <th className="px-3 py-2">Código</th>
                                <th className="px-3 py-2">RFC</th>
                                <th className="px-3 py-2">Grupo</th>
                                <th className="px-3 py-2">Vendedor</th>
                                <th className="px-3 py-2">Bloque</th>
                                <th className="px-3 py-2">Estado</th>
                            </tr>
                        </thead>

                        <tbody>
                            {!hasSearched ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-3 py-12 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center">
                                            <p className="text-base font-medium text-slate-700">
                                                Utiliza los filtros para buscar clientes
                                            </p>
                                            <p className="mt-2 text-sm text-slate-500">
                                                Selecciona al menos un filtro y haz clic en "Buscar"
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-3 py-8 text-center text-sm text-slate-500"
                                    >
                                        No se encontraron clientes con los filtros aplicados.
                                    </td>
                                </tr>
                            ) : (
                                paginatedData.map((c) => (
                                    <CustomerRow
                                        key={c.iIdCustomer}
                                        customer={c}
                                        onEdit={openEdit}
                                        onDelete={() => handleDeleteClick(c)}
                                        onAddresses={openAddresses}
                                        onContacts={openContacts}
                                        onView={openView}
                                        groupCodeOptions={groupCodeOptions}
                                        salesRepOptions={salesRepOptions}
                                    />
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginación */}
                {hasSearched && data.length > 0 && (
                    <Pagination
                        currentPage={currentPage}
                        totalItems={data.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={handlePageChange}
                        onItemsPerPageChange={handleItemsPerPageChange}
                    />
                )}
            </div>

            <EditCustomerModal
                isOpen={!!editClient}
                client={editClient}
                onClose={closeEdit}
                onSave={handleSaveEdit}
            />

            <AddressCustomerModal
                isOpen={!!addressClient}
                onClose={closeAddresses}
                customer={addressClient}
            />

            <ContactCustomerModal
                isOpen={!!contactClient}
                onClose={closeContacts}
                customer={contactClient}
            />

            <ViewCustomerModal
                isOpen={!!viewClient}
                onClose={closeView}
                customer={viewClient}
            />
        </>
    );
}

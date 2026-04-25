import { useState } from "react";
import type { Customer } from "../@types/customer.types";

interface ModalCallbacks {
    onEditOpen?: (customer: Customer) => void;
    onDeleteOpen?: (customer: Customer) => void;
    onAddressOpen?: (customer: Customer) => void;
    onContactOpen?: (customer: Customer) => void;
    onViewOpen?: (customer: Customer) => void;
}

export function useCustomerModals(callbacks?: ModalCallbacks) {
    const [editClient, setEditClient] = useState<Customer | null>(null);
    const [deleteClient, setDeleteClient] = useState<Customer | null>(null);
    const [addressClient, setAddressClient] = useState<Customer | null>(null);
    const [contactClient, setContactClient] = useState<Customer | null>(null);
    const [viewClient, setViewClient] = useState<Customer | null>(null);

    const openEdit = (c: Customer) => {
        setEditClient(c);
        callbacks?.onEditOpen?.(c);
    };
    const closeEdit = () => setEditClient(null);

    const openDelete = (c: Customer) => {
        setDeleteClient(c);
        callbacks?.onDeleteOpen?.(c);
    };
    const closeDelete = () => setDeleteClient(null);

    const openAddresses = (c: Customer) => {
        setAddressClient(c);
        callbacks?.onAddressOpen?.(c);
    };
    const closeAddresses = () => setAddressClient(null);

    const openContacts = (c: Customer) => {
        setContactClient(c);
        callbacks?.onContactOpen?.(c);
    };
    const closeContacts = () => setContactClient(null);

    const openView = (c: Customer) => {
        setViewClient(c);
        callbacks?.onViewOpen?.(c);
    };
    const closeView = () => setViewClient(null);

    return {
        editClient,
        deleteClient,
        addressClient,
        contactClient,
        viewClient,

        openEdit,
        closeEdit,

        openDelete,
        closeDelete,

        openAddresses,
        closeAddresses,

        openContacts,
        closeContacts,

        openView,
        closeView,
    };
}

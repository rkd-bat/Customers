import { useState } from "react";
import { CreateCustomerModal } from "../modals/CreateCustomer/CustomerCreateModal";
import type { CreateCustomerWizardData } from "../modals/CreateCustomer/CustomerCreateModal";

interface Props {
    onCreate: (data: CreateCustomerWizardData) => void;
}

export const CreateCustomerButton = ({ onCreate }: Props) => {
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    const handleSave = (data: CreateCustomerWizardData) => {
        onCreate(data);  
        setOpen(false);
    };

    return (
        <div className="py-4">
            <button
                type="button"
                onClick={handleOpen}
                className="cursor-pointer rounded-lg bg-emerald-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 hover:shadow"
            >
                Crear cliente
            </button>

            <CreateCustomerModal open={open} onClose={handleClose} onSave={handleSave} />
        </div>
    );
};

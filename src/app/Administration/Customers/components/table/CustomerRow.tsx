import { ActionIcon } from "@/components/ui/ActionIcon";
import {
    FiEdit,
    FiMapPin,
    FiUsers,
    FiEye,
    FiTrash2,
} from "react-icons/fi";
import type { Customer } from "../../@types/customer.types";
import type { GeneralListItem } from "../../@types/general-list.types";

interface Props {
    customer: Customer;
    onEdit: (c: Customer) => void;
    onDelete: (c: Customer) => void;
    onAddresses: (c: Customer) => void;
    onContacts: (c: Customer) => void;
    onView: (c: Customer) => void;
    groupCodeOptions?: GeneralListItem[];
    salesRepOptions?: GeneralListItem[];
}

export const CustomerRow = ({
    customer,
    onEdit,
    onAddresses,
    onContacts,
    onView,
    onDelete,
    groupCodeOptions = [],
    salesRepOptions = [],
}: Props) => {
    const getLabel = (code: string, options: GeneralListItem[]): string => {
        return options.find(opt => String(opt.value) === code)?.label ?? code;
    };
    return (
        <tr className="border-b hover:bg-gray-900/10 last:border-b-0">
            <td className="px-2 w-[90px]">
                <div className="flex items-center gap-0.5">
                    <ActionIcon
                        icon={<FiEdit />}
                        title="Editar"
                        color="primary"
                        size="sm"
                        onClick={() => onEdit(customer)}
                    />
                    <ActionIcon
                        icon={<FiMapPin />}
                        title="Direcciones"
                        color="emerald"
                        size="sm"
                        onClick={() => onAddresses(customer)}
                        disabled={!customer.bActive}
                    />
                    <ActionIcon
                        icon={<FiUsers />}
                        title="Contactos"
                        color="stone"
                        size="sm"
                        onClick={() => onContacts(customer)}
                        disabled={!customer.bActive}
                    />
                    <ActionIcon
                        icon={<FiEye />}
                        title="Ver detalle"
                        size="sm"
                        onClick={() => onView(customer)}
                    />
                    <button
                        type="button"
                        onClick={() => onDelete(customer)}
                        disabled={!customer.bActive || customer.bDelete}
                        className="cursor-pointer inline-flex items-center justify-center rounded-full w-8 h-8 text-[15px] text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400 disabled:hover:bg-transparent"
                        title={!customer.bActive || customer.bDelete ? "No disponible" : "Eliminar"}
                    >
                        <FiTrash2 className="text-sm" />
                    </button>
                </div>
            </td>

            <td className="max-w-40 truncate px-2 py-1.5">
                {customer.sCustomer}
            </td>

            <td className="max-w-40 truncate px-2 py-1.5">
                {customer.sCustomerCode}
            </td>

            <td className="max-w-40 truncate px-2 py-1.5">
                {customer.sRFC}
            </td>

            <td className="max-w-40 truncate px-2 py-1.5">
                {getLabel(customer.sGroupCode, groupCodeOptions)}
            </td>

            <td className="max-w-40 truncate px-2 py-1.5">
                {getLabel(customer.sSalesRepCode, salesRepOptions)}
            </td>

            <td className="max-w-40 truncate px-2 py-1.5">
                {customer.sDeliveryBlock}
            </td>

            <td className="px-2 py-1.5">
                {customer.bActive ? (
                    <span className="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                        Activo
                    </span>
                ) : (
                    <span className="inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                        Inactivo
                    </span>
                )}
            </td>
        </tr>
    );
};

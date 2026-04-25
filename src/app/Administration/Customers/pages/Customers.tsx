import { useState, useEffect } from "react";
import Filters from "../components/filters/CustomerFilters";
import CustomersTable from "../components/table/CustomersTable";
import { CreateCustomerButton } from "../components/actions/CreateCustomerButton";
import type { Customer } from "../@types/customer.types";
import type {
    CustomerFilterFormValues,
} from "../@types/customer.types";
import type { GeneralListItem } from "../@types/general-list.types";
import { getCustomers } from "../services/customer";
import { generalListEpicor } from "../services/general-list.service";
import { GENERAL_LISTS } from "../constants";

const initialFilters: CustomerFilterFormValues = {
    iIdCustomer: null,
    sCustomerCode: "",
    sRFC: null,
    iIdCustomerType: null,
};

const Customers = () => {
    const [clients, setClients] = useState<Customer[]>([]);
    const [filters, setFilters] = useState<CustomerFilterFormValues>(initialFilters);
    const [hasSearched, setHasSearched] = useState(false);
    const [groupCodeOptions, setGroupCodeOptions] = useState<GeneralListItem[]>([]);
    const [salesRepOptions, setSalesRepOptions] = useState<GeneralListItem[]>([]);
    const [filtersRefreshSignal, setFiltersRefreshSignal] = useState(0);

    const fetchCustomers = async (filters: CustomerFilterFormValues) => {
        try {
            const data = await getCustomers(filters);
            setClients(data);
            setHasSearched(true);
        } catch {
            // Error
        }
    };

    const loadOptions = async () => {
        try {
            const [groupData, salesRepData] = await Promise.all([
                generalListEpicor({ sGeneralList: GENERAL_LISTS.CUSTOMER_GROUP_LIST }).catch(() => []),
                generalListEpicor({ sGeneralList: GENERAL_LISTS.SALES_REP_LIST }).catch(() => []),
            ]);
            setGroupCodeOptions(groupData);
            setSalesRepOptions(salesRepData);
        } catch {
            // Error
        }
    };

    const handleSearch = (values: CustomerFilterFormValues) => {
        setFilters(values);
        void fetchCustomers(values);
    };

    const handleClear = () => {
        setFilters(initialFilters);
        setClients([]);
        setHasSearched(false);
    };

    const handleCreateCustomer = () => {
        void fetchCustomers(filters);
        setFiltersRefreshSignal((s) => s + 1);
    };

    useEffect(() => {
        void loadOptions();
    }, []);

    return (
        <div className="space-y-4">
            {/* Filters reloaded when filtersRefreshSignal changes */}
            <Filters onSearch={handleSearch} onClear={handleClear} refreshSignal={filtersRefreshSignal} />

            <CreateCustomerButton onCreate={handleCreateCustomer} />

            <CustomersTable
                data={clients}
                hasSearched={hasSearched}
                groupCodeOptions={groupCodeOptions}
                salesRepOptions={salesRepOptions}
                onRefresh={() => fetchCustomers(filters)}
            />
        </div>
    );
};

export default Customers;

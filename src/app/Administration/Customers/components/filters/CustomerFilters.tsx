import { useEffect, useState, useCallback } from "react";
import { Formik, Form } from "formik";
import { FormikSelectInput } from "@/components/form/Select";
import { FormikTextInput } from "@/components/form/TextInput";
import { FormikButton } from "@/components/form/Button";
import type { CustomerFilterFormValues } from "../../@types/customer.types";
import type { GeneralListItem } from "../../@types/general-list.types";
import { generalListCustomer, generalListEpicor, generalListGeography } from "../../services/general-list.service";
import { GENERAL_LISTS } from "../../constants";

interface FiltersProps {
  onSearch: (values: CustomerFilterFormValues) => void;
  onClear?: () => void;
  refreshSignal?: number;
}

export const Filters: React.FC<FiltersProps> = ({ onSearch, refreshSignal }) => {
  const [customers, setCustomers] = useState<GeneralListItem[]>([]);
  const [salesRepOptions, setSalesRepOptions] = useState<GeneralListItem[]>([]);
  const [geographyDistributionBlocks, setGeographyDistributionBlocks] = useState<GeneralListItem[]>([]);

  const initialValues: CustomerFilterFormValues = {
    iIdCustomer: null,
    sCustomerCode: "",
    sRFC: null,
    iIdCustomerType: null,
    CustomerBySales: "",
    bloc: "",
  };

  const loadFilters = useCallback(async () => {
    try {
      const [customerList, salesRepList, blocList] = await Promise.all([
        generalListCustomer({ sGeneralList: GENERAL_LISTS.CUSTOMER_LIST }),
        generalListEpicor({ sGeneralList: GENERAL_LISTS.SALES_REP_LIST }),
        generalListGeography({ sGeneralList: GENERAL_LISTS.DISTRIBUTION_BLOCKS_LIST }),
      ]);

      setCustomers(customerList);
      setSalesRepOptions(salesRepList);
      setGeographyDistributionBlocks(blocList);
    } catch {
      // Error
    }
  }, []);

  useEffect(() => {
    void loadFilters();
  }, [loadFilters, refreshSignal]);

  return (
    <Formik<CustomerFilterFormValues>
      initialValues={initialValues}
      onSubmit={(values) => {
        onSearch(values);
      }}
    >
      {() => (
        <Form>
          <div className="flex flex-col space-y-4 md:space-y-0 md:flex-row md:items-center md:gap-6">
            <FormikSelectInput
              name="iIdCustomer"
              label="Cliente"
              placeholder="Selecciona un cliente"
              options={customers}
              opcionNull
              size="sm"
            />

            <FormikTextInput
              name="sCustomerCode"
              label="Código del cliente"
              placeholder="Ingresa el código del cliente"
              size="sm"
            />

            <FormikSelectInput
              name="CustomerBySales"
              label="Cliente por Vendedor"
              placeholder="Selecciona un vendedor"
              options={salesRepOptions}
              opcionNull
              size="sm"
            />

            <FormikSelectInput
              name="bloc"
              label="Bloque"
              placeholder="Selecciona un bloque"
              options={geographyDistributionBlocks}
              opcionNull
              size="sm"
            />

            <div className="md:self-center w-full md:w-auto">
              <FormikButton
                label="Buscar"
                color="var(--primary-an)"
                size="md"
                className="w-full md:w-auto cursor-pointer"
                loading={false}
              />
            </div>
          </div>
        </Form>
      )}
    </Formik>
  );
};

export default Filters;

import { coLineGstErrors, defaultCoGstType } from "../co-gst";
import { useCoLoadQuotation } from "./use-co-load-quotation";
import { useCoAdditional } from "./use-co-additional";
import {
  coContextErrors,
  coContextCalculation,
  coContextMissingMessage,
  gstRateLabel,
  requestCoHostContext,
} from "../co-host-context";
import { orderCalculationLines } from "../order-calculation-lines";
import { useCoContext } from "./use-co-context";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createOrderLineDraft, validateOrderLineDraft } from "../order-line-draft";
import type { OrderLineDraft } from "../types/customer-sales-add.types";
import { useCoSave } from "./use-co-save";
import { useInlineOrderLine } from "./use-inline-order-line";
import { useCoShipping } from "./use-co-shipping";
import { useAppMessage } from "@/app/use-app-message";
import { savedOrderLine } from "../saved-order-line";
import { coSaveErrorMessages } from "../co-validation";
import { coAdditionalCustomerDefaults } from "../co-customer-defaults";
import { useNavigate } from "react-router-dom";
import type { SavedSalesOrder } from "../types/saved-sales-order.types";
import type { ProductDetail } from "../../product-maintenance/types/product-maintenance.types";
import { refreshOrderProductDisplay } from "../order-product-display";
import {
  useGetCustomerMaintenanceDetailQuery,
  useLazyGetCustomerMaintenanceDetailQuery,
} from "../../maintenance/customer-maintenance-api";

import type { CustomerDetail } from "../../maintenance/types/customer-maintenance.types";
import type { Customer } from "../../list/customer-sales-list-api";
import type { CommonSelect } from "@/services/common/base-api";

import {
  useGetCustomersQuery,
  useGetTransactionTypesQuery,
} from "../../list/customer-sales-list-api";

import {
  useGetCustomerDeliveryAddressesQuery,
  useLazyGetCustomerDeliveryAddressDetailQuery,
  useGetSalesOrderModesOfDeliveryQuery,
  useGetSalesOrderPaymentOptionsQuery,
  useLazyGetSalesOrderExchangeRateQuery,
  useGetSalesOrderCurrenciesQuery,
  useGetSalesPersonsQuery,
} from "../customer-sales-add-api";

import type {
  CustomerSalesDeliveryContext,
  ExchangeRateChoice,
  SalesOrderFields,
  SalesOrderFlags,
  SalesOrderLine,
} from "../types/customer-sales-add.types";

function today() {
  const date = new Date();

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

function normalizeOptions(options: CommonSelect[]) {
  return [
    ...new Map(
      options
        .map((option) => ({
          ...option,
          id: (option.id ?? "").trim(),
        }))
        .filter((option) => option.id)
        .map((option) => [option.id, option] as const),
    ).values(),
  ];
}

function createInitialFields(): SalesOrderFields {
  return {
    gstFixed: "0",
    roundingDifference: "0",
    location: "",
    address5: "",
    docNo: "",
    date: today(),
    salesPerson: "",
    currency: "",
    custPo: "",
    exchangeRate: "",
    deliveryDate: today(),
    deliveryTerm: "",
    indicativeWarehouse: "",
    leadTime: "",
    contact: "",
    pdsu1: "",
    pdsu2: "",
    pdsu3: "",
    pdsu4: "",
    tranNarration: "",
    narration: "",
    delivery: "",
    address1: "",
    address2: "",
    address3: "",
    address4: "",
    postalCode: "",
    city: "",
    deliveryCountry: "",
    deliveryInfo: "",
    mod: "",
    paymentTerm: "",
    paymentMode: "",
  };
}

function createInitialFlags(): SalesOrderFlags {
  return {
    taxInclusive: false,
    b2b: false,
    notify: false,
  };
}

export function useCustomerSalesAdd(
  deliveryContext?: CustomerSalesDeliveryContext,
  savedOrder?: SavedSalesOrder,
) {
  const message = useAppMessage();
  const company = deliveryContext?.company?.trim() ?? "";

  const navigate = useNavigate();

  const [deliverySearch, setDeliverySearch] = useState("");
  const [deliveryDetailLoading, setDeliveryDetailLoading] = useState(false);
  const [deliveryDetailError, setDeliveryDetailError] = useState("");

  const deliveryRequest = useRef(0);
  const deliveryEdits = useRef(new Set<string>());
  const customerDefaultEdits = useRef(new Set<string>());

  // Retain the selected customer's original data even if the lookup
  // search/page changes later.
  const originalCustomer = useRef<Customer | null>(null);

  const [getDeliveryDetail] = useLazyGetCustomerDeliveryAddressDetailQuery();

  const [additionalHeaderOpen, setAdditionalHeaderOpen] = useState(false);
  const [resetConfirmationOpen, setResetConfirmationOpen] = useState(false);
  const [customerMaintenanceOpen, setCustomerMaintenanceOpen] = useState(false);
  const [customerMaintenanceCreate, setCustomerMaintenanceCreate] = useState(false);
  const [customerDefaultsLoading, setCustomerDefaultsLoading] = useState(false);

  const [savedCustomer, setSavedCustomer] = useState<Customer | null>(null);

  const nextId = useRef(
    (savedOrder?.lines.reduce(
      (maximum, line) =>
        Math.max(maximum, Number.isInteger(line.serialNumber) ? line.serialNumber : 0),
      0,
    ) ?? 0) + 1,
  );

  const [type, setType] = useState(savedOrder?.header.transactionType ?? "CO");
  const [customer, setCustomer] = useState(savedOrder?.header.customerCode ?? "");
  const [salesPerson, setSalesPersonState] = useState(savedOrder?.header.salesPerson ?? "");

  const [customerSearch, setCustomerSearch] = useState("");
  const [salesPersonSearch, setSalesPersonSearch] = useState("");
  const [currencySearch, setCurrencySearch] = useState("");
  const [modSearch, setModSearch] = useState("");
  const [paymentTermSearch, setPaymentTermSearch] = useState("");
  const [paymentModeSearch, setPaymentModeSearch] = useState("");
  const [lookupSearch, setLookupSearch] = useState({
    customer: "",
    salesPerson: "",
    currency: "",
    delivery: "",
    mod: "",
    paymentTerm: "",
    paymentMode: "",
  });
  useEffect(() => {
    const timer = window.setTimeout(
      () =>
        setLookupSearch({
          customer: customerSearch.trim(),
          salesPerson: salesPersonSearch.trim(),
          currency: currencySearch.trim(),
          delivery: deliverySearch.trim(),
          mod: modSearch.trim(),
          paymentTerm: paymentTermSearch.trim(),
          paymentMode: paymentModeSearch.trim(),
        }),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [
    customerSearch,
    salesPersonSearch,
    currencySearch,
    deliverySearch,
    modSearch,
    paymentTermSearch,
    paymentModeSearch,
  ]);
  const lookupSearchPending = {
    customer: customerSearch.trim() !== lookupSearch.customer,
    salesPerson: salesPersonSearch.trim() !== lookupSearch.salesPerson,
    currency: currencySearch.trim() !== lookupSearch.currency,
    delivery: deliverySearch.trim() !== lookupSearch.delivery,
    mod: modSearch.trim() !== lookupSearch.mod,
    paymentTerm: paymentTermSearch.trim() !== lookupSearch.paymentTerm,
    paymentMode: paymentModeSearch.trim() !== lookupSearch.paymentMode,
  };
  const [tab, setTab] = useState("Order Detail");
  const shippingIdentity = savedOrder
    ? {
        company: savedOrder.header.company,
        transactionType: savedOrder.header.transactionType,
        transactionNumber: savedOrder.header.transactionNumber,
      }
    : null;
  // Use the source order identity, not a newly created header receipt: a new
  // order's shipping remains its local draft throughout a partial save/retry.
  const additional = useCoAdditional(shippingIdentity);
  const shipping = useCoShipping(
    shippingIdentity,
    JSON.stringify([company, type, shippingIdentity?.transactionNumber ?? null]),
    tab === "Shipping",
  );

  const [fields, setFields] = useState<SalesOrderFields>(() => {
    if (!savedOrder) return createInitialFields();
    const h = savedOrder.header;
    return {
      ...createInitialFields(),
      gstFixed: String(h.gstFixed ?? 0),
      roundingDifference: String(h.discount ?? 0),
      docNo: h.documentNumber ?? "",
      date: h.transactionDate?.slice(0, 10) ?? "",
      deliveryDate: h.delDate?.slice(0, 10) ?? "",
      salesPerson: h.salesPerson ?? "",
      currency: h.currency ?? "",
      exchangeRate: h.exchangeRate == null ? "" : String(h.exchangeRate),
      custPo: h.customerPurchaseOrderNumber ?? "",
      narration: h.narration ?? "",
      location: h.location ?? "",
      address1: h.deliveryAddress1 ?? "",
      address2: h.deliveryAddress2 ?? "",
      address3: h.deliveryAddress3 ?? "",
      address4: h.deliveryAddress4 ?? "",
      address5: h.deliveryAddress5 ?? "",
      deliveryCountry: h.country ?? "",
      postalCode: h.postalCode ?? "",
      mod: h.deliveryMode ?? "",
      deliveryTerm: h.deliveryTerm ?? "",
      paymentMode: h.paymentMode ?? "",
      paymentTerm: h.paymentTerm ?? "",
      pdsu1: h.project ?? "",
      pdsu2: h.department ?? "",
      pdsu3: h.section ?? "",
      pdsu4: h.jobCode ?? "",
      tranNarration: h.transactionNarration ?? "",
      indicativeWarehouse: h.indicativeWH ?? "",
      leadTime: h.leadTime ?? "",
      contact: h.contact ?? "",
    };
  });

  const [flags, setFlags] = useState<SalesOrderFlags>(() =>
    savedOrder
      ? {
          taxInclusive: savedOrder.header.gstInclusive,
          b2b: savedOrder.header.backToBackOrder,
          notify: savedOrder.header.isEmailNotificationCustAddress,
        }
      : createInitialFlags(),
  );

  const {
    context: coContext,
    acceptContext,
    status: coContextStatus,
    error: coContextError,
    retry: retryCoContext,
  } = useCoContext(company, type, fields.date);
  // Menu access belongs to company/type, not the editable date. Keep the last
  // verified menu permissions while an invalid date is being corrected.
  const verifiedAccess = useRef<{
    company: string;
    type: string;
    permissions: { create: boolean; edit: boolean; view: boolean };
  } | null>(null);
  if (coContext) verifiedAccess.current = { company, type, permissions: coContext.permissions };
  const accessPermissions =
    verifiedAccess.current?.company === company && verifiedAccess.current.type === type
      ? verifiedAccess.current.permissions
      : undefined;

  const [lines, setLines] = useState<SalesOrderLine[]>(
    () =>
      savedOrder?.lines.map((line, index) =>
        savedOrderLine(
          line,
          Number.isInteger(line.serialNumber) && line.serialNumber > 0
            ? line.serialNumber
            : -(index + 1),
        ),
      ) ?? [],
  );
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const committedLineDrafts = useRef(new Set<number>());
  const [unsupportedTabs, setUnsupportedTabs] = useState<string[]>([]);
  const [lineDraft, setLineDraft] = useState<OrderLineDraft | null>(null);
  const [inlineDraft, setInlineDraft] = useState<OrderLineDraft | null>(null);
  const rowActionLock = useRef(false);
  const [lineDraftError, setLineDraftError] = useState("");
  const [notice, setNotice] = useState("");
  const [deliveryOpen, setDeliveryOpen] = useState(false);

  const [rateChoice, setRateChoice] = useState<ExchangeRateChoice | null>(null);

  const rateRequest = useRef(0);
  const pendingCurrency = useRef<string | null>(null);
  const activeRateChoice = useRef<ExchangeRateChoice | null>(null);

  const [getExchangeRate] = useLazyGetSalesOrderExchangeRateQuery();
  const [getCustomerDetail] = useLazyGetCustomerMaintenanceDetailQuery();
  const customerSelectionRequest = useRef(0);

  const setSalesPerson = (value: string) => {
    deliveryEdits.current.add("salesPerson");
    setSalesPersonState(value);
  };

  useEffect(
    () => () => {
      deliveryRequest.current += 1;
    },
    [company],
  );

  useEffect(
    () => () => {
      rateRequest.current += 1;
      customerSelectionRequest.current += 1;
      pendingCurrency.current = null;
      activeRateChoice.current = null;
    },
    [],
  );

  // -------------------------
  // API
  // -------------------------

  const typesQuery = useGetTransactionTypesQuery("CO");

  const customersQuery = useGetCustomersQuery({
    pageNumber: 1,
    pageSize: 100,
    sortBy: "code",
    sortDirection: "asc",
    search: lookupSearch.customer,
  });

  const salesPersonsQuery = useGetSalesPersonsQuery({
    pageNumber: 1,
    pageSize: 100,
    sortBy: "code",
    sortDirection: "asc",
    search: lookupSearch.salesPerson,
  });

  const currenciesQuery = useGetSalesOrderCurrenciesQuery({ search: lookupSearch.currency });

  const deliveryQuerySkipReason = !company
    ? "Active company missing from MVC context."
    : !customer
      ? "No customer selected."
      : "";

  const deliveryAddressesQuery = useGetCustomerDeliveryAddressesQuery(
    {
      company,
      code: customer,
      search: lookupSearch.delivery,
    },
    {
      skip: !!deliveryQuerySkipReason,
    },
  );

  const deliveryAddresses = normalizeOptions(deliveryAddressesQuery.currentData?.data?.data ?? []);

  const modesOfDeliveryQuery = useGetSalesOrderModesOfDeliveryQuery({ search: lookupSearch.mod });

  const modesOfDelivery = normalizeOptions(modesOfDeliveryQuery.data?.data?.data ?? []);

  const paymentTermsQuery = useGetSalesOrderPaymentOptionsQuery({
    field: "paymentTerm",
    search: lookupSearch.paymentTerm,
  });

  const paymentModesQuery = useGetSalesOrderPaymentOptionsQuery({
    field: "paymentMode",
    search: lookupSearch.paymentMode,
  });

  const paymentTerms = normalizeOptions(paymentTermsQuery.data?.data?.data ?? []);

  const paymentModes = normalizeOptions(paymentModesQuery.data?.data?.data ?? []);

  // -------------------------
  // API DATA
  // -------------------------

  const types = typesQuery.data?.success ? (typesQuery.data.data ?? []) : [];

  const queriedCustomers = customersQuery.data?.success
    ? (customersQuery.data.data?.data ?? [])
    : [];

  const customerDetail = useGetCustomerMaintenanceDetailQuery(
    { company, code: savedOrder?.header.customerCode ?? "" },
    { skip: !company || !savedOrder },
  );
  const labelCustomer = savedCustomer ?? customerDetail.currentData?.data;
  const customers = labelCustomer
    ? [labelCustomer, ...queriedCustomers.filter((item) => item.code !== labelCustomer.code)]
    : queriedCustomers;

  const salesPersons = salesPersonsQuery.data?.success
    ? (salesPersonsQuery.data.data?.data ?? [])
    : [];

  const currencies = currenciesQuery.data?.success ? (currenciesQuery.data.data?.data ?? []) : [];

  // -------------------------
  // FIELD UPDATE
  // -------------------------

  const updateField = (key: keyof SalesOrderFields, value: string) => {
    deliveryEdits.current.add(key);
    customerDefaultEdits.current.add(key);

    setFields((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  // -------------------------
  // CURRENCY
  // -------------------------

  const selectCurrency = async (code: string) => {
    if (code && (pendingCurrency.current === code || activeRateChoice.current?.currency === code)) {
      return;
    }

    const request = ++rateRequest.current;

    pendingCurrency.current = code || null;
    activeRateChoice.current = null;

    setRateChoice(null);
    setNotice("");

    setFields((previous) => ({
      ...previous,
      currency: code,
      exchangeRate: "",
    }));

    if (!code) return;

    try {
      const response = await getExchangeRate(code).unwrap();

      if (request !== rateRequest.current) return;

      const rate = response.data;

      if (!response.success || !rate || rate.currencyCode !== code) {
        throw new Error("Unable to load exchange rate.");
      }

      if (rate.defaultRate == null || !Number.isFinite(rate.defaultRate)) {
        throw new Error("No valid default exchange rate is available for " + code + ".");
      }

      if (!rate.hasLatestRate || rate.latestRate == null) {
        setFields((previous) =>
          previous.currency === code
            ? {
                ...previous,
                exchangeRate: String(rate.defaultRate),
              }
            : previous,
        );

        return;
      }

      if (!Number.isFinite(rate.latestRate)) {
        throw new Error("No valid latest exchange rate is available for " + code + ".");
      }

      const choice = {
        currency: code,
        defaultRate: rate.defaultRate,
        latestRate: rate.latestRate,
        latestRateDate: rate.latestRateDate,
      };

      activeRateChoice.current = choice;
      setRateChoice(choice);
    } catch (error) {
      if (request !== rateRequest.current) return;

      setNotice(
        error instanceof Error
          ? error.message
          : "Unable to load exchange rate for " + code + ". Please try again.",
      );
    } finally {
      if (request === rateRequest.current) {
        pendingCurrency.current = null;
      }
    }
  };

  const applyRate = (useLatest: boolean) => {
    const choice = activeRateChoice.current;

    if (!choice) return;

    activeRateChoice.current = null;
    setRateChoice(null);

    setFields((previous) =>
      previous.currency === choice.currency
        ? {
            ...previous,
            exchangeRate: String(useLatest ? choice.latestRate : choice.defaultRate),
          }
        : previous,
    );
  };

  const confirmRate = () => applyRate(true);
  const cancelRate = () => applyRate(false);

  // -------------------------
  // DELIVERY LOCATION
  // -------------------------

  const selectDeliveryLocation = async (value: string) => {
    const location = value.trim();
    const request = ++deliveryRequest.current;

    deliveryEdits.current = new Set();

    setDeliveryDetailError("");
    setDeliveryDetailLoading(false);

    // Restore the original customer address when no location is selected.
    if (!location) {
      const selected =
        originalCustomer.current?.code === customer
          ? originalCustomer.current
          : customers.find((item) => item.code === customer);

      setFields((previous) => ({
        ...previous,
        location: "",
        delivery: selected?.customerName ?? "",
        address1: selected?.address1 ?? "",
        address2: selected?.address2 ?? "",
        address3: selected?.address3 ?? "",
        address4: selected?.address4 ?? "",
        address5: "",
        postalCode: selected?.postalCode ?? "",
        city: selected?.city ?? "",
        deliveryCountry: selected?.country ?? "",

        mod:
          deliveryContext?.MODByLocation === true
            ? (selected?.deliveryMode ?? "").trim()
            : previous.mod,
      }));

      if (deliveryContext?.SalespersonByLocation === true) {
        setSalesPersonState((selected?.salesPerson ?? "").trim());
      }

      return;
    }

    setFields((previous) => ({
      ...previous,
      location,
      delivery: "",
      address1: "",
      address2: "",
      address3: "",
      address4: "",
      address5: "",
      postalCode: "",
      city: "",
      deliveryCountry: "",
    }));

    if (!company || !customer) {
      setDeliveryDetailError(
        "Active company and customer are required to load the delivery address.",
      );
      return;
    }

    setDeliveryDetailLoading(true);

    try {
      const response = await getDeliveryDetail({
        company,
        code: customer,
        location,
      }).unwrap();

      if (request !== deliveryRequest.current) return;

      const detail = response.data;

      if (!response.success || !detail || (detail.location ?? "").trim() !== location) {
        throw new Error("Unable to load delivery address.");
      }

      const values = {
        delivery: detail.description ?? "",
        address1: detail.address1 ?? "",
        address2: detail.address2 ?? "",
        address3: detail.address3 ?? "",
        address4: detail.address4 ?? "",
        address5: detail.address5 ?? "",
        postalCode: detail.postalCode ?? "",
        deliveryCountry: detail.country ?? "",

        ...(deliveryContext?.MODByLocation === true
          ? {
              mod: (detail.deliveryMode ?? "").trim(),
            }
          : {}),
      };

      const edits = new Set(deliveryEdits.current);

      setFields((previous) => ({
        ...previous,
        ...Object.fromEntries(Object.entries(values).filter(([key]) => !edits.has(key))),
      }));

      if (deliveryContext?.SalespersonByLocation === true && !edits.has("salesPerson")) {
        setSalesPersonState((detail.salesPerson ?? "").trim());
      }
    } catch {
      if (request === deliveryRequest.current) {
        setDeliveryDetailError("Unable to load delivery address. Please retry.");
      }
    } finally {
      if (request === deliveryRequest.current) {
        setDeliveryDetailLoading(false);
      }
    }
  };

  // -------------------------
  // CUSTOMER
  // -------------------------

  const applyCustomerDelivery = (selected?: Customer) => {
    customerDefaultEdits.current = new Set();
    originalCustomer.current = selected ?? null;

    deliveryRequest.current += 1;
    deliveryEdits.current = new Set();

    setDeliverySearch("");
    setDeliveryDetailError("");
    setDeliveryDetailLoading(false);

    setFields((previous) => ({
      ...previous,
      ...coAdditionalCustomerDefaults(),
      location: "",
      address5: "",
      delivery: selected?.customerName ?? "",
      address1: selected?.address1 ?? "",
      address2: selected?.address2 ?? "",
      address3: selected?.address3 ?? "",
      address4: selected?.address4 ?? "",
      postalCode: selected?.postalCode ?? "",
      city: selected?.city ?? "",
      deliveryCountry: selected?.country ?? "",
      deliveryInfo: "",
      mod: (selected?.deliveryMode ?? "").trim(),
      paymentTerm: (selected?.paymentTerm ?? "").trim(),
      paymentMode: (selected?.paymentMode ?? "").trim(),
    }));

    setFlags((previous) => ({
      ...previous,
      taxInclusive: selected?.gstInclusive ?? false,
    }));
  };

  const selectCustomer = (code: string) => {
    const request = ++customerSelectionRequest.current;
    setCustomer(code);

    const selected = customers.find((item) => item.code === code);

    applyCustomerDelivery(selected);

    setSalesPerson((selected?.salesPerson ?? "").trim());

    void selectCurrency((selected?.currency ?? "").trim());
    // Explicit selection only: never apply master defaults while hydrating an order.
    setCustomerDefaultsLoading(!!company && !!code);
    if (company && code)
      void getCustomerDetail({ company, code })
        .unwrap()
        .then((response) => {
          if (request !== customerSelectionRequest.current) return;
          if (!response.success || response.data?.code !== code)
            throw new Error("Customer defaults unavailable.");
          const detail = response.data;
          originalCustomer.current = { ...originalCustomer.current!, gstType: detail.gstType };
          const values = coAdditionalCustomerDefaults(detail);
          setFields((previous) => ({
            ...previous,
            ...Object.fromEntries(
              Object.entries(values).filter(([key]) => !customerDefaultEdits.current.has(key)),
            ),
          }));
        })
        .catch(() => {
          if (request === customerSelectionRequest.current)
            setNotice(
              "Customer additional defaults could not be loaded. Retry selecting the customer.",
            );
        })
        .finally(() => {
          if (request === customerSelectionRequest.current) setCustomerDefaultsLoading(false);
        });
  };

  const applySavedCustomer = (selected: CustomerDetail) => {
    customerSelectionRequest.current += 1;
    setCustomerDefaultsLoading(false);
    setSavedCustomer(selected);
    if (savedOrder && !customerMaintenanceCreate) {
      void message.success({
        key: "co-customer-save",
        content: "Customer saved successfully. Saved order values retained.",
        duration: 3,
      });
      return;
    }
    setCustomer(selected.code);

    applyCustomerDelivery(selected);
    setFields((previous) => ({ ...previous, ...coAdditionalCustomerDefaults(selected) }));

    setSalesPerson((selected.salesPerson ?? "").trim());

    void selectCurrency((selected.currency ?? "").trim());

    void message.success({
      key: "co-customer-save",
      content: "Customer saved successfully.",
      duration: 3,
    });
  };

  // -------------------------
  // NOTICE
  // -------------------------

  const unavailable = (action: string) => {
    setNotice(
      `${action} is unavailable until its service is connected.${savedOrder ? "" : " This order has not been saved."}`,
    );
  };

  // -------------------------
  // ORDER LINES
  // -------------------------

  const addLine = useCallback(() => {
    if (rowActionLock.current) return;
    if (!customer) {
      setNotice("Select a customer first.");
      return;
    }
    setLineDraft(
      (previous) =>
        previous ??
        createOrderLineDraft(nextId.current, {
          deliveryDate: fields.deliveryDate,
          date: fields.date,
          warehouse: fields.indicativeWarehouse,
          gstType: defaultCoGstType(savedOrder?.header.gstType, originalCustomer.current?.gstType, coContext?.defaultGstType),
        }),
    );
    setLineDraftError("");
  }, [
    customer,
    fields.deliveryDate,
    fields.date,
    fields.indicativeWarehouse,
    savedOrder?.header.gstType,
    coContext?.defaultGstType,
    setNotice,
    setLineDraft,
    setLineDraftError,
  ]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if (
        event.key !== "F3" ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        document.querySelector(
          '[role="dialog"], [role="alertdialog"], .so-save-lock[aria-busy="true"]',
        )
      )
        return;
      event.preventDefault();
      addLine();
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [addLine]);

  const confirmLineDraft = (another = false) => {
    if (!lineDraft || committedLineDrafts.current.has(lineDraft.id)) return;
    if (!customer) {
      setLineDraftError("Select a customer first.");
      return;
    }
    const error =
      Object.values(coLineGstErrors([lineDraft], coContext?.taxRates))[0] ||
      validateOrderLineDraft(lineDraft) ||
      (lineDraft.details.deliveryDate && lineDraft.details.deliveryDate < fields.date
        ? "Delivery date cannot precede the transaction date."
        : "");
    setLineDraftError(error);
    if (error) return;
    // Consume the modal draft synchronously so a second click or stale callback
    // cannot append it again, even before React renders the new state.
    committedLineDrafts.current.add(lineDraft.id);
    const item = structuredClone(lineDraft);
    setLines((previous) =>
      previous.some((line) => line.id === item.id) ? previous : [...previous, item],
    );
    nextId.current = Math.max(nextId.current, item.id + 1);

    setLineDraft(
      another
        ? createOrderLineDraft(nextId.current, {
            deliveryDate: fields.deliveryDate,
            date: fields.date,
            warehouse: fields.indicativeWarehouse,
            gstType: defaultCoGstType(savedOrder?.header.gstType, originalCustomer.current?.gstType, coContext?.defaultGstType),
          })
        : null,
    );
    setLineDraftError("");
    setNotice("");
    void message.info({ key: "co-item-save", content: "Item added to draft", duration: 3 });
  };
  const cancelLineDraft = () => {
    setLineDraft(null);
    setLineDraftError("");
  };

  const updateLine = (id: number, key: keyof Omit<SalesOrderLine, "id">, value: string) => {
    setLines((previous) =>
      previous.map((line) =>
        line.id === id
          ? {
              ...line,
              [key]: value,
            }
          : line,
      ),
    );
  };

  const removeLine = (id: number) => {
    setLines((previous) => previous.filter((line) => line.id !== id));
    setSelectedRowId((previous) => (previous === id ? null : previous));
  };

  const refreshProductDisplay = (product: ProductDetail, lineId: number | null) => {
    if (product.company !== company) return;
    setLines((previous) => refreshOrderProductDisplay(previous, product, lineId));
  };

  // -------------------------
  // TOTAL
  // -------------------------

  const headerDraft = { company, type, customer, salesPerson, fields, flags };
  const displayedLines = orderCalculationLines(lines, inlineDraft ?? lineDraft);
  const { totals, footerAmounts, missingInputs: missingTotalsInputs } = coContextCalculation(
    headerDraft,
    displayedLines,
    coContext,
  );
  const missingTotalsKey = missingTotalsInputs.join(",");
  useEffect(() => {
    if (missingTotalsKey && coContextStatus !== "loading")
      console.warn("[CO totals] ERP_TOTALS_INPUTS_MISSING", missingTotalsKey);
  }, [missingTotalsKey, coContextStatus]);
  const subtotal = totals?.subtotal ?? 0;
  // -------------------------
  // RESET
  // -------------------------

  const resetOrder = () => {
    customerSelectionRequest.current += 1;
    setCustomerDefaultsLoading(false);
    shipping.reset();
    additional.reset();
    deliveryRequest.current += 1;
    deliveryEdits.current = new Set();
    originalCustomer.current = null;

    setDeliverySearch("");
    setDeliveryDetailError("");
    setDeliveryDetailLoading(false);
    setAdditionalHeaderOpen(false);

    rateRequest.current += 1;
    pendingCurrency.current = null;
    activeRateChoice.current = null;

    setLines([]);
    setUnsupportedTabs([]);
    committedLineDrafts.current.clear();
    setLineDraft(null);
    setLineDraftError("");
    setSelectedRowId(null);
    setCustomer("");
    setSalesPerson("");
    setRateChoice(null);

    setType("");
    setFields(createInitialFields());
    setFlags(createInitialFlags());
    setNotice("");
    setTab("Order Detail");
    setDeliveryOpen(false);

    nextId.current = 1;
  };

  const confirmResetOrder = () => navigate("/sales/customer-sales-order-new/add");

  const cancelResetOrder = () => setResetConfirmationOpen(false);

  const acceptResetOrder = () => {
    setResetConfirmationOpen(false);
    resetOrder();
  };

  // -------------------------
  // EXIT
  // -------------------------

  const exit = () => {
    navigate("/sales/customer-sales-order-new");
  };

  // -------------------------
  // RETURN
  // -------------------------

  const persistence = useCoSave(
    {
      header: headerDraft,
      lines,
      modalDraft: lineDraft ?? inlineDraft,
      unsupportedTabs,
      totals,
      shipping: shipping.snapshot,
      additional: additional.snapshot,
      validationErrors: coContext
        ? coContextErrors(coContext, !!savedOrder)
        : { rules: "ERP save rules are loading or unavailable." },
    },
    savedOrder,
    async (snapshot) => {
      const context = await requestCoHostContext(
        snapshot.header.company,
        snapshot.header.type,
        snapshot.header.fields.date,
      );
      acceptContext(context);
      const errors = coContextErrors(context, !!savedOrder);
      const gstErrors = coLineGstErrors(snapshot.lines, context.taxRates);
      Object.assign(errors, gstErrors);
      const calculation = coContextCalculation(snapshot.header, snapshot.lines, context);
      return { errors, totals: calculation.totals,
        totalsBlockedByGst: calculation.missingInputs.length === 1 && calculation.missingInputs[0] === "lines.gstRate" && Object.keys(gstErrors).length > 0 };

    },
    (committed) =>
      setLines((previous) =>
        previous.map((line) => committed.find((saved) => saved.id === line.id) ?? line),
      ),
    shipping.accept,
    additional.accept,
  );
  const inlineLine = useInlineOrderLine({
    preflight: async () => {
      const context = await requestCoHostContext(
        company,
        savedOrder?.header.transactionType ?? type,
        fields.date,
      );
      acceptContext(context);
      return coContextErrors(context, !!persistence.transactionNumber);
    },
    company,
    transactionType: savedOrder?.header.transactionType ?? type,
    transactionNumber: persistence.transactionNumber,
    date: fields.date,
    orderSaving: persistence.saving,
    draft: inlineDraft,
    setDraft: setInlineDraft,
    setLines,
    acceptLine: persistence.acceptInlineLine,
    serialNumber: persistence.lineSerialNumber,
    gstRates: coContext?.taxRates,
    acceptSavedOrder: persistence.acceptSavedOrderTotals,
    notify: (type, content) => {
      void message[type]({ key: "co-item-save", content, duration: type === "warning" ? 6 : 3 });
    },
  });
  const saveOrder = async (explicit = false) => {
    if (customerDefaultsLoading) {
      setNotice("Wait for customer defaults to finish loading before saving.");
      return false;
    }
    if (inlineDraft || inlineLine.isBusy() || inlineLine.refreshPending) {
      setNotice(
        "Finish or cancel the inline line edit and refresh before saving or leaving the order.",
      );
      return false;
    }
    setNotice("");
    const success = await persistence.saveOrder(explicit);
    if (success && (explicit || persistence.hasUnsavedChanges)) {
      void message.success({
        key: "co-order-save",
        content: "Sales order saved successfully.",
        duration: 3,
      });
    } else if (!success && persistence.lastSaveWasPartial()) {
      void message.warning({
        key: "co-order-save",
        content:
          "Some changes were saved, but the order save is incomplete. Review the errors and retry.",
        duration: 6,
      });
    }
    if (!success) {
      setNotice(coSaveErrorMessages(persistence.currentErrors(), lines).join(" "));
      const keys = Object.keys(persistence.currentErrors());
      if (keys.some((key) => key === "shipping" || key.startsWith("shipping."))) setTab("Shipping");
      if (keys.some((key) => /^(address|postalCode|deliveryCountry)/.test(key)))
        setDeliveryOpen(true);
      if (
        keys.some((key) =>
          [
            "deliveryTerm",
            "indicativeWarehouse",
            "leadTime",
            "contact",
            "pdsu1",
            "pdsu2",
            "pdsu3",
            "pdsu4",
            "tranNarration",
          ].includes(key),
        )
      )
        setAdditionalHeaderOpen(true);
    }
    return success;
  };
  const requestTab = async (next: string) => {
    if (next === tab || persistence.saving) return;
    if (inlineDraft || lineDraft || inlineLine.isBusy() || inlineLine.refreshPending) {
      setNotice("Finish or cancel the item edit and refresh before switching tabs.");
      return;
    }
    setTab(next);
  };
  const quotation = useCoLoadQuotation({
    company, type, date: fields.date,
    permitted: accessPermissions?.view === true &&
      (savedOrder ? accessPermissions.edit : accessPermissions.create) === true,
    busy: persistence.saving || inlineLine.busy || customerDefaultsLoading || !!rateChoice,
    hasPendingLines: () => !!lineDraft || !!inlineDraft || inlineLine.isBusy() ||
      inlineLine.refreshPending || persistence.hasPendingLines(),
    currentIdentity: persistence.currentIdentity,
    saveOrder: persistence.ensureQuotationContext,
    apply: (order) => {
      const refreshed = order.lines.map((line) => savedOrderLine(line, line.serialNumber));
      persistence.acceptImportedOrder(order, refreshed);
      setLines(refreshed);
      setSelectedRowId(null);
      nextId.current = Math.max(0, ...refreshed.map((line) => line.id)) + 1;
    },
  });
  useLayoutEffect(() => {
    rowActionLock.current = !!inlineDraft || inlineLine.busy || inlineLine.refreshPending ||
      persistence.saving || quotation.loading || quotation.refreshPending;
  }, [inlineDraft, inlineLine.busy, inlineLine.refreshPending, persistence.saving, quotation.loading, quotation.refreshPending]);
  const discardPending = () => {
    shipping.discard();
    additional.discard();
    const restored = persistence.discardPending();
    setFields(restored.header.fields);
    setFlags(restored.header.flags);
    setCustomer(restored.header.customer);
    setType(restored.header.type);
    setSalesPersonState(restored.header.salesPerson);
    setLines(restored.lines);
    setLineDraft(null);
    setLineDraftError("");
    setUnsupportedTabs([]);
  };
  return {
    quotation,
    shipping,
    additional,
    editorAccess: {
      status: coContextStatus,
      canView: accessPermissions?.view === true,
      canWrite:
        accessPermissions?.view === true &&
        (savedOrder ? accessPermissions.edit : accessPermissions.create) === true,
    },
    reportViewAllowed: coContext?.permissions.view === true,
    savedOrder,
    company,
    selectedRowId,
    setSelectedRowId,
    lookupSearchPending,
    setCurrencySearch,
    setModSearch,
    setPaymentTermSearch,
    setPaymentModeSearch,
    deliveryCompanyAvailable: !!company,
    deliverySearch,
    setDeliverySearch,
    deliveryAddressesQuery,
    deliveryAddresses,
    deliveryDetailLoading,
    deliveryDetailError,
    selectDeliveryLocation,

    additionalHeaderOpen,
    setAdditionalHeaderOpen,
    customerMaintenanceOpen,
    customerMaintenanceCreate,
    openCustomerMaintenance: () => {
      setCustomerMaintenanceCreate(false);
      setCustomerMaintenanceOpen(true);
    },
    createCustomer: () => {
      setCustomerMaintenanceCreate(true);
      setCustomerMaintenanceOpen(true);
    },
    customerSearchHasNoMatches:
      !!lookupSearch.customer &&
      !customersQuery.isFetching &&
      customersQuery.data?.success === true &&
      queriedCustomers.length === 0,
    setCustomerMaintenanceOpen,
    applySavedCustomer,

    type,
    setType,
    customer,
    setCustomer,
    selectCustomer,
    salesPerson,
    setSalesPerson,

    customerSearch,
    setCustomerSearch,
    salesPersonSearch,
    setSalesPersonSearch,

    tab,
    setTab,
    fields,
    setFields,
    updateField,
    flags,
    setFlags,

    lines,
    setLines,
    addLine,
    lineDraft,
    setLineDraft,
    lineDraftError,
    ...persistence,
    inlineLine,
    saving: persistence.saving || inlineLine.busy || quotation.loading,
    hasUnsavedChanges: persistence.hasUnsavedChanges || inlineLine.refreshPending || quotation.refreshPending,
    saveOrder: (explicit = false) => quotation.isBusy() ? Promise.resolve(false) : saveOrder(explicit),
    requestTab,
    discardPending,
    markUnsupportedTab: (name: string) => {
      if (name !== "Shipping")
        setUnsupportedTabs((previous) =>
          previous.includes(name) ? previous : [...previous, name],
        );
    },
    confirmLineDraft,
    cancelLineDraft,
    updateLine,
    refreshProductDisplay,
    removeLine,

    acceptDeliveryDate: (deliveryDate: string) => {
      persistence.acceptDeliveryDate(deliveryDate);
      // The header already holds the selected date. Leave any newer edit intact.
      setLines((previous) => previous.map((line) =>
        line.serverSerialNumber != null && line.details &&
        line.details.deliveryDate === lines.find((submitted) => submitted.id === line.id)?.details?.deliveryDate
          ? { ...line, details: { ...line.details, deliveryDate } }
          : line,
      ));
      const updateDraft = (submitted: OrderLineDraft | null) => (draft: OrderLineDraft | null) =>
        draft?.serverSerialNumber != null && draft.id === submitted?.id &&
        draft.details.deliveryDate === submitted.details.deliveryDate
          ? { ...draft, details: { ...draft.details, deliveryDate } }
          : draft;
      setLineDraft(updateDraft(lineDraft));
      setInlineDraft(updateDraft(inlineDraft));
    },
    deliveryDateError: (content: string) => {
      void message.error({ key: "co-delivery-date", content, duration: 5 });
    },
    notice,
    setNotice,
    unavailable,
    deliveryOpen,
    setDeliveryOpen,

    rateChoice,
    selectCurrency,
    confirmRate,
    cancelRate,

    typesQuery,
    customersQuery,
    salesPersonsQuery,
    currenciesQuery,
    modesOfDeliveryQuery,
    paymentTermsQuery,
    paymentModesQuery,

    types,
    customers,
    salesPersons,
    currencies,
    modesOfDelivery,
    paymentTerms,
    paymentModes,

    subtotal,
    savedTotals: persistence.savedTotals,
    totals,
    calculationSettings: coContext?.settings,
    footerAmounts,
    totalsStatus: totals ? "ready" : coContextStatus === "loading" ? "loading" : "unavailable",
    totalsError: totals
      ? ""
      : coContextError ||
        coContextMissingMessage(missingTotalsInputs) ||
        "An item or header amount is invalid. Check quantities, prices, discounts, GST Fixed and Rounding Diff.",
    retryCoContext,
    defaultLineGstType: defaultCoGstType(savedOrder?.header.gstType, originalCustomer.current?.gstType, coContext?.defaultGstType),
    coTaxOptions: Object.entries(coContext?.taxRates ?? {}).map(([id, rate]) => ({
      id,
      text: gstRateLabel(id, rate),
    })),
    resetOrder,
    confirmResetOrder,
    resetConfirmationOpen,
    cancelResetOrder,
    acceptResetOrder,
    exit,
  };
}

export type CustomerSalesAddState = ReturnType<typeof useCustomerSalesAdd>;

import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptyDeliveryModeDraft,
  createInitialDeliveryModes,
} from "@/purchase/delivery-mode/data/delivery-mode-mock-data";
import type {
  DeliveryModeDraft,
  DeliveryModeRow,
  DeliveryModeSort,
  DeliveryModeSortKey,
} from "@/purchase/delivery-mode/types/delivery-mode.types";

export const DELIVERY_MODE_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_DELIVERY_MODE_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Mode and Description are required.";

function matchesModeFilter(row: DeliveryModeRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.mode.toLocaleLowerCase().includes(term);
}

function compareRows(
  first: DeliveryModeRow,
  second: DeliveryModeRow,
  sort: DeliveryModeSort,
) {
  const firstValue = first[sort.key];
  const secondValue = second[sort.key];
  if (firstValue === secondValue) return 0;
  if (firstValue === "") return 1;
  if (secondValue === "") return -1;
  const comparison = firstValue.localeCompare(secondValue, undefined, {
    numeric: true,
    sensitivity: "base",
  });
  return sort.direction === "asc" ? comparison : -comparison;
}

export function useDeliveryMode() {
  const message = useAppMessage();
  const [rows, setRows] = useState<DeliveryModeRow[]>(createInitialDeliveryModes);
  const [filterText, setFilterTextState] = useState("");
  const [sort, setSort] = useState<DeliveryModeSort>({
    key: "mode",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_DELIVERY_MODE_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<DeliveryModeDraft>(createEmptyDeliveryModeDraft);
  const [draft, setDraft] = useState<DeliveryModeDraft>(createEmptyDeliveryModeDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const idCounter = useRef(0);

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesModeFilter(row, filterText)),
    [filterText, rows],
  );

  const sortedRows = useMemo(
    () =>
      filteredRows
        .map((row, index) => ({ row, index }))
        .sort((first, second) => {
          const comparison = compareRows(first.row, second.row, sort);
          return comparison === 0 ? first.index - second.index : comparison;
        })
        .map(({ row }) => row),
    [filteredRows, sort],
  );

  const totalRows = sortedRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [currentPage, pageSize, sortedRows],
  );

  const setFilterText = (value: string) => {
    setFilterTextState(value);
    setPage(1);
  };

  const toggleSort = (key: DeliveryModeSortKey) => {
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
        : { key, direction: "asc" },
    );
    setPage(1);
  };

  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const changeDraft = <Key extends keyof DeliveryModeDraft>(
    key: Key,
    value: DeliveryModeDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "mode" || key === "description") setDraftError(null);
  };

  const addRow = () => {
    if (draft.mode.trim() === "" || draft.description.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: DeliveryModeRow = {
      mode: draft.mode.trim(),
      description: draft.description.trim(),
      id: `dm-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptyDeliveryModeDraft());
    setDraftError(null);
    message.success("Delivery mode added.");
  };

  const startEdit = (row: DeliveryModeRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof DeliveryModeDraft>(
    key: Key,
    value: DeliveryModeDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    if (key === "mode" || key === "description") setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editDraft.mode.trim() === "" || editDraft.description.trim() === "") {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) =>
        row.id === editingId
          ? {
              mode: editDraft.mode.trim(),
              description: editDraft.description.trim(),
              id: editingId,
            }
          : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptyDeliveryModeDraft());
    setEditError(null);
    message.success("Delivery mode updated.");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptyDeliveryModeDraft());
    setEditError(null);
  };

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingFilteredRows = remainingRows.filter((row) =>
      matchesModeFilter(row, filterText),
    );
    const remainingPages = Math.max(1, Math.ceil(remainingFilteredRows.length / pageSize));

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) cancelEdit();
    setPendingDeleteId(null);
    message.success("Delivery mode deleted.");
  };

  const pendingDeleteRow = rows.find((row) => row.id === pendingDeleteId) ?? null;

  return {
    rows: pagedRows,
    totalRows,
    totalPages,
    page: currentPage,
    pageSize,
    sort,
    filterText,
    isFiltered: filterText.trim() !== "",
    setFilterText,
    toggleSort,
    changePageSize,
    setPage,
    editingId,
    editDraft,
    editError,
    draft,
    draftError,
    pendingDeleteRow,
    changeDraft,
    addRow,
    startEdit,
    changeEdit,
    saveEdit,
    cancelEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}

export type DeliveryModeState = ReturnType<typeof useDeliveryMode>;

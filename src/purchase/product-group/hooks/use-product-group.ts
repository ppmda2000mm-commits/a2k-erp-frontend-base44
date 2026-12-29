import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  createEmptyProductGroupDraft,
  createInitialProductGroups,
} from "@/purchase/product-group/data/product-group-mock-data";
import type {
  ProductGroupDraft,
  ProductGroupRow,
  ProductGroupSort,
  ProductGroupSortKey,
} from "@/purchase/product-group/types/product-group.types";

export const PRODUCT_GROUP_PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_PRODUCT_GROUP_PAGE_SIZE = 10;
const REQUIRED_MESSAGE = "Group and Description are required.";

function matchesGroupFilter(row: ProductGroupRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.group.toLocaleLowerCase().includes(term);
}

function compareRows(
  first: ProductGroupRow,
  second: ProductGroupRow,
  sort: ProductGroupSort,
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

export function useProductGroup() {
  const message = useAppMessage();
  const [rows, setRows] = useState<ProductGroupRow[]>(createInitialProductGroups);
  const [filterText, setFilterTextState] = useState("");
  const [sort, setSort] = useState<ProductGroupSort>({
    key: "group",
    direction: "asc",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PRODUCT_GROUP_PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ProductGroupDraft>(createEmptyProductGroupDraft);
  const [draft, setDraft] = useState<ProductGroupDraft>(createEmptyProductGroupDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const idCounter = useRef(0);

  const filteredRows = useMemo(
    () => rows.filter((row) => matchesGroupFilter(row, filterText)),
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

  const toggleSort = (key: ProductGroupSortKey) => {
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

  const changeDraft = <Key extends keyof ProductGroupDraft>(
    key: Key,
    value: ProductGroupDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "group" || key === "description") setDraftError(null);
  };

  const addRow = () => {
    if (draft.group.trim() === "" || draft.description.trim() === "") {
      setDraftError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    idCounter.current += 1;
    const newRow: ProductGroupRow = {
      group: draft.group.trim(),
      description: draft.description.trim(),
      productManager: draft.productManager.trim(),
      pictureLocation: "",
      id: `pg-new-${idCounter.current}`,
    };
    setRows((current) => [...current, newRow]);
    setDraft(createEmptyProductGroupDraft());
    setDraftError(null);
    message.success("Product group added.");
  };

  const startEdit = (row: ProductGroupRow) => {
    const { id, ...values } = row;
    setEditingId(id);
    setEditDraft(values);
    setEditError(null);
  };

  const changeEdit = <Key extends keyof ProductGroupDraft>(
    key: Key,
    value: ProductGroupDraft[Key],
  ) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    if (key === "group" || key === "description") setEditError(null);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editDraft.group.trim() === "" || editDraft.description.trim() === "") {
      setEditError(REQUIRED_MESSAGE);
      message.warning(REQUIRED_MESSAGE);
      return;
    }

    setRows((current) =>
      current.map((row) =>
        row.id === editingId
          ? {
              group: editDraft.group.trim(),
              description: editDraft.description.trim(),
              productManager: editDraft.productManager.trim(),
              pictureLocation: editDraft.pictureLocation.trim(),
              id: editingId,
            }
          : row,
      ),
    );
    setEditingId(null);
    setEditDraft(createEmptyProductGroupDraft());
    setEditError(null);
    message.success("Product group updated.");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptyProductGroupDraft());
    setEditError(null);
  };

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingFilteredRows = remainingRows.filter((row) =>
      matchesGroupFilter(row, filterText),
    );
    const remainingPages = Math.max(1, Math.ceil(remainingFilteredRows.length / pageSize));

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) cancelEdit();
    setPendingDeleteId(null);
    message.success("Product group deleted.");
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

export type ProductGroupState = ReturnType<typeof useProductGroup>;

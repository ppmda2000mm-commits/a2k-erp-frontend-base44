import { useMemo, useRef, useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import {
  getTotalPages,
  paginateRows,
  sortTableRows,
  toggleTableSort,
  type TableSort,
} from "@/utils/table";

type RowWithId = { id: string };

type EditableListMessages = {
  added: string;
  updated: string;
  deleted: string;
};

type EditableListOptions<
  Row extends RowWithId & Draft,
  Draft extends Record<string, string>,
  SortKey extends Extract<keyof Draft, string>,
> = {
  initialRows: () => Row[];
  createEmptyDraft: () => Draft;
  /** Builds the stored row from a draft; used for both adding and updating. */
  buildRow: (draft: Draft, id: string) => Row;
  /** Builds a new quick-add row; defaults to `buildRow`. */
  buildNewRow?: (draft: Draft, id: string) => Row;
  idPrefix: string;
  defaultSort: TableSort<SortKey>;
  validate: (draft: Draft) => boolean;
  requiredMessage: string;
  messages: EditableListMessages;
  /** Optional text filter applied to the rows before sorting. */
  filterRow?: (row: Row, filterText: string) => boolean;
  /** When set, editing only these draft fields clears the validation message. */
  clearErrorOnKeys?: readonly (keyof Draft)[];
  /** Ask for confirmation when cancelling an edit that has unsaved changes. */
  confirmCancelIfDirty?: boolean;
  defaultPageSize?: number;
};

/**
 * Shared state for editable listing tables: filtering, sorting, pagination,
 * quick-add, inline editing and delete confirmation.
 */
export function useEditableList<
  Row extends RowWithId & Draft,
  Draft extends Record<string, string>,
  SortKey extends Extract<keyof Draft, string>,
>({
  initialRows,
  createEmptyDraft,
  buildRow,
  buildNewRow = buildRow,
  idPrefix,
  defaultSort,
  validate,
  requiredMessage,
  messages,
  filterRow,
  clearErrorOnKeys,
  confirmCancelIfDirty = false,
  defaultPageSize = 10,
}: EditableListOptions<Row, Draft, SortKey>) {
  const message = useAppMessage();
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [filterText, setFilterTextState] = useState("");
  const [sort, setSort] = useState<TableSort<SortKey>>(defaultSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(createEmptyDraft);
  const [draft, setDraft] = useState<Draft>(createEmptyDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [pendingCancelEdit, setPendingCancelEdit] = useState(false);
  const idCounter = useRef(0);

  const filteredRows = useMemo(
    () => (filterRow ? rows.filter((row) => filterRow(row, filterText)) : rows),
    [filterRow, filterText, rows],
  );

  const sortedRows = useMemo(() => sortTableRows(filteredRows, sort), [filteredRows, sort]);

  const totalRows = sortedRows.length;
  const totalPages = getTotalPages(totalRows, pageSize);
  const currentPage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => paginateRows(sortedRows, currentPage, pageSize),
    [currentPage, pageSize, sortedRows],
  );

  const setFilterText = (value: string) => {
    setFilterTextState(value);
    setPage(1);
  };

  const toggleSort = (key: SortKey) => {
    setSort((current) => toggleTableSort(current, key));
    setPage(1);
  };

  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const clearsErrorFor = (key: keyof Draft) =>
    clearErrorOnKeys === undefined || clearErrorOnKeys.includes(key);

  const changeDraft = <Key extends keyof Draft>(key: Key, value: Draft[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (clearsErrorFor(key)) setDraftError(null);
  };

  const addRow = () => {
    if (!validate(draft)) {
      setDraftError(requiredMessage);
      message.warning(requiredMessage);
      return;
    }

    idCounter.current += 1;
    const newRow = buildNewRow(draft, `${idPrefix}-new-${idCounter.current}`);
    setRows((current) => [...current, newRow]);
    setDraft(createEmptyDraft());
    setDraftError(null);
    message.success(messages.added);
  };

  const rowToDraft = (row: Row): Draft => {
    const values = { ...row };
    delete (values as Partial<RowWithId>).id;
    return values;
  };

  const startEdit = (row: Row) => {
    setEditingId(row.id);
    setEditDraft(rowToDraft(row));
    setEditError(null);
    setPendingCancelEdit(false);
  };

  const changeEdit = <Key extends keyof Draft>(key: Key, value: Draft[Key]) => {
    setEditDraft((current) => ({ ...current, [key]: value }));
    if (clearsErrorFor(key)) setEditError(null);
  };

  const discardEdit = () => {
    setEditingId(null);
    setEditDraft(createEmptyDraft());
    setEditError(null);
    setPendingCancelEdit(false);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (!validate(editDraft)) {
      setEditError(requiredMessage);
      message.warning(requiredMessage);
      return;
    }

    setRows((current) =>
      current.map((row) => (row.id === editingId ? buildRow(editDraft, editingId) : row)),
    );
    discardEdit();
    message.success(messages.updated);
  };

  const editingRow = rows.find((row) => row.id === editingId) ?? null;
  const hasEditChanges =
    editingRow !== null &&
    Object.keys(editDraft).some(
      (key) =>
        String(editDraft[key as keyof Draft]) !== String(editingRow[key as keyof Row]),
    );

  const cancelEdit = () => {
    if (!editingId) return;
    if (confirmCancelIfDirty && hasEditChanges) {
      setPendingCancelEdit(true);
      return;
    }
    discardEdit();
  };

  const dismissCancelEdit = () => setPendingCancelEdit(false);

  const requestDelete = (id: string) => setPendingDeleteId(id);
  const cancelDelete = () => setPendingDeleteId(null);

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    const id = pendingDeleteId;
    const remainingRows = rows.filter((row) => row.id !== id);
    const remainingFilteredRows = filterRow
      ? remainingRows.filter((row) => filterRow(row, filterText))
      : remainingRows;
    const remainingPages = getTotalPages(remainingFilteredRows.length, pageSize);

    setRows(remainingRows);
    setPage((current) => Math.min(current, remainingPages));
    if (editingId === id) discardEdit();
    setPendingDeleteId(null);
    message.success(messages.deleted);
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
    editingRow,
    editDraft,
    editError,
    draft,
    draftError,
    pendingDeleteRow,
    pendingCancelEdit,
    changeDraft,
    addRow,
    startEdit,
    changeEdit,
    saveEdit,
    cancelEdit,
    dismissCancelEdit,
    discardEdit,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}

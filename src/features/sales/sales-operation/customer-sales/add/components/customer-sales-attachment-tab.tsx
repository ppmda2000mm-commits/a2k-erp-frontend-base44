import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useRef, useState } from "react";
import { FilePlus2, Upload, X, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import "../css/customer-sales-attachment.css";

type AttachmentItem = {
  id: string;
  file: File;
  status: "Pending" | "Ready";
};

const MAX_FILE_SIZE = 25 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "gif",
  "jpg",
  "jpeg",
  "png",
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "csv",
  "msg",
  "html",
  "htm",
];

const ACCEPTED_FILES = ALLOWED_EXTENSIONS.map((extension) => `.${extension}`).join(",");

export function CustomerSalesAttachmentTab() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const addFiles = (files: FileList | null) => {
    if (!files) return;

    setError("");
    setMessage("");

    const accepted: AttachmentItem[] = [];
    const errors: string[] = [];

    Array.from(files).forEach((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        errors.push(`${file.name}: Unsupported file type`);
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: Exceeds 25 MB`);
        return;
      }

      accepted.push({
        id: crypto.randomUUID(),
        file,
        status: "Pending",
      });
    });

    setAttachments((previous) => [...previous, ...accepted]);

    if (errors.length) {
      setError(errors.join(". "));
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const startUpload = () => {
    setError("");

    if (attachments.length === 0) {
      setError("Please add files before uploading.");
      return;
    }

    setMessage("Files are queued locally. Upload API is not connected yet.");
  };

  const cancelUpload = () => {
    setAttachments([]);
    setError("");
    setMessage("");
  };

  const removeFile = (id: string) => {
    setAttachments((previous) => previous.filter((item) => item.id !== id));
  };

  const formatFileSize = (size: number) => {
    return `${(size / 1024 / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="so-attachment">
      <div className="so-attachment-toolbar">
        <div className="so-attachment-actions">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ACCEPTED_FILES}
            hidden
            onChange={(event) => addFiles(event.target.files)}
          />

          <Button type="button" size="sm" onClick={() => fileInputRef.current?.click()}>
            <FilePlus2 className="size-4" />
            Add Files...
          </Button>

          <Button type="button" size="sm" onClick={startUpload}>
            <Upload className="size-4" />
            Start Upload
          </Button>

          <Button type="button" size="sm" onClick={cancelUpload}>
            <X className="size-4" />
            Cancel Upload
          </Button>
        </div>

        <p className="so-attachment-hint">
          Allowed file types: gif, jpg, jpeg, png, pdf, doc, docx, xls, xlsx, csv, msg, html, htm
          <span> | Max size: 25 MB</span>
        </p>
      </div>

      {error && (
        <p className="so-attachment-error" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="so-attachment-message" role="status">
          {message}
        </p>
      )}

      <div className="so-attachment-table-wrap">
        <ResizableTable className="so-attachment-table">
          <thead>
            <tr>
              <ResizableTableHead>Date &amp; Time</ResizableTableHead>
              <ResizableTableHead>File</ResizableTableHead>
              <ResizableTableHead>Attachment Name</ResizableTableHead>
              <ResizableTableHead>By</ResizableTableHead>
              <ResizableTableHead>Action</ResizableTableHead>
            </tr>
          </thead>

          <tbody>
            {attachments.length === 0 ? (
              <tr>
                <td colSpan={5} className="so-attachment-empty">
                  No data available in table
                </td>
              </tr>
            ) : (
              attachments.map((item) => (
                <tr key={item.id}>
                  <td>—</td>
                  <td>{item.file.name}</td>
                  <td>
                    {item.file.name}
                    <span className="so-attachment-size">{formatFileSize(item.file.size)}</span>
                  </td>
                  <td>—</td>
                  <td>
                    <button
                      type="button"
                      className="so-attachment-remove"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() => removeFile(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </ResizableTable>
      </div>
    </div>
  );
}

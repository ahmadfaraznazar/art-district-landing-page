"use client";

import React, { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import {
  Upload,
  FileText,
  FileSpreadsheet,
  ImageIcon,
  File as FileGenericIcon,
  X,
  ExternalLink,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { uploadCrmFile } from "@/lib/crm/media";

export interface DocumentUploaderProps {
  /** Hosted URL of the uploaded document (for URL-bound forms) */
  value?: string;
  /** Callback when a document is uploaded and returns a URL */
  onChange?: (url: string, file?: File) => void;
  /** Raw local File object (for forms that submit the File directly) */
  file?: File | null;
  /** Callback when the selected File changes */
  onFileChange?: (file: File | null) => void;
  /** Custom upload function if caller wants to handle uploading */
  onUpload?: (file: File) => Promise<string>;
  /** Cloudinary folder or upload place (defaults to 'documents') */
  folder?: string;
  /** Label displayed above the uploader */
  label?: string;
  /** Informational note or hint */
  note?: string;
  /** Marks the field as required in the UI */
  required?: boolean;
  /** Max file size in megabytes (default: 10) */
  maxMb?: number;
  /** Accepted file extensions or MIME types */
  accept?: string[];
  /** Custom container class */
  className?: string;
  /** Disable interactions */
  disabled?: boolean;
}

const DEFAULT_ACCEPTED = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".csv",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
];

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function getFileIcon(nameOrUrl: string) {
  const clean = nameOrUrl.split("?")[0] || "";
  const parts = clean.split(".");
  const ext = (parts[parts.length - 1] || "").toLowerCase();
  if (ext === "pdf") {
    return <FileText size={22} className="text-rose-500 shrink-0" />;
  }
  if (ext === "doc" || ext === "docx") {
    return <FileText size={22} className="text-blue-500 shrink-0" />;
  }
  if (ext === "xls" || ext === "xlsx" || ext === "csv") {
    return <FileSpreadsheet size={22} className="text-emerald-500 shrink-0" />;
  }
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(ext)) {
    return <ImageIcon size={22} className="text-amber-600 shrink-0" />;
  }
  return <FileGenericIcon size={22} className="text-slate-500 shrink-0" />;
}

function extractFilename(urlOrName?: string): string {
  if (!urlOrName) return "";
  try {
    const withoutQuery = urlOrName.split("?")[0] || "";
    const segments = withoutQuery.split("/");
    return decodeURIComponent(segments[segments.length - 1] || urlOrName);
  } catch {
    return urlOrName;
  }
}

export function DocumentUploader({
  value,
  onChange,
  file,
  onFileChange,
  onUpload,
  folder = "documents",
  label,
  note,
  required = false,
  maxMb = 10,
  accept = DEFAULT_ACCEPTED,
  className,
  disabled = false,
}: DocumentUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Derive active display values
  const currentFileName = file?.name || extractFilename(value);
  const hasDocument = Boolean(file || (value && value.trim().length > 0));

  const validateFile = (selectedFile: File): boolean => {
    setError(null);

    // Size validation
    if (selectedFile.size > maxMb * 1024 * 1024) {
      const msg = `File size (${formatBytes(selectedFile.size)}) exceeds the ${maxMb}MB limit.`;
      setError(msg);
      toast.error(msg);
      return false;
    }

    // Extension validation
    const ext = `.${(selectedFile.name.split(".").pop() || "").toLowerCase()}`;
    const isAcceptedExt = accept.some((a) => {
      if (a.startsWith(".")) return a.toLowerCase() === ext;
      return selectedFile.type.match(new RegExp(a.replace("*", ".*")));
    });

    if (!isAcceptedExt && accept.length > 0) {
      const msg = `Invalid file type. Allowed formats: ${accept.join(", ")}`;
      setError(msg);
      toast.error(msg);
      return false;
    }

    return true;
  };

  const handleSelectedFile = async (selectedFile?: File | null) => {
    if (!selectedFile || disabled || uploading) return;

    if (!validateFile(selectedFile)) {
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    // In file-only mode (caller will handle submit), just emit file
    if (onFileChange) {
      onFileChange(selectedFile);
    }

    // If onChange is provided, perform upload to backend/Cloudinary
    if (onChange) {
      setUploading(true);
      setError(null);
      try {
        let uploadedUrl = "";
        if (onUpload) {
          uploadedUrl = await onUpload(selectedFile);
        } else {
          uploadedUrl = await uploadCrmFile(selectedFile, folder);
        }

        if (!uploadedUrl) {
          throw new Error("Upload response did not return a valid URL.");
        }

        onChange(uploadedUrl, selectedFile);
        toast.success(`Document "${selectedFile.name}" attached successfully.`);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Failed to upload document. Please try again.";
        setError(msg);
        toast.error(msg);
      } finally {
        setUploading(false);
        if (inputRef.current) inputRef.current.value = "";
      }
    } else {
      toast.success(`Document "${selectedFile.name}" selected.`);
    }
  };

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    handleSelectedFile(f);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled || uploading) return;
    const f = e.dataTransfer.files?.[0];
    handleSelectedFile(f);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled && !uploading) setDragging(true);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled || uploading) return;
    setError(null);
    if (onFileChange) onFileChange(null);
    if (onChange) onChange("", undefined);
    if (inputRef.current) inputRef.current.value = "";
    toast.info("Document removed.");
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-ink">
            {label}
            {required && <span className="text-red-500 ml-0.5">*</span>}
          </label>
          {note && <span className="text-[11px] text-slate-500">{note}</span>}
        </div>
      )}

      {hasDocument ? (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-line bg-canvas-subtle transition-all shadow-2xs hover:border-[#D5CEC0]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-white border border-line flex items-center justify-center shrink-0 shadow-2xs">
              {getFileIcon(currentFileName)}
            </div>
            <div className="min-w-0">
              <p
                className="text-xs font-semibold text-ink truncate"
                title={currentFileName}
              >
                {currentFileName}
              </p>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500 font-medium">
                {file ? <span>{formatBytes(file.size)}</span> : null}
                <span className="inline-flex items-center gap-1 text-emerald-700 font-sans font-medium text-[10.5px]">
                  <CheckCircle2 size={12} className="text-emerald-600" />
                  Attached
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {value && (
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg text-slate-500 hover:text-navy hover:bg-white border border-transparent hover:border-line transition-colors"
                title="View document"
              >
                <ExternalLink size={14} />
              </a>
            )}
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
              className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white border border-line text-ink hover:bg-gold-bg transition-colors cursor-pointer disabled:opacity-50"
            >
              Change
            </button>
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={handleRemove}
              className="p-1.5 rounded-lg text-[#A23B3B] hover:bg-[#F5E4E2] transition-colors cursor-pointer disabled:opacity-50"
              title="Remove document"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => !disabled && !uploading && inputRef.current?.click()}
          onKeyDown={(e) =>
            e.key === "Enter" && !disabled && !uploading && inputRef.current?.click()
          }
          onDragOver={handleDragOver}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center transition-all cursor-pointer outline-none",
            dragging
              ? "border-gold-deep bg-[#F7F3EA]"
              : "border-line bg-[#FBFAF7] hover:border-gold hover:bg-[#F7F3EA]/40",
            disabled && "opacity-50 pointer-events-none cursor-not-allowed"
          )}
        >
          {uploading ? (
            <div className="flex flex-col items-center justify-center py-2">
              <Loader2 size={24} className="animate-spin text-gold-deep mb-2" />
              <p className="text-xs font-semibold text-ink">
                Uploading document to secure storage…
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 font-medium">
                Please wait a moment
              </p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-gold-bg flex items-center justify-center text-gold-deep shadow-2xs">
                {dragging ? <Upload size={20} /> : <FileText size={20} />}
              </div>
              <div>
                <p className="text-xs font-medium text-ink">
                  <span className="text-gold-deep font-bold">Click to upload</span>{" "}
                  or drag &amp; drop proof document
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  PDF, DOCX, XLSX, PNG, JPG · Max {maxMb}MB
                </p>
              </div>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept.join(",")}
        onChange={handleInput}
        className="hidden"
        disabled={disabled || uploading}
      />

      {error && (
        <p className="text-xs text-[#A23B3B] font-medium" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { base44 } from "@/api/base44Client";

export default function ImportDropzone({ onImportDone }) {
  const [dragging, setDragging] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  const processFile = async (file) => {
    setError(null);
    setResult(null);
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await base44.functions.invoke("importContacts", formData);
    const data = res.data;

    if (data.error) {
      setError(data.error);
    } else {
      setResult({ count: data.count, skipped: data.skipped });
      onImportDone();
    }
    setLoading(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
    e.target.value = "";
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => !loading && inputRef.current?.click()}
      className={cn(
        "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all select-none",
        dragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border bg-muted/30 hover:border-primary/50 hover:bg-muted/50",
        loading && "pointer-events-none opacity-70"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={onFileChange}
      />

      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-muted border-t-primary rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground">Uploading and importing contacts…</p>
        </div>
      ) : result ? (
        <div className="flex flex-col items-center gap-2">
          <CheckCircle className="h-10 w-10 text-emerald-500" />
          <p className="font-semibold text-emerald-600">{result.count} contacts imported!</p>
          {result.skipped > 0 && (
            <p className="text-xs text-muted-foreground">{result.skipped} rows skipped (missing name)</p>
          )}
          <Button variant="ghost" size="sm" className="mt-1 text-muted-foreground" onClick={(e) => { e.stopPropagation(); setResult(null); }}>
            <X className="h-3.5 w-3.5 mr-1" /> Dismiss
          </Button>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-2">
          <AlertCircle className="h-10 w-10 text-destructive" />
          <p className="text-sm text-destructive font-medium">{error}</p>
          <Button variant="ghost" size="sm" className="mt-1" onClick={(e) => { e.stopPropagation(); setError(null); }}>Try again</Button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className={cn("h-14 w-14 rounded-xl flex items-center justify-center transition-colors", dragging ? "bg-primary/10" : "bg-muted")}>
            {dragging ? <Upload className="h-7 w-7 text-primary" /> : <FileSpreadsheet className="h-7 w-7 text-muted-foreground" />}
          </div>
          <div>
            <p className="font-medium">{dragging ? "Drop to import" : "Drag & drop your Excel or CSV file"}</p>
            <p className="text-sm text-muted-foreground mt-0.5">or click to browse · .xlsx, .xls, .csv · large files supported</p>
          </div>
          <p className="text-xs text-muted-foreground/60">Columns: Name, Email, Company, Status</p>
        </div>
      )}
    </div>
  );
}
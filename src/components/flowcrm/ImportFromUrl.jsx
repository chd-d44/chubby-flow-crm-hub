import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function ImportFromUrl({ onImportDone }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImport = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const res = await base44.functions.invoke("importContactsFromUrl", { url: url.trim() });
    const data = res.data;

    if (data.error) {
      setError(data.error);
    } else {
      setResult({ count: data.count, skipped: data.skipped });
      onImportDone();
      setUrl("");
    }
    setLoading(false);
  };

  return (
    <div className="bg-card border rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Link className="h-4 w-4" />
        Import from URL
      </div>
      <p className="text-xs text-muted-foreground/70">
        Paste a public CSV or Excel URL — e.g. a <strong>Google Sheet</strong> published as CSV
        &nbsp;(<em>File → Share → Publish to web → CSV</em>), Dropbox, OneDrive, or any direct file link.
      </p>
      <div className="flex gap-2">
        <Input
          placeholder="https://docs.google.com/spreadsheets/d/.../export?format=csv"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(null); setResult(null); }}
          className="text-sm"
        />
        <Button onClick={handleImport} disabled={!url.trim() || loading} className="shrink-0">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Import"}
        </Button>
      </div>
      {result && (
        <p className="text-sm text-emerald-600 flex items-center gap-1.5">
          <CheckCircle className="h-4 w-4" /> {result.count} contacts imported
          {result.skipped > 0 && ` · ${result.skipped} skipped`}
        </p>
      )}
      {error && (
        <p className="text-sm text-destructive flex items-center gap-1.5">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}
    </div>
  );
}
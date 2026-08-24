import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createWorker } from "tesseract.js";
import { Upload, AlertTriangle, CheckCircle2 } from "lucide-react";
import { billService } from "../services/billService.js";
import { getErrorMessage } from "../services/api.js";
import { PROVIDERS } from "../utils/constants.js";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Best-effort field extraction from raw OCR text. Bill layouts vary a lot,
// so this is intentionally treated as a starting point the user must
// review and correct - never saved silently.
function extractFields(text) {
  const fields = {};

  const unitsMatch = text.match(/units?[:\s]+(\d{1,5})/i);
  if (unitsMatch) fields.unitsConsumed = unitsMatch[1];

  const amountMatch = text.match(/(?:amount|total|payable)[:\s]+(?:rs\.?|pkr)?\s*([\d,]{3,10})/i);
  if (amountMatch) fields.amount = amountMatch[1].replace(/,/g, "");

  const billNoMatch = text.match(/(?:bill\s*(?:no|number)|reference)[:\s#]+([a-z0-9\-]{4,20})/i);
  if (billNoMatch) fields.billNumber = billNoMatch[1];

  const dueDateMatch = text.match(/due\s*date[:\s]+([\d]{1,2}[\/\-][\d]{1,2}[\/\-][\d]{2,4})/i);
  if (dueDateMatch) fields.dueDateRaw = dueDateMatch[1];

  const readingMatch = text.match(/(?:current|present)\s*reading[:\s]+(\d{1,7})/i);
  if (readingMatch) fields.currentReading = readingMatch[1];

  const prevReadingMatch = text.match(/previous\s*reading[:\s]+(\d{1,7})/i);
  if (prevReadingMatch) fields.previousReading = prevReadingMatch[1];

  for (const p of PROVIDERS) {
    if (text.toLowerCase().includes(p.toLowerCase().replace("-", ""))) {
      fields.provider = p;
      break;
    }
  }

  return fields;
}

export default function BillUploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | running | done | error
  const [progress, setProgress] = useState(0);
  const [rawText, setRawText] = useState("");
  const [confidence, setConfidence] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setError("Unsupported file type. Please upload a JPG, PNG, or WebP image.");
      return;
    }
    setError("");
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus("idle");
    setForm(null);
  };

  const runOCR = async () => {
    if (!file) return;
    setStatus("running");
    setProgress(0);
    setError("");
    try {
      const worker = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100));
        },
      });
      const { data } = await worker.recognize(file);
      await worker.terminate();

      setRawText(data.text);
      setConfidence(Math.round(data.confidence));

      const extracted = extractFields(data.text);
      setForm({
        provider: extracted.provider || "",
        billNumber: extracted.billNumber || "",
        billingMonth: "",
        dueDate: "",
        previousReading: extracted.previousReading || "",
        currentReading: extracted.currentReading || "",
        unitsConsumed: extracted.unitsConsumed || "",
        amount: extracted.amount || "",
        taxes: "",
      });
      setStatus("done");
    } catch (err) {
      console.error(err);
      setError("OCR extraction failed. You can still enter the bill details manually below.");
      setForm({
        provider: "", billNumber: "", billingMonth: "", dueDate: "",
        previousReading: "", currentReading: "", unitsConsumed: "", amount: "", taxes: "",
      });
      setStatus("error");
    }
  };

  const onSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError("");
    try {
      await billService.create({
        ...form,
        extractedByOCR: status === "done",
        originalFileName: file?.name,
      });
      navigate("/bills");
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold">Smart Bill Reader</h1>
        <p className="text-sm text-ink-400">Upload a photo of your bill — we'll try to extract the details for you to review.</p>
      </div>

      <div className="card">
        <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-ink-100 dark:border-ink-700 rounded-xl py-10 cursor-pointer hover:border-brand-400 transition">
          <Upload className="text-ink-400" />
          <span className="text-sm text-ink-400">Click to select a JPG, PNG, or WebP image</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onFileChange} />
        </label>

        {error && (
          <p className="text-sm text-red-600 flex items-center gap-2 mt-3"><AlertTriangle size={16} /> {error}</p>
        )}

        {preview && (
          <div className="mt-4">
            <img src={preview} alt="Bill preview" className="max-h-64 rounded-lg mx-auto border border-ink-100 dark:border-ink-700" />
          </div>
        )}

        {file && status !== "running" && status === "idle" && (
          <button className="btn-primary mt-4 w-full" onClick={runOCR}>Extract bill details</button>
        )}

        {status === "running" && (
          <div className="mt-4">
            <div className="h-2 rounded-full bg-ink-100 dark:bg-ink-700 overflow-hidden">
              <div className="h-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-ink-400 mt-2">Reading your bill... {progress}%</p>
          </div>
        )}

        {status === "done" && confidence !== null && confidence < 60 && (
          <p className="text-sm text-amber-600 flex items-center gap-2 mt-3">
            <AlertTriangle size={16} /> Low OCR confidence ({confidence}%). Double-check every field below.
          </p>
        )}
        {status === "done" && confidence !== null && confidence >= 60 && (
          <p className="text-sm text-brand-600 flex items-center gap-2 mt-3">
            <CheckCircle2 size={16} /> Extraction confidence: {confidence}%. Please verify before saving.
          </p>
        )}
      </div>

      {form && (
        <form onSubmit={onSave} className="card space-y-4">
          <h3 className="font-semibold">Review and confirm</h3>
          {saveError && <p className="text-sm text-red-600">{saveError}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Provider</label>
              <select required className="input" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })}>
                <option value="">Select</option>
                {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Bill number</label>
              <input className="input" value={form.billNumber} onChange={(e) => setForm({ ...form, billNumber: e.target.value })} />
            </div>
            <div>
              <label className="label">Billing month</label>
              <input type="month" required className="input" value={form.billingMonth} onChange={(e) => setForm({ ...form, billingMonth: e.target.value })} />
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Previous reading</label>
              <input type="number" className="input" value={form.previousReading} onChange={(e) => setForm({ ...form, previousReading: e.target.value })} />
            </div>
            <div>
              <label className="label">Current reading</label>
              <input type="number" className="input" value={form.currentReading} onChange={(e) => setForm({ ...form, currentReading: e.target.value })} />
            </div>
            <div>
              <label className="label">Units consumed</label>
              <input type="number" required className="input" value={form.unitsConsumed} onChange={(e) => setForm({ ...form, unitsConsumed: e.target.value })} />
            </div>
            <div>
              <label className="label">Amount (PKR)</label>
              <input type="number" required className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
          </div>
          <button className="btn-primary w-full" disabled={saving}>{saving ? "Saving..." : "Save bill"}</button>
        </form>
      )}
    </div>
  );
}

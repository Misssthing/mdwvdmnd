import fs from "fs";
import path from "path";

function readDoc(file: string) {
  const full = path.join(process.cwd(), "docs", file);
  try {
    return fs.readFileSync(full, "utf8");
  } catch {
    return "";
  }
}

export default function PrivacyPage() {
  const content = readDoc("privacy.md");
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-slate-900">Privacy</h1>
      <p className="text-slate-600">
        Kernpunten uit onze privacy-aanpak. Zie ook de `docs/privacy.md` voor de bron.
      </p>
      <div className="prose max-w-3xl whitespace-pre-wrap rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
        {content || "Geen inhoud gevonden."}
      </div>
    </div>
  );
}

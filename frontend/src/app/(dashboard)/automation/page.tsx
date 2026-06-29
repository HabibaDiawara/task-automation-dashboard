import { ar } from "@/lib/i18n";

export default function AutomationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{ar.automation.title}</h1>
        <p className="mt-1 text-slate-600">{ar.automation.subtitle}</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          {ar.automation.ruleTitle}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{ar.automation.ruleDesc}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800">
            {ar.automation.trigger}
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
            {ar.automation.active}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            {ar.automation.priority}
          </span>
        </div>
        <p className="mt-4 text-xs text-slate-500">
          {ar.automation.apiHint}{" "}
          <code className="rounded bg-slate-100 px-1" dir="ltr">
            POST /api/v1/automation-rules
          </code>
        </p>
      </div>
    </div>
  );
}

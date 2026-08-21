"use client";

import { useState } from "react";

export default function AdminPanel({ rounds }: { rounds: any[] }) {
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);

  async function postForm(url: string, form: FormData) {
    setBusy(true);
    setResult("");
    const res = await fetch(url, { method: "POST", body: form });
    const data = await res.json();
    setBusy(false);
    setResult(JSON.stringify(data, null, 2));
  }
  async function postJson(url: string, body: any) {
    setBusy(true);
    setResult("");
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setBusy(false);
    setResult(JSON.stringify(data, null, 2));
  }

  return (
    <div className="space-y-8">
      <form
        className="rounded-2xl border p-5"
        onSubmit={(e) => {
          e.preventDefault();
          postForm("/api/fantasy/admin/setup", new FormData(e.currentTarget));
        }}
      >
        <h2 className="text-xl font-bold">
          Create / Update Round + Import Roster
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            name="competitionName"
            defaultValue="RBL Finals 2026"
            className="rounded-xl border px-3 py-2"
            placeholder="Competition name"
          />
          <input
            name="competitionSlug"
            defaultValue="rbl-finals-2026"
            className="rounded-xl border px-3 py-2"
            placeholder="Competition slug"
          />
          <input
            name="gameName"
            defaultValue="Finals Game 2"
            className="rounded-xl border px-3 py-2"
            placeholder="Game name"
          />
          <input
            name="livestatsUrl"
            required
            className="rounded-xl border px-3 py-2"
            placeholder="LiveStats URL or game ID"
          />
          <label className="text-sm">
            Starts at
            <input
              name="startsAt"
              type="datetime-local"
              required
              className="mt-1 w-full rounded-xl border px-3 py-2"
            />
          </label>
          <label className="text-sm">
            Locks at
            <input
              name="locksAt"
              type="datetime-local"
              required
              className="mt-1 w-full rounded-xl border px-3 py-2"
            />
          </label>
          <label className="sm:col-span-2 text-sm">
            Optional data.json fallback
            <input
              name="jsonFile"
              type="file"
              accept="application/json,.json"
              className="mt-1 block w-full"
            />
          </label>
        </div>
        <button
          disabled={busy}
          className="mt-4 rounded-xl bg-black px-4 py-2 font-bold text-white"
        >
          Setup Round
        </button>
      </form>

      <div className="space-y-4">
        {rounds.map((r) => (
          <div key={r.id} className="rounded-2xl border p-5">
            <h3 className="font-bold">{r.name}</h3>
            <p className="text-sm opacity-70">
              {r.game?.name} · {r.game?.external_game_id}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                disabled={busy}
                onClick={() => {
                  const f = new FormData();
                  f.set("gameId", r.game.id);
                  postForm("/api/fantasy/admin/sync", f);
                }}
                className="rounded-lg border px-3 py-2"
              >
                Sync Final Stats
              </button>
              <label className="rounded-lg border px-3 py-2 cursor-pointer">
                Upload data.json
                <input
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const f = new FormData();
                    f.set("gameId", r.game.id);
                    f.set("jsonFile", file);
                    postForm("/api/fantasy/admin/sync", f);
                  }}
                />
              </label>
              <button
                disabled={busy}
                onClick={() =>
                  postJson("/api/fantasy/admin/calculate", { roundId: r.id })
                }
                className="rounded-lg border px-3 py-2"
              >
                Calculate Scores
              </button>
              <button
                disabled={busy}
                onClick={() =>
                  postJson("/api/fantasy/admin/publish", { roundId: r.id })
                }
                className="rounded-lg bg-black px-3 py-2 text-white"
              >
                Publish
              </button>
            </div>
          </div>
        ))}
      </div>
      {result && (
        <pre className="overflow-auto rounded-xl bg-neutral-950 p-4 text-xs text-white">
          {result}
        </pre>
      )}
    </div>
  );
}

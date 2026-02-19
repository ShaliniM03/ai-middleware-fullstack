import React, { useMemo, useState } from "react";
import { usePromptMutation } from "./services/api";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import './styles.css'

const schema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  targetLanguage: z.enum(["en", "es", "fr", "de"], {
    required_error: "Choose a language",
  }),
});

function useDebounced(value, delay) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function App() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const debouncedSearch = useDebounced(search, 300);

  const [trigger, { data, isLoading, error }] = usePromptMutation();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm({
    mode: "onChange",
    resolver: zodResolver(schema),
    defaultValues: { targetLanguage: "en" },
  });

  const onSubmit = (values) => {
    setPage(1);
    trigger({ ...values, page: 1, pageSize });
  };

  const onLoadMore = () => {
    const next = (data?.pagination?.page || 1) + 1;
    setPage(next);
    trigger({ ...watch(), page: next, pageSize });
  };

  const insights = useMemo(() => {
    let list = data?.insights ?? [];
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) || i.text.toLowerCase().includes(q),
      );
    }
    list = [...list].sort((a, b) => {
      const cmp = a.title.localeCompare(b.title);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [data, debouncedSearch, sortAsc]);

  const total = data?.pagination?.total || 0;
  const canLoadMore =
    (data?.pagination?.page || 1) * (data?.pagination?.pageSize || pageSize) <
    total;

  return (
    <div className="container">
      <h1>AI Middleware UI</h1>
      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row">
            <div style={{ flex: 1, minWidth: 280 }}>
              <label>Prompt</label>
              <input
                placeholder="Ask something meaningful"
                {...register("prompt")}
                className="prompt_input"
              />
              {errors.prompt && (
                <div className="error">{errors.prompt.message}</div>
              )}
            </div>
            <div>
              <label>Target Language</label>
              <select {...register("targetLanguage")}>
                <option value="en">en</option>
                <option value="es">es</option>
                <option value="fr">fr</option>
                <option value="de">de</option>
              </select>
              {errors.targetLanguage && (
                <div className="error">{errors.targetLanguage.message}</div>
              )}
            </div>
            <div style={{ alignSelf: "end" }}>
              <button type="submit" disabled={!isValid || isLoading}>
                {isLoading ? "Loading..." : "Submit"}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="row controls">
          <input
            placeholder="Search insights..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search_input"
          />
          <button onClick={() => setSortAsc((s) => !s)}>
            Sort: {sortAsc ? "A→Z" : "Z→A"}
          </button>
          {data && <span className="badge">Total: {total}</span>}
        </div>
      </div>

      {error && (
        <div className="card" style={{ borderColor: "#b91c1c" }}>
          {(() => {
            const detail = error?.data || {};
            if (detail?.status === "NEEDS_CLARIFICATION") {
              return (
                <div>NEEDS_CLARIFICATION: Please provide more details.</div>
              );
            }
            return (
              <pre style={{ whiteSpace: "pre-wrap" }}>
                {JSON.stringify(detail, null, 2)}
              </pre>
            );
          })()}
        </div>
      )}

      {insights.length > 0 && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Text</th>
                <th>Metadata</th>
              </tr>
            </thead>
            <tbody>
              {insights.map((i) => (
                <tr key={i.id}>
                  <td>{i.title}</td>
                  <td>{i.text}</td>
                  <td>
                    <code className="badge">{JSON.stringify(i.metadata)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {canLoadMore && (
            <div style={{ marginTop: "0.75rem" }}>
              <button onClick={onLoadMore}>Load more</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

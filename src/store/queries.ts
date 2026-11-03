import { createQueries } from "tinybase";
import { store } from "./store";

export const queries = createQueries(store);

queries.setQueryDefinition("sessionsByMonth", "sessions", ({ select }) => {
  select("protocolId");
  select("startedAt");
  select("actualDurationMs");
  select("status");
  select((getTableCell) => {
    const d = new Date(getTableCell("startedAt") as number);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }).as("monthKey");
});

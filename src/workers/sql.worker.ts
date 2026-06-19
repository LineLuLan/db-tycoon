import { runSqlAttempt } from "@/lib/game/sql";

export interface SqlWorkerRequest {
  requestId: string;
  seedSql: string;
  userSql: string;
}

self.onmessage = async (event: MessageEvent<SqlWorkerRequest>) => {
  const { requestId, seedSql, userSql } = event.data;
  const result = await runSqlAttempt({
    seedSql,
    userSql,
    locateFile: () => "/sql-wasm.wasm",
  });

  self.postMessage({
    requestId,
    result,
  });
};

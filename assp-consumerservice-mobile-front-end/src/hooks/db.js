import Dexie from "dexie";

export const db = new Dexie('consumerservice_region');
db.version(1).stores({
  regionList: 'id, code, name, pid, pids, pidsName', // Primary key and indexed props
});

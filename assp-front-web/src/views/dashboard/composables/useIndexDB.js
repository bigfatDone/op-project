import { openDB } from "idb";

export const useIndexDB = () => {
  const storeName = "dashboard-chart-store";
  const dbName = "ASSP-index-db";
  async function getDB() {
    // 打开数据库并创建对象存储（如果不存在）
    return await openDB(dbName, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(storeName)) {
          const store = db.createObjectStore(storeName, {
            keyPath: "id",
            autoIncrement: true
          });
          store.createIndex("userId", "userId", { unique: true });
        }
      }
    });
  }

  async function addData(data) {
    const db = await getDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const result = await store.add(data);
    await tx.done;
    console.log("数据已添加");
    return result;
  }

  async function readData() {
    const db = await getDB();
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    const data = await store.getAll(); // 获取所有数据
    await tx.done;
    console.log("数据已读取", data);
    return data;
  }

  async function deleteData() {
    const db = await getDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    await store.clear(); // 删除所有数据
    await tx.done;
    this.data = null;
    console.log("数据已删除");
  }

  async function getChartDataByUserId(userId) {
    const db = await getDB();
    const tx = db.transaction(storeName, "readonly");
    const store = tx.objectStore(storeName);
    // console.log(store.index("userIdIndex"));
    const index = store.index("userId");
    // Get a value from an index:

    // 根据 userId 查询记录
    const searchResult = await index.getAll(userId);

    await tx.done;
    console.log("查询结果：get by userId", searchResult);
    return searchResult && searchResult.length > 0 ? searchResult[0] : null;
  }

  async function updateData(userId, option) {
    const db = await getDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const index = store.index("userId");

    const existingData = await index.get(userId);
    let result = null;
    if (existingData) {
      // 更新现有记录
      const updatedData = { ...existingData, ...option };
      console.log("数据已更新", updatedData);
      result = await store.put(updatedData);
    }

    await tx.done;
    return result;
  }

  async function deleteDataByUserId(userId) {
    const db = await getDB();
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    const index = store.index("userId");

    // 确保 userId 是一个有效的键值
    if (typeof userId !== "number" && typeof userId !== "string") {
      throw new Error("userId 必须是一个有效的键值（数字或字符串）");
    }

    // 查找并删除现有数据
    const existingData = await index.get(userId);
    if (existingData) {
      await store.delete(existingData.id);
      console.log("数据已删除", existingData);
    } else {
      console.log("未找到匹配的数据");
    }

    await tx.done;
  }

  return {
    getDB,
    addData,
    updateData,
    readData,
    deleteData,
    getChartDataByUserId,
    deleteDataByUserId
  };
};

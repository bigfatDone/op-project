export const obj2query = obj => {
  if (!obj || typeof obj !== "object" || obj instanceof Array) {
    return void 0;
  }
  const value = Object.entries(obj)
    .reduce((a, b) => {
      a.push(`${encodeURIComponent(b[0])}=${encodeURIComponent(b[1])}`);
      return a;
    }, [])
    .join("&");
  return value ? `?${value}` : "";
};

export const query2Obj = (url, keyStrFuc) => {
  const queryObj = {};
  if (url.split("?").length > 1) {
    const queryStr = url.split("?")[1];
    if (!queryStr) return queryObj;
    queryStr.split("&").forEach(item => {
      if (item && item.split("=").length > 0) {
        let [key, val] = item.split("=");
        key = keyStrFuc ? keyStrFuc(key) : key;
        if (key) queryObj[key] = val || "";
      }
    });
  }
  return queryObj;
};

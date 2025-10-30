export const SIGN = {
  EQ: "EQ",
  LIKE: "LIKE",
  IN: "IN",
  LTLT: "LTLT",
  LTLE: "LTLE",
  LELT: "LELT",
  BETWEEN: "BETWEEN",
  LT: "LT",
  LE: "LE",
  GT: "GT",
  GE: "GE"
};

export const setValue = (val, sign = SIGN.LIKE) => {
  return {
    value: Array.isArray(val) ? [...val] : [val],
    queryType: sign
  };
};

export const setTableParam = tableName => {};

export function getAsspApiParams(key, value, group, operation, relation) {
  const signList = ["AND", "OR", "LIKE", "IN"];
  if (!signList.includes(relation)) {
    console.error("只允许传入AND,OR,LIKE操作符");
    return null;
  }
  return {
    property: key,
    value: value,
    group: group || "main",
    operation: operation || "LIKE",
    relation: relation
  };
}

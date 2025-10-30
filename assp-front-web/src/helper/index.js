export function rafThrottle(fn) {
  let locked = false;
  return function(...args) {
    if (locked) return;
    locked = true;
    window.requestAnimationFrame(() => {
      fn.apply(this, args);
      locked = false;
    });
  };
}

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

/**
 *  处理工作流中心实例复杂查询和指定返回数据的接口
 * @param {String} table 表名
 * @param {Object} searchParams 搜索字段，搜索字段会自动生成返回字段
 * @returns
 */
export function getFlowCenterParams(table, searchParams, condition = "AND") {
  const signList = [
    "LIKE",
    "EQ",
    "IN",
    "LT",
    "GT",
    "LE",
    "GE",
    "BETWEEN",
    "NE"
  ];
  const _params = {
    formTableName: table,
    selectFieldList: []
  };
  /**
   * 需要搜索的key
   * 1、{key:value}, 搜索key=value的数据
   * 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
   */
  if (searchParams) {
    for (let key in searchParams) {
      // 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
      if (signList.includes(key.toLocaleUpperCase())) {
        if (Object.keys(searchParams[key]).length === 0) continue;
        Object.entries(searchParams[key]).forEach(([_key, _value]) => {
          _params.selectFieldList.push({
            fieldName: _key,
            value:
              typeof _value === "string" || typeof _value === "number"
                ? [_value]
                : _value,
            queryType: key.toLocaleUpperCase()
          });
        });
      } else {
        // 1、{key:value}, 搜索key=value的数据
        _params.selectFieldList.push({
          fieldName: key,
          value: Array.isArray(searchParams[key])
            ? searchParams[key]
            : searchParams[key] == null ||
              searchParams[key] == "" ||
              searchParams[key] == undefined
            ? []
            : [searchParams[key]],
          queryType: "LIKE"
        });
      }
    }
  }
  if (condition === "AND" || !condition) {
    return _params;
  } else {
    const _selectFieldList = _params.selectFieldList;
    _params.selectFieldList = [
      {
        queryType: "OR",
        selectFieldList: _selectFieldList
      }
    ];
    return _params;
  }
}

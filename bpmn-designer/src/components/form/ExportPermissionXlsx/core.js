import { createSheetItem, setHeaderName } from "./sheet";
const PERMISSION_NAME = {
  r: "只读",
  w: "编辑",
  b: "必填",
  n: "隐藏",
}
/**
 * 根据权限值生成对应的字符
 * @param {*} obj
 * @returns
 */
function transformPerjmissionValue(obj) {
  let value = "n";
  if (obj.read && obj.read[0] && obj.read[0].type === "everyone") {
    value = "r";
  }
  if (obj.write && obj.write[0] && obj.write[0].type === "everyone") {
    value = "w";
  }
  if (obj.required && obj.required[0] && obj.required[0].type === "everyone") {
    value = "b";
  }
  return value;
}

/**
 * 将w,r,b,n转成对应的权限对象
 * @param {*} value
 * @returns
 */
function translatePermissionValue(value) {
  let read = [{type: 'none'}];
  let write = [{type: 'none'}];
  let required = [{type: 'none'}];
  if (value === "r") {
    read = [{ type: "everyone" }];
  }
  if (value === "w") {
    write = [{ type: "everyone" }];
  }
  if (value === "b") {
    required = [{ type: "everyone" }];
  }
  return {
    read,
    write,
    required,
  };
}

function handleSheetBooleanValue(val) {
  return val && val.toLocaleLowerCase() === "true";
}

export function isEqualPermissionValue(obj1, obj2, key) {
  const flag1 = obj1[key] && obj1[key][0]
  const flag2 = obj2[key] && obj2[key][0]
  if(flag1 && flag2 && obj1[key][0].type === obj2[key][0].type) {
    return true
  } else {
    return false
  }
}

/**
 * 将流程权限的configData转成sheetData
 * TODO: 目前只导出了字段权限，后续开发子表控制权限
 * @param {*} configData
 * @param {*} nameMap
 * @returns
 */
export function configDataToSheetData(configData, nameMap) {
  /**
   * json结构如下
   * {
   *  "node_id": {
   *    buttonList: [],
   *    permission: [
   *      {
   *        description: "",
   *        entityFieldList: [
   *          {
   *             cannotConfig: null,
   *             customFieldName: "",
   *             description: "",
   *             name: "",
   *             read: [],
   *             required: [],
   *             write: []
   *          }
   *        ],
   *        name: "",
   *        relation: "",
   *        tablePermission: [
   *          {
   *            key: "",
   *            label: "",
   *            value: true
   *          }
   *        ]
   *      }
   *    ],
   *    }
   *  }
   */

  const fieldHeader = [
    setHeaderName("field_name", "建模字段名"),
    setHeaderName("filed_control_name", "表单字段名"),
    setHeaderName("field_key", "字段key"),
    setHeaderName("table_name", "表描述"),
    setHeaderName("table_key", "表名"),
    setHeaderName("cannotConfig", "不可配置字段"),
  ];
  const tableHeader = [
    setHeaderName("table_name", "表描述"),
    setHeaderName("table_key", "表名"),
    setHeaderName("nodeId", "节点ID"),
    setHeaderName('nodeName', '节点名称'),
    setHeaderName("add", "添加"),
    setHeaderName("del", "删除"),
    setHeaderName("required", "必填"),
    setHeaderName("copy", "复制"),
    setHeaderName("hidden", "隐藏"),
  ]
  const fieldData = [];
  const tableData = [];
  const errorNodeIds = [];

  const nodeIds = Object.keys(configData)
    .filter((x) => x.indexOf("Activity") > -1)
    .map((x) => setHeaderName(x, nameMap[x]))
    .sort((a, b) => a.localeCompare(b));

  fieldHeader.push(...nodeIds);
  Object.entries(configData).forEach(([key, value]) => {
    // 遍历Activity的NodeId
    if (key.indexOf("Activity") > -1) {
      const nodeId = setHeaderName(key, nameMap[key]);

      if (!value.permission) {
        errorNodeIds.push(nodeId);
        return;
      }

      value.permission.forEach((table) => {
        const tableName = table.description;
        const tableKey = table.name;

        // TODO:这里存在一个问题，如果表单存在新增字段，这个时候如果没有先对新增的字段初始化，这里导出的字段会有缺失的情况
        // 遍历entityFieldList
        table.entityFieldList.forEach((field) => {
          // 同一个field_name只新建一次sheetItem
          let column = fieldData.find(
            (x) => x[setHeaderName("field_key", "字段key")] === field.name && x[setHeaderName("table_key", "表名")] === tableKey
          );
          if (!column) {
            column = createSheetItem(fieldHeader);
            fieldData.push(column);
          }
          column[setHeaderName("table_name", "表描述")] = tableName;
          column[setHeaderName("table_key", "表名")] = tableKey;
          column[setHeaderName("field_name", "建模字段名")] = field.description;
          column[setHeaderName("field_key", "字段key")] = field.name;
          column[setHeaderName("filed_control_name", "表单字段名")] = field.customFieldName;
          column[setHeaderName("cannotConfig", "不可配置字段")] = field.cannotConfig;
          column[nodeId] = transformPerjmissionValue(field);
        });

        // if(table.relation === 'ONETOMANY') {
          let tableColumn = createSheetItem(tableHeader);
          tableData.push(tableColumn);
          tableColumn[setHeaderName("table_name", "表描述")] = tableName;
          tableColumn[setHeaderName("table_key", "表名")] = tableKey;
          tableColumn[setHeaderName("nodeId", "节点ID")] = key;
          tableColumn[setHeaderName("nodeName", "节点名称")] = nameMap[key];

          // 获取table权限
          table.tablePermission.forEach(item => {
            tableColumn[setHeaderName(item.key, item.label)] = item.value
          })
        // }
      });

    }
  });
  // 排序优先级：表名 > 字段key
  fieldData.sort((a ,b) => {
    if(a[setHeaderName("table_key", "表名")] === b[setHeaderName("table_key", "表名")]) {
      return a[setHeaderName("field_key", "字段key")].localeCompare(b[setHeaderName("field_key", "字段key")])
    } else {
      return a[setHeaderName("table_key", "表名")].localeCompare(b[setHeaderName("table_key", "表名")])
    }
  })
  // fieldData.sort((a, b) => a[setHeaderName("field_key", "字段key")].localeCompare(b[setHeaderName("field_key", "字段key")]));
  return {
    fieldData,
    fieldHeader,
    tableHeader,
    tableData,
    errorNodeIds,
  };
}

function handleFieldSheetData(sheetData) {
  const configData = {}
  const nodeIds = Object.keys(sheetData[0]).filter((x) => x.indexOf("Activity") > -1);
  nodeIds.forEach(nodeId => {
    sheetData.forEach((row) => {
      if (!configData[nodeId]) {
        configData[nodeId] = {
          permission: [],
        };
      }
      const tableKey = row.table_key;
      let table = configData[nodeId].permission.find(
        (x) => x.name === tableKey
      );
      if (!table) {
        table = {
          description: row.table_name,
          entityFieldList: [],
          name: tableKey,
          relation: "",
          tablePermission: [],
        }
        configData[nodeId].permission.push(table);
      }
      const fieldKey = row.field_key;
      const field = configData[nodeId].permission
        .find((x) => x.name === tableKey)
        .entityFieldList.find((x) => x.name === fieldKey);
      if (!field) {
        const { read, write, required } = translatePermissionValue(row[nodeId]);
        configData[nodeId].permission
          .find((x) => x.name === tableKey)
          .entityFieldList.push({
            cannotConfig: handleSheetBooleanValue(row.cannotConfig),
            customFieldName: row.filed_control_name,
            description: row.field_name,
            name: fieldKey,
            read: read,
            required: required,
            write: write,
          });
      }
    });
  })
  return configData
}
function handleTableSheetData(sheetData) {
  const configData = {}
  sheetData.forEach((row) => {
    const nodeId = row.nodeId;
    if (!configData[nodeId]) {
      configData[nodeId] = {
        permission: [],
      };
    }
    const tableKey = row.table_key;
    let table = configData[nodeId].permission.find(
      (x) => x.name === tableKey
    );
    if (!table) {
      table = {
        description: row.table_name,
        entityFieldList: [],
        name: tableKey,
        relation: "",
        tablePermission: [],
      }
      configData[nodeId].permission.push(table);
    }
    table.tablePermission = [
      {label: '添加', value: handleSheetBooleanValue(row.add), key: 'add'},
      {label: '删除', value: handleSheetBooleanValue(row.del), key: 'del'},
      {label: '复制', value: handleSheetBooleanValue(row.copy), key: 'copy'},
      {label: '隐藏', value: handleSheetBooleanValue(row.hidden), key: 'hidden'},
      {label: '必填', value: handleSheetBooleanValue(row.required), key: 'required'}
    ]
  });
  return configData
}
export function sheetDataToConfigData(sheetData, type) {
  if(type === 'field'){
    return handleFieldSheetData(sheetData)
  } else if (type === 'table'){
    return handleTableSheetData(sheetData)
  }
}

export function diffFieldConfigData(oldConfig, newConfig, nodeMap) {
  const diffData = []
  const combineConfig = JSON.parse(JSON.stringify(oldConfig))
  //对比defConfigData中的entityFieldList的read, write,required是否与configData中的一致，不一致则用configData的值覆盖
  Object.entries(combineConfig).forEach(([nodeId, nodeConfig]) => {
    if (newConfig[nodeId] && nodeConfig.permission) {
      nodeConfig.permission.forEach(table => {
        const targetTable = newConfig[nodeId].permission.find(x => x.name === table.name)
        if (targetTable) {
          table.entityFieldList.forEach(field => {
            const targetField = targetTable.entityFieldList.find(x => x.name === field.name)
            if (targetField) {
              let isDiff = false
              const oldField = JSON.parse(JSON.stringify(field))
              const oldVal = transformPerjmissionValue(targetField)
              const newVal = transformPerjmissionValue(field)
              if(oldVal !== newVal) {
                field.read = targetField.read
                field.write = targetField.write
                field.required = targetField.required
                isDiff = true
              }
              if(isDiff) {
                diffData.push({
                  nodeId,
                  nodeName: nodeMap[nodeId],
                  field,
                  result: PERMISSION_NAME[transformPerjmissionValue(field)],
                  oldField,
                  tableName: targetTable.description,
                  tableKey: targetTable.name
                })
              }
            }
          })
        }
      })
    }
  })

  return {
    diffData,
    combineConfig
  }
}

export function diffTableConfigData(oldConfig, newConfig, nodeMap) {
  const diffData = []
  const combineConfig = JSON.parse(JSON.stringify(oldConfig))
  // 对比newConfig中的tablePermission是否与oldConfig中的一致，不一致则用newConfig的值覆盖
  Object.entries(combineConfig).forEach(([nodeId, nodeConfig]) => {
    if (newConfig[nodeId]) {
      nodeConfig.permission.forEach(table => {
        // 根据table_key找到对应的table
        const targetTable = newConfig[nodeId].permission.find(x => x.name === table.name)
        if (targetTable) {
          let isDiff = false
          const oldTable = JSON.parse(JSON.stringify(table))
          const oldVal =  oldTable.tablePermission
          const newVal = targetTable.tablePermission
          // 判断oldVal 和 newVal的值是否相等
          const isSame = oldVal.every((item) => {
            const key = item.key
            const targetItem = newVal.find(x => x.key === key)
            if (targetItem) {
              return item.value === targetItem.value
            } else {
              return false
            }
          })

          if(!isSame) {
            table.tablePermission = targetTable.tablePermission
            isDiff = true
          }
          if(isDiff) {
            diffData.push({
              nodeId,
              nodeName: nodeMap[nodeId],
              table,
              result: '',
              oldTable,
              tableName: targetTable.description,
              tableKey: targetTable.name
            })
          }
        }
      })
    }
  })

  return {
    diffData,
    combineConfig
  }
}

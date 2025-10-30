import utils from '@/helper/utils';

export function initFieldsToArray(config) {
  const fields = Object.keys(config);
  const fieldsArr = {};
  fields.map((field) => {
    fieldsArr[`${field}Arr`] = [];
  });
  return {
    fieldsArr,
    fields,
  };
}
export function pushValueToFields(newVal, config) {
  const ary = [];
  const { fieldsArr, fields } = initFieldsToArray(config);
  newVal.forEach((m) => {
    ary.push(m.name);
    fields.map((field) => {
      if (utils.hasOwnPropertyCall(m, field)) {
        fieldsArr[`${field}Arr`].push(m[field]);
      }
    });
  });
  return {
    ary,
    fieldsArr,
    fields,
  };
}

export function getValueByConfigKeys(inst, config) {
  const { fieldsArr, fields } = initFieldsToArray(config);
  if (config) {
    // 配置了id的绑定关系，则回填到指定属性上
    fields.map((field) => {
      if (utils.hasOwnPropertyCall(config, field)) {
        const fieldVal = utils.getValueByConfigKey(inst, config, field);
        if (fieldVal) {
          fieldsArr[`${field}Arr`] = fieldVal.split(',').trim();
        }
      }
    });
  }

  return {
    fieldsArr,
    fields,
  };
}
export function setValueByConfigKeys(inst, config, fieldsArr, fields) {
  if (config) {
    fields.map((field) => {
      if (utils.hasOwnPropertyCall(config, field)) {
        utils.setValueByConfigKey(inst, config, field, fieldsArr[`${field}Arr`].join(','));
      }
    });
  }

  return {
    fieldsArr,
    fields,
  };
}

export function arrayStringSplitToObject(valAry, fieldsArr, fields) {
  const ary = [];
  valAry.forEach((m, index) => {
    const item = { name: m };
    fields.map((field) => {
      if (fieldsArr[`${field}Arr`].length > index) {
        item[field] = fieldsArr[`${field}Arr`][index];
      }
    });
    ary.push(item);
  });
  return ary;
}

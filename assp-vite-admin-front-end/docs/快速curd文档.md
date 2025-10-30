
## easy-curd使用文档

可通过指令的方式根据json配置快速生成curd相关的vue和ts文件，生成后支持二次开发。
二次开发后不能再次使用此命令，easy-curd只用于初始化生成curd文件，辅助快速开发列表类相关页面，并规范前后端对接方式。

下阶段计划开发功能：

- 支持只生成列表组件
- 详情组件支持Collapse配置
- 支持读取配置文件，直接生成route地址

### 步骤一：创建init.json

按照以下格式创建json文件

```json
{
  // 项目名称，配合name生成路由名称(projectName + name),会自动大驼峰处理
  "projectName": "", 
  //生成的模块名，用于生成use{name}Form, use{name}Permission等方法的名称 
  "name": "", 

  // 需要生成的页面，pages不传默认List和Detail页面都生成
   "pages": {
    "list": true,
    "detail": true,
  },

  // 接口地址，输入网关后的完整api地址
  "api": {
    "create": "",
    "update": "",
    "records": "",
    "delete": "",
    "read": "",
  },

  // 表单属性配置，用户生成表单form.ts和表单搜索组件
  "formConfig": [
    {
      // 字段名
      "label": "",
      // 字段key
      "property": "",
      // 字段类型,input/select/number/date/region/upload
      "type": "",
      // 如果是select控件，可以传入options和dict，不传的话，需自行到生成的文件中完善options获取逻辑
      "options": [],
      // 字典key,例如ROOT_ASSP_new_shop_type
      "dict": "",
      // 是否在可搜索
      "search": false,
      // 额外配置，目前只用于upload组件
      "extra": {
        // upload组件必须要填写businessType
        "businessType": ""
      }
    }
  ],

  // 列表配置，用户生成表头，要求字段尽可能后端翻译，前端不再做过多的翻译处理
  "tableConfig": [
    {
      // 表头字段名称
      "label": "",
      // 表头字段key
      "property": ""
    }
  ]
}

```

### 步骤二：在ide中对init.json点击右键，获取相对路径

### 步骤三：执行yarn curd指令

执行一下指令后，将会在init.json所在的目录下生成对应的curd文件
```powershell
yarn curd -s 'src/views/testCurd/init.json'
```

参数说明：
-s: 指定json文件相对于当前指令执行的相对路径

### 步骤四：添加route路由

根据项目的路由需要，自行添加vue-route路由

默认生成的Detail.vue和List.vue，分别会通过以下两个路由name跳转，可以按需修改

```vue
router.push({
  name: '{{name}}Detail'
})
```

```vue
router.push({
  name: '{{name}}List'
})
```

### 步骤五：根据接口和需求调整代码逻辑

1. 调整api.ts的接口类型
2. 调整各个接口的对接逻辑
3. 调整路由跳转相关逻辑

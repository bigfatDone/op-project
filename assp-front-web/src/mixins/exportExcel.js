import { export_json_to_excel } from "@/excel/Export2Excel.js";
export default {
  name: "exportExcel",
  methods: {
    export2Excel({ tableHeader, label, key, tableDataAll, title }) {
      require.ensure([], () => {
        let tHeader = tableHeader.extractByKey(label || "label");
        let name = title || "统计报表";
        let filterVal = [];
        tableHeader.map(item => {
          filterVal.push({ key: item[key || "key"], format: item.format });
        });
        const list = tableDataAll;
        const data = this.formatJson(filterVal, list);
        export_json_to_excel(tHeader, data, name);
      });
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
            return j.format(v[j.key.trim()], v);
          } else {
            return v[j.key.trim()];
          }
        })
      );
    }
  }
};
// export default exportExcel;

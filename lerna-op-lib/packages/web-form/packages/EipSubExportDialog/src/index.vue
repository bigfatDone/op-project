<template>
  <el-dropdown trigger="click" @command="handleCommand" v-if="canExport">
    <el-button type="text" class="el-dropdown-link export_link" size="mini">
      <i class="icon-movedown"></i>
      子表导出
    </el-button>
    <el-dropdown-menu slot="dropdown">
      <el-dropdown-item command="current">当前页数据</el-dropdown-item>
      <el-dropdown-item command="all">所有数据</el-dropdown-item>
    </el-dropdown-menu>
  </el-dropdown>
</template>
<script>
import { saveAs } from 'file-saver'
import SubPagination from '@/bus/SubPagination.js'
import decode from '@/helper/gzip'
export default {
  name: 'eip-sub-export-dialog',
  props: {
    dataSubname: {
      type: String,
      required: true,
    },
    dataColumns: {
      type: String,
      required: true,
    },
    dataSubdesc: {
      type: String,
      default: '子表数据',
    },
  },
  computed: {
    columns: function() {
      let _json = decode(this.dataColumns)
      if (_json) {
        const array = JSON.parse(_json)
        array.forEach(item => {
          if (item.options) {
            item.options = item.options.map(x => JSON.parse(x))
          }
        })
        return array
      } else {
        return null
      }
    },
  },
  data() {
    return {
      canExport: false,
    }
  },
  created() {
    if (!this.$XLSX) {
      console.warn('要使用子表导入/导出功能需要安装XLSX插件')
    } else {
      this.canExport = true
    }
  },
  methods: {
    changeRowKey(rows) {
      let exportData = []
      const dicList = this.$store.getters['webFormUcenterDic/getAllDics']
      rows.forEach(row => {
        let exportRow = {}
        this.columns.forEach(col => {
          let _value = row[col.fieldName]
          if (col.options && col.options.length > 0) {
            // 翻译options
            const _item = col.options.find(x => x.key === row[col.fieldName])
            if (_item) {
              _value = _item.value
            }
          } else if (col.dictType) {
            // 翻译字典
            const _item = dicList.find(x => x.value === row[col.fieldName])
            if (_item) {
              _value = _item.label
            }
          }
          exportRow[col.fieldDesc] = _value
        })
        exportData.push(exportRow)
      })
      return exportData
    },
    handleCommand(type) {
      SubPagination.exportData(this.dataSubname, type)
        .then(data => {
          let exportData = this.changeRowKey(data)
          const sheet = this.$XLSX.utils.json_to_sheet(exportData),
            blob = this.sheet2blob(sheet)

          saveAs(blob, `${this.dataSubdesc}.xls`)
        })
        .catch(err => {
          this.$message.error(`数据导出失败：${err}`)
        })
    },
    sheet2blob(sheet, sheetName) {
      sheetName = sheetName || 'sheet1'
      var workbook = {
        SheetNames: [sheetName],
        Sheets: {},
      }
      workbook.Sheets[sheetName] = sheet
      // 生成excel的配置项
      var wopts = {
        bookType: 'xls', // 要生成的文件类型
        bookSST: false, // 是否生成Shared String Table，官方解释是，如果开启生成速度会下降，但在低版本IOS设备上有更好的兼容性
        type: 'binary',
      }
      var wbout = this.$XLSX.write(workbook, wopts)
      var blob = new Blob([s2ab(wbout)], { type: 'application/octet-stream' })
      // 字符串转ArrayBuffer
      function s2ab(s) {
        var buf = new ArrayBuffer(s.length)
        var view = new Uint8Array(buf)
        for (var i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xff
        return buf
      }
      return blob
    },
  },
}
</script>
<style lang="scss" scoped>
.export_link {
  font-weight: normal;
  cursor: pointer;
}
</style>

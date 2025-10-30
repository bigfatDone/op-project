<template>
  <div>
    <op-voice-record v-model="audios" business-type="Public" :is-delete="false"></op-voice-record>
    <op-menu-select
      ref="menuSelect"
      :visible.sync="visible"
      :tree-props="{
        searchBar: true
      }"
      root-id="1423560244629487617"
      applicable-system="FAQS"
    />
    <el-button @click="loginClick">登录</el-button>
    <el-button @click="visible = true">open</el-button>
    <el-button type="primary" @click="openMap">地图</el-button>
    <el-button type="primary" @click="openIframe">打开iframe</el-button>
    <el-form action="">
      <el-form-item label="啊哈哈哈哈">
        <op-file-upload
          v-model="files"
          :signature-option="{ expires: 30, process: 'image/circle,r_100' }"
          size="mini"
          :on-file-name-click="handleNameClick"
          :auth-type="0"
          :props="{ name: 'prop1', src: 'ossKey' }"
          list-type="text"
          multi-part
          :on-download="onDownload"
          business-type="test"
          max-length="10"
          :max-size="200"
          :is-pause="true"
          :is-preview="false"
        ></op-file-upload>
      </el-form-item>
      <el-button v-for="(item, index) in files" :key="index + 'delete'" @click="setDelete(index, 'isDelete')">
        {{ item.isDelete ? '禁止' : '开启' }}删除:{{ item.name }}
      </el-button>
      <el-button v-for="(item, index) in files" :key="index + 'download'" @click="setDelete(index, 'isDownload')">
        {{ item.isDownload ? '禁止' : '开启' }}下载:{{ item.name }}
      </el-button>
    </el-form>
    <template v-if="tableHeader.length > 0">
      <op-table ref="opTable" :data="tableData" :table-id="tableId" height="500">
        <op-column
          v-for="column in tableHeader"
          :key="column.key"
          :init="column.init"
          :type="column.type"
          :width="column.width"
          :label="column.name"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.key"
          :fixed="column.fixed"
          :hidden="column.hidden"
          :show-tooltip="column.showTooltip"
        ></op-column>
        <op-column label="操作" fixed="right" :width="150" init-displayed-column></op-column>
      </op-table>
      <el-button type="primary" @click="changeHeader('test1')">更新表头1</el-button>
      <el-button type="primary" @click="changeHeader('test2')">更新表头2</el-button>
    </template>
  </div>
</template>
<script lang="jsx">
import { useWxJsSdk } from '~pkg/hook-function'

export default {
  data() {
    return {
      visible: false,
      files: [],
      audios: [],
      tableData: [
        {
          id: 123,
          app: { appCode: '222' },
          appCode: '123',
          appName: 'asdf',
          a2: '123',
          a3: '1233',
          a5: '123123',
          a1: '123123'
        }
      ],
      loading: false,
      tableHeader: [],
      tableId: ''
    }
  },
  computed: {
    eleTreeEvents() {
      return { 'node-click': this.onNodeClick }
    }
  },
  watch: {
    // files: {
    //   deep: true,
    //   immediate: true,
    //   handler: function (val) {
    //     console.log(JSON.stringify(val, null, 8))
    //   }
    // }
  },
  mounted() {
    // const { initWeChatConfig } = useWxJsSdk()
    // initWeChatConfig('wxea839011f5c8c680')
    // FIXME: 这里需要优化，目前如果tableHeader是异步获取的话，tableId也要同时更新，才能触发配置的更新
    this.tableHeader = [
      { name: '序号', width: 50, type: 'index', fixed: 'left' },
      {
        name: '应用编码',
        key: 'app.appCode',
        width: 100,
        fixed: 'left'
      },
      { name: 'a1', key: 'app2', width: 300 },
      { name: '应用名称', key: 'appName', hidden: true },
      { name: 'a2', key: 'app3', width: 220 },
      { name: 'a3', key: 'app4', width: 200 },
      { name: 'a5', key: 'app5', width: 220, hidden: true },
      { name: 'a6', key: 'app6', width: 220 },
      { name: 'a7', key: 'app7', width: 220, init: false }
    ]
    this.tableId = 'test1'
  },
  methods: {
    loginClick() {
      this.$outerLogin().then((res) => {
        console.log(res)
      })
    },
    openIframe() {
      this.$createOpIframeDialog({
        title: '创建遗留单',
        url: 'https://mscs.oppein.com/3d-order-ver/#/pages/index/3d-model-index',
        onMessage: (ev, cb, context) => {
          console.log(ev)
          if (ev.data.type === 'scanCode') {
            context.postMessage(
              {
                type: 'scanResult',
                data: {
                  type: 'appScan',
                  result: '19431390310164'
                }
              },
              '*'
            )
          }
        }
      })
    },
    onDownload(item, result) {
      console.log({
        item,
        result
      })
    },
    setDelete(index, key) {
      this.files = this.files.map((item, _index) => {
        if (index === _index) {
          item[key] = !item[key]
        }
        return item
      })
    },
    changeHeader(id) {
      if (id === 'test1') {
        this.tableHeader = [
          { name: '序号', width: 50, type: 'index', fixed: 'left' },
          {
            name: '应用编码',
            key: 'app.appCode',
            width: 100,
            fixed: 'left'
          },
          { name: 'a1', key: 'app2', width: 300 },
          { name: '应用名称', key: 'appName', hidden: true },
          { name: 'a2', key: 'app3', width: 220 },
          { name: 'a3', key: 'app4', width: 200 },
          { name: 'a5', key: 'app5', width: 220, hidden: true },
          { name: 'a6', key: 'app6', width: 220 },
          { name: 'a7', key: 'app7', width: 220, init: false }
        ]
        this.tableId = 'test1'
      }
      if (id === 'test2') {
        this.tableHeader = [
          { name: '序号', width: 50, type: 'index', fixed: 'left' },
          { type: 'selection' },
          { name: '应用编码', key: 'app.appCode', width: 100 }
        ]
        this.tableId = 'test2'
      }
    },
    handleNameClick(item) {
      this.$confirm('修改标题').then(() => {
        this.$set(item, 'prop1', 'test')
        console.log(item)
      })
    },
    onChcekChange(checkedNodes) {
      console.log(checkedNodes, 'checkedNodes')
    },

    getCheckedNodes() {
      console.log(this.$refs.tree.getCheckedNodes(), 'getCheckedNodes')
    },

    onOperateClick(checkedNodes) {
      console.log(checkedNodes)
    },

    onNodeClick(...rest) {
      console.log(...rest)
    },
    openMap() {
      this.$mapSelect({
        lnglat: [113.376011, 23.137141]
      }).then((res) => {
        console.log(res)
      })
    }
  }
}
</script>
<style></style>

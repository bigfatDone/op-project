<template>
  <el-table
    :data="data"
    row-key="uid"
    border
    class="file__upload-table"
    :size="size"
  >
    <el-table-column
      label="序号"
      align="center"
      type="index"
      width="50"
    ></el-table-column>
    <el-table-column label="附件名称" min-width="150" align="center">
      <template slot-scope="scope">
        <span
          :class="{ 'done-subject': previewable }"
          @click="$emit('preview', scope.row)"
        >
          {{ scope.row.name }}
        </span>
      </template>
    </el-table-column>
    <el-table-column
      v-if="calColumnShow.fileType"
      prop="type"
      align="center"
      lalign="center"
      width="100"
      label="附件类型"
    ></el-table-column>
    <el-table-column
      v-if="calColumnShow.fileSize"
      align="center"
      lalign="center"
      width="100"
      label="附件大小"
    >
      <template slot-scope="scope">
        {{ scope.row.size | computerSize }}
      </template>
    </el-table-column>
    <el-table-column
      align="center"
      label="上传人"
      width="120"
      prop="username"
    ></el-table-column>
    <el-table-column
      v-if="inputWriteable"
      align="center"
      label="状态"
      width="80"
    >
      <template slot-scope="scope">
        <el-progress
          type="circle"
          :width="25"
          :stroke-width="2"
          :percentage="scope.row.percentage"
          :status="getProgressStatus(scope.row.state)"
        ></el-progress>
      </template>
    </el-table-column>
    <el-table-column
      v-for="con in propConfList"
      :key="con.name"
      :prop="con.name"
      :label="con.desc"
      width="200"
      align="center"
    >
      <template slot-scope="scope">
        <ht-input
          v-model="data[scope.$index][con.name]"
          :name="con.desc"
          :permission="
            permission == 'w' || permission == 'b'
              ? con.requried
                ? 'b'
                : 'w'
              : permission
          "
        ></ht-input>
      </template>
    </el-table-column>
    <el-table-column
      v-if="inputWriteable || downloadable"
      align="center"
      label="操作"
      :width="operateWidth"
    >
      <template slot-scope="scope">
        <el-button
          v-if="sortable && inputWriteable"
          size="small"
          icon="el-icon-arrow-up"
          plain
          @click="$emit('move', scope.row, 'up')"
        ></el-button>
        <el-button
          v-if="sortable && inputWriteable"
          size="small"
          icon="el-icon-arrow-down"
          plain
          @click="$emit('move', scope.row, 'down')"
        ></el-button>
        <el-button
          v-if="downloadable"
          :disabled="scope.row.status !== 'success'"
          size="small"
          icon="el-icon-download"
          plain
          @click="$emit('download', scope.row)"
        ></el-button>
        <el-popconfirm
          v-if="inputWriteable"
          class="table-delete__button"
          title="确定要删除吗？"
          @confirm="$emit('remove', scope.row)"
        >
          <el-button
            slot="reference"
            plain
            type="danger"
            size="small"
            icon="el-icon-delete"
          ></el-button>
        </el-popconfirm>
      </template>
    </el-table-column>
  </el-table>
</template>
<script>
import Locale from '../../../src/mixins/locale'

export default {
  name: 'FileTable',
  mixins: [Locale],
  props: {
    data: {
      type: Array,
    },
    size: {
      type: String,
      default: 'small',
      validator: function(value) {
        return ['medium', 'small', 'mini'].indexOf(value) !== -1
      },
    },
    permission: {
      type: String,
      default: 'w',
      validator: function(value) {
        return ['b', 'w', 'r', 'n'].indexOf(value) !== -1
      },
    },
    previewable: {
      type: Boolean,
      default: true,
    },
    columnShow: {
      type: Object,
    },
    propConfList: {
      type: Array,
      default() {
        return []
      },
    },
    inputWriteable: {
      type: Boolean,
      default: true,
    },
    downloadable: {
      type: Boolean,
      default: true,
    },
    sortable: {
      type: Boolean,
      default: true,
    },
  },
  computed: {
    operateWidth() {
      return !this.inputWriteable ? '70' : this.sortable ? '260' : '130'
    },
    calColumnShow: function() {
      let defaultSetting = { fileType: true, fileSize: true }
      return { ...defaultSetting, ...this.columnShow }
    },
  },
  methods: {
    //附件状态转换为progress的状态
    getProgressStatus(status) {
      return status == 'success'
        ? 'success'
        : status == 'fail'
        ? 'exception'
        : 'warning'
    },
  },
}
</script>
<style lang="scss" scoped>
@import '../../../src/styles/variables.scss';
.file__upload-table {
  .el-button + .table-delete__button {
    margin-left: 10px;
  }

  .done-subject {
    cursor: pointer;
  }

  .done-subject:hover {
    color: $base-color-blue;
  }
}
</style>

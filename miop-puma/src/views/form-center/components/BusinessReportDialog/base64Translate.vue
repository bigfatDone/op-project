<!-- eslint-disable vue/no-parsing-error -->
<template>
  <el-dialog :visible.sync="dialogVisible" title="base64转换" :show-close="true" width="70%" append-to-body>
    <el-row :gutter="20">
      <el-col :span="24">
        <el-input type="textarea" :rows="6" placeholder="请输入需要加密内容" v-model="isDecodeValue"> </el-input>
      </el-col>
      <el-col :span="24" class="mt-4">
        <el-button size="mini" @click="encodeHandle">>>>> 加密 >>>></el-button>
      </el-col>
      <el-col :span="24" class="mt-4 mb-4">
        <el-button size="mini" @click="decodeHandle"><<<< 解码 <<<<</el-button>
      </el-col>
      <el-col :span="24">
        <el-input type="textarea" :rows="6" placeholder="请输入需要解码内容" v-model="isEncodeValue"> </el-input>
      </el-col>
    </el-row>
  </el-dialog>
</template>

<script>
import { Base64 } from 'js-base64'
export default {
  data() {
    return {
      dialogVisible: false,
      isEncodeValue: '',
      isDecodeValue: '',
    }
  },
  methods: {
    showView() {
      this.dialogVisible = true
      this.isEncodeValue = ''
      this.isDecodeValue = ''
    },
    decodeHandle() {
      this.isDecodeValue = Base64.decode(this.isEncodeValue)
    },
    encodeHandle() {
      this.isEncodeValue = Base64.encode(this.isDecodeValue)
    },
  },
}
</script>

<template>
  <el-container>
    <el-main style="height: 90vh;">
      <iframe
        width="100%"
        height="100%"
        style="border: none;"
        :src="`${origin}/client/form`"
      ></iframe>
    </el-main>
    <el-footer style="text-align: center;">
      <el-button style="padding: 15px 40px;" type="primary" @click="save">保存</el-button>
    </el-footer>
  </el-container>
</template>

<script>
export default {
  name: 'TestPage',
  data() {
    return {
      origin: window.location.origin
    }
  },
  created() {
  },
  methods: {
    async save() {
      window.addEventListener('message', function(event) {
        if (typeof event.data !== 'string' && event.data.type === 'ONLINE_FORM_DATA') {
          // TODO
          console.log(event.data.data)
        }
      })
      document
          .querySelector('iframe')
          .contentWindow.postMessage('GET_ONLINE_FORM_DATA', '*')
    },
  },
}
</script>

<style scoped></style>

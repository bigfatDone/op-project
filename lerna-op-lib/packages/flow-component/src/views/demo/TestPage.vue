<template>
  <el-container style="height: 100%;display: flex;flex-direction: column;">
    <el-button type="primary" @click="save">save</el-button>
    <iframe
        width="100%"
        height="80%"
        src="https://abc.oppein.com:8080/start?flowId=CFSYB2022GAGBTLC_1%3A1%3A714881768226328576&flowKey=CFSYB2022GAGBTLC"
    ></iframe>
  </el-container>
</template>

<script>
export default {
  name: 'TestPage',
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

import { getClientType } from '@/helper/env';

export default {
  data() {
    return {
      pagination: {
        pages: 0,
        pageNo: 1,
        pageSize: 20,
        total: 0,
        pageSizes:　[20, 50, 100]
      },
    }
  },
  computed: {
    platform() {
      return getClientType();
    },
  },
  filters: {
    processStatusLabel: (type) => {
      const types = {
        APPLYING :'审批中',
        REJECT :'驳回',
        ERROR :'异常',
        END :'办结',
        STOP :'终止',
        DELETED :'已删除'
      }
      return types[type] || type
    }
  },
  methods: {
    async refresh(done) {
      this.pagination.pageNo = 1;
      await this.loadData()
      done()
    },
    async infinite(done) {
      this.pagination.pageNo++
      if (this.pagination.pageNo > this.pagination.pages) return done()
      await this.loadData()
      done()
    },
    customBack() {
      try {
        if (window.plus || plus) {
          const ws = plus.webview.currentWebview();
          ws.parent().close();
        } else {
          this.$router.back();
        }
      } catch (_) {
        this.$router.back();
      }
    },
  },
};

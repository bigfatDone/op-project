export const imgError = {
  data: function () {
    return {
      errorImg:
        "https://mtdsrestest.oppein.com/CMS/Public/540978917167669248.png",
    };
  },
  methods: {
    imgError(url) {
      let img = event.srcElement;
      img.src = url || this.errorImg;
    },
  },
};

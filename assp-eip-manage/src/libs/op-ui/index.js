import Vue from "vue";
import OpUI from "@oppein/oppein-component";
import "@oppein/oppein-component/dist/oppein-component.css";

let env = "pro";
switch (process.env.VUE_APP_ENV) {
  case "development":
    env = "uat";
    break;
  case "uat":
    env = "uat";
    break;
  case "ver":
    env = "ver";
    break;
  case "pro":
    env = "pro";
    break;
  case "sit":
    env = "uat";
    break;
}
Vue.use(OpUI, {
  env,
  appCode: "MTDS",
  subAppCode: "MTDSPC001"
});

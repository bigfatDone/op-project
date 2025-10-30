import store from "@/store";

window.__first_loading__ = false;
export default async (to, from, next) => {
  console.log("route-first-loading");
  if (!window.__first_loading__) {
    store._vm.$root.$emit("route-first-loading");
  }
};

import { get } from "./utils";
//
export default (to, from, next) => {
  let target;
  if (get(["meta", "title"], to)) {
    window.document.title = to.meta.title;
  }

  next(target);
};

import FastClick from "fastclick";

export default function(args) {
  if (!args) return null;
  let _option = args;
  if (!Array.isArray(_option)) {
    if (!_option[0]) {
      _option = [args];
    } else {
      _option = Array.from(_option);
    }
  }
  return _option.map(item => item && FastClick.attach(item));
}

export const destroyFastClick = function(args) {
  if (!args || !Array.isArray(args)) return;
  args.map(item => {
    if (item && item.destroy && typeof item.destroy === "function") {
      item.destroy();
    }
  });
};

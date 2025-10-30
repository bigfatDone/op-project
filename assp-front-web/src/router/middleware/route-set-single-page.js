export default async (to, from, next) => {
  let display = to.query.display;
  if (to.query.display && Array.isArray(to.query.display)) {
    display = to.query.display[0];
  }
  if (display === "single") {
    if (!to.meta) {
      to.meta = {};
    }
    to.meta.single = true;
  }

  next();
};

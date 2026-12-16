(() => {
  const path = location.pathname.replace(/\/$/, "") || "/";
  if (path.startsWith("/director")) {
    location.replace((path.slice(9) || "/") + location.search + location.hash); return;
  }
  const aliases = {
    "/start-here":"/", "/the-edge":"/contact/?type=consulting",
    "/adapt":"/contact/?type=consulting", "/work-with-me":"/#consulting",
    "/studio":"/work/", "/portfolio":"/work/", "/youtube":"/connect/",
    "/resources":"/blog/", "/book":"/contact/", "/bookings":"/contact/",
    "/blogs":"/blog/", "/built-with-adapt":"/technology/"
  };
  if (aliases[path]) location.replace(aliases[path] + (location.search && !aliases[path].includes("?") ? location.search : "") + location.hash);
})();

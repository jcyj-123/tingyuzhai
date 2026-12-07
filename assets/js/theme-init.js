(function () {
  document.documentElement.classList.add("js");
  try {
    var t = localStorage.getItem("tingyu-theme");
    if (t === "dark") document.documentElement.dataset.theme = "dark";
  } catch (e) { /* ignore */ }
})();

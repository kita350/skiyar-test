/* На широком экране одна строка, если все подписи помещаются. */
(function () {
  var row = document.querySelector("#demos .in-tabs");
  if (!row || !window.ResizeObserver) return;
  var labels = Array.from(row.querySelectorAll("[role=tab] > b"));
  if (!labels.length) return;
  var desktop = window.matchMedia("(min-width:1200px)");

  function fit() {
    if (!desktop.matches) return;
    var button = getComputedStyle(labels[0].parentElement);
    var inset = parseFloat(button.paddingLeft) + parseFloat(button.paddingRight)
      + parseFloat(button.borderLeftWidth) + parseFloat(button.borderRightWidth);
    var width = inset * labels.length + parseFloat(getComputedStyle(row).columnGap) * (labels.length - 1);
    labels.forEach(function (label) { width += label.getBoundingClientRect().width; });
    row.classList.toggle("in-tabs-split", width > row.clientWidth);
  }

  var observer = new ResizeObserver(fit);
  observer.observe(row);
  labels.forEach(function (label) { observer.observe(label); });
  desktop.addEventListener("change", fit);
  fit();
})();

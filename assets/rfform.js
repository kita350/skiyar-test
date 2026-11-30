/* /rf/: форма «Пришлём пример сайта». Ничего никуда не отправляет сама: собирает текст заявки,
   копирует его в буфер и открывает Telegram @SKIYAR_TECH (t.me не принимает готовый текст для личного аккаунта);
   запасной путь — письмо с этим же текстом. Данные из формы не сохраняются. */
(function () {
  "use strict";
  var f = document.getElementById("rfForm");
  if (!f) return;
  var t = window.SITE.t, hint = f.querySelector(".rf-form-hint"), mail = document.getElementById("rfMail");
  function text() {
    var n = f.n.value.trim().slice(0, 60), k = f.k.value, c = f.c.value.trim().slice(0, 40);
    return t("fmMsg").split("{n}").join(n || "—").split("{k}").join(k).split("{c}").join(c || "—");
  }
  function upd() { mail.href = "mailto:skiyar.technologies@gmail.com?subject=" + encodeURIComponent("SKIYAR — пример сайта") + "&body=" + encodeURIComponent(text()); }
  f.addEventListener("input", upd); upd();
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!f.n.value.trim()) { f.n.focus(); return; }
    var msg = text(), w = window.open("https://t.me/SKIYAR_TECH", "_blank", "noopener");
    function done(ok) { hint.textContent = t(ok ? "fmCopied" : "fmNoCopy"); hint.classList.add("on"); }
    try { navigator.clipboard.writeText(msg).then(function () { done(true); }, function () { done(false); }); } catch (x) { done(false); }
    if (!w) location.href = "https://t.me/SKIYAR_TECH";
  });
})();

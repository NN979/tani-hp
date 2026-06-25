/* 定休日カレンダー生成（共通）
   .calendars[data-start="2026-06"][data-months="3"] に複数月を描画
   定休日ロジック: 例として毎週水曜を定休日（実際の定休日に合わせて closedDow / closedDates を変更）*/
(function () {
  var WD = ["日", "月", "火", "水", "木", "金", "土"];
  var closedDow = [3]; // 水曜定休（例）
  var closedDates = {}; // "2026-06-18": true のように個別指定可

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function buildMonth(year, month /*0-11*/) {
    var first = new Date(year, month, 1);
    var days = new Date(year, month + 1, 0).getDate();
    var startDow = first.getDay();
    var el = document.createElement("div");
    el.className = "cal";
    var html = '<div class="cal__h">' + year + "年" + pad(month + 1) + "月</div>";
    html += '<div class="cal__grid">';
    WD.forEach(function (w, i) {
      html += '<div class="cal__wd' + (i === 0 ? " sun" : i === 6 ? " sat" : "") + '">' + w + "</div>";
    });
    for (var b = 0; b < startDow; b++) html += '<div class="cal__d cal__d--empty"></div>';
    for (var d = 1; d <= days; d++) {
      var dow = new Date(year, month, d).getDay();
      var key = year + "-" + pad(month + 1) + "-" + pad(d);
      var closed = closedDow.indexOf(dow) !== -1 || closedDates[key];
      var cls = "cal__d";
      if (closed) cls += " is-closed";
      else if (dow === 0) cls += " sun";
      else if (dow === 6) cls += " sat";
      html += '<div class="' + cls + '">' + d + "</div>";
    }
    html += "</div>";
    el.innerHTML = html;
    return el;
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".calendars").forEach(function (host) {
      var start = (host.dataset.start || "2026-06").split("-");
      var y = parseInt(start[0], 10), m = parseInt(start[1], 10) - 1;
      var n = parseInt(host.dataset.months || "3", 10);
      for (var i = 0; i < n; i++) {
        host.appendChild(buildMonth(y, m + i));
      }
    });
  });
})();

/* =========================================================
   楕円オービット・カルーセル（共通）
   - 商品が横長楕円の軌道を自動でゆっくり周回
   - 前面の商品ほど大きく・手前に・くっきり
   - マウスホバーで一時停止（操作性）
   - prefers-reduced-motion では停止し静的整列
   使い方: <div class="orbit" data-rx="320" data-ry="60" data-speed="0.18"> ... .orbit__item × N
   ========================================================= */
(function () {
  function initOrbit(el) {
    var items = Array.prototype.slice.call(el.querySelectorAll(".orbit__item"));
    var N = items.length;
    if (N === 0) return;

    var rx = parseFloat(el.dataset.rx || 320); // 横半径（横長）
    var ry = parseFloat(el.dataset.ry || 60);  // 縦半径（浅い楕円）
    var speed = parseFloat(el.dataset.speed || 0.18); // ラジアン/秒
    var lift = parseFloat(el.dataset.lift || 26);     // 奥の持ち上げ量(px)

    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var angleBase = 0;
    var last = null;
    var paused = false;

    el.addEventListener("mouseenter", function () { paused = true; });
    el.addEventListener("mouseleave", function () { paused = false; });

    function place(now) {
      if (last === null) last = now;
      var dt = (now - last) / 1000;
      last = now;
      if (!paused && !reduce) angleBase += speed * dt;

      for (var i = 0; i < N; i++) {
        var a = angleBase + (i * (Math.PI * 2) / N);
        var depth = Math.cos(a);            // 1=最前面, -1=最奥
        var t = (depth + 1) / 2;            // 0..1
        var x = rx * Math.sin(a);
        var y = -lift * (1 - t);            // 奥ほど上へ
        var scale = 0.62 + 0.46 * t;        // 前面ほど大きい
        var op = 0.4 + 0.6 * t;
        var z = Math.round(t * 100);

        var it = items[i];
        it.style.transform =
          "translate(-50%,-50%) translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + scale.toFixed(3) + ")";
        it.style.opacity = op.toFixed(3);
        it.style.zIndex = z;
        it.classList.toggle("is-front", t > 0.86);
      }
      requestAnimationFrame(place);
    }

    if (reduce) {
      // 静的: 横一列に整列
      items.forEach(function (it, i) {
        var x = (i - (N - 1) / 2) * (rx * 1.4 / N);
        it.style.transform = "translate(-50%,-50%) translate(" + x + "px,0) scale(0.9)";
        it.style.opacity = "1";
      });
    } else {
      requestAnimationFrame(place);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".orbit").forEach(initOrbit);
  });
})();

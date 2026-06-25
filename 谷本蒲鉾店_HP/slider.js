/* =========================================================
   横スライド・カルーセル（共通）
   - 角丸長方形カードが左へ流れる無限ループ
   - 自動スライド／ホバーで一時停止
   - ドラッグ＆スワイプで手動操作（マウス・タッチ）
   - 商品カードのクリックで購入確認バーを中央に表示
   使い方:
   <div class="slider" data-speed="60">  // px/秒
     <div class="slider__track"> .slider__card × N </div>
   </div>
   各カードに data-name / data-price / data-url を付けると購入バー対象になる
   ========================================================= */
(function () {
  function initSlider(slider) {
    var track = slider.querySelector(".slider__track");
    if (!track) return;
    var speed = parseFloat(slider.dataset.speed || 60); // px/秒
    var auto = slider.dataset.auto !== "false"; // 自動回転（既定ON）
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 無限ループ用に複製（元の並びを2回ぶん）
    var originals = Array.prototype.slice.call(track.children);
    originals.forEach(function (node) { track.appendChild(node.cloneNode(true)); });

    var offset = 0;
    var halfWidth = 0;
    function measure() { halfWidth = track.scrollWidth / 2; }
    measure();
    window.addEventListener("resize", measure);
    if (slider.querySelectorAll("img").length) {
      slider.querySelectorAll("img").forEach(function (im) {
        im.addEventListener("load", measure, { once: true });
      });
    }

    var paused = false;
    slider.addEventListener("mouseenter", function () { paused = true; });
    slider.addEventListener("mouseleave", function () { if (!dragging) paused = false; });

    // ---- ドラッグ／スワイプ ----
    var dragging = false, startX = 0, startOffset = 0, moved = 0;
    slider.addEventListener("pointerdown", function (e) {
      dragging = true; paused = true; moved = 0;
      startX = e.clientX; startOffset = offset;
      slider.setPointerCapture(e.pointerId);
      slider.classList.add("is-dragging");
    });
    slider.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.abs(dx);
      offset = startOffset - dx; // 左方向の流れに合わせる
      normalize();
      apply();
    });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      slider.classList.remove("is-dragging");
      try { slider.releasePointerCapture(e.pointerId); } catch (x) {}
      paused = false;
    }
    slider.addEventListener("pointerup", endDrag);
    slider.addEventListener("pointercancel", endDrag);

    // ---- カードのクリック→購入バー（ドラッグと区別） ----
    track.addEventListener("click", function (e) {
      if (moved > 6) { e.preventDefault(); return; } // スワイプ時はクリック無効
      var card = e.target.closest(".slider__card");
      if (!card || !card.dataset.name) return;
      openBuyBar(card.dataset.name, card.dataset.price, card.dataset.url);
    });

    function normalize() {
      if (halfWidth <= 0) return;
      if (offset >= halfWidth) offset -= halfWidth;
      if (offset < 0) offset += halfWidth;
    }
    function apply() { track.style.transform = "translateX(" + (-offset) + "px)"; }

    // 矢印ボタン（任意）: data-slider-nav="prev|next" を持つ要素
    var nav = slider.parentNode ? slider.parentNode.querySelectorAll("[data-slider-nav]") : [];
    Array.prototype.forEach.call(nav, function (btn) {
      btn.addEventListener("click", function () {
        var step = (track.firstElementChild ? track.firstElementChild.offsetWidth + 22 : 240);
        offset += (btn.dataset.sliderNav === "prev" ? -step : step);
        normalize(); apply();
      });
    });

    var last = null;
    function tick(now) {
      if (last === null) last = now;
      var dt = (now - last) / 1000; last = now;
      if (auto && !paused && !reduce) { offset += speed * dt; normalize(); apply(); }
      requestAnimationFrame(tick);
    }
    if (reduce || !auto) { apply(); }
    if (!reduce) requestAnimationFrame(tick);
  }

  // ---- 購入確認バー（中央・1つ共有） ----
  function ensureBuyBar() {
    var bar = document.getElementById("buybar");
    if (bar) return bar;
    bar = document.createElement("div");
    bar.id = "buybar";
    bar.className = "buybar";
    bar.innerHTML =
      '<div class="buybar__panel" role="dialog" aria-modal="true" aria-labelledby="buybar-title">' +
        '<p class="buybar__title" id="buybar-title"></p>' +
        '<p class="buybar__price"></p>' +
        '<div class="buybar__actions">' +
          '<a class="buybar__add btn" href="#">カートに追加</a>' +
          '<button class="buybar__close" type="button">閉じる</button>' +
        '</div>' +
      '</div>' +
      '<div class="buybar__scrim"></div>';
    document.body.appendChild(bar);
    bar.querySelector(".buybar__close").addEventListener("click", closeBuyBar);
    bar.querySelector(".buybar__scrim").addEventListener("click", closeBuyBar);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeBuyBar(); });
    return bar;
  }
  function openBuyBar(name, price, url) {
    var bar = ensureBuyBar();
    bar.querySelector(".buybar__title").textContent = name + " を購入しますか？";
    bar.querySelector(".buybar__price").textContent = price ? price : "";
    var add = bar.querySelector(".buybar__add");
    add.setAttribute("href", url || "https://cart.raku-uru.jp/cart/226f4058555dbf03ba069bfdfa728b8b");
    bar.classList.add("is-open");
  }
  function closeBuyBar() {
    var bar = document.getElementById("buybar");
    if (bar) bar.classList.remove("is-open");
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".slider").forEach(initSlider);
  });
})();

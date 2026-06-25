/* AIギフト診断（簡易ルールベース）
   お祝い種別＋予算 → ふさわしい品を予算内で自動選定 → のしシールを提案
   実データ連携前のプロトタイプ。購入は楽売カートへ誘導。 */
(function () {
  var CART = "https://cart.raku-uru.jp/cart/226f4058555dbf03ba069bfdfa728b8b";

  // 商品（occ: 適したお祝い。'any'は万能）
  var P = [
    { n: "練味紀行じゃこ天", price: 1242, img: "assets/p1.jpg", occ: ["any"] },
    { n: "昔造りじゃこ天", price: 864, img: "assets/p2.jpg", occ: ["any"] },
    { n: "ハランボじゃこ天", price: 972, img: "assets/p3.jpg", occ: ["any"] },
    { n: "特上かまぼこ", price: 1080, img: "assets/p4.jpg", occ: ["wedding", "kanreki", "chugen", "seibo", "kuiki"] },
    { n: "かわちくわ", price: 756, img: "assets/p5.jpg", occ: ["any"] },
    { n: "八幡しゅうまい", price: 972, img: "assets/p6.jpg", occ: ["any"] },
    { n: "じゃこカツ", price: 864, img: "assets/p7.jpg", occ: ["any"] },
    { n: "太刀魚巻", price: 1404, img: "assets/p9.jpg", occ: ["wedding", "kanreki", "kuiki", "kuyo"] },
    { n: "けずりかまぼこ 詰合せ", price: 4914, img: "assets/p4.jpg", occ: ["wedding", "seibo", "chugen", "uchiiwai"] },
    { n: "お正月蒲鉾詰合せ", price: 3780, img: "assets/p10.jpg", occ: ["seibo", "kanreki", "wedding"] }
  ];

  // お祝い → 表示名・のしシール表書き
  var OCC = {
    shussan: { label: "出産祝い", seal: "祝" },
    wedding: { label: "結婚祝い", seal: "寿" },
    kanreki: { label: "還暦祝い", seal: "寿" },
    kuiki: { label: "快気祝い", seal: "快気祝" },
    uchiiwai: { label: "内祝い", seal: "内祝" },
    chugen: { label: "お中元", seal: "御中元" },
    seibo: { label: "お歳暮", seal: "御歳暮" },
    kuyo: { label: "御供", seal: "御供" }
  };

  function pick(occKey, budget) {
    var pool = P.filter(function (x) { return x.occ.indexOf("any") !== -1 || x.occ.indexOf(occKey) !== -1; });
    pool.sort(function (a, b) { return b.price - a.price; }); // 予算を活かすため高い順
    var chosen = [], total = 0;
    pool.forEach(function (x) {
      if (total + x.price <= budget) { chosen.push(x); total += x.price; }
    });
    if (chosen.length === 0 && pool.length) { // 予算が最安未満でも1点は提案
      var cheapest = pool.slice().sort(function (a, b) { return a.price - b.price; })[0];
      chosen = [cheapest]; total = cheapest.price;
    }
    return { items: chosen, total: total };
  }

  function yen(n) { return n.toLocaleString() + "円"; }

  function render(occKey, budget) {
    var o = OCC[occKey], r = pick(occKey, budget);
    var res = document.getElementById("g-res");
    if (!res) return;
    if (!r.items.length) { res.innerHTML = '<p class="gift-empty">条件に合う品が見つかりませんでした。</p>'; return; }
    var cards = r.items.map(function (x) {
      return '<div class="gift-card"><img src="' + x.img + '" alt=""><div class="b"><div class="n">' + x.n + '</div><div class="p">' + yen(x.price) + '</div></div></div>';
    }).join("");
    res.innerHTML =
      '<p class="gift-lead">AIが<b>' + o.label + '</b>に合わせて、ご予算 ' + yen(budget) + ' 内でお選びしました。</p>' +
      '<div class="gift-grid">' + cards + '</div>' +
      '<div class="gift-seal">' +
        '<span class="chip">' + o.seal + '</span>' +
        '<label><input type="checkbox" id="g-seal" checked> ' + o.label + 'ののしシール（表書き「' + o.seal + '」）を貼る</label>' +
      '</div>' +
      '<div class="gift-sum"><div class="gift-total">合計 <b>' + yen(r.total) + '</b>（税込）</div>' +
        '<a class="btn" href="' + CART + '">この内容でカートへ進む</a></div>';
  }

  document.addEventListener("DOMContentLoaded", function () {
    var go = document.getElementById("g-go");
    if (!go) return;
    go.addEventListener("click", function () {
      var occ = document.getElementById("g-occ").value;
      var bud = parseInt(document.getElementById("g-bud").value, 10);
      render(occ, bud);
      document.getElementById("g-res").scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
})();

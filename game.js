/* Bau Cua — one iPad, the whole family.
   Stake is taken when a chip is placed. A hit of n faces returns the stake
   plus n times the stake, paid by the banker. A miss leaves the stake with the banker.
   Displayed win/loss is the change versus the purse at the start of the round. */
(function () {
  "use strict";

  var FACES = [
    { id: "nai", name: "Nai", face: "assets/face-nai.jpg", die: "assets/IMG_2906.png" },
    { id: "bau", name: "Bầu", face: "assets/face-bau.jpg", die: "assets/IMG_2905.png" },
    { id: "ga", name: "Gà", face: "assets/face-ga.jpg", die: "assets/IMG_2904.png" },
    { id: "ca", name: "Cá", face: "assets/face-ca.jpg", die: "assets/IMG_2903.png" },
    { id: "cua", name: "Cua", face: "assets/face-cua.jpg", die: "assets/IMG_2901.png" },
    { id: "tom", name: "Tôm", face: "assets/face-tom.jpg", die: "assets/IMG_2902.png" }
  ];
  var BOARD = ["nai", "bau", "ga", "ca", "cua", "tom"];
  var COLORS = ["#E23D3D", "#2B6FE8", "#1E9B4A", "#F08A14", "#8A4AD6", "#D63D86"];
  var SEATS = ["lotus", "fan", "lantern", "knot", "drum", "star"];
  var CHIPS = [1, 5, 10, 20, 50];
  var STARTS = [100, 200, 500];
  var KEY = "baucua-family-v1";
  var faceById = {};
  FACES.forEach(function (f) { faceById[f.id] = f; });

  var state = null;
  var animating = false;
  var toastTimer = 0;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function uid() {
    return Math.random().toString(36).slice(2, 8);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function faceOf(id) { return faceById[id]; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function $(id) { return document.getElementById(id); }

  function seatOf(p, i) {
    if (p && SEATS.indexOf(p.seat) >= 0) return p.seat;
    var n = p && p.color != null ? p.color : (i || 0);
    return SEATS[n % SEATS.length];
  }
  function seatSrc(p, i) {
    return "assets/seats/" + seatOf(p, i) + ".svg";
  }
  function blankPlayer(i) {
    var names = ["Bố", "Con 1", "Con 2", "Mẹ", "Con 3", "Con 4"];
    return {
      id: uid(),
      name: names[i] || "Người " + (i + 1),
      color: i % COLORS.length,
      seat: SEATS[i % SEATS.length],
      coins: 200
    };
  }

  function fresh() {
    var players = [0, 1, 2].map(blankPlayer);
    players.forEach(function (p) { p.coins = 200; });
    return {
      players: players,
      banker: 0,
      mode: "rotate",
      rotateEach: true,
      startCoins: 200,
      chip: 10,
      active: 1,
      bets: {},
      log: [],
      phase: "bet",
      dice: [],
      round: 1,
      history: [],
      sound: true,
      speak: true,
      lastBets: {},
      result: null
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.players || !data.players.length) return null;
      data.players.forEach(function (p, i) { p.seat = seatOf(p, i); });
      return data;
    } catch (e) {
      return null;
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function show(id) {
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("on", s.id === id);
    });
  }
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("on"); }, 2200);
  }

  function playerById(id) {
    for (var i = 0; i < state.players.length; i++) {
      if (state.players[i].id === id) return state.players[i];
    }
    return null;
  }
  function activePlayer() {
    return state.players[state.active] || state.players[0];
  }
  function banker() {
    if (state.mode === "house") return null;
    return state.players[state.banker] || null;
  }
  function isBankerIndex(i) {
    return state.mode === "rotate" && i === state.banker;
  }
  function totalStakes() {
    var n = 0;
    Object.keys(state.bets).forEach(function (id) {
      var b = state.bets[id] || {};
      Object.keys(b).forEach(function (f) { n += b[f] || 0; });
    });
    return n;
  }
  function coverRoom() {
    if (state.mode === "house") return Infinity;
    var b = banker();
    if (!b) return 0;
    return Math.floor(b.coins / 3) - totalStakes();
  }
  function mark(name) {
    var t = String(name || "").trim();
    if (t.length <= 3) return t;
    var parts = t.split(/\s+/);
    if (parts.length >= 2) return (parts[0].charAt(0) + parts[1].replace(/\D/g, "").charAt(0) || parts[1].charAt(0)).toUpperCase();
    return t.slice(0, 2);
  }

  function computePayout(players, bets, dice, bankerId, mode) {
    var count = {};
    dice.forEach(function (f) { count[f] = (count[f] || 0) + 1; });
    var credit = {};
    var display = {};
    players.forEach(function (p) { credit[p.id] = 0; display[p.id] = 0; });
    var wins = [];
    var profitOwed = 0;
    players.forEach(function (p) {
      var b = bets[p.id] || {};
      Object.keys(b).forEach(function (face) {
        var amt = b[face];
        var n = count[face] || 0;
        if (!n) display[p.id] -= amt;
        else {
          wins.push({ id: p.id, face: face, amt: amt, n: n, profit: amt * n });
          profitOwed += amt * n;
        }
      });
    });
    var scale = 1;
    var short = false;
    if (mode !== "house" && bankerId != null) {
      var bcoins = 0;
      players.forEach(function (p) { if (p.id === bankerId) bcoins = p.coins; });
      if (profitOwed > bcoins && profitOwed > 0) {
        scale = bcoins / profitOwed;
        short = true;
      }
    }
    var bankerDisplay = 0;
    players.forEach(function (p) {
      var b = bets[p.id] || {};
      Object.keys(b).forEach(function (face) {
        if (!(count[face] > 0)) bankerDisplay += b[face];
      });
    });
    wins.forEach(function (w) {
      var profit = Math.floor(w.profit * scale);
      credit[w.id] += w.amt + profit;
      display[w.id] += profit;
      bankerDisplay -= profit;
      w.paid = profit;
    });
    return { credit: credit, display: display, bankerDisplay: bankerDisplay, count: count, short: short, wins: wins };
  }

  function roll() {
    var q = new URLSearchParams(location.search).get("dice");
    if (q && !state._usedForce) {
      var parts = q.split(",");
      if (parts.length === 3 && parts.every(function (p) { return faceById[p]; })) {
        state._usedForce = true;
        return parts;
      }
    }
    var buf = new Uint32Array(3);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    return [0, 1, 2].map(function (i) { return FACES[buf[i] % 6].id; });
  }

  var Snd = {
    ctx: null,
    unlock: function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();
    },
    beep: function (freq, t, dur, type, gain) {
      if (!state.sound || !this.ctx) return;
      var o = this.ctx.createOscillator();
      var g = this.ctx.createGain();
      o.type = type || "sine";
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.06, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    },
    click: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      this.beep(740, t, 0.05, "triangle", 0.04);
    },
    rattle: function () {
      if (!state.sound) return;
      this.unlock();
      var ctx = this.ctx;
      var dur = reduceMotion ? 0.2 : 1.15;
      var len = Math.floor(ctx.sampleRate * dur);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) {
        var env = Math.random() < 0.35 ? 1 : 0.15;
        data[i] = (Math.random() * 2 - 1) * env * (0.4 + 0.6 * Math.random());
      }
      var src = ctx.createBufferSource();
      src.buffer = buf;
      var filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 900;
      filter.Q.value = 0.7;
      var g = ctx.createGain();
      g.gain.value = 0.18;
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start();
    },
    clink: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      this.beep(520, t, 0.12, "sine", 0.05);
      this.beep(780, t + 0.05, 0.16, "triangle", 0.04);
    },
    win: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      [523, 659, 784, 1046].forEach(function (f, i) {
        Snd.beep(f, t + i * 0.09, 0.16, "sine", 0.05);
      });
    },
    big: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      [523, 659, 784, 1046, 784, 1174].forEach(function (f, i) {
        Snd.beep(f, t + i * 0.1, 0.2, "triangle", 0.06);
      });
    },
    lose: function () {
      if (!state.sound) return;
      this.unlock();
      var t = this.ctx.currentTime;
      this.beep(392, t, 0.14, "sine", 0.035);
      this.beep(311, t + 0.1, 0.2, "sine", 0.03);
    }
  };

  function speak(dice) {
    if (!state.speak || !window.speechSynthesis) return;
    var phrase = dice.map(function (id) { return faceOf(id).name; }).join(", ");
    var counts = {};
    dice.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var triple = Object.keys(counts).some(function (k) { return counts[k] === 3; });
    if (triple) phrase = "Tam " + faceOf(dice[0]).name;
    var u = new SpeechSynthesisUtterance(phrase);
    u.lang = "vi-VN";
    u.rate = 0.95;
    var voices = speechSynthesis.getVoices();
    var vi = voices.filter(function (v) { return /^vi/i.test(v.lang); })[0];
    if (vi) u.voice = vi;
    else return;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  function confetti() {
    if (reduceMotion) return;
    var c = $("fx");
    var ctx = c.getContext("2d");
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    var colors = ["#e2b45c", "#e23d3d", "#fff6e0", "#f08a14", "#f6c1d0", "#8ddea8"];
    var bits = [];
    for (var i = 0; i < 80; i++) {
      bits.push({
        x: Math.random() * c.width,
        y: -20 - Math.random() * 240,
        r: 4 + Math.random() * 6,
        v: 2.2 + Math.random() * 3.2,
        c: colors[i % colors.length],
        s: Math.random() * 4
      });
    }
    var n = 0;
    function frame() {
      ctx.clearRect(0, 0, c.width, c.height);
      bits.forEach(function (b) {
        b.y += b.v;
        b.x += Math.sin((b.y + b.s) / 18);
        ctx.fillStyle = b.c;
        ctx.fillRect(b.x, b.y, b.r, b.r * 0.62);
      });
      if (++n < 100) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, c.width, c.height);
    }
    frame();
  }

  function openModal(html) {
    var m = $("modal");
    m.innerHTML = '<div class="sheet">' + html + "</div>";
    m.hidden = false;
    var close = m.querySelector("[data-close]");
    if (close) close.addEventListener("click", closeModal);
    m.onclick = function (e) { if (e.target === m) closeModal(); };
  }
  function closeModal() {
    $("modal").hidden = true;
    $("modal").innerHTML = "";
  }

  function rulesHtml() {
    var faces = FACES.map(function (f) {
      return '<img src="' + f.face + '" alt="' + f.name + '">';
    }).join("");
    return (
      '<button class="close" type="button" data-close aria-label="Đóng">×</button>' +
      "<h3>Cách chơi</h3>" +
      '<div class="rule-faces">' + faces + "</div>" +
      "<ol>" +
      "<li>Mỗi người một màu và một túi xu. Xu này chỉ để chơi trong nhà.</li>" +
      "<li>Một người làm Cái. Những người kia chạm tên mình, chọn xu, rồi chạm linh vật trên bàn.</li>" +
      "<li>Được đặt nhiều linh vật. Chạm lại viên xu của mình trên bàn để lấy lại.</li>" +
      "<li>Bấm Lắc. Chén mở ra 3 mặt. Mặt trên của mỗi xúc xắc là kết quả.</li>" +
      "<li>Trùng 1 mặt: thắng đúng số xu đã đặt. Trùng 2: thắng gấp đôi. Trùng 3: thắng gấp ba. Không trùng: mất số xu đó.</li>" +
      "<li>Ví dụ: đặt 10 vào Cua, mở ra 2 mặt Cua. Thắng 20, túi tăng 20.</li>" +
      "<li>Hết ván thì đổi người làm Cái, để ai cũng được lắc.</li>" +
      "</ol>" +
      "<p>Máy chọn mặt ngẫu nhiên, không thiên vị ai.</p>"
    );
  }

  function historyHtml() {
    if (!state.history.length) {
      return '<button class="close" type="button" data-close>×</button><h3>Các ván đã chơi</h3><p>Chưa có ván nào.</p>';
    }
    var items = state.history.slice().reverse().map(function (h) {
      var dice = h.dice.map(function (id) {
        return '<img src="' + faceOf(id).face + '" alt="' + faceOf(id).name + '">';
      }).join("");
      var lines = h.rows.map(function (r) {
        var cls = r.delta > 0 ? "up" : r.delta < 0 ? "down" : "";
        var sign = r.delta > 0 ? "+" : "";
        return "<div>" + esc(r.name) + ' <b class="' + cls + '">' + sign + r.delta + "</b></div>";
      }).join("");
      return '<div class="hist-item"><div class="hist-dice">' + dice + "</div><div><b>Ván " + h.round + "</b>" + lines + "</div></div>";
    }).join("");
    return '<button class="close" type="button" data-close>×</button><h3>Các ván đã chơi</h3><div class="hist">' + items + "</div>";
  }

  function menuHtml() {
    var p = activePlayer();
    return (
      '<button class="close" type="button" data-close>×</button><h3>Bàn chơi</h3>' +
      '<div class="menu-list">' +
      '<button type="button" data-act="rename">Đổi tên ' + esc(p.name) + "</button>" +
      '<button type="button" data-act="gift">Cho ' + esc(p.name) + " thêm 50 xu</button>" +
      '<button type="button" data-act="giftall">Cho tất cả thêm 50 xu</button>' +
      (state.mode === "rotate" ? '<button type="button" data-act="pass">Nhường cái</button>' : "") +
      '<button type="button" data-act="speak">' + (state.speak ? "Tắt" : "Bật") + " đọc kết quả</button>" +
      '<button type="button" data-act="hist">Xem các ván</button>' +
      '<button type="button" data-act="rules">Cách chơi</button>' +
      '<button type="button" data-act="new">Ván mới từ đầu</button>' +
      '<button type="button" data-act="home">Về trang đầu</button>' +
      "</div>"
    );
  }

  function paintHome() {
    var box = $("homeFaces");
    if (!box.childElementCount) {
      box.innerHTML = FACES.map(function (f) {
        return '<img src="' + f.face + '" alt="' + f.name + '">';
      }).join("");
    }
    var saved = load();
    var resume = $("btnResume");
    resume.hidden = !saved;
    if (saved) resume.textContent = "Chơi tiếp · ván " + (saved.round || 1);
  }

  function paintSetup() {
    var rows = state.players.map(function (p, i) {
      return (
        '<div class="prow">' +
        '<button type="button" data-seat="' + i + '" title="Đổi biểu tượng"><img src="' + seatSrc(p, i) + '" alt=""></button>' +
        '<input data-name="' + p.id + '" value="' + esc(p.name) + '" maxlength="14" autocomplete="off">' +
        '<button type="button" class="swatch" data-color="' + i + '" style="background:' + COLORS[p.color] + '" title="Đổi màu"></button>' +
        (state.players.length > 1 ? '<button type="button" class="icon-btn" data-del="' + i + '" aria-label="Xóa">×</button>' : "") +
        "</div>"
      );
    }).join("");
    var coins = STARTS.map(function (n) {
      return '<button type="button" class="choice' + (state.startCoins === n ? " on" : "") + '" data-start="' + n + '">' + n + " xu</button>";
    }).join("");
    $("setupCard").innerHTML =
      "<h2>Ai cùng chơi?</h2>" +
      '<p class="setup-lead">Chạm biểu tượng để đổi. Mỗi người một màu.</p>' +
      '<div class="plist">' + rows + "</div>" +
      (state.players.length < 6 ? '<button type="button" class="add-p" id="addP">+ Thêm người</button>' : "") +
      '<div class="label">Xu bắt đầu</div><div class="choices">' + coins + "</div>" +
      '<div class="label">Cách làm cái</div>' +
      '<div class="mode-grid">' +
      '<button type="button" class="mode' + (state.mode === "rotate" ? " on" : "") + '" data-mode="rotate"><b>Cùng làm cái</b><span>Mỗi ván đổi một người lắc. Ai cũng được làm cái.</span></button>' +
      '<button type="button" class="mode' + (state.mode === "house" ? " on" : "") + '" data-mode="house"><b>Máy làm cái</b><span>Cả nhà cùng đặt, máy trả thưởng. Hợp khi trẻ còn nhỏ.</span></button>' +
      "</div>" +
      '<div class="setup-actions">' +
      '<button type="button" class="btn-ghost" id="setupBack" style="color:#6e1c16;border-color:#e6d3ae;background:#fff">Quay lại</button>' +
      '<button type="button" class="btn-gold" id="setupGo">Bắt đầu</button>' +
      "</div>";
  }

  function readNames() {
    document.querySelectorAll("[data-name]").forEach(function (el) {
      var p = playerById(el.getAttribute("data-name"));
      if (p) p.name = el.value.trim() || p.name;
    });
  }

  function buildHits() {
    var box = $("hits");
    box.innerHTML = BOARD.map(function (id) {
      var f = faceOf(id);
      return '<button type="button" class="cell" data-face="' + id + '" aria-label="Đặt vào ' + f.name + '">' +
        '<span class="toks"></span><span class="mult" hidden></span><span class="nm">' + f.name + "</span></button>";
    }).join("");
  }

  function paintBets() {
    var counts = {};
    (state.dice || []).forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    document.querySelectorAll(".cell").forEach(function (cell) {
      var id = cell.getAttribute("data-face");
      var toks = cell.querySelector(".toks");
      var html = "";
      state.players.forEach(function (p) {
        var amt = (state.bets[p.id] || {})[id] || 0;
        if (amt) {
          html += '<button type="button" class="tok" data-back="' + p.id + '" data-face="' + id + '" style="--c:' + COLORS[p.color] + '">' +
            esc(mark(p.name)) + " " + amt + "</button>";
        }
      });
      toks.innerHTML = html;
      var n = counts[id] || 0;
      cell.classList.toggle("hot", n > 0 && state.phase === "reveal");
      var mult = cell.querySelector(".mult");
      if (n > 1 && state.phase === "reveal") {
        mult.hidden = false;
        mult.textContent = "×" + n;
      } else {
        mult.hidden = true;
      }
    });
  }

  function paintPlayers() {
    $("players").innerHTML = state.players.map(function (p, i) {
      var tags = "";
      if (isBankerIndex(i)) tags += '<span class="tag">CÁI</span>';
      var gift = p.coins < 10 ? '<button type="button" class="gift" data-gift="' + i + '">+50</button>' : "";
      return (
        '<div class="player' + (i === state.active ? " on" : "") + (isBankerIndex(i) ? " banker" : "") + '" data-who="' + i + '" role="button" tabindex="0">' +
        '<img class="av" src="' + seatSrc(p, i) + '" alt="" style="--c:' + COLORS[p.color] + '">' +
        '<span class="who"><span class="nm">' + esc(p.name) + tags + '</span>' +
        '<span class="coins">' + p.coins + " xu</span>" + gift + "</span></div>"
      );
    }).join("");
    var b = banker();
    var meta = "Ván " + state.round;
    if (b) meta += "  ·  Cái: " + b.name + " (" + b.coins + ")";
    else meta += "  ·  Máy làm cái";
    var leader = state.players.slice().sort(function (a, c) { return c.coins - a.coins; })[0];
    if (leader) meta += "  ·  Nhiều nhất: " + leader.name;
    $("topMeta").textContent = meta;
    $("btnSound").classList.toggle("on", state.sound);
    $("btnSound").textContent = state.sound ? "♪" : "✕";
  }

  function paintTray() {
    var chips = CHIPS.map(function (n) {
      return '<button type="button" class="chip' + (state.chip === n ? " on" : "") + '" data-chip="' + n + '">' + n + "</button>";
    }).join("");
    $("tray").innerHTML =
      chips +
      '<button type="button" class="mini" id="undo">Hoàn</button>' +
      '<button type="button" class="mini" id="clearMine">Xóa</button>' +
      '<button type="button" class="mini" id="repeat">Giống</button>';
  }

  function paintStage() {
    var stage = $("stage");
    stage.classList.remove("shake", "lift", "open");
    if (state.phase === "reveal") stage.classList.add("open");
    $("table").classList.toggle("ceremony", state.phase === "reveal" || animating);
    var dice = $("dice");
    if (state.phase === "reveal" && state.dice.length) {
      dice.innerHTML = state.dice.map(function (id) {
        return '<img src="' + faceOf(id).die + '" alt="' + faceOf(id).name + '">';
      }).join("");
      $("callout").innerHTML = state.dice.map(function (id) {
        var f = faceOf(id);
        return "<figure><img src=\"" + f.face + "\" alt=\"" + f.name + "\"><figcaption>" + f.name + "</figcaption></figure>";
      }).join("");
    } else {
      dice.innerHTML = "";
      $("callout").innerHTML = "";
    }
    paintPay();
    paintHint();
    var act = $("act");
    if (state.phase === "reveal") {
      act.disabled = false;
      act.innerHTML = "Ván tiếp";
    } else if (animating) {
      act.disabled = true;
      act.innerHTML = "Đang lắc…";
    } else {
      var stakes = totalStakes();
      act.disabled = stakes <= 0;
      act.textContent = "Lắc";
    }
  }

  function paintPay() {
    var box = $("pay");
    var r = state.result;
    if (state.phase !== "reveal" || !r) { box.innerHTML = ""; return; }
    var html = "";
    if (r.short) html += '<div class="pay-row"><span>Nhà cái không đủ xu, trả một phần.</span></div>';
    r.rows.forEach(function (row) {
      var cls = row.delta > 0 ? "up" : row.delta < 0 ? "down" : "";
      var sign = row.delta > 0 ? "+" : "";
      var word = row.delta > 0 ? "thắng" : row.delta < 0 ? "mất" : "hòa";
      html += '<div class="pay-row"><span>' + esc(row.name) + (row.banker ? " · cái" : "") + "</span>" +
        '<b class="' + cls + '">' + sign + row.delta + "</b>" +
        (row.why ? '<div class="why">' + esc(row.why) + "</div>" : '<div class="why">' + word + "</div>") +
        "</div>";
    });
    var counts = {};
    state.dice.forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    var triple = Object.keys(counts).some(function (k) { return counts[k] === 3; });
    if (triple) html = '<p class="tam">TAM ' + faceOf(state.dice[0]).name.toUpperCase() + "</p>" + html;
    box.innerHTML = html;
  }

  function paintHint() {
    var el = $("hint");
    if (animating) { el.textContent = "Đang lắc…"; return; }
    if (state.phase === "reveal" && state.dice.length) {
      var names = state.dice.map(function (id) { return faceOf(id).name; });
      el.textContent = names.join("  ·  ") + "    ·    mặt trên là kết quả";
      return;
    }
    var p = activePlayer();
    if (!p) { el.textContent = "Chọn người đặt"; return; }
    if (isBankerIndex(state.active)) {
      el.textContent = p.name + " đang làm cái, không đặt ván này. Chạm tên người khác.";
      return;
    }
    var mine = state.bets[p.id] || {};
    var mineSum = Object.keys(mine).reduce(function (n, k) { return n + mine[k]; }, 0);
    var room = coverRoom();
    var extra = state.mode === "rotate" && isFinite(room) ? "  ·  cái còn trả " + Math.max(0, room) + " xu" : "";
    if (mineSum) el.textContent = p.name + " đã đặt " + mineSum + " xu. Đặt thêm, hoặc bấm Lắc." + extra;
    else el.textContent = p.name + " đang đặt. Chọn xu, rồi chạm linh vật." + extra;
  }

  function paintTable() {
    paintPlayers();
    paintTray();
    paintBets();
    paintStage();
  }

  function selectPlayer(i) {
    if (state.phase !== "bet" || animating) return;
    if (isBankerIndex(i)) {
      toast(state.players[i].name + " đang làm cái, không đặt ván này");
      return;
    }
    state.active = i;
    paintPlayers();
    paintHint();
    save();
  }

  function place(face) {
    if (state.phase !== "bet" || animating) return;
    var p = activePlayer();
    if (!p) return;
    if (isBankerIndex(state.active)) {
      toast(p.name + " đang làm cái");
      return;
    }
    var amt = state.chip;
    if (p.coins < amt) {
      toast(p.name + " không đủ xu");
      return;
    }
    var room = coverRoom();
    if (amt > room) {
      toast(room > 0 ? "Nhà cái chỉ còn trả được " + room + " xu" : "Nhà cái không đủ xu để nhận cược này");
      return;
    }
    p.coins -= amt;
    if (!state.bets[p.id]) state.bets[p.id] = {};
    state.bets[p.id][face] = (state.bets[p.id][face] || 0) + amt;
    state.log.push({ id: p.id, face: face, amt: amt });
    Snd.click();
    if (navigator.vibrate) navigator.vibrate(10);
    paintTable();
    save();
  }

  function takeBack(id, face) {
    if (state.phase !== "bet" || animating) return;
    var p = playerById(id);
    if (!p) return;
    var amt = (state.bets[id] || {})[face] || 0;
    if (!amt) return;
    p.coins += amt;
    delete state.bets[id][face];
    state.log = state.log.filter(function (e) { return !(e.id === id && e.face === face); });
    Snd.click();
    paintTable();
    save();
  }

  function undo() {
    if (state.phase !== "bet" || animating) return;
    var last = state.log.pop();
    if (!last) { toast("Chưa có xu nào để hoàn"); return; }
    var p = playerById(last.id);
    if (!p) return;
    state.bets[p.id][last.face] -= last.amt;
    if (state.bets[p.id][last.face] <= 0) delete state.bets[p.id][last.face];
    p.coins += last.amt;
    paintTable();
    save();
  }

  function clearMine() {
    if (state.phase !== "bet" || animating) return;
    var p = activePlayer();
    var b = state.bets[p.id] || {};
    Object.keys(b).forEach(function (face) { p.coins += b[face]; });
    delete state.bets[p.id];
    state.log = state.log.filter(function (e) { return e.id !== p.id; });
    paintTable();
    save();
  }

  function repeatLast() {
    if (state.phase !== "bet" || animating) return;
    var p = activePlayer();
    if (isBankerIndex(state.active)) { toast(p.name + " đang làm cái"); return; }
    var prev = state.lastBets[p.id];
    if (!prev || !Object.keys(prev).length) { toast("Ván trước " + p.name + " chưa đặt"); return; }
    var keepChip = state.chip;
    clearMine();
    var keys = Object.keys(prev);
    for (var i = 0; i < keys.length; i++) {
      var face = keys[i];
      var left = prev[face];
      while (left > 0) {
        var step = CHIPS.slice().reverse().find(function (c) { return c <= left; }) || 1;
        state.chip = step;
        var before = p.coins;
        place(face);
        if (p.coins === before) {
          state.chip = keepChip;
          toast("Không đặt hết được như ván trước");
          paintTray();
          return;
        }
        left -= step;
      }
    }
    state.chip = keepChip;
    paintTray();
  }

  function applyResult(dice) {
    var bnk = banker();
    var pack = computePayout(state.players, state.bets, dice, bnk ? bnk.id : null, state.mode);
    state.players.forEach(function (p) { p.coins += pack.credit[p.id] || 0; });
    if (bnk) bnk.coins += pack.bankerDisplay;
    var rows = [];
    if (bnk) {
      rows.push({ name: bnk.name, delta: pack.bankerDisplay, banker: true, why: pack.bankerDisplay >= 0 ? "nhận xu thua" : "trả thưởng" });
    }
    state.players.forEach(function (p) {
      if (bnk && p.id === bnk.id) return;
      var b = state.bets[p.id] || {};
      if (!Object.keys(b).length) return;
      var why = Object.keys(b).map(function (face) {
        var n = pack.count[face] || 0;
        if (!n) return faceOf(face).name + " mất " + b[face];
        return faceOf(face).name + " ×" + n + " thắng " + (b[face] * n);
      }).join(" · ");
      rows.push({ name: p.name, delta: pack.display[p.id] || 0, why: why });
    });
    state.result = { rows: rows, short: pack.short };
    state.history.push({ round: state.round, dice: dice.slice(), rows: rows.map(function (r) { return { name: r.name, delta: r.delta }; }) });
    if (state.history.length > 30) state.history.shift();
    state.lastBets = JSON.parse(JSON.stringify(state.bets));
    return pack;
  }

  function shake() {
    if (animating) return;
    if (state.phase === "reveal") { nextRound(); return; }
    if (state.phase !== "bet") return;
    if (totalStakes() <= 0) { toast("Đặt ít nhất một xu rồi hãy lắc"); return; }
    animating = true;
    Snd.unlock();
    var dice = roll();
    state.dice = dice;
    paintStage();
    var stage = $("stage");
    stage.classList.remove("open", "lift");
    stage.classList.add("shake");
    Snd.rattle();
    if (navigator.vibrate) navigator.vibrate([20, 40, 20, 40, 20, 40, 30]);
    var liftAt = reduceMotion ? 180 : 1200;
    var openAt = reduceMotion ? 360 : 2000;
    setTimeout(function () {
      stage.classList.remove("shake");
      stage.classList.add("lift");
      Snd.clink();
    }, liftAt);
    setTimeout(function () {
      var pack = applyResult(dice);
      state.phase = "reveal";
      animating = false;
      paintTable();
      var won = pack.wins.some(function (w) { return w.paid > 0; });
      var triple = dice[0] === dice[1] && dice[1] === dice[2];
      if (triple || pack.wins.some(function (w) { return w.n === 3; })) { Snd.big(); confetti(); }
      else if (won) Snd.win();
      else Snd.lose();
      speak(dice);
      save();
    }, openAt);
  }

  function nextRound() {
    state.phase = "bet";
    state.bets = {};
    state.log = [];
    state.dice = [];
    state.result = null;
    state.round += 1;
    if (state.mode === "rotate") {
      var broke = banker() && banker().coins <= 0;
      if (state.rotateEach || broke) {
        var n = state.players.length;
        var i = (state.banker + 1) % n;
        var guard = 0;
        while (state.players[i].coins <= 0 && guard < n) {
          i = (i + 1) % n;
          guard++;
        }
        state.banker = i;
      }
    }
    var next = state.players.findIndex(function (p, i) { return !isBankerIndex(i) && p.coins > 0; });
    state.active = next >= 0 ? next : 0;
    $("stage").className = "stage-art";
    paintTable();
    save();
  }

  function gift(i, amt) {
    var p = state.players[i];
    if (!p) return;
    p.coins += amt;
    toast(p.name + " được thêm " + amt + " xu");
    paintTable();
    save();
  }

  function goFull() {
    var el = document.documentElement;
    var fn = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!fn) { openModal(rulesHtml().replace("Cách chơi", "Hết màn hình") ); showInstall(); return; }
    var p = fn.call(el);
    if (p && p.catch) p.catch(showInstall);
    $("fullBanner").hidden = true;
  }
  function showInstall() {
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Chơi hết màn hình</h3>' +
      "<ol><li>Bấm nút Chia sẻ của Safari hoặc Chrome.</li><li>Chọn Thêm vào Màn hình chính.</li><li>Mở biểu tượng Bầu Cua. Thanh trình duyệt sẽ mất.</li></ol>"
    );
  }

  function bindSetup() {
    var card = $("setupCard");
    card.onchange = function (e) {
      if (e.target.matches("[data-name]")) readNames();
    };
    card.onclick = function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.id === "addP") {
        readNames();
        state.players.push(blankPlayer(state.players.length));
        state.players[state.players.length - 1].coins = state.startCoins;
        paintSetup();
        return;
      }
      if (t.id === "setupBack") { show("home"); paintHome(); return; }
      if (t.id === "setupGo") { startFromSetup(); return; }
      if (t.hasAttribute("data-del")) {
        readNames();
        if (state.players.length <= (state.mode === "house" ? 1 : 2)) {
          toast(state.mode === "house" ? "Cần ít nhất 1 người" : "Cùng làm cái cần ít nhất 2 người");
          return;
        }
        state.players.splice(Number(t.getAttribute("data-del")), 1);
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-color")) {
        var i = Number(t.getAttribute("data-color"));
        state.players[i].color = (state.players[i].color + 1) % COLORS.length;
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-seat")) {
        var j = Number(t.getAttribute("data-seat"));
        var cur = SEATS.indexOf(seatOf(state.players[j], j));
        state.players[j].seat = SEATS[(cur + 1) % SEATS.length];
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-start")) {
        state.startCoins = Number(t.getAttribute("data-start"));
        state.players.forEach(function (p) { p.coins = state.startCoins; });
        paintSetup();
        return;
      }
      if (t.hasAttribute("data-mode")) {
        state.mode = t.getAttribute("data-mode");
        if (state.mode === "rotate" && state.players.length < 2) {
          state.players.push(blankPlayer(state.players.length));
        }
        paintSetup();
      }
    };
  }

  function startFromSetup() {
    readNames();
    if (state.mode === "rotate" && state.players.length < 2) {
      toast("Cùng làm cái cần ít nhất 2 người");
      return;
    }
    state.players.forEach(function (p) {
      if (!p.name) p.name = "Người";
      p.coins = state.startCoins;
    });
    state.banker = 0;
    state.active = state.mode === "rotate" ? 1 : 0;
    state.bets = {};
    state.log = [];
    state.phase = "bet";
    state.dice = [];
    state.round = 1;
    state.history = [];
    state.lastBets = {};
    state.result = null;
    state.chip = state.startCoins >= 200 ? 10 : 5;
    $("stage").className = "stage-art";
    save();
    show("table");
    paintTable();
    maybeBanner();
  }

  function maybeBanner() {
    var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone;
    var touch = navigator.maxTouchPoints > 1;
    if (touch && !standalone && !sessionStorage.getItem("baucua-banner")) {
      $("fullBanner").hidden = false;
    }
  }

  function onTableClick(e) {
    var giftBtn = e.target.closest(".gift");
    if (giftBtn) { gift(Number(giftBtn.getAttribute("data-gift")), 50); return; }
    var who = e.target.closest("[data-who]");
    if (who && who.closest("#players")) { selectPlayer(Number(who.getAttribute("data-who"))); return; }
    var t = e.target.closest("button");
    if (!t) return;
    if (t.classList.contains("cell")) { place(t.getAttribute("data-face")); return; }
    if (t.classList.contains("tok")) { takeBack(t.getAttribute("data-back"), t.getAttribute("data-face")); return; }
    if (t.hasAttribute("data-chip")) {
      state.chip = Number(t.getAttribute("data-chip"));
      paintTray();
      return;
    }
    if (t.id === "undo") undo();
    else if (t.id === "clearMine") clearMine();
    else if (t.id === "repeat") repeatLast();
    else if (t.id === "act") { Snd.unlock(); shake(); }
    else if (t.id === "btnSound") { state.sound = !state.sound; save(); paintPlayers(); }
    else if (t.id === "btnFull" || t.id === "bannerFull") goFull();
    else if (t.id === "btnHelp") openModal(rulesHtml());
    else if (t.id === "btnMenu") openMenu();
  }

  function openMenu() {
    if (state.phase === "bet") readNames();
    openModal(menuHtml());
    $("modal").querySelector(".menu-list").onclick = function (e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var act = btn.getAttribute("data-act");
      if (act === "rename") openRename();
      else if (act === "gift") { closeModal(); gift(state.active, 50); }
      else if (act === "giftall") {
        closeModal();
        state.players.forEach(function (p) { p.coins += 50; });
        toast("Mỗi người được thêm 50 xu");
        paintTable();
        save();
      } else if (act === "pass") {
        closeModal();
        if (state.mode !== "rotate" || state.phase !== "bet" || totalStakes()) {
          toast("Nhường cái khi chưa ai đặt");
          return;
        }
        state.banker = (state.banker + 1) % state.players.length;
        state.active = state.players.findIndex(function (p, i) { return !isBankerIndex(i); });
        paintTable();
        save();
      } else if (act === "speak") {
        state.speak = !state.speak;
        save();
        openMenu();
      } else if (act === "hist") openModal(historyHtml());
      else if (act === "rules") openModal(rulesHtml());
      else if (act === "new") confirmNew();
      else if (act === "home") { closeModal(); save(); show("home"); paintHome(); }
    };
  }

  function openRename() {
    var p = activePlayer();
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Đổi tên</h3>' +
      '<input class="rename" id="renameInput" value="' + esc(p.name) + '" maxlength="14">' +
      '<div class="setup-actions"><button type="button" class="btn-gold" id="renameGo">Lưu</button></div>'
    );
    var input = $("renameInput");
    input.focus();
    input.select();
    $("renameGo").onclick = function () {
      p.name = input.value.trim() || p.name;
      closeModal();
      paintTable();
      save();
    };
  }

  function confirmNew() {
    openModal(
      '<button class="close" type="button" data-close>×</button><h3>Chơi lại từ đầu?</h3>' +
      "<p>Xu và các ván đã chơi sẽ về mức ban đầu.</p>" +
      '<div class="setup-actions"><button type="button" class="btn-cream" data-close>Không</button>' +
      '<button type="button" class="btn-gold" id="yesNew">Chơi lại</button></div>'
    );
    $("yesNew").onclick = function () {
      var keep = state.players.map(function (p, i) { return { name: p.name, color: p.color, seat: seatOf(p, i) }; });
      var sound = state.sound;
      var speak = state.speak;
      var mode = state.mode;
      var start = state.startCoins;
      state = fresh();
      state.players = keep.map(function (k, i) {
        var p = blankPlayer(i);
        p.name = k.name;
        p.color = k.color;
        p.seat = k.seat;
        p.coins = start;
        return p;
      });
      state.sound = sound;
      state.speak = speak;
      state.mode = mode;
      state.startCoins = start;
      state.active = mode === "rotate" ? 1 : 0;
      state.chip = start >= 200 ? 10 : 5;
      closeModal();
      $("stage").className = "stage-art";
      save();
      paintTable();
    };
  }

  function onKey(e) {
    if (e.target.matches("input")) {
      if (e.key === "Enter" && $("renameGo")) $("renameGo").click();
      return;
    }
    if (e.key === "Escape") { closeModal(); return; }
    var tableOn = $("table").classList.contains("on");
    if (!tableOn) return;
    var n = Number(e.key);
    if (n >= 1 && n <= 6) { place(BOARD[n - 1]); return; }
    if (e.key === "Backspace") { e.preventDefault(); undo(); }
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); Snd.unlock(); shake(); }
  }

  function bootHomeFacesAndTicket() {
    paintHome();
  }

  function boot() {
    if (location.search.indexOf("grid=1") >= 0) document.body.classList.add("grid");
    buildHits();
    var saved = load();
    state = saved || fresh();
    if (saved) state._usedForce = false;
    bindSetup();
    $("btnNew").onclick = function () {
      Snd.unlock();
      var savedNow = load();
      state = fresh();
      if (savedNow && savedNow.sound != null) state.sound = savedNow.sound;
      show("setup");
      paintSetup();
    };
    $("btnResume").onclick = function () {
      Snd.unlock();
      state = load() || fresh();
      show("table");
      paintTable();
      maybeBanner();
    };
    $("table").addEventListener("click", onTableClick);
    $("bannerHide").onclick = function () {
      $("fullBanner").hidden = true;
      try { sessionStorage.setItem("baucua-banner", "1"); } catch (e) {}
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", function () { if (state) Snd.unlock(); }, { once: false });
    if (window.speechSynthesis) speechSynthesis.onvoiceschanged = function () {};
    bootHomeFacesAndTicket();
    window.BC = { state: function () { return state; }, computePayout: computePayout, FACES: FACES };
  }

  boot();
})();

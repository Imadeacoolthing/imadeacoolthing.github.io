/* mobile-tabs.js - bottom tab bar (Cookie / Store / Bakery) for mobile.html.
   Load it after main.js. It switches the game to a true phone-width layout
   (no 800px downscale) and shows one panel at a time. */
(function () {
  if (window.__mtTabs) return;
  window.__mtTabs = 1;

  var isPhone = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || window.innerWidth < 800;
  if (!isPhone) return;

  function boot() {
    if (typeof Game === 'undefined' || !Game.ready || !Game.wrapper || !document.getElementById('sectionLeft')) {
      setTimeout(boot, 300);
      return;
    }
    if (document.getElementById('mtbar')) return;

    // Real device width, not the fixed 900px the page asks for
    var vp = document.querySelector('meta[name=viewport]');
    if (!vp) {
      vp = document.createElement('meta');
      vp.name = 'viewport';
      document.head.appendChild(vp);
    }
    vp.content = 'width=device-width, initial-scale=1, viewport-fit=cover';

    var BAR = 'calc(68px + env(safe-area-inset-bottom,0px))';
    var css = [
      '#topBar{display:none!important}',
      'html,body{position:fixed!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;height:100%!important;overflow:hidden!important;overscroll-behavior:none!important;margin:0!important}',
      '#sectionLeft,#sectionMiddle,#sectionRight{overscroll-behavior:contain}',
      '#support,#smallSupport,#leftBeam,#rightBeam{display:none!important}',
      '#game{top:0!important;bottom:' + BAR + '!important}',
      '#sectionLeft,#sectionMiddle,#sectionRight{visibility:hidden!important;pointer-events:none!important;left:0!important;right:0!important;min-width:0!important;margin:0!important}',
      '#sectionLeft{width:100%!important}',
      '#sectionMiddle{padding-left:0!important}',
      '#sectionRight{width:100%!important}',
      'body.mt-left #sectionLeft,body.mt-mid #sectionMiddle,body.mt-right #sectionRight{visibility:visible!important;pointer-events:auto!important}',
      '#bigCookie{touch-action:manipulation}',
      '#mtBuyAll{width:100%;box-sizing:border-box;padding:9px 0;text-align:center;font:bold 14px Merriweather,Georgia,serif;color:#ddd;text-shadow:0 1px 0 #000,0 0 3px #000;background:url(img/darkNoise.png) repeat;border-top:1px solid #000;border-bottom:1px solid rgba(255,255,255,.12);cursor:pointer}',
      '#mtBuyAll.dim{opacity:.5}',
      '#mtBuyAll:active{color:#fff;background-color:rgba(255,255,255,.14)}',
      '*{-webkit-tap-highlight-color:transparent!important;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}',
      'input,textarea,[contenteditable]{-webkit-user-select:text!important;user-select:text!important}',
      '*:focus{outline:none!important}',
      '#prompt.mtInfoPrompt{width:min(calc(100vw - 80px),340px)!important;left:calc(min(calc(100vw - 80px),340px) / -2 + 2px)!important;max-height:calc(100vh - 200px);overflow-y:auto!important;text-align:left}',
      '#promptContentMtInfo{text-align:left}',
      '#promptContentMtInfo div{min-width:0!important;max-width:100%!important;box-sizing:border-box}',
      '#promptContentMtInfo [style*="position:absolute"]{pointer-events:none!important}',
      '#prompt.mtInfoPrompt .optionBox{position:relative!important;z-index:50!important}',
      '#prompt.mtInfoPrompt .option{position:relative!important;z-index:50!important;pointer-events:auto!important}',
      '#prompt.mtInfoPrompt #promptClose{z-index:60!important}',
      '#mtbar{position:fixed;left:0;right:0;bottom:0;height:' + BAR + ';box-sizing:border-box;padding:16px 0 env(safe-area-inset-bottom,0px) 0;display:flex;background:url(img/panelHorizontal.png) repeat-x 0 0,url(img/darkNoise.png) repeat;box-shadow:0 -2px 6px rgba(0,0,0,.6);z-index:2147483000}',
      '#mtbar button{flex:1;height:100%;border:0;border-left:1px solid rgba(0,0,0,.65);box-shadow:1px 0 0 rgba(255,255,255,.05) inset;background:none;color:rgb(170,170,170);font:900 10px Merriweather,Georgia,serif;text-shadow:0 1px 2px #000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0}',
      '#mtbar button:first-child{border-left:0;box-shadow:none}',
      '#mtbar .mtIcon{width:30px;height:30px;background:url(tabIcons.png) no-repeat;background-size:210px 60px;background-position:calc(var(--i) * -30px) -30px}',
      '#mtbar button.on .mtIcon{background-position:calc(var(--i) * -30px) 0}',
      '#mtbar button.on{color:#fff;text-shadow:0 0 6px rgba(255,200,120,.8),0 1px 2px #000;background:linear-gradient(rgba(250,190,140,.22),rgba(250,190,140,.04));box-shadow:0 1px 0 rgba(250,180,150,.6) inset,0 0 14px rgba(250,180,120,.25) inset}'
    ].join('\n');
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    // The game shows "News: help!" whenever the window is under 900px wide; turn that off
    Game.tickerTooNarrow = 0;
    if (Game.getNewTicker) setTimeout(function () { Game.getNewTicker(true); }, 500);

    // Replace the game's "scale everything to 800px wide" resize with a 1:1 one
    Game.resize = function () {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var prevW = Game.windowW;
      Game.windowW = w;
      Game.windowH = h;
      Game.scale = 1;
      Game.wrapper.style.removeProperty('transform');
      Game.wrapper.style.width = '100%';
      Game.wrapper.style.height = '100%';
      for (var i in Game.Objects) {
        var me = Game.Objects[i];
        me.toResize = true;
        if (me.minigame && me.minigame.onResize) me.minigame.onResize();
      }
      if (Game.getNewTicker) {
        if (prevW >= Game.tickerTooNarrow && w < Game.tickerTooNarrow) Game.getNewTicker(true);
        else if (prevW < Game.tickerTooNarrow && w >= Game.tickerTooNarrow) Game.getNewTicker(true);
      }
      for (var j = 0; j < Game.onResizeCallbacks.length; j++) Game.onResizeCallbacks[j](w, h);
    };

    var bar = document.createElement('div');
    bar.id = 'mtbar';
    // [panel, label, icon number in tabIcons.png: 0 cookie, 2 shop, 5 bricks]
    var tabs = [['left', 'Cookie', 0], ['right', 'Store', 2], ['mid', 'Bakery', 5], ['mods', 'Mods', 6]];

    function go(t) {
      var all = ['left', 'mid', 'right', 'mods'];
      for (var a = 0; a < all.length; a++) document.body.classList.remove('mt-' + all[a]);
      document.body.classList.add('mt-' + t);
      for (var b = 0; b < bar.children.length; b++) {
        var btn = bar.children[b];
        btn.className = btn.getAttribute('data-t') === t ? 'on' : '';
      }
      Game.resize();
      setTimeout(Game.resize, 150);
    }

    function makeTab(info) {
      var btn = document.createElement('button');
      var icon = document.createElement('span');
      icon.className = 'mtIcon';
      icon.style.setProperty('--i', info[2]);
      var label = document.createElement('span');
      label.textContent = info[1];
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.setAttribute('data-t', info[0]);
      btn.onclick = function () { go(info[0]); };
      bar.appendChild(btn);
    }
    for (var k = 0; k < tabs.length; k++) makeTab(tabs[k]);
    document.body.appendChild(bar);

    // No tooltips for building rows or store upgrades (other tooltips are untouched)
    var origDraw = Game.tooltip.draw;
    Game.tooltip.draw = function (from) {
      if (from && from.id && /^(product|upgrade)\d+$/.test(from.id)) {
        Game.tooltip.hide();
        return;
      }
      return origDraw.apply(this, arguments);
    };

    // Buy all upgrades: buys every upgrade in the store you can afford, cheapest first.
    // Skips switches, tech upgrades, vaulted upgrades and ones that cost sugar lumps.
    function buyableUpgrades() {
      var out = [];
      var list = Game.UpgradesInStore || [];
      for (var i = 0; i < list.length; i++) {
        var u = list[i];
        if (u.bought || u.pool === 'toggle' || u.pool === 'tech' || u.priceLumps > 0) continue;
        if (u.isVaulted && u.isVaulted()) continue;
        out.push(u);
      }
      return out;
    }

    function affordableCount() {
      var list = buyableUpgrades();
      var n = 0;
      var cookies = Game.cookies;
      for (var i = 0; i < list.length; i++) {
        var price = list[i].getPrice();
        if (price <= cookies) {
          n++;
          cookies -= price;
        }
      }
      return n;
    }

    Game.mtBuyAllUpgrades = function () {
      var list = buyableUpgrades();
      var bought = 0;
      for (var i = 0; i < list.length; i++) {
        if (list[i].canBuy()) {
          list[i].buy(1);
          if (list[i].bought) bought++;
        }
      }
      Game.Notify(
        bought ? 'Bought ' + bought + ' upgrade' + (bought === 1 ? '' : 's') : 'Nothing to buy',
        bought ? '' : 'You cannot afford any upgrades right now.',
        [10, 0], 4, 1
      );
      return bought;
    };

    Game.mtBuyAllFromPopup = function () {
      Game.ClosePrompt();
      Game.mtBuyAllUpgrades();
    };

    var buyAllBar = null;
    var storeTitle = document.getElementById('storeTitle');
    if (storeTitle && storeTitle.parentNode) {
      buyAllBar = document.createElement('div');
      buyAllBar.id = 'mtBuyAll';
      buyAllBar.textContent = 'Buy all upgrades';
      buyAllBar.addEventListener('click', function (e) {
        e.stopPropagation();
        Game.mtBuyAllUpgrades();
      });
      storeTitle.parentNode.insertBefore(buyAllBar, storeTitle.nextSibling);
      var barTick = 0;
      Game.registerHook('logic', function () {
        if (++barTick % 15) return;
        var n = affordableCount();
        var label = n > 0 ? 'Buy all upgrades (' + n + ')' : 'Buy all upgrades';
        if (buyAllBar.textContent !== label) buyAllBar.textContent = label;
        buyAllBar.className = n > 0 ? '' : 'dim';
        // The game has its own button once you own the Inspired checklist upgrade
        buyAllBar.style.display = document.getElementById('storeBuyAllButton') ? 'none' : '';
      });
    }

    // Buy helper used by the upgrade popup's Buy button
    Game.mtBuyUpgrade = function (id) {
      var u = Game.UpgradesById[id];
      if (!u || u.bought || !u.canBuy()) return;
      var before = Game.promptL.innerHTML;
      u.buy();
      // Keep the popup open with updated info, unless the purchase opened its own prompt
      if (Game.promptOn && Game.promptL.innerHTML === before) showUpgrade(id);
    };

    // Tapping an upgrade opens a popup with its info and a Buy button
    function showUpgrade(id) {
      var u = Game.UpgradesById[id];
      if (!u) return;
      var html;
      try {
        html = Game.crateTooltip(u, 'store');
      } catch (err) {
        html = '<b>' + u.dname + '</b>';
      }
      Game.tooltip.hide();
      var opts = [];
      if (!u.bought && u.canBuy()) {
        opts.push([u.pool === 'toggle' ? 'Toggle' : 'Buy', 'Game.mtBuyUpgrade(' + id + ');']);
      }
      if (affordableCount() > 1) opts.push(['Buy all', 'Game.mtBuyAllFromPopup();']);
      opts.push('Close');
      Game.Prompt('<id MtInfo>' + html, opts, 0, 'mtInfoPrompt');
    }

    ['upgrades', 'toggleUpgrades', 'techUpgrades', 'vaultUpgrades'].forEach(function (cid) {
      var box = document.getElementById(cid);
      if (!box) return;
      box.addEventListener('click', function (e) {
        var crate = e.target && e.target.closest ? e.target.closest('.crate.upgrade') : null;
        if (!crate || !box.contains(crate)) return;
        var id = crate.getAttribute('data-id');
        if (id === null) return;
        e.stopPropagation();
        e.preventDefault();
        showUpgrade(parseInt(id, 10));
      }, true);
    });

    // Tapping a building opens a popup with its info, a quantity picker and a Buy button
    var buildQty = 1;

    function maxAffordable(me) {
      var n = 0;
      while (n < 1000 && me.getSumPrice(n + 1) <= Game.cookies) n++;
      return n;
    }

    function showBuilding(id, qty) {
      var me = Game.ObjectsById[id];
      if (!me) return;
      if (qty !== undefined) buildQty = qty;
      var q = buildQty;
      var n = q === 'max' ? maxAffordable(me) : q;
      var can = n >= 1 && me.getSumPrice(n) <= Game.cookies;
      var cost = me.getSumPrice(Math.max(n, 1));
      var html;
      try {
        html = me.tooltip();
      } catch (err) {
        html = '<b>' + me.dname + '</b>';
      }
      Game.tooltip.hide();
      var summary = '<div style="text-align:center;margin:10px 0 4px;font-weight:bold;">' +
        (q === 'max' ? 'Max (' + n + ')' : 'Buy ' + n) + ' for <span class="price' + (can ? '' : ' disabled') + '">' +
        Beautify(cost) + '</span></div>';
      var sel = 'background:rgba(255,255,255,0.3);';
      var picks = [[1, 'x1'], [10, 'x10'], [100, 'x100'], ['max', 'Max']];
      var opts = [];
      for (var i = 0; i < picks.length; i++) {
        var arg = picks[i][0] === 'max' ? "'max'" : picks[i][0];
        opts.push([picks[i][1], 'Game.mtQty(' + id + ',' + arg + ');', q === picks[i][0] ? sel : '']);
      }
      opts.push('br');
      if (can) opts.push(['Buy ' + n, 'Game.mtBuyBuilding(' + id + ',' + n + ');']);
      opts.push('Close');
      Game.Prompt('<id MtInfo>' + html + summary, opts, 0, 'mtInfoPrompt');
    }
    Game.mtQty = showBuilding;

    Game.mtBuyBuilding = function (id, n) {
      var me = Game.ObjectsById[id];
      if (!me) return;
      var prevMode = Game.buyMode;
      Game.buyMode = 1;
      me.buy(n);
      Game.buyMode = prevMode;
      showBuilding(id); // keep the popup open with the new owned count and prices
    };

    var prods = document.getElementById('products');
    if (prods) {
      prods.addEventListener('click', function (e) {
        if (Game.buyMode === -1) return; // sell mode: let the game sell as usual
        var row = e.target && e.target.closest ? e.target.closest('.product') : null;
        if (!row || !prods.contains(row) || row.classList.contains('locked')) return;
        var m = /^product(\d+)$/.exec(row.id);
        if (!m) return;
        e.stopPropagation();
        e.preventDefault();
        showBuilding(parseInt(m[1], 10));
      }, true);
    }

    // Sharper cursors and big cookie: the game draws them at 1 canvas pixel per CSS pixel,
    // which a high-density phone screen then stretches. Draw them on an overlay canvas that
    // matches the screen's real resolution (cursors without smoothing to keep the pixel art crisp).
    // Capped at 2x: the cookie art is 512px for a 256px cookie, so 2x is already pixel-exact
    // and a 3x canvas would only cost speed.
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var overlay = null;
    var octx = null;
    var cursorsHooked = false;
    // Cookie tilt: the cookie turns toward the side you tap, then springs back
    var tilt = { on: false, ang: 0, vel: 0, last: 0 };
    // Area drawn on the overlay last frame, so only that area gets cleared
    var bx0 = 0, by0 = 0, bx1 = 0, by1 = 0, hasBounds = false;

    function grow(m, x, y, w, h) {
      var xs = [x, x + w, x, x + w];
      var ys = [y, y, y + h, y + h];
      for (var i = 0; i < 4; i++) {
        var px = m.a * xs[i] + m.c * ys[i] + m.e;
        var py = m.b * xs[i] + m.d * ys[i] + m.f;
        if (!hasBounds) {
          bx0 = bx1 = px;
          by0 = by1 = py;
          hasBounds = true;
        } else {
          if (px < bx0) bx0 = px;
          if (px > bx1) bx1 = px;
          if (py < by0) by0 = py;
          if (py > by1) by1 = py;
        }
      }
    }

    function hookCursors() {
      var lctx = Game.LeftBackground;
      if (!lctx || !lctx.getTransform) return;
      var lc = lctx.canvas;
      overlay = document.createElement('canvas');
      overlay.id = 'mtCursors';
      overlay.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:5;';
      lc.parentNode.insertBefore(overlay, lc.nextSibling);
      octx = overlay.getContext('2d');
      var plainDraw = lctx.drawImage;
      lctx.drawImage = function (img) {
        var A = Game.Loader.assets;
        var n = arguments.length;
        if (n === 5 || n === 9) {
          var isCursor = img === A['cursor.png'];
          var isCookie = img === A['perfectCookie.png'] || img === A['imperfectCookie.png'];
          var isGlint = img === A['glint.png'];
          if (isCursor || isCookie || isGlint) {
            var m = lctx.getTransform();
            if (n === 5) grow(m, arguments[1], arguments[2], arguments[3], arguments[4]);
            else grow(m, arguments[5], arguments[6], arguments[7], arguments[8]);
            octx.setTransform(m.a * dpr, m.b * dpr, m.c * dpr, m.d * dpr, m.e * dpr, m.f * dpr);
            octx.globalAlpha = lctx.globalAlpha;
            octx.globalCompositeOperation = lctx.globalCompositeOperation;
            octx.imageSmoothingEnabled = !isCursor;
            if (isCookie && n === 5 && tilt.ang !== 0) {
              var cx = arguments[1] + arguments[3] / 2;
              var cy = arguments[2] + arguments[4] / 2;
              octx.translate(cx, cy);
              octx.rotate(tilt.ang);
              octx.translate(-cx, -cy);
            }
            octx.drawImage.apply(octx, arguments);
            return;
          }
        }
        return plainDraw.apply(lctx, arguments);
      };
      cursorsHooked = true;
    }

    var gameDraw = Game.Draw;
    Game.Draw = function () {
      if (cursorsHooked) {
        var lc = Game.LeftBackground.canvas;
        var pw = Math.round(lc.width * dpr);
        var ph = Math.round(lc.height * dpr);
        if (overlay.width !== pw || overlay.height !== ph) {
          overlay.width = pw;
          overlay.height = ph;
          overlay.style.width = lc.width + 'px';
          overlay.style.height = lc.height + 'px';
        } else if (hasBounds) {
          octx.setTransform(1, 0, 0, 1, 0, 0);
          octx.clearRect(
            Math.floor(bx0 * dpr) - 2,
            Math.floor(by0 * dpr) - 2,
            Math.ceil((bx1 - bx0) * dpr) + 4,
            Math.ceil((by1 - by0) * dpr) + 4
          );
        }
        hasBounds = false;
      }
      if (tilt.ang !== 0 || tilt.vel !== 0) {
        var nowT = performance.now();
        var dt = Math.min((nowT - tilt.last) / 1000, 0.05);
        tilt.last = nowT;
        tilt.vel += (-180 * tilt.ang - 14 * tilt.vel) * dt;
        tilt.ang += tilt.vel * dt;
        if (Math.abs(tilt.ang) < 0.002 && Math.abs(tilt.vel) < 0.02) {
          tilt.ang = 0;
          tilt.vel = 0;
        }
      }
      var result = gameDraw.apply(this, arguments);
      if (!cursorsHooked && Game.LeftBackground) hookCursors();
      return result;
    };

    var tapCookie = document.getElementById('bigCookie');
    if (tapCookie) {
      tapCookie.addEventListener('pointerdown', function (e) {
        if (!tilt.on) return;
        var r = tapCookie.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        dx = Math.max(-1, Math.min(1, dx));
        tilt.vel = Math.max(-6, Math.min(6, tilt.vel + dx * 3.2));
        tilt.last = performance.now();
      }, { passive: true });
    }

    // Faster sounds: the game plays every sound by pointing a shared <audio> element at an
    // mp3 each time, which stalls the page on phones (felt as lag when tapping the cookie).
    // Decode each sound once and play it with the Web Audio API instead.
    (function () {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !window.fetch || typeof window.PlaySound !== 'function') return;
      var actx;
      try {
        actx = new AC();
      } catch (err) {
        return;
      }
      var originalPlay = window.PlaySound;
      var buffers = {};
      var asked = {};

      function unlock() {
        if (actx.state === 'suspended') actx.resume();
      }
      ['touchstart', 'touchend', 'click', 'keydown'].forEach(function (ev) {
        document.addEventListener(ev, unlock, { passive: true });
      });

      function play(buf, volume, volumeSetting) {
        var src = actx.createBufferSource();
        var gain = actx.createGain();
        src.buffer = buf;
        gain.gain.value = Math.pow(volume * volumeSetting / 100, 2);
        src.connect(gain);
        gain.connect(actx.destination);
        src.start(0);
      }

      function load(key, volume, volumeSetting) {
        buffers[key] = 'loading';
        asked[key] = Date.now();
        var full = key.indexOf('snd/') === 0 ? Game.resPath + key : key;
        fetch(full)
          .then(function (r) {
            if (!r.ok) throw new Error('bad response');
            return r.arrayBuffer();
          })
          .then(function (data) {
            return new Promise(function (ok, no) { actx.decodeAudioData(data, ok, no); });
          })
          .then(function (buf) {
            buffers[key] = buf;
            if (Date.now() - asked[key] < 400) play(buf, volume, volumeSetting);
          })
          .catch(function () {
            buffers[key] = 'fail';
          });
      }

      window.PlaySound = function (url, vol, pitchVar) {
        var volume = 1;
        var volumeSetting = Game.volume;
        if (typeof vol !== 'undefined') volume = vol;
        if (volume < -5) {
          volume += 10;
          volumeSetting = Game.volumeMusic;
        }
        if (!volumeSetting || volume === 0) return 0;
        var b = buffers[url];
        if (b === undefined) {
          load(url, volume, volumeSetting);
          return;
        }
        if (b === 'loading') return;
        if (b === 'fail') return originalPlay(url, vol, pitchVar);
        unlock();
        play(b, volume, volumeSetting);
      };
    })();

    // Remove the game's built-in mod entries ("Inject script", "Check mod data") from Options;
    // mods now live in their own tab.
    var gameUpdateMenu = Game.UpdateMenu;
    Game.UpdateMenu = function () {
      var result = gameUpdateMenu.apply(this, arguments);
      var links = document.querySelectorAll('#menu a.option');
      for (var i = 0; i < links.length; i++) {
        var oc = links[i].getAttribute('onclick') || links[i].getAttribute('ontouchend') || '';
        if (/Game\.(InjectMod|CheckModData)\(/.test(oc)) {
          var row = links[i].closest ? links[i].closest('.listing') : null;
          if (row && row.parentNode) row.parentNode.removeChild(row);
        }
      }
      return result;
    };
    if (Game.onMenu) Game.UpdateMenu();

    // ---- Mods tab ----
    var modCss = document.createElement('style');
    modCss.textContent = [
      '#mtModsPanel{display:none;position:fixed;left:0;right:0;top:0;bottom:' + BAR + ';overflow-y:auto;box-sizing:border-box;padding:12px 12px 24px;background:url(img/darkNoise.png) repeat;color:#ddd;font:14px Merriweather,Georgia,serif;z-index:1000;overscroll-behavior:contain}',
      'body.mt-mods #mtModsPanel{display:block}',
      '#mtModsPanel h2{margin:4px 0 12px;font:900 22px Merriweather,Georgia,serif;color:#fff;text-shadow:0 1px 3px #000}',
      '.mtModCard{background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:10px 12px;margin:0 0 10px}',
      '.mtModCard b{display:block;font-size:15px;color:#fff;margin-bottom:3px}',
      '.mtModCard span{display:block;font-size:12px;color:#aaa;margin-bottom:8px;line-height:1.35}',
      '.mtModBtn{display:inline-block;padding:6px 14px;border-radius:5px;background:#3a3a3a;color:#ddd;border:1px solid #000;box-shadow:0 1px 0 rgba(250,180,150,.5) inset;font:bold 13px Merriweather,Georgia,serif;cursor:pointer}',
      '.mtModBtn.on{background:#2f6b2f;color:#fff}',
      '#mtModsPanel input{width:100%;box-sizing:border-box;padding:8px;margin:0 0 8px;border-radius:5px;border:1px solid #000;background:#1c1c1c;color:#eee;font:13px monospace}',
      '#mtHud{position:fixed;left:6px;bottom:calc(' + BAR + ' + 6px);z-index:900;pointer-events:none;white-space:pre;font:bold 12px Merriweather,Georgia,serif;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000;line-height:1.4}'
    ].join('\n');
    document.head.appendChild(modCss);

    var hud = document.createElement('div');
    hud.id = 'mtHud';
    document.body.appendChild(hud);
    var hudLines = {};
    function setHud(id, text) {
      hudLines[id] = text;
      var out = [];
      for (var key in hudLines) if (hudLines[key]) out.push(hudLines[key]);
      hud.textContent = out.join('\n');
    }

    function fmtTime(sec) {
      sec = Math.ceil(sec);
      if (sec < 60) return sec + 's';
      if (sec < 3600) return Math.floor(sec / 60) + 'm ' + (sec % 60) + 's';
      return Math.floor(sec / 3600) + 'h ' + Math.floor((sec % 3600) / 60) + 'm';
    }

    // Example mods. Each has enable() and disable(); they use the game's own hooks
    // (Game.registerHook / Game.removeHook), so you can copy these as a starting point.
    var mods = [
      {
        id: 'cookietilt',
        name: 'Cookie tilt',
        desc: 'The big cookie turns toward the side you tap, then springs back. Needs the sharper cookie layer.',
        enable: function () {
          tilt.on = true;
        },
        disable: function () {
          tilt.on = false;
          tilt.ang = 0;
          tilt.vel = 0;
        }
      },
      {
        id: 'clickmeter',
        name: 'Click meter',
        desc: 'Shows how many times you click the big cookie per second.',
        enable: function () {
          var times = [];
          this.onClick = function () { times.push(Date.now()); };
          this.onLogic = function () {
            var now = Date.now();
            while (times.length && now - times[0] > 1000) times.shift();
            setHud('clickmeter', 'Clicks/s: ' + times.length);
          };
          Game.registerHook('click', this.onClick);
          Game.registerHook('logic', this.onLogic);
        },
        disable: function () {
          Game.removeHook('click', this.onClick);
          Game.removeHook('logic', this.onLogic);
          setHud('clickmeter', '');
        }
      },
      {
        id: 'nextbuy',
        name: 'Next building timer',
        desc: 'Shows the cheapest building you cannot afford yet and how long until you can.',
        enable: function () {
          var tick = 0;
          this.onLogic = function () {
            if (++tick % 15) return;
            var best = null;
            for (var i = 0; i < Game.ObjectsById.length; i++) {
              var o = Game.ObjectsById[i];
              if (o.locked || o.price <= Game.cookies) continue;
              if (!best || o.price < best.price) best = o;
            }
            if (!best) {
              setHud('nextbuy', 'Next: you can afford everything');
              return;
            }
            var need = best.price - Game.cookies;
            var txt = Game.cookiesPs > 0 ? fmtTime(need / Game.cookiesPs) : 'need ' + Beautify(need);
            setHud('nextbuy', 'Next: ' + best.dname + ' in ' + txt);
          };
          Game.registerHook('logic', this.onLogic);
        },
        disable: function () {
          Game.removeHook('logic', this.onLogic);
          setHud('nextbuy', '');
        }
      },
      {
        id: 'goldenalert',
        name: 'Golden cookie alert',
        desc: 'Shows a notification when a golden or wrath cookie appears.',
        enable: function () {
          this.onLogic = function () {
            for (var i = 0; i < Game.shimmers.length; i++) {
              var sh = Game.shimmers[i];
              if (sh.type !== 'golden' || sh.mtSeen) continue;
              sh.mtSeen = true;
              Game.Notify(sh.wrath ? 'Wrath cookie!' : 'Golden cookie!', 'Tap it before it vanishes.', [10, 14], 4, 1);
            }
          };
          Game.registerHook('logic', this.onLogic);
        },
        disable: function () {
          Game.removeHook('logic', this.onLogic);
        }
      },
      {
        id: 'bufftimers',
        name: 'Buff timers',
        desc: 'Lists your active buffs (frenzies, clicking frenzies and so on) with the seconds left on each.',
        enable: function () {
          var tick = 0;
          this.onLogic = function () {
            if (++tick % 6) return;
            var lines = [];
            for (var k in Game.buffs) {
              var b = Game.buffs[k];
              if (b && typeof b.time === 'number' && b.name) lines.push(b.name + ': ' + Math.ceil(b.time / Game.fps) + 's');
            }
            setHud('bufftimers', lines.join('\n'));
          };
          Game.registerHook('logic', this.onLogic);
        },
        disable: function () {
          Game.removeHook('logic', this.onLogic);
          setHud('bufftimers', '');
        }
      },
      {
        id: 'lumptimer',
        name: 'Sugar lump timer',
        desc: 'Shows how long until your current sugar lump is ripe (once sugar lumps have unlocked).',
        enable: function () {
          var tick = 0;
          this.onLogic = function () {
            if (++tick % 30) return;
            if (Game.lumpsTotal < 0) {
              setHud('lumptimer', '');
              return;
            }
            var age = Date.now() - Game.lumpT;
            if (age >= Game.lumpRipeAge) setHud('lumptimer', 'Sugar lump: ripe!');
            else setHud('lumptimer', 'Sugar lump ripe in ' + fmtTime((Game.lumpRipeAge - age) / 1000));
          };
          Game.registerHook('logic', this.onLogic);
        },
        disable: function () {
          Game.removeHook('logic', this.onLogic);
          setHud('lumptimer', '');
        }
      },
      {
        id: 'sessiontimer',
        name: 'Session timer',
        desc: 'Shows how long you have been playing since you opened the page.',
        enable: function () {
          var start = Date.now();
          var tick = 0;
          this.onLogic = function () {
            if (++tick % 30) return;
            setHud('sessiontimer', 'Session: ' + fmtTime((Date.now() - start) / 1000));
          };
          Game.registerHook('logic', this.onLogic);
        },
        disable: function () {
          Game.removeHook('logic', this.onLogic);
          setHud('sessiontimer', '');
        }
      },
      {
        id: 'wakelock',
        name: 'Keep screen awake',
        desc: 'Stops your phone from dimming and locking while the game is open. Needs an https link and a browser that supports it.',
        enable: function () {
          var self = this;
          self.want = true;
          self.sentinel = null;
          function acquire() {
            if (!navigator.wakeLock) return;
            navigator.wakeLock.request('screen').then(function (s) {
              self.sentinel = s;
            }).catch(function () {});
          }
          self.onVis = function () {
            if (document.visibilityState === 'visible' && self.want) acquire();
          };
          document.addEventListener('visibilitychange', self.onVis);
          acquire();
        },
        disable: function () {
          this.want = false;
          document.removeEventListener('visibilitychange', this.onVis);
          if (this.sentinel) {
            this.sentinel.release();
            this.sentinel = null;
          }
        }
      },
      {
        id: 'haptic',
        name: 'Click vibration',
        desc: 'Gives a tiny vibration each time you click the big cookie (if your phone and browser allow it).',
        enable: function () {
          this.onClick = function () {
            if (navigator.vibrate) navigator.vibrate(25);
          };
          Game.registerHook('click', this.onClick);
        },
        disable: function () {
          Game.removeHook('click', this.onClick);
        },
        test: function () {
          if (!navigator.vibrate) return 'This browser does not support vibration.';
          return navigator.vibrate(300) ? 'Vibration sent (should buzz for a moment).' : 'The browser refused to vibrate.';
        }
      },
      {
        id: 'nightmode',
        name: 'Night mode',
        desc: 'Dims the game so it is easier on the eyes in the dark.',
        enable: function () {
          var d = document.createElement('div');
          d.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.4);pointer-events:none;z-index:800;';
          document.body.appendChild(d);
          this.dim = d;
        },
        disable: function () {
          if (this.dim && this.dim.parentNode) this.dim.parentNode.removeChild(this.dim);
          this.dim = null;
        }
      },
      {
        id: 'hideticker',
        name: 'Hide news ticker',
        desc: 'Hides the news bar to free up a little space on the Bakery tab.',
        enable: function () {
          var st = document.createElement('style');
          st.textContent = '#comments{display:none!important}';
          document.head.appendChild(st);
          this.styleEl = st;
        },
        disable: function () {
          if (this.styleEl && this.styleEl.parentNode) this.styleEl.parentNode.removeChild(this.styleEl);
          this.styleEl = null;
        }
      },
      {
        id: 'backupreminder',
        name: 'Backup reminder',
        desc: 'Reminds you every 30 minutes to export your save so you never lose your progress.',
        enable: function () {
          this.timer = setInterval(function () {
            Game.Notify('Back up your save', 'Open Options and tap Export save to keep a copy.', [10, 0], 8, 1);
          }, 30 * 60 * 1000);
        },
        disable: function () {
          clearInterval(this.timer);
          this.timer = null;
        }
      }
    ];

    var modState = {};
    try {
      modState = JSON.parse(localStorage.getItem('mtMods') || '{}') || {};
    } catch (err) {
      modState = {};
    }
    if (modState.cookietilt === undefined) modState.cookietilt = true;
    function saveModState() {
      try {
        localStorage.setItem('mtMods', JSON.stringify(modState));
      } catch (err) {}
    }

    var modsPanel = document.createElement('div');
    modsPanel.id = 'mtModsPanel';
    var heading = document.createElement('h2');
    heading.textContent = 'Mods';
    modsPanel.appendChild(heading);

    function addModCard(m) {
      var card = document.createElement('div');
      card.className = 'mtModCard';
      var title = document.createElement('b');
      title.textContent = m.name;
      var desc = document.createElement('span');
      desc.textContent = m.desc;
      var btn = document.createElement('a');
      btn.className = 'mtModBtn';
      function paint() {
        btn.textContent = modState[m.id] ? 'On' : 'Off';
        btn.className = 'mtModBtn' + (modState[m.id] ? ' on' : '');
      }
      btn.onclick = function () {
        if (modState[m.id]) {
          m.disable();
          modState[m.id] = false;
        } else {
          m.enable();
          modState[m.id] = true;
        }
        saveModState();
        paint();
      };
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(btn);
      if (m.test) {
        var testBtn = document.createElement('a');
        testBtn.className = 'mtModBtn';
        testBtn.style.marginLeft = '8px';
        testBtn.textContent = 'Test';
        var testOut = document.createElement('span');
        testOut.style.marginTop = '8px';
        testBtn.onclick = function () {
          testOut.textContent = m.test();
        };
        card.appendChild(testBtn);
        card.appendChild(testOut);
      }
      modsPanel.appendChild(card);
      if (modState[m.id]) m.enable();
      paint();
    }
    for (var mi = 0; mi < mods.length; mi++) addModCard(mods[mi]);

    // Load any mod script from a web address
    var loadCard = document.createElement('div');
    loadCard.className = 'mtModCard';
    var loadTitle = document.createElement('b');
    loadTitle.textContent = 'Load a mod from a link';
    var loadDesc = document.createElement('span');
    loadDesc.textContent = 'Paste the address of a mod script. Mods can change anything in your game, so only load ones you trust.';
    var loadInput = document.createElement('input');
    loadInput.type = 'url';
    loadInput.placeholder = 'https://example.com/mod.js';
    var loadBtn = document.createElement('a');
    loadBtn.className = 'mtModBtn';
    loadBtn.textContent = 'Load';
    var loadStatus = document.createElement('span');
    loadStatus.style.marginTop = '8px';
    loadBtn.onclick = function () {
      var url = loadInput.value.replace(/^\s+|\s+$/g, '');
      if (!url) return;
      loadStatus.textContent = 'Loading...';
      Game.LoadMod(url, function () {
        loadStatus.textContent = 'Loaded.';
      }, function () {
        loadStatus.textContent = 'Could not load that link.';
      });
    };
    loadCard.appendChild(loadTitle);
    loadCard.appendChild(loadDesc);
    loadCard.appendChild(loadInput);
    loadCard.appendChild(loadBtn);
    loadCard.appendChild(loadStatus);
    modsPanel.appendChild(loadCard);
    document.body.appendChild(modsPanel);

    // ---- Import saves from the official mobile app ----
    // Works from Options > Import save (paste the text) and from "Load from file".
    // Brings over cookies, buildings, run dates, golden cookie stats and prestige, and gives
    // one sugar lump for every day since the game was first started. Upgrades and
    // achievements are not carried over (the mobile app numbers them differently).
    function parseMobileSave(text) {
      if (typeof text !== 'string') return null;
      var str = text.replace(/^\s+|\s+$/g, '');
      if (!str || str.indexOf('!END!') !== -1) return null;
      try {
        for (var i = 0; i < 3 && str.charAt(0) !== '{'; i++) str = atob(str.replace(/\s+/g, ''));
        var o = JSON.parse(str);
        if (o && typeof o === 'object' && 'cookies' in o && 'buildings' in o && 'upgrades' in o && 'achievs' in o) return o;
      } catch (err) {}
      return null;
    }

    function importMobileSave(o) {
      function num(v) {
        v = Number(v);
        return isFinite(v) ? v : 0;
      }
      Game.cookies = num(o.cookies);
      Game.cookiesEarned = num(o.cookiesEarned);
      Game.cookiesReset = num(o.cookiesReset);
      Game.handmadeCookies = num(o.cookiesHandmade);
      Game.cookieClicks = num(o.cookieClicks);
      Game.goldenClicks = num(o.gcClicksTotal || o.gcClicks);
      Game.goldenClicksLocal = num(o.gcClicks);
      Game.missedGoldenClicks = num(o.gcMissed);
      Game.resets = num(o.resets);
      Game.startDate = num(o.runStart) || Date.now();
      Game.fullDate = num(o.gameStart) || Game.startDate;

      // Prestige comes from cookies lost to ascending; heavenly upgrades are not carried over,
      // so all the chips come back unspent.
      var prestige = Game.HowMuchPrestige ? Math.floor(Game.HowMuchPrestige(Game.cookiesReset)) : num(o.heavenlyChips) + num(o.heavenlyChipsSpent);
      Game.prestige = prestige;
      Game.heavenlyChips = prestige;
      Game.heavenlyChipsSpent = 0;

      var names = {};
      for (var bn in Game.Objects) names[bn.toLowerCase()] = bn;
      for (var name in o.buildings) {
        var key = names[String(name).toLowerCase()];
        if (!key) continue;
        var b = o.buildings[name];
        var me = Game.Objects[key];
        me.amount = num(b.amount);
        me.bought = num(b.bought);
        me.highest = num(b.amountMax);
        me.totalCookies = num(b.cookiesMade);
        me.level = 0;
        if (me.amount > 0 || me.highest > 0) me.unlocked = 1;
      }

      // One sugar lump per day since the game was first started
      var days = Math.max(0, Math.floor((Date.now() - Game.fullDate) / 86400000));
      if (Game.lumpsTotal < 0) {
        Game.lumpsTotal = 0;
        Game.lumpT = Date.now();
      }
      if (Game.lumps < 0) Game.lumps = 0;
      Game.lumps += days;
      Game.lumpsTotal += days;

      for (var oi in Game.Objects) {
        if (Game.Objects[oi].refresh) Game.Objects[oi].refresh();
      }
      Game.recalculateGains = 1;
      Game.storeToRefresh = 1;
      Game.upgradesToRebuild = 1;
      try { Game.CalculateGains(); } catch (err) {}
      try { Game.RefreshStore(); } catch (err) {}
      try { Game.RebuildUpgrades(); } catch (err) {}
      try { Game.WriteSave(); } catch (err) {}
      Game.Notify('Mobile save imported', 'You got ' + days + ' sugar lump' + (days === 1 ? '' : 's') + ' for the days you have played.', [10, 0], 12);
      return true;
    }

    var gameLoadSave = Game.LoadSave;
    Game.LoadSave = function (data) {
      var mobile = typeof data === 'string' ? parseMobileSave(data) : null;
      if (mobile) return importMobileSave(mobile);
      return gameLoadSave.apply(this, arguments);
    };

    window.addEventListener('orientationchange', function () {
      setTimeout(Game.resize, 300);
    });

    go('left');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

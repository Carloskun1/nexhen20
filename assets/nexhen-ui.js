/* NEXHEN // DARK DIMENSION - page UI glue.
   Presentation only: the cache status line, the run-page status mirror and
   the payload page firmware check. No exploit code lives here. */
(function () {
    "use strict";

    function byId(id) { return document.getElementById(id); }

    /* ---- 1. initial focus (PS4 spatial navigation handles the rest) ---- */
    try {
        var first = document.querySelector(".slab") || document.querySelector(".launch");
        if (first && first.focus) first.focus();
    } catch (error) {}

    /* ---- 2. offline menu cache status (root page) ---- */
    (function () {
        var label = byId("navigation-cache-status");
        if (!label) return;
        var cache = window.applicationCache;
        function show(message) { label.textContent = message; }
        if (!cache) { show("[ -- ] offline menu cache unavailable"); return; }
        function ready() { show("[ ok ] menu cached; open a host online to cache its resources"); }
        cache.addEventListener("checking", function () { show("[ ... ] checking offline menu cache"); }, false);
        cache.addEventListener("downloading", function () { show("[ ... ] downloading offline menu cache"); }, false);
        cache.addEventListener("cached", ready, false);
        cache.addEventListener("noupdate", ready, false);
        cache.addEventListener("updateready", function () {
            try { cache.swapCache(); } catch (error) {}
            show("[ ok ] menu cache updated; reopen this page to use it");
        }, false);
        cache.addEventListener("error", function () {
            if (cache.status === cache.IDLE || cache.status === cache.UPDATEREADY) {
                show("[ ok ] saved menu available; update could not be checked");
            } else { show("[ ! ] menu cache installation failed"); }
        }, false);
        cache.addEventListener("obsolete", function () { show("[ ! ] menu cache removed; reconnect to reinstall"); }, false);
        if (cache.status === cache.IDLE) ready();
        else if (cache.status === cache.UPDATEREADY) show("[ ok ] menu update available; reopen this page");
    }());

    /* ---- 3. run page: mirror the chain result in the header ----
       afterglow IS the kernel stage, so this page never reloads itself on
       failure: a miss before the kernel is entered can simply be retried by
       hand, and after it is entered only a cold console start is safe. The
       jb.js / afterglow.js logic is not touched. */
    (function () {
        var st = byId("state");
        var msgs = byId("msgs");
        if (!st || !msgs) return;

        var lastMsg = "";
        var lastCls = "";
        function setState(text, cls) {
            var el = byId("state");
            if (!el) return;
            el.textContent = text;
            el.className = cls || "";
        }
        function sync() {
            try {
                var msgEl = byId("msgs");
                var msg = msgEl ? msgEl.textContent : "";
                var body = document.body;
                var cls = body ? (body.className || "") : "";

                if (msg && msg !== lastMsg) {
                    lastMsg = msg;
                    if (msg.indexOf("Loaded") !== -1 || msg.indexOf("Already") !== -1) {
                        setState("done — goldhen is running", "ok");
                    } else if (msg.indexOf("Failed") !== -1) {
                        setState("exploit failed — close and reopen the browser", "bad");
                    }
                    return;
                }

                if (cls !== lastCls) {
                    lastCls = cls;
                    if (cls === "done") setState("done — goldhen is running", "ok");
                    else if (cls === "fail") setState("exploit failed — close and reopen the browser", "bad");
                }
            } catch (error) { /* never break the exploit page */ }
        }
        setInterval(sync, 1000);
    }());

    /* ---- 4. payload page: firmware gate readout ---- */
    (function () {
        var stateEl = byId("state");
        var detEl = byId("det");
        var runEl = byId("run");
        if (!stateEl || !detEl || !runEl) return;

        var ua = navigator.userAgent || "";
        var m = /PlayStation 4\/(\d\d\.\d\d)/.exec(ua);
        var fw = m ? m[1] : "";
        var supported = fw === "14.00" || fw === "14.01" || fw === "14.02";

        if (!fw) {
            stateEl.textContent = "no PS4 firmware in the user agent";
            stateEl.className = "warn";
            detEl.innerHTML = "Open this on the console browser. The runner still enforces the firmware gate.";
            return;
        }
        if (!supported) {
            stateEl.textContent = "firmware " + fw + " is not 14.00-14.02";
            stateEl.className = "bad";
            detEl.innerHTML = "This payload was built for <b>14.00-14.02</b>. The runner will refuse to load it.";
            return;
        }
        stateEl.textContent = "firmware " + fw + " // nexHEN ready";
        stateEl.className = "ok";
        detEl.innerHTML = "stage <b>afterglow</b> &middot; payload <b>nexhen.bin</b> &middot; entry <b>offset 0</b>";
    }());
}());

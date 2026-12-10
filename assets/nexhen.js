/* NEXHEN // DARK DIMENSION - background dust field.
   Budget: <=44 particles, DPR pinned to 1, 30fps cap, paused when the
   page is hidden. Fails silently and leaves the CSS backdrop in place. */
(function () {
    "use strict";

    var canvas = document.getElementById("dx-dust");
    if (!canvas || !canvas.getContext) return;

    var reduce = false;
    try {
        reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (error) { reduce = false; }
    if (reduce) return;

    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var MAX = 44;
    var COLORS = ["rgba(180,75,255,", "rgba(53,230,208,", "rgba(150,180,255,", "rgba(255,255,255,"];
    var particles = [];
    var width = 0;
    var height = 0;
    var last = 0;
    var raf = null;
    var FRAME = 1000 / 30;

    function seed(count) {
        particles.length = 0;
        for (var i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: Math.random() * 1.6 + 0.4,
                vx: (Math.random() - 0.5) * 0.14,
                vy: -(Math.random() * 0.22 + 0.05),
                a: Math.random() * 0.5 + 0.15,
                c: COLORS[i % COLORS.length]
            });
        }
    }

    function resize() {
        var w = canvas.clientWidth || window.innerWidth || 1280;
        var h = canvas.clientHeight || window.innerHeight || 720;
        width = w;
        height = h;
        canvas.width = w;
        canvas.height = h;
        seed(Math.min(MAX, Math.max(16, Math.round(w * h / 34000))));
    }

    function paint() {
        ctx.clearRect(0, 0, width, height);
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, 6.2832, false);
            ctx.fillStyle = p.c + p.a + ")";
            ctx.fill();
        }
    }

    function step(now) {
        raf = window.requestAnimationFrame ? window.requestAnimationFrame(step) : null;
        if (now - last < FRAME) return;
        last = now;
        for (var i = 0; i < particles.length; i++) {
            var p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -6) { p.y = height + 4; p.x = Math.random() * width; }
            if (p.x < -6) p.x = width + 4;
            else if (p.x > width + 6) p.x = -4;
        }
        paint();
    }

    function start() {
        if (raf !== null || last !== 0) return;
        last = -1;
        raf = window.requestAnimationFrame ? window.requestAnimationFrame(step) : null;
        if (!raf) {
            /* no rAF in this browser: one static field, then stop */
            paint();
        }
    }

    function stop() {
        if (raf !== null && window.cancelAnimationFrame) window.cancelAnimationFrame(raf);
        raf = null;
        last = 0;
    }

    var resizeTimer = null;
    function onResize() {
        if (resizeTimer !== null) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            resizeTimer = null;
            resize();
            paint();
        }, 220);
    }

    resize();
    paint();
    start();

    window.addEventListener("resize", onResize, false);
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop();
        else start();
    }, false);
}());

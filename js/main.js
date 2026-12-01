(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.getElementById("nav");
  var toggle = document.querySelector(".nav-toggle");
  var panel = document.getElementById("nav-panel");
  var hero = document.querySelector(".hero");
  var games = document.getElementById("jogos");
  var ticking = false;

  function render() {
    var y = window.scrollY || 0;
    var h = window.innerHeight || 1;
    var max = root.scrollHeight - h;
    var progress = max > 0 ? y / max : 0;
    root.style.setProperty("--progress", String(Math.max(0, Math.min(1, progress))));
    nav.classList.toggle("scrolled", y > 8);

    if (!reduce) {
      var shift = Math.max(0, Math.min(1, y / h));
      root.style.setProperty("--shift", shift.toFixed(4));
      if (hero) {
        var travel = hero.offsetHeight - h;
        var act = travel > 0 ? Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / travel)) : 1;
        hero.style.setProperty("--act", act.toFixed(4));
        hero.classList.toggle("is-landed", act > 0.78);
        var no = document.getElementById("film-no");
        if (no) no.textContent = act < 0.28 ? "01" : act < 0.64 ? "02" : "03";
      }
      document.querySelectorAll("[data-scene]").forEach(function (el) {
        var top = el.getBoundingClientRect().top;
        var scene = (h - top) / (h * 0.75);
        el.style.setProperty("--scene", String(Math.max(0, Math.min(1, scene))));
      });
      if (games) {
        var rect = games.getBoundingClientRect();
        var center = rect.top + rect.height / 2 - h / 2;
        games.style.setProperty("--fy", String(Math.round(center * -0.08)));
      }
    } else if (hero) {
      hero.style.setProperty("--act", "1");
      hero.classList.add("is-landed");
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      render();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  render();

  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
    window.setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }, 2800);
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  var sections = document.querySelectorAll("main section[id]");
  var spies = document.querySelectorAll("[data-spy]");
  function setSpy(id) {
    spies.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-spy") === id);
    });
  }
  setSpy("topo");
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setSpy(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -45% 0px", threshold: 0.01 });
    sections.forEach(function (section) { spy.observe(section); });
  }

  function closeMenu() {
    if (!panel || panel.hasAttribute("hidden")) return;
    panel.setAttribute("hidden", "");
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    var label = toggle.querySelector(".sr");
    if (label) label.textContent = "Abrir menu";
    document.body.style.overflow = "";
  }

  function openMenu() {
    panel.removeAttribute("hidden");
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    var label = toggle.querySelector(".sr");
    if (label) label.textContent = "Fechar menu";
    document.body.style.overflow = "hidden";
    var first = panel.querySelector("a");
    if (first) first.focus();
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      if (panel.hasAttribute("hidden")) openMenu();
      else closeMenu();
    });
    panel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
        toggle.focus();
      }
    });
  }

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (fine && !reduce) {
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "perspective(900px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  document.querySelectorAll(".screen-video").forEach(function (frame) {
    var src = frame.getAttribute("data-src");
    if (!src) return;
    if (location.protocol !== "file:" && location.origin) {
      src += "&origin=" + encodeURIComponent(location.origin);
    }
    frame.src = src;
    var play = function () {
      if (!frame.contentWindow) return;
      frame.contentWindow.postMessage(JSON.stringify({
        event: "command",
        func: "playVideo",
        args: []
      }), "*");
    };
    frame.addEventListener("load", function () {
      play();
      window.setTimeout(play, 600);
    });
  });

  var stage = document.getElementById("twitch-stage");
  var play = document.getElementById("twitch-play");
  if (stage && play) {
    play.addEventListener("click", function () {
      var host = location.hostname;
      if (!host) {
        window.open("https://www.twitch.tv/vvvnash", "_blank", "noopener");
        return;
      }
      if (!stage.querySelector("iframe")) {
        var frame = document.createElement("iframe");
        frame.src = "https://player.twitch.tv/?channel=vvvnash&parent=" + encodeURIComponent(host) + "&muted=true&autoplay=false";
        frame.title = "Transmissão da Twitch do VNASH";
        frame.allowFullscreen = true;
        frame.setAttribute("allow", "fullscreen");
        stage.appendChild(frame);
      }
      stage.hidden = false;
      play.setAttribute("aria-expanded", "true");
      play.textContent = "Aberto aqui";
      stage.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
  }
})();

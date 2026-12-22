(function () {
  var TASKS = {
    quotes: {
      label: "Chasing quiet quotes",
      href: "/quote-follow-up-automation/",
      workflow: "Quote follow-up"
    },
    calls: {
      label: "Returning missed calls and new inquiries",
      href: "/missed-call-text-back/",
      workflow: "Missed-call text back and inquiry replies"
    },
    rebook: {
      label: "Rebooking past customers",
      href: "/past-customer-rebooking/",
      workflow: "Past-customer rebooking"
    },
    invoices: {
      label: "Chasing unpaid invoices",
      href: "/invoice-payment-follow-up/",
      workflow: "Invoice payment follow-up"
    },
    copy: {
      label: "Copying details between spreadsheets, email, and notes",
      href: "/approach/",
      workflow: "a mapping session"
    }
  };
  var TASK_ORDER = ["quotes", "calls", "rebook", "invoices", "copy"];

  var toggle = document.getElementById("navToggle");
  var drawer = document.getElementById("navDrawer");

  if (toggle && drawer) {
    var closeMenu = function () {
      drawer.classList.remove("open");
      toggle.classList.remove("active");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      toggle.classList.toggle("active", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    drawer.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
  }

  var nav = document.querySelector(".nav");
  if (nav) {
    var updateNavState = function () {
      nav.classList.toggle("nav-scrolled", window.scrollY > 50);
    };
    updateNavState();
    window.addEventListener("scroll", updateNavState, { passive: true });
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  function clampHours(value) {
    var n = Number(value);
    if (!isFinite(n) || n < 0) return 0;
    if (n > 40) return 40;
    return Math.round(n * 2) / 2;
  }

  function formatHours(n) {
    return (Math.round(n * 10) / 10).toLocaleString("en-US");
  }

  function formatMoney(n) {
    return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  }

  function initEstimator() {
    var root = document.getElementById("estimator-form");
    if (!root) return;

    var live = document.getElementById("estimator-live");
    var empty = document.getElementById("estimator-empty");
    var results = document.getElementById("estimator-results");
    var weekEl = document.getElementById("hours-week");
    var monthEl = document.getElementById("hours-month");
    var yearEl = document.getElementById("hours-year");
    var weekBar = document.getElementById("bar-week");
    var monthBar = document.getElementById("bar-month");
    var yearBar = document.getElementById("bar-year");
    var moneyEl = document.getElementById("year-money");
    var moneyWrap = document.getElementById("year-money-wrap");
    var sinkEl = document.getElementById("biggest-sink");
    var rateInput = document.getElementById("hourly-rate");
    var copyBtn = document.getElementById("copy-share");

    function selectedState() {
      var selected = [];
      TASK_ORDER.forEach(function (id) {
        var box = document.getElementById("task-" + id);
        var hours = document.getElementById("hours-" + id);
        if (box && box.checked) {
          selected.push({ id: id, hours: clampHours(hours ? hours.value : 0) });
        }
      });
      var rate = rateInput && rateInput.value !== "" ? Number(rateInput.value) : null;
      if (rate !== null && (!isFinite(rate) || rate < 0)) rate = null;
      return { selected: selected, rate: rate };
    }

    function syncTaskUI() {
      TASK_ORDER.forEach(function (id) {
        var box = document.getElementById("task-" + id);
        var wrap = document.getElementById("task-wrap-" + id);
        var range = document.getElementById("range-" + id);
        var hours = document.getElementById("hours-" + id);
        if (!box || !wrap) return;
        wrap.classList.toggle("is-on", box.checked);
        if (range && hours) {
          range.value = hours.value;
        }
      });
    }

    function writeUrl(state) {
      var params = new URLSearchParams();
      state.selected.forEach(function (item) {
        params.set(item.id, String(item.hours));
      });
      if (state.rate !== null) params.set("rate", String(state.rate));
      var query = params.toString();
      var hash = query || window.location.hash === "#estimator" ? "#estimator" : "";
      var next = window.location.pathname + (query ? "?" + query : "") + hash;
      var current = window.location.pathname + window.location.search + window.location.hash;
      if (next !== current) window.history.replaceState({}, "", next || window.location.pathname);
    }

    function readUrl() {
      var params = new URLSearchParams(window.location.search);
      var found = false;
      TASK_ORDER.forEach(function (id) {
        if (!params.has(id)) return;
        found = true;
        var box = document.getElementById("task-" + id);
        var hours = document.getElementById("hours-" + id);
        var range = document.getElementById("range-" + id);
        if (box) box.checked = true;
        var value = clampHours(params.get(id) || 2);
        if (hours) hours.value = String(value);
        if (range) range.value = String(value);
      });
      if (params.has("rate") && rateInput) {
        rateInput.value = params.get("rate");
        found = true;
      }
      return found;
    }

    function render() {
      syncTaskUI();
      var state = selectedState();
      writeUrl(state);

      if (!state.selected.length) {
        if (empty) empty.hidden = false;
        if (results) results.hidden = true;
        if (live) live.textContent = "Select at least one task to see a weekly, monthly, and yearly estimate.";
        return;
      }

      if (empty) empty.hidden = true;
      if (results) results.hidden = false;

      var week = state.selected.reduce(function (sum, item) { return sum + item.hours; }, 0);
      var month = week * 4;
      var year = week * 52;
      if (weekEl) weekEl.textContent = formatHours(week);
      if (monthEl) monthEl.textContent = formatHours(month);
      if (yearEl) yearEl.textContent = formatHours(year);
      if (weekBar) weekBar.style.width = Math.min(100, (week / 40) * 100) + "%";
      if (monthBar) monthBar.style.width = Math.min(100, (month / 160) * 100) + "%";
      if (yearBar) yearBar.style.width = Math.min(100, (year / 2080) * 100) + "%";

      if (moneyWrap && moneyEl) {
        if (state.rate !== null) {
          moneyWrap.hidden = false;
          moneyEl.textContent = formatMoney(year * state.rate);
        } else {
          moneyWrap.hidden = true;
        }
      }

      var biggest = state.selected.slice().sort(function (a, b) { return b.hours - a.hours; })[0];
      if (sinkEl && biggest) {
        var meta = TASKS[biggest.id];
        sinkEl.innerHTML = "Your biggest time sink here is <strong>" + meta.label + "</strong> at <span class=\"tabular\">" + formatHours(biggest.hours) + "</span> hours a week. A useful first workflow to look at is <a class=\"text-link\" href=\"" + meta.href + "\">" + meta.workflow + "</a>.";
      }

      if (live) {
        live.textContent = "About " + formatHours(week) + " hours a week, " + formatHours(month) + " hours a month, and " + formatHours(year) + " hours a year.";
      }
    }

    TASK_ORDER.forEach(function (id) {
      var box = document.getElementById("task-" + id);
      var range = document.getElementById("range-" + id);
      var hours = document.getElementById("hours-" + id);
      if (box) box.addEventListener("change", render);
      if (range && hours) {
        range.addEventListener("input", function () {
          hours.value = range.value;
          render();
        });
        hours.addEventListener("input", function () {
          range.value = String(clampHours(hours.value));
          render();
        });
      }
    });

    if (rateInput) rateInput.addEventListener("input", render);

    root.addEventListener("submit", function (event) {
      event.preventDefault();
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var state = selectedState();
        writeUrl(state);
        if (!window.location.hash) {
          window.history.replaceState({}, "", window.location.pathname + window.location.search + "#estimator");
        }
        var url = window.location.href;
        var done = function () { showToast("Link copied"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done).catch(function () {
            window.prompt("Copy this link", url);
          });
        } else {
          window.prompt("Copy this link", url);
        }
      });
    }

    readUrl();
    render();
  }

  function initTabs(root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
    if (!tabs.length) return;

    function activate(index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      if (focus) tabs[index].focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activate(index, false); });
      tab.addEventListener("keydown", function (event) {
        var next = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tabs.length - 1;
        else return;
        event.preventDefault();
        activate(next, true);
      });
    });

    var selected = tabs.findIndex(function (tab) { return tab.getAttribute("aria-selected") === "true"; });
    activate(selected < 0 ? 0 : selected, false);
  }

  function initWalkthrough(panel) {
    var todayBtn = panel.querySelector('[data-mode="today"]');
    var setupBtn = panel.querySelector('[data-mode="setup"]');
    var todayView = panel.querySelector('[data-view="today"]');
    var setupView = panel.querySelector('[data-view="setup"]');
    if (!todayBtn || !setupBtn || !todayView || !setupView) return;

    var state = {
      today: 0,
      setup: 0
    };

    function currentMode() {
      return setupBtn.getAttribute("aria-pressed") === "true" ? "setup" : "today";
    }

    function renderMode(mode) {
      var view = mode === "setup" ? setupView : todayView;
      var steps = Array.prototype.slice.call(view.querySelectorAll("[data-step]"));
      var pills = Array.prototype.slice.call(view.querySelectorAll("[data-step-pill]"));
      var index = state[mode];
      steps.forEach(function (step, i) { step.hidden = i !== index; });
      pills.forEach(function (pill, i) {
        if (i === index) pill.setAttribute("aria-current", "step");
        else pill.removeAttribute("aria-current");
      });
      var prev = view.querySelector("[data-prev]");
      var next = view.querySelector("[data-next]");
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === steps.length - 1;
      var status = view.querySelector("[data-step-status]");
      if (status) status.textContent = "Step " + (index + 1) + " of " + steps.length;
    }

    function setMode(mode) {
      var isSetup = mode === "setup";
      todayBtn.setAttribute("aria-pressed", isSetup ? "false" : "true");
      setupBtn.setAttribute("aria-pressed", isSetup ? "true" : "false");
      todayView.hidden = isSetup;
      setupView.hidden = !isSetup;
      renderMode(mode);
    }

    function bindView(view, mode) {
      var steps = Array.prototype.slice.call(view.querySelectorAll("[data-step]"));
      view.querySelectorAll("[data-step-pill]").forEach(function (pill, index) {
        pill.addEventListener("click", function () {
          state[mode] = index;
          renderMode(mode);
        });
      });
      var prev = view.querySelector("[data-prev]");
      var next = view.querySelector("[data-next]");
      if (prev) prev.addEventListener("click", function () {
        state[mode] = Math.max(0, state[mode] - 1);
        renderMode(mode);
      });
      if (next) next.addEventListener("click", function () {
        state[mode] = Math.min(steps.length - 1, state[mode] + 1);
        renderMode(mode);
      });
    }

    todayBtn.addEventListener("click", function () { setMode("today"); });
    setupBtn.addEventListener("click", function () { setMode("setup"); });
    bindView(todayView, "today");
    bindView(setupView, "setup");
    setMode("today");
  }

  function initApproachStepper() {
    var root = document.getElementById("approach-stepper");
    if (!root) return;
    var pills = Array.prototype.slice.call(root.querySelectorAll("[data-step-pill]"));
    var steps = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    var status = root.querySelector("[data-step-status]");
    var index = 0;

    function render() {
      steps.forEach(function (step, i) { step.hidden = i !== index; });
      pills.forEach(function (pill, i) {
        if (i === index) pill.setAttribute("aria-current", "step");
        else pill.removeAttribute("aria-current");
      });
      if (prev) prev.disabled = index === 0;
      if (next) next.textContent = index === steps.length - 1 ? "Start again" : "Next";
      if (status) status.textContent = "Step " + (index + 1) + " of " + steps.length;
    }

    pills.forEach(function (pill, i) {
      pill.addEventListener("click", function () {
        index = i;
        render();
      });
    });
    if (prev) prev.addEventListener("click", function () {
      index = Math.max(0, index - 1);
      render();
    });
    if (next) next.addEventListener("click", function () {
      index = index === steps.length - 1 ? 0 : index + 1;
      render();
    });
    render();
  }

  function initStickyCta() {
    var bar = document.getElementById("stickyCta");
    var hero = document.querySelector(".hero");
    if (!bar || !hero) return;
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries[0] && entries[0].isIntersecting;
      bar.classList.toggle("is-visible", !visible);
      bar.hidden = visible;
    }, { threshold: 0.15 });
    observer.observe(hero);
  }

  document.querySelectorAll("[data-tabs]").forEach(initTabs);
  document.querySelectorAll("[data-walkthrough]").forEach(initWalkthrough);
  initEstimator();
  initApproachStepper();
  initStickyCta();
})();

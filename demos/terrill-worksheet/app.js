(function () {
  "use strict";

  var Q = window.QUESTIONS;
  var A = window.ADVISOR;
  var KEYS = "ABCDEFGH";
  var STORE = "tfg-worksheet-demo-v1";
  // Positions: -1 welcome, 0..n-1 questions, n contact, n+1 review, n+2 done
  var N = Q.length, CONTACT = N, REVIEW = N + 1, DONE = N + 2;

  var stage = document.getElementById("stage");
  var fill = document.getElementById("progressFill");
  var stepper = document.getElementById("stepper");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");

  var state = load() || { pos: -1, answers: {}, contact: {}, submitted: false };
  var current = null;      // current .screen element
  var busy = false;        // true while a slide is running
  var editing = false;     // true when the client jumped back from the review screen

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function answered(i) {
    var v = state.answers[Q[i].id];
    return v !== undefined && String(v).trim() !== "";
  }
  function answeredCount() {
    var c = 0; for (var i = 0; i < N; i++) if (answered(i)) c++; return c;
  }

  // ---------- screens ----------
  function welcomeHTML() {
    var resume = answeredCount() > 0 && !state.submitted;
    return '<div class="card welcome">' +
      '<div class="qnum">Before we meet</div>' +
      '<h1>A few questions so ' + esc(A.first) + ' can make the most of your first meeting.</h1>' +
      '<p class="lede">Tap an answer and you move straight to the next question. ' +
      'Your progress saves as you go, so you can stop and come back anytime.</p>' +
      '<div class="meta"><span>' + N + ' questions</span><span>About 3 minutes</span><span>No account numbers or SSNs</span></div>' +
      '<div class="actions">' +
        '<button class="btn" data-act="start">' + (resume ? "Pick up where I left off" : "Let's begin") + '</button>' +
        (resume ? '<button class="btn ghost" data-act="restart">Start over</button>' : '') +
        '<span class="hint">press <kbd>Enter &#8629;</kbd></span>' +
      '</div>' +
      '<div class="privacy">We only ask for ranges, never exact balances or account numbers. ' +
      'Your answers go to ' + esc(A.full) + ' at ' + esc(A.firm) + ' and are kept confidential.</div>' +
    '</div>';
  }

  function questionHTML(i) {
    var q = Q[i], v = state.answers[q.id];
    var head = '<div class="qnum">' + (i + 1) + ' <span class="arrow">&#8594;</span>' +
      '<span class="section">' + esc(q.section) + '</span></div>' +
      '<h1>' + esc(q.q) + '</h1><p class="why">' + esc(q.why) + '</p>';

    if (q.type === "text") {
      return '<div class="card">' + head +
        '<textarea id="txt" rows="3" placeholder="' + esc(q.placeholder || "") + '">' + esc(v || "") + '</textarea>' +
        '<div class="actions"><button class="btn" data-act="text-ok">OK &#10003;</button>' +
        '<span class="hint">press <kbd>Enter &#8629;</kbd> &middot; <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line</span></div>' +
      '</div>';
    }
    var opts = q.options.map(function (o, k) {
      var sel = v === o ? " selected" : "";
      return '<button class="choice' + sel + '" data-choice="' + k + '">' +
        '<span class="key">' + KEYS[k] + '</span><span class="label">' + esc(o) + '</span>' +
        '<span class="check">&#10003;</span></button>';
    }).join("");
    return '<div class="card">' + head + '<div class="choices">' + opts + '</div></div>';
  }

  function contactHTML() {
    var c = state.contact;
    return '<div class="card">' +
      '<div class="qnum">Last step</div>' +
      '<h1>Where should ' + esc(A.first) + ' reach you?</h1>' +
      '<p class="why">So your answers land with the right meeting.</p>' +
      '<div class="field"><label for="cName">Your name</label>' +
        '<input type="text" id="cName" autocomplete="name" value="' + esc(c.name || "") + '"></div>' +
      '<div class="field"><label for="cEmail">Email</label>' +
        '<input type="email" id="cEmail" autocomplete="email" value="' + esc(c.email || "") + '"></div>' +
      '<div class="field"><label for="cPhone">Phone <span class="opt">(optional)</span></label>' +
        '<input type="tel" id="cPhone" autocomplete="tel" value="' + esc(c.phone || "") + '"></div>' +
      '<div class="error" id="cErr"></div>' +
      '<div class="actions"><button class="btn" data-act="contact-ok">Review my answers</button>' +
      '<span class="hint">press <kbd>Enter &#8629;</kbd></span></div>' +
    '</div>';
  }

  function reviewHTML() {
    var rows = Q.map(function (q, i) {
      var v = state.answers[q.id];
      return '<li><span class="q">' + (i + 1) + '. ' + esc(q.q) + '</span>' +
        '<span class="a">' + (v ? esc(v) : '<em>Skipped</em>') + '</span>' +
        '<button data-edit="' + i + '">Edit</button></li>';
    }).join("");
    return '<div class="card">' +
      '<div class="qnum">Almost done</div>' +
      '<h1>Here\'s what you told us.</h1>' +
      '<p class="why">Change anything you like, then send it to ' + esc(A.first) + '.</p>' +
      '<ul class="review">' + rows + '</ul>' +
      '<div class="actions"><button class="btn" data-act="submit">Send to ' + esc(A.first) + '</button>' +
      '<button class="btn ghost" data-edit="contact">Edit contact info</button></div>' +
    '</div>';
  }

  function doneHTML() {
    var first = (state.contact.name || "").trim().split(/\s+/)[0];
    return '<div class="card">' +
      '<div class="done-mark">&#10003;</div>' +
      '<h1>Thank you' + (first ? ", " + esc(first) : "") + '.</h1>' +
      '<p class="why">' + esc(A.first) + ' will read this before your first meeting, ' +
      'so you can spend the time on your plan instead of paperwork.</p>' +
      '<div class="qnum" style="margin-top:18px">Demo only: what ' + esc(A.first) + ' receives</div>' +
      advisorCard() +
      '<div class="actions"><button class="btn ghost" data-act="restart">Try it again</button></div>' +
    '</div>';
  }

  // A one-glance summary for the advisor. Buckets are a prompt for the meeting, not a recommendation.
  function advisorCard() {
    var a = state.answers, c = state.contact;
    var near = a.draw === "I already am" || a.draw === "Within 3 years" ||
               (a.bigspend && a.bigspend !== "Nothing big planned");
    var mid = a.draw === "In 3 to 10 years" || near;
    var long = a.draw !== "I already am";
    var flags = [];
    if (a.cash === "Less than 1 month" || a.cash === "1 to 3 months") flags.push("Thin cash reserve");
    if (a.debt === "Credit cards") flags.push("High-interest debt");
    if (a.income === "Self-employed or it varies") flags.push("Variable income");
    if (a.bigspend && a.bigspend !== "Nothing big planned") flags.push("Big expense within 5 yrs");
    var chips = [a.stage, a.household, a.assets].filter(Boolean)
      .map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join("") +
      flags.map(function (t) { return '<span class="chip flag">' + esc(t) + '</span>'; }).join("");
    function row(k, v) { return v ? '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>' : ''; }
    return '<div class="advisor">' +
      '<div class="advisor-head"><strong>' + esc(c.name || "New client") + '</strong>' +
      '<span>' + esc(c.email || "") + (c.phone ? " &middot; " + esc(c.phone) : "") + '</span></div>' +
      '<div class="advisor-body">' +
        '<div class="chips">' + chips + '</div>' +
        '<div class="buckets">' +
          '<div class="bucket' + (near ? " on" : "") + '"><b>Now · 0 to 3 yrs</b>' + (near ? "Needs a safe bucket" : "No near-term need") + '</div>' +
          '<div class="bucket' + (mid ? " on" : "") + '"><b>Soon · 3 to 10 yrs</b>' + (mid ? "Income bridge" : "Not yet") + '</div>' +
          '<div class="bucket' + (long ? " on" : "") + '"><b>Later · 10+ yrs</b>' + (long ? "Growth money" : "Drawing now") + '</div>' +
        '</div>' +
        '<dl>' + row("Income", a.income) + row("Cash on hand", a.cash) + row("Held mostly in", a.where) +
          row("Biggest debt", a.debt) + row("Draws from savings", a.draw) + row("Next 5 years", a.bigspend) + '</dl>' +
        (a.dream ? '<p class="quote">&ldquo;' + esc(a.dream) + '&rdquo;</p>' : '') +
      '</div></div>';
  }

  function htmlFor(pos) {
    if (pos === -1) return welcomeHTML();
    if (pos < N) return questionHTML(pos);
    if (pos === CONTACT) return contactHTML();
    if (pos === REVIEW) return reviewHTML();
    return doneHTML();
  }

  // ---------- navigation ----------
  function go(pos, dir) {
    if (busy) return;
    var old = current;
    var el = document.createElement("section");
    el.className = "screen";
    el.innerHTML = htmlFor(pos);
    state.pos = pos; save();
    updateChrome();

    if (!old) {
      stage.appendChild(el); current = el; focusFirst(el); return;
    }
    busy = true;
    el.classList.add(dir < 0 ? "enter-from-above" : "enter-from-below");
    stage.appendChild(el);
    void el.offsetHeight; // commit the start position before animating
    old.classList.add(dir < 0 ? "leave-down" : "leave-up");
    el.classList.remove("enter-from-above", "enter-from-below");
    current = el;
    setTimeout(function () {
      if (old.parentNode) old.parentNode.removeChild(old);
      busy = false;
      focusFirst(el);
    }, 560);
  }

  function focusFirst(el) {
    var f = el.querySelector("textarea, input");
    if (f && window.matchMedia("(hover: hover)").matches) {
      f.focus();
      if (f.setSelectionRange) { var n = f.value.length; f.setSelectionRange(n, n); }
    }
  }

  function advance() {
    if (editing) { editing = false; go(REVIEW, 1); return; }
    go(state.pos + 1, 1);
  }

  function updateChrome() {
    var p = state.pos;
    var pct = p >= REVIEW ? 100 : (answeredCount() / N) * 100;
    fill.style.width = pct + "%";
    var inQs = p >= 0 && p <= CONTACT;
    stepper.classList.toggle("hidden", !inQs);
    prevBtn.disabled = p <= 0;
    nextBtn.disabled = !(p >= 0 && p < N && answered(p));
  }

  function pick(k) {
    var q = Q[state.pos];
    if (!q || q.type !== "choice" || busy) return;
    var btns = current.querySelectorAll(".choice");
    btns.forEach(function (b) { b.classList.remove("selected", "blink"); });
    var b = btns[k]; if (!b) return;
    b.classList.add("selected", "blink");
    state.answers[q.id] = q.options[k]; save(); updateChrome();
    setTimeout(advance, 420); // let the tap register, then slide on
  }

  function submitText() {
    var t = current.querySelector("#txt");
    state.answers[Q[state.pos].id] = t.value.trim(); save();
    advance();
  }

  function submitContact() {
    var name = current.querySelector("#cName").value.trim();
    var email = current.querySelector("#cEmail").value.trim();
    var phone = current.querySelector("#cPhone").value.trim();
    var err = current.querySelector("#cErr");
    if (!name) { err.textContent = "Please add your name."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Please check your email address."; return; }
    state.contact = { name: name, email: email, phone: phone }; save();
    editing = false;
    go(REVIEW, 1);
  }

  function submit() {
    // Mockup: nothing is sent. The live version posts to the firm's chosen storage here.
    state.submitted = true; save();
    go(DONE, 1);
  }

  function restart() {
    state = { pos: -1, answers: {}, contact: {}, submitted: false }; save();
    editing = false;
    go(0, 1);
  }

  // ---------- events ----------
  stage.addEventListener("click", function (e) {
    var c = e.target.closest("[data-choice]");
    if (c) { pick(+c.dataset.choice); return; }
    var ed = e.target.closest("[data-edit]");
    if (ed) {
      editing = true;
      go(ed.dataset.edit === "contact" ? CONTACT : +ed.dataset.edit, -1);
      return;
    }
    var act = e.target.closest("[data-act]");
    if (!act) return;
    var a = act.dataset.act;
    if (a === "start") {
      if (state.submitted) { restart(); return; }
      var first = 0; while (first < N && answered(first)) first++;
      go(first < N ? first : CONTACT, 1);
    }
    else if (a === "restart") restart();
    else if (a === "text-ok") submitText();
    else if (a === "contact-ok") submitContact();
    else if (a === "submit") submit();
  });

  prevBtn.addEventListener("click", function () { if (state.pos > 0) { editing = false; go(state.pos - 1, -1); } });
  nextBtn.addEventListener("click", function () { if (!nextBtn.disabled) go(state.pos + 1, 1); });

  document.addEventListener("keydown", function (e) {
    if (busy || e.metaKey || e.ctrlKey || e.altKey) return;
    var p = state.pos;
    var tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "Enter") {
      if (p === -1) { e.preventDefault(); current.querySelector('[data-act="start"]').click(); }
      else if (p < N && Q[p].type === "text" && !e.shiftKey) { e.preventDefault(); submitText(); }
      else if (p === CONTACT) { e.preventDefault(); submitContact(); }
      return;
    }
    if (tag === "input" || tag === "textarea") return;
    if (p >= 0 && p < N && Q[p].type === "choice") {
      var k = KEYS.indexOf(e.key.toUpperCase());
      if (k > -1 && k < Q[p].options.length) { e.preventDefault(); pick(k); return; }
    }
    if (e.key === "ArrowUp" && p > 0 && p <= CONTACT) { e.preventDefault(); prevBtn.click(); }
    if (e.key === "ArrowDown" && !nextBtn.disabled) { e.preventDefault(); nextBtn.click(); }
  });

  // Reopening always lands on the welcome screen, which offers to resume.
  go(state.submitted ? DONE : -1, 1);
})();

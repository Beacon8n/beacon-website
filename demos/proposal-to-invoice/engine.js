/* Beacon Demo Engine — shared behavior. Copy this file verbatim into every demo repo as engine.js.
   Do not fork/edit per-idea — call BeaconDemo.init(DEMO_DATA) from a small inline <script> in
   index.html instead. DEMO_DATA schema is documented in ../demo-template.md. */
(function () {
  function el(id) { return document.getElementById(id); }
  function connectorSVG() {
    return '<svg viewBox="0 0 90 60" xmlns="http://www.w3.org/2000/svg">' +
      '<path id="cpath" d="M2,30 C30,10 60,50 88,30" fill="none" stroke="#1B2B6B" stroke-width="2" ' +
      'stroke-dasharray="4 5" opacity=".55"/>' +
      '<circle r="3.2" fill="#E5A823"><animateMotion dur="1.6s" repeatCount="indefinite" ' +
      'path="M2,30 C30,10 60,50 88,30"/></circle>' +
      '<circle r="3.2" fill="#E5A823" opacity=".6"><animateMotion dur="1.6s" begin="0.5s" ' +
      'repeatCount="indefinite" path="M2,30 C30,10 60,50 88,30"/></circle>' +
      '</svg>';
  }

  function renderInputCard(d) {
    var card = el('inputCard');
    var rowsHtml = (d.sampleRecords || []).slice(0, 1).map(function (rec) {
      return (d.sampleFields || Object.keys(rec)).map(function (f) {
        return '<div class="card-row"><span>' + f + '</span><b>' + rec[f] + '</b></div>';
      }).join('');
    }).join('');
    card.innerHTML =
      '<span class="card-badge">' + (d.sampleCountLabel || ((d.sampleRecords || []).length + ' records')) + '</span>' +
      '<div class="card-title">' + (d.inputLabel || 'Input') + '</div>' + rowsHtml +
      (d.editableInput ? '<div class="card-open-hint">Click to view &amp; edit &rarr;</div>' : '');
    if (d.editableInput) {
      card.classList.add('clickable');
      card.addEventListener('click', function () { openInputModal(d); });
    }
  }

  function tickChecklist(items, onDone) {
    var ul = el('checklist');
    ul.innerHTML = items.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    var lis = ul.querySelectorAll('li');
    var i = 0;
    (function step() {
      if (i >= lis.length) { onDone(); return; }
      lis[i].classList.add('done');
      i++;
      setTimeout(step, 550);
    })();
  }

  function renderOutput(d) {
    var area = el('outputArea');
    el('emptyOutput').classList.add('hidden');
    if (d.outputShape === 'single') {
      area.innerHTML = '<div class="single-output" id="singleOut"><div class="card-title">' +
        (d.outputTitlePrefix || 'Result') + '</div><p style="font-size:12.5px;color:#555;line-height:1.5;margin:0">' +
        (d.outputSummary || 'Ready.') + '</p></div>';
      requestAnimationFrame(function () { el('singleOut').classList.add('shown'); });
      return;
    }
    var n = (d.sampleRecords || []).length || 5;
    var cardW = 92, spacing = Math.round(cardW * 0.65); // keeps each card's center clear of its neighbor's z-index
    var totalW = cardW + spacing * (n - 1);
    var startX = ((320 - totalW) / 2);
    var html = '';
    for (var i = 0; i < n; i++) {
      var rec = d.sampleRecords[i] || {};
      var label = rec[(d.sampleFields || Object.keys(rec))[0]] || ('Item ' + (i + 1));
      html += '<div class="fan-card" data-idx="' + i + '" style="left:' + (startX + i * spacing) +
        'px;z-index:' + i + ';transform:rotate(' + ((i - (n - 1) / 2) * 4) + 'deg)">' +
        '<span class="fan-label">' + label + '</span>' +
        (d.outputTitlePrefix || '') + '</div>';
    }
    area.innerHTML = '<div class="fan">' + html + '</div>';
    area.querySelectorAll('.fan-card').forEach(function (c, i) {
      setTimeout(function () { c.classList.add('shown'); }, i * 90);
      c.addEventListener('click', function () { openLightbox(d, parseInt(c.dataset.idx, 10)); });
    });
  }

  function openLightbox(d, idx) {
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.id = 'lightbox';
    function render(i) {
      var rec = d.sampleRecords[i];
      var rowsHtml = (d.sampleFields || Object.keys(rec)).map(function (f) {
        return '<div class="card-row"><span>' + f + '</span><b>' + rec[f] + '</b></div>';
      }).join('');
      lb.innerHTML = '<div class="lightbox-inner"><button class="lightbox-close">&times;</button>' +
        '<div class="card-title">' + (d.outputTitlePrefix || 'Document') + ' — ' +
        (rec[(d.sampleFields || Object.keys(rec))[0]] || '') + '</div>' + rowsHtml +
        '<div class="lightbox-nav"><button id="lbPrev">&larr; Prev</button><button id="lbNext">Next &rarr;</button></div></div>';
      lb.querySelector('.lightbox-close').addEventListener('click', function () { lb.remove(); });
      lb.querySelector('#lbPrev').addEventListener('click', function () { render((i - 1 + d.sampleRecords.length) % d.sampleRecords.length); });
      lb.querySelector('#lbNext').addEventListener('click', function () { render((i + 1) % d.sampleRecords.length); });
    }
    render(idx);
    document.body.appendChild(lb);
  }

  function openInputModal(d) {
    var m = document.createElement('div');
    m.className = 'modal';
    function render(i) {
      var rec = d.sampleRecords[i];
      var fields = d.sampleFields || Object.keys(rec);
      var fieldsHtml = fields.map(function (f) {
        return '<div class="modal-field"><label>' + f + '</label><input value="' + rec[f] + '"></div>';
      }).join('');
      m.innerHTML = '<div class="modal-inner"><button class="modal-close">&times;</button>' +
        '<div class="card-title">' + (d.inputLabel || 'Input') + ' — record ' + (i + 1) + ' of ' + d.sampleRecords.length + '</div>' +
        fieldsHtml + '<div class="modal-nav"><button id="mPrev">&larr; Prev</button><button id="mNext">Next &rarr;</button></div></div>';
      m.querySelector('.modal-close').addEventListener('click', function () { m.remove(); });
      m.querySelector('#mPrev').addEventListener('click', function () { render((i - 1 + d.sampleRecords.length) % d.sampleRecords.length); });
      m.querySelector('#mNext').addEventListener('click', function () { render((i + 1) % d.sampleRecords.length); });
    }
    render(0);
    document.body.appendChild(m);
  }

  function run(d) {
    var btn = el('runBtn');
    btn.disabled = true;
    el('inputCard').classList.add('shown');
    el('stageCaption').textContent = d.step1Caption || '';
    el('stageCaption').classList.remove('hidden');
    el('connector1').classList.add('active');

    setTimeout(function () {
      el('engineBox').querySelector('.engine-idle').classList.add('hidden');
      el('engineBox').querySelector('.engine-processing').classList.remove('hidden');
      tickChecklist(d.checklist || [], function () {
        setTimeout(function () {
          el('stageCaption').textContent = d.step2Caption || '';
          el('connector2').classList.add('active');
          renderOutput(d);
          setTimeout(function () {
            el('ctaWrap').classList.add('shown');
            el('ctaWrap').classList.remove('hidden');
            btn.textContent = 'Run It Again';
            btn.disabled = false;
          }, 500);
        }, 400);
      });
    }, 900);
  }

  window.BeaconDemo = {
    init: function (d) {
      el('connector1').innerHTML = connectorSVG();
      el('connector2').innerHTML = connectorSVG();
      el('engineBox').innerHTML =
        '<div class="engine-idle"><img class="logo-sm" src="logo.png" alt=""><span class="engine-name">' +
        (d.engineName || 'Beacon Engine') + '</span></div>' +
        '<div class="engine-processing hidden"><div class="spinner"></div><ul id="checklist" class="checklist"></ul></div>';
      renderInputCard(d);
      if (d.disclaimer) el('disclaimer').textContent = d.disclaimer;
      if (d.ctaMailto) el('ctaBtn').href = 'mailto:' + d.ctaMailto;
      el('runBtn').addEventListener('click', function () {
        if (el('runBtn').textContent.indexOf('Again') > -1) {
          // replay: reset transient state, keep input card visible
          el('outputArea').innerHTML = '';
          el('emptyOutput').classList.remove('hidden');
          el('engineBox').querySelector('.engine-processing').classList.add('hidden');
          el('engineBox').querySelector('.engine-idle').classList.remove('hidden');
          el('connector1').classList.remove('active');
          el('connector2').classList.remove('active');
        }
        run(d);
      });
    }
  };
})();

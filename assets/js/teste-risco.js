(function () {
  'use strict';

  var root = document.querySelector('[data-risco-app]');
  if (!root) return;

  var configUrl = root.getAttribute('data-config-url');
  var chatUrl = root.getAttribute('data-chat-url') || '#';
  var analyticsUrl = root.getAttribute('data-analytics-url') || '';
  var mensagemUrl = root.getAttribute('data-mensagem-url') || '/mensagem/';

  var screens = {
    intro: root.querySelector('[data-screen="intro"]'),
    quiz: root.querySelector('[data-screen="quiz"]'),
    result: root.querySelector('[data-screen="result"]')
  };

  var progressFill = root.querySelector('[data-progress-fill]');
  var progressText = root.querySelector('[data-progress-text]');
  var questionText = root.querySelector('[data-question-text]');
  var answersEl = root.querySelector('[data-answers]');
  var btnPrev = root.querySelector('[data-prev]');
  var resultMount = root.querySelector('[data-result-mount]');

  var config = null;
  var index = 0;
  var answers = {};

  function showScreen(name) {
    Object.keys(screens).forEach(function (key) {
      if (!screens[key]) return;
      screens[key].hidden = key !== name;
    });
  }

  function startQuiz() {
    index = 0;
    answers = {};
    showScreen('quiz');
    renderQuestion();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderQuestion() {
    var q = config.questions[index];
    var total = config.questions.length;
    var step = index + 1;

    if (progressFill) {
      progressFill.style.width = ((step / total) * 100) + '%';
    }
    if (progressText) {
      progressText.textContent = 'Pergunta ' + step + ' de ' + total;
    }
    if (questionText) {
      questionText.textContent = q.text;
    }
    if (btnPrev) {
      btnPrev.disabled = index === 0;
    }

    var optionIds = q.options || ['sim', 'nao_sei', 'nao'];
    answersEl.innerHTML = '';
    optionIds.forEach(function (optId) {
      var meta = config.answers.find(function (a) { return a.id === optId; });
      if (!meta) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'risco-answer';
      btn.textContent = meta.label;
      btn.setAttribute('data-answer', optId);
      if (answers[q.id] === optId) {
        btn.classList.add('is-selected');
      }
      btn.addEventListener('click', function () {
        answers[q.id] = optId;
        Array.prototype.forEach.call(answersEl.children, function (el) {
          el.classList.toggle('is-selected', el.getAttribute('data-answer') === optId);
        });
        window.setTimeout(function () {
          if (index < total - 1) {
            index += 1;
            renderQuestion();
          } else {
            finishQuiz();
          }
        }, 180);
      });
      answersEl.appendChild(btn);
    });
  }

  function scoreResult() {
    var score = 0;
    var hardFlag = false;
    var yesIds = [];

    config.questions.forEach(function (q) {
      var chosen = answers[q.id];
      if (!chosen) return;
      var weight = (q.weights && q.weights[chosen] != null) ? q.weights[chosen] : 0;
      score += weight;
      if (q.hardFlag && chosen === 'sim') {
        hardFlag = true;
      }
      if (chosen === 'sim') {
        yesIds.push(q.id);
      }
    });

    var level = 'baixo';
    if (hardFlag || score >= config.thresholds.alto.min) {
      level = 'alto';
    } else if (score >= config.thresholds.atencao.min) {
      level = 'atencao';
    }

    return { score: score, hardFlag: hardFlag, level: level, yesIds: yesIds };
  }

  function trackAnonymous(result) {
    var payload = {
      type: 'teste_risco',
      level: result.level,
      score: result.score,
      hardFlag: result.hardFlag,
      yes: result.yesIds,
      ts: new Date().toISOString()
    };

    try {
      var key = 'golpe_adv_stats';
      var list = JSON.parse(localStorage.getItem(key) || '[]');
      list.push(payload);
      if (list.length > 50) list = list.slice(-50);
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) { /* ignore */ }

    if (!analyticsUrl) return;
    try {
      fetch(analyticsUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
        mode: 'cors'
      }).catch(function () { /* ignore */ });
    } catch (e) { /* ignore */ }
  }

  function finishQuiz() {
    var result = scoreResult();
    var meta = config.results[result.level];
    var items = config.checklist[meta.checklistLevel] || config.checklist.padrao;

    trackAnonymous(result);
    renderResult(result, meta, items);
    showScreen('result');
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderResult(result, meta, items) {
    var levelClass = 'risco-level--' + result.level;
    var html = '';

    html += '<div class="risco-result-card ' + levelClass + '">';
    html += '<p class="risco-result-badge">' + escapeHtml(meta.label) + '</p>';
    html += '<h2 class="risco-result-title">' + escapeHtml(meta.headline) + '</h2>';
    html += '<ul class="risco-checklist">';
    items.forEach(function (item) {
      html += '<li>' + escapeHtml(item) + '</li>';
    });
    html += '</ul>';

    html += '<div class="risco-result-actions">';
    if (meta.showMessageGenerator) {
      html += '<a class="btn btn-primary" href="' + escapeAttr(mensagemUrl) + '">Gerar mensagem de confirmação</a>';
    }
    if (meta.noteHtml) {
      html += '<p class="risco-result-note">' + meta.noteHtml.split('{{CHAT}}').join(escapeAttr(chatUrl)) + '</p>';
    }
    html += '<button type="button" class="btn btn-text" data-restart>Avaliar outra mensagem</button>';
    html += '</div>';

    html += '<p class="risco-disclaimer">' + escapeHtml(config.disclaimer) + '</p>';
    html += '</div>';

    resultMount.innerHTML = html;
    var restart = resultMount.querySelector('[data-restart]');
    if (restart) {
      restart.addEventListener('click', function () {
        startQuiz();
      });
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', function () {
      if (index > 0) {
        index -= 1;
        renderQuestion();
      }
    });
  }

  root.querySelectorAll('[data-start-quiz]').forEach(function (btn) {
    btn.addEventListener('click', startQuiz);
  });

  fetch(configUrl)
    .then(function (res) { return res.json(); })
    .then(function (data) {
      config = data;
      showScreen('intro');
      if (/[?&]start=1(?:&|$)/.test(window.location.search) || window.location.hash === '#avaliar' || window.location.hash === '#teste') {
        startQuiz();
      }
    })
    .catch(function () {
      if (screens.intro) {
        screens.intro.innerHTML = '<p class="risco-error">Não foi possível carregar a avaliação. Recarregue a página.</p>';
      }
    });
})();

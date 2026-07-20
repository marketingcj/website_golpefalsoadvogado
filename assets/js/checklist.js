(function () {
  'use strict';

  var app = document.querySelector('[data-checklist-app]');
  if (!app) return;

  var form = app.querySelector('[data-checklist-form]');
  var diagnosis = app.querySelector('[data-checklist-diagnosis]');
  var badgeEl = app.querySelector('[data-diagnosis-badge]');
  var titleEl = app.querySelector('[data-diagnosis-title]');
  var leadEl = app.querySelector('[data-diagnosis-lead]');
  var tipsEl = app.querySelector('[data-diagnosis-tips]');
  var actionsEl = app.querySelector('[data-diagnosis-actions]');
  var resetBtn = app.querySelector('[data-checklist-reset]');
  var boxes = form.querySelectorAll('input[type="checkbox"]');

  var homeUrl = app.getAttribute('data-home-url') || '/';
  var mensagemUrl = app.getAttribute('data-mensagem-url') || '/mensagem/';

  var HINTS = {
    pix: 'Não faça PIX nem transferência sob urgência. Peça prazo e confirme por outro canal.',
    numero: 'Ligue para o escritório pelo telefone do site oficial ou de um contato antigo, não pelo número da mensagem.',
    conta: 'Conta em nome de terceiro ou de outro escritório é sinal forte. Pare qualquer pagamento.',
    recusa: 'Quem é legítimo costuma aceitar confirmar por ligação. Persistência em só falar no chat é alerta.',
    credencial: 'Nunca envie senha, código do banco, SMS ou foto de documento. Interrompa o contato agora.',
    indenizacao: 'Valide o processo no site do tribunal e no canal oficial do escritório antes de acreditar em valor “liberado”.',
    sem_confirmacao: 'Confirme o contato de forma independente (site, telefone antigo ou ConfirmADV) antes de responder sobre dinheiro.',
    pressao: 'Urgência artificial (“pague agora ou perde”) é padrão clássico de golpe. Ganhe tempo.'
  };

  var LEVELS = {
    nenhum: {
      badge: 'Sem sinais marcados',
      title: 'Comece marcando o que se aplica',
      lead: 'Conforme você marcar, mostramos o nível de atenção e orientações específicas.',
      className: 'is-none'
    },
    baixo: {
      badge: 'Atenção leve',
      title: 'Há pouco sinal, mas ainda vale confirmar',
      lead: 'Mesmo com poucos itens, confirme o contato por um canal que você encontrou, não o da mensagem.',
      className: 'is-low'
    },
    atencao: {
      badge: 'Atenção',
      title: 'Essa mensagem merece cuidado antes de qualquer pagamento',
      lead: 'Os sinais marcados combinam com padrões do golpe do falso advogado. Não transfira ainda.',
      className: 'is-mid'
    },
    alto: {
      badge: 'Alto risco',
      title: 'Não faça nenhum pagamento agora',
      lead: 'Há sinais fortes (ou vários juntos). Interrompa a conversa financeira e confirme por canal independente.',
      className: 'is-high'
    }
  };

  function selectedBoxes() {
    return Array.prototype.filter.call(boxes, function (box) {
      return box.checked;
    });
  }

  function scoreSelection(selected) {
    var score = 0;
    var hard = false;
    var hints = [];

    selected.forEach(function (box) {
      var weight = parseInt(box.getAttribute('data-weight') || '1', 10);
      score += weight;
      if (box.hasAttribute('data-hard')) hard = true;
      var hintKey = box.getAttribute('data-hint');
      if (hintKey && HINTS[hintKey] && hints.indexOf(HINTS[hintKey]) === -1) {
        hints.push(HINTS[hintKey]);
      }
    });

    var level = 'nenhum';
    if (selected.length === 0) {
      level = 'nenhum';
    } else if (hard || score >= 6) {
      level = 'alto';
    } else if (score >= 3 || selected.length >= 2) {
      level = 'atencao';
    } else {
      level = 'baixo';
    }

    return { score: score, hard: hard, level: level, hints: hints, count: selected.length };
  }

  function render(result) {
    var meta = LEVELS[result.level];

    diagnosis.className = 'checklist-diagnosis ' + meta.className;
    badgeEl.textContent = meta.badge;
    titleEl.textContent = meta.title;
    leadEl.textContent = meta.lead;

    tipsEl.innerHTML = '';
    if (result.count === 0) {
      tipsEl.hidden = true;
    } else {
      tipsEl.hidden = false;
      result.hints.slice(0, 4).forEach(function (tip) {
        var li = document.createElement('li');
        li.textContent = tip;
        tipsEl.appendChild(li);
      });
      if (result.count > 0) {
        var always = document.createElement('li');
        always.textContent = 'Guarde prints da conversa. Em caso de dúvida, use a avaliação completa de risco.';
        tipsEl.appendChild(always);
      }
    }

    if (result.level === 'nenhum') {
      actionsEl.innerHTML = '<a class="btn btn-primary" href="' + homeUrl + '">Fazer a avaliação completa</a>';
    } else if (result.level === 'alto') {
      actionsEl.innerHTML =
        '<a class="btn btn-primary" href="' + mensagemUrl + '">Gerar mensagem de confirmação</a>' +
        '<a class="btn btn-secondary" href="' + homeUrl + '">Avaliar risco da mensagem</a>';
    } else {
      actionsEl.innerHTML =
        '<a class="btn btn-primary" href="' + homeUrl + '">Avaliar risco da mensagem</a>' +
        '<a class="btn btn-ghost" href="' + mensagemUrl + '">Gerar mensagem de confirmação</a>';
    }
  }

  function update() {
    render(scoreSelection(selectedBoxes()));
  }

  form.addEventListener('change', update);
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      Array.prototype.forEach.call(boxes, function (box) { box.checked = false; });
      update();
    });
  }
  update();
})();

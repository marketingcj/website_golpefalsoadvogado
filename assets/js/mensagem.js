(function () {
  'use strict';

  var form = document.querySelector('[data-mensagem-form]');
  if (!form) return;

  var output = document.querySelector('[data-mensagem-output]');
  var textarea = document.querySelector('[data-mensagem-texto]');
  var copyBtn = document.querySelector('[data-mensagem-copy]');
  var feedback = document.querySelector('[data-mensagem-feedback]');

  var template =
    'Olá{nome},\n\n' +
    'Recebi uma mensagem pedindo pagamento relacionado a um processo/valor{pedido}.\n\n' +
    'Antes de qualquer transferência, peço a gentileza de confirmar por este canal se essa cobrança é legítima e se o contato que me abordou é oficial do escritório.\n\n' +
    'Enquanto não houver essa confirmação, não realizarei nenhum pagamento.\n\n' +
    'Obrigado(a).';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var nome = (data.get('nome') || '').toString().trim();
    var pedido = (data.get('pedido') || '').toString().trim();

    var text = template
      .replace('{nome}', nome ? (', ' + nome) : '')
      .replace('{pedido}', pedido ? (' (“' + pedido + '”)') : '');

    textarea.value = text;
    output.hidden = false;
    textarea.focus();
    textarea.select();
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      if (!textarea.value) return;
      function done() {
        if (!feedback) return;
        feedback.hidden = false;
        window.setTimeout(function () { feedback.hidden = true; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textarea.value).then(done).catch(function () {
          textarea.select();
          document.execCommand('copy');
          done();
        });
      } else {
        textarea.select();
        document.execCommand('copy');
        done();
      }
    });
  }
})();

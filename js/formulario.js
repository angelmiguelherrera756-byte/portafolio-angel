/* Validación del formulario de contacto: HTML5 nativo + mensajes en JavaScript */
(function () {
  'use strict';

  var form = document.getElementById('form-contacto');
  if (!form) return;
  form.setAttribute('novalidate', '');

  var exito = document.getElementById('mensaje-exito');
  var texto = document.getElementById('mensaje');
  var contador = document.getElementById('contador');

  function mensajeError(campo) {
    var v = campo.validity;
    if (v.valueMissing) return 'Este campo es obligatorio.';
    if (v.typeMismatch) return 'Escribe un correo válido, por ejemplo nombre@dominio.com.';
    if (v.tooShort) return 'Escribe al menos ' + campo.minLength + ' caracteres (llevas ' + campo.value.length + ').';
    if (v.patternMismatch) return campo.getAttribute('data-error') || 'El formato no es válido.';
    if (v.tooLong) return 'Máximo ' + campo.maxLength + ' caracteres.';
    return '';
  }

  function validar(campo) {
    var cont = campo.closest('.campo');
    var salida = cont.querySelector('.error');
    var msg = campo.checkValidity() ? '' : mensajeError(campo);
    salida.textContent = msg;
    cont.classList.toggle('invalido', msg !== '');
    cont.classList.toggle('valido', msg === '' && campo.value !== '');
    campo.setAttribute('aria-invalid', msg !== '' ? 'true' : 'false');
    return msg === '';
  }

  var campos = form.querySelectorAll('input, select, textarea');
  campos.forEach(function (c) {
    c.addEventListener('blur', function () { validar(c); });
    c.addEventListener('input', function () {
      if (c.closest('.campo').classList.contains('invalido')) validar(c);
    });
  });

  if (texto && contador) {
    texto.addEventListener('input', function () {
      contador.textContent = texto.value.length + ' / ' + texto.maxLength;
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var primerError = null;
    campos.forEach(function (c) {
      if (!validar(c) && !primerError) primerError = c;
    });
    if (primerError) {
      primerError.focus();
      exito.hidden = true;
      return;
    }
    exito.hidden = false;
    exito.focus();
    form.reset();
    campos.forEach(function (c) {
      c.closest('.campo').classList.remove('valido', 'invalido');
    });
    if (contador) contador.textContent = '0 / ' + texto.maxLength;
  });
})();

/* Carga datos.xml, aplica catalogo.xsl con XSLTProcessor y muestra el resultado.
   Si el navegador no soporta XSLT, usa un respaldo que lee el mismo XML. */
(function () {
  'use strict';

  var contenedor = document.getElementById('catalogo-dinamico');
  if (!contenedor) return;

  function cargar(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('No se pudo cargar ' + url);
      return r.text();
    });
  }

  function parsear(texto) {
    return new DOMParser().parseFromString(texto, 'application/xml');
  }

  function activarFiltros() {
    var botones = document.querySelectorAll('.filtro');
    var tarjetas = document.querySelectorAll('#lista-catalogo .item');
    botones.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-filtro');
        botones.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        tarjetas.forEach(function (t) {
          t.hidden = !(cat === 'todos' || t.getAttribute('data-categoria') === cat);
        });
      });
    });
  }

  function crearFiltros(xml) {
    var barra = document.getElementById('filtros');
    if (!barra) return;
    var cats = ['todos'];
    var nodos = xml.getElementsByTagName('categoria');
    for (var i = 0; i < nodos.length; i++) {
      var c = nodos[i].textContent;
      if (cats.indexOf(c) === -1) cats.push(c);
    }
    cats.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'filtro';
      b.setAttribute('data-filtro', c);
      b.setAttribute('aria-pressed', c === 'todos' ? 'true' : 'false');
      b.textContent = c === 'todos' ? 'Todos' : c;
      barra.appendChild(b);
    });
  }

  // Respaldo sin XSLT: construye las mismas tarjetas leyendo el XML.
  function respaldo(xml) {
  var items = xml.getElementsByTagName('item');
  function t(el, tag) { return el.getElementsByTagName(tag)[0].textContent; }

  var envoltorio = document.createElement('div');

  var lista = document.createElement('div');
  lista.className = 'catalogo';
  lista.id = 'lista-catalogo';

  var filas = '';
  var datos = [];

  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var art = document.createElement('article');
    art.className = 'item';
    art.setAttribute('data-categoria', t(it, 'categoria'));

    var span = document.createElement('span');
    span.className = 'categoria';
    span.textContent = t(it, 'categoria');

    var h3 = document.createElement('h3');
    h3.textContent = t(it, 'nombre');

    var p = document.createElement('p');
    p.textContent = t(it, 'descripcion');

    var barra = document.createElement('div');
    barra.className = 'barra';
    var rel = document.createElement('div');
    rel.className = 'barra__relleno';
    rel.style.width = t(it, 'nivel') + '%';
    barra.appendChild(rel);

    var nota = document.createElement('p');
    nota.className = 'nota';
    nota.textContent = 'Nivel: ' + t(it, 'nivel') + '% · ' + t(it, 'anios') + ' año(s)';

    var her = document.createElement('p');
    her.className = 'herramientas';
    her.textContent = 'Herramientas: ' + t(it, 'herramientas');

    [span, h3, p, barra, nota, her].forEach(function (n) { art.appendChild(n); });
    lista.appendChild(art);

    datos.push({
      nombre: t(it, 'nombre'),
      categoria: t(it, 'categoria'),
      nivel: parseInt(t(it, 'nivel'), 10),
      anios: t(it, 'anios')
    });
  }

  datos.sort(function (a, b) { return b.nivel - a.nivel; });
  datos.forEach(function (d) {
    filas += '<tr><th scope="row">' + d.nombre + '</th><td>' + d.categoria +
             '</td><td>' + d.nivel + '%</td><td>' + d.anios + '</td></tr>';
  });

  var titulo = document.createElement('h3');
  titulo.id = 'titulo-resumen';
  titulo.style.marginTop = '2rem';
  titulo.textContent = 'Resumen en tabla';

  var cont = document.createElement('div');
  cont.className = 'tabla-responsive';
  cont.innerHTML =
    '<table aria-labelledby="titulo-resumen">' +
    '<caption>Habilidades ordenadas por nivel de dominio (de mayor a menor)</caption>' +
    '<thead><tr><th scope="col">Habilidad</th><th scope="col">Categoría</th>' +
    '<th scope="col">Nivel (%)</th><th scope="col">Años</th></tr></thead>' +
    '<tbody>' + filas + '</tbody></table>';

  envoltorio.appendChild(lista);
  envoltorio.appendChild(titulo);
  envoltorio.appendChild(cont);

  contenedor.innerHTML = '';
  contenedor.appendChild(envoltorio);
}

  Promise.all([cargar('xml/datos.xml'), cargar('xml/catalogo.xsl')])
    .then(function (res) {
      var xml = parsear(res[0]);
      var xsl = parsear(res[1]);
      crearFiltros(xml);
      if (typeof XSLTProcessor !== 'undefined') {
        try {
          var proc = new XSLTProcessor();
          proc.importStylesheet(xsl);
          var fragmento = proc.transformToFragment(xml, document);
          contenedor.innerHTML = '';
          contenedor.appendChild(fragmento);
        } catch (e) {
          respaldo(xml);
        }
      } else {
        respaldo(xml);
      }
      activarFiltros();
    })
    .catch(function () {
      contenedor.innerHTML = '<p class="mensaje-estado">No se pudo cargar el catálogo. ' +
        'Abre el sitio desde un servidor (localhost o GitHub Pages), no con doble clic en el archivo.</p>';
    });
})();

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloquesIniciales, contenidoVisible, validarBloques } from '../src/lib/bloques-seccion';
import { SECCIONES_EDITABLES } from '../src/lib/secciones-permisos';

test('cada sección tiene contenido inicial válido y textos editables', () => {
  for (const { slug } of SECCIONES_EDITABLES) {
    assert.ok(bloquesIniciales[slug]?.metadatos[0].titulo, slug);
    if (!['contacto', 'inicio', 'noticias', 'institucional'].includes(slug)) assert.ok(bloquesIniciales[slug].textos.length, slug);
    assert.deepEqual(validarBloques(slug, bloquesIniciales[slug]), bloquesIniciales[slug]);
  }
});

test('rechaza imágenes inseguras y cambios en la estructura de textos', () => {
  const original = bloquesIniciales.autoservicio;
  const badImage = structuredClone(original);
  badImage.imagenes[0].src = 'javascript:alert(1)';
  assert.throws(() => validarBloques('autoservicio', badImage));
  const badLink = structuredClone(original);
  badLink.enlaces[0].destino = 'javascript:alert(1)';
  assert.throws(() => validarBloques('autoservicio', badLink));
  const badText = structuredClone(original);
  badText.textos.pop();
  assert.throws(() => validarBloques('autoservicio', badText));
  assert.throws(() => validarBloques('ferreteria', { ...bloquesIniciales.ferreteria, imagenes: [] }));
});

import { mensajeConfirmacion } from '../src/lib/mensajes-formulario';

test('la confirmación omite datos opcionales ausentes y no reinterpreta lo que ingresó el visitante', () => {
  const mensajes = bloquesIniciales.contacto.mensajes[0];
  const datos = { nombre: '{area}', area: 'Caja', telefono: '123', email: 'test@example.org' };
  assert.match(mensajeConfirmacion(mensajes, datos), /Gracias \{area\}.*123 a la brevedad/);
  assert.match(mensajeConfirmacion(mensajes, datos, datos.email), /123 o al correo test@example.org/);
});

test('el editor rechaza imágenes externas, variables de otro formulario y títulos vacíos', () => {
  const data = structuredClone(bloquesIniciales.contacto);
  data.mensajes[0].confirmacion = 'Hola {productor}';
  assert.throws(() => validarBloques('contacto', data));
  data.mensajes[0].confirmacion = 'Hola {nombre}';
  data.metadatos[0].titulo = ' ';
  assert.throws(() => validarBloques('contacto', data));
  data.metadatos[0].titulo = 'Contacto';
  data.metadatos[0].src = 'https://example.org/foto.png';
  assert.throws(() => validarBloques('contacto', data));
});

test('Administración evita repetir ejemplos y conserva la lista personalizada', () => {
  const source = structuredClone(bloquesIniciales.administracion);
  assert.deepEqual(contenidoVisible('administracion', source).serviciosSocio, []);
  source.serviciosSocio[0].title = 'Nuevo servicio';
  assert.deepEqual(contenidoVisible('administracion', source), source);
});

test('Consejo y suplentes conservan nombres, cargos y orden al agregar y quitar integrantes', () => {
  for (const key of ['consejo', 'consejerosSuplentes']) {
    const page = structuredClone(bloquesIniciales.institucional);
    const rows = page[key];
    rows.reverse();
    rows.pop();
    rows.unshift({ nombre: 'Nueva integrante', cargo: 'Vocal' });
    const result = validarBloques('institucional', page);
    assert.deepEqual(result[key], rows);
    for (const field of ['nombre', 'cargo']) {
      const bad = structuredClone(result);
      bad[key][0][field] = '  ';
      assert.throws(() => validarBloques('institucional', bad), /nombre y el cargo/);
    }
    page[key] = [];
    assert.deepEqual(validarBloques('institucional', page)[key], []);
  }
});

test('la portada conserva el orden, acepta fondo liso y permite botones independientes', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  home.fondo[0].src = '';
  home.diapositivas.reverse();
  home.diapositivas[0].botones = '[]';
  assert.deepEqual(validarBloques('inicio', home), home);
  for (const destino of ['javascript:alert(1)', '//otro.com', '/\\otro.com', 'https://', '']) {
    home.diapositivas[0].botones = JSON.stringify([{ texto: 'Ver', destino }]);
    assert.throws(() => validarBloques('inicio', home));
  }
  home.diapositivas[0].botones = '[]';
  home.diapositivas[0].src = 'https://otro.com/foto.jpg';
  assert.throws(() => validarBloques('inicio', home));
  home.diapositivas = [];
  assert.throws(() => validarBloques('inicio', home));
});

test('el fondo derecho conserva la opacidad anterior y admite porcentajes enteros de 0 a 100', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  home.fondo = [{src: '/assets/foto.jpg'}];
  home.fondo = validarBloques('inicio', home).fondo;
  assert.deepEqual(home.fondo, [{...bloquesIniciales.inicio.fondo[0], src: '/assets/foto.jpg', opacidad: '20'}]);
  for (const opacidad of ['0', '7', '58', '100']) {
    home.fondo[0].opacidad = opacidad;
    assert.deepEqual(validarBloques('inicio', home), home);
  }
  for (const opacidad of ['', '-1', '101', '1.5', '50%', 'NaN']) {
    home.fondo[0].opacidad = opacidad;
    assert.throws(() => validarBloques('inicio', home), /Opacidad/);
  }
});

test('cada imagen del carrusel conserva su opacidad al reordenar sin modificar el panel derecho', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  delete home.diapositivas[0].opacidad;
  home.diapositivas[1].opacidad = '42';
  home.diapositivas[2].opacidad = '0';
  home.diapositivas.reverse();
  const pagina = validarBloques('inicio', home);
  assert.deepEqual(pagina.diapositivas.map(s => s.opacidad), ['0', '42', '100']);
  assert.equal(pagina.fondo[0].opacidad, '20');
  assert.deepEqual(validarBloques('inicio', pagina), pagina);
  home.diapositivas[1].opacidad = '101';
  assert.throws(() => validarBloques('inicio', home), /Opacidad/);
});

test('la portada guarda posiciones independientes y conserva las diapositivas anteriores', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  const [primera, segunda] = home.diapositivas;
  delete primera.posTexto;
  delete primera.posBotones;
  segunda.posTexto = 'arriba-derecha';
  segunda.posBotones = 'medio-centro';
  home.diapositivas.reverse();
  const slides = validarBloques('inicio', home).diapositivas;
  assert.deepEqual(slides[1], segunda);
  assert.equal(slides[2].posTexto, 'abajo-izquierda');
  assert.equal(slides[2].posBotones, 'abajo-izquierda');
  for (const key of ['posTexto', 'posBotones']) {
    const invalida = {...segunda, [key]: 'fuera'};
    assert.throws(() => validarBloques('inicio', {...home, diapositivas: [invalida]}), /Posición/);
  }
});

test('cada diapositiva guarda sus estilos y las anteriores mantienen su apariencia', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  const [primera, segunda] = home.diapositivas;
  const original = {...primera};
  for (const key of ['tamTitulo', 'tamBotones', 'colorTitulo', 'colorBotones', 'fondoBotones']) delete primera[key];
  Object.assign(segunda, {tamTitulo:'Grande', tamBotones:'Pequeño', colorTitulo:'Celeste', fondoBotones:'Azul', colorBotones:'Blanco'});
  const result = validarBloques('inicio', home);
  assert.deepEqual(result.diapositivas[0], original);
  assert.deepEqual(result.diapositivas[1], segunda);
  assert.deepEqual(validarBloques('inicio', result), result);
  for (const invalido of [{tamTitulo:'99px'}, {colorTitulo:'constructor'}, {colorBotones:'Azul'}, {fondoBotones:'Blanco'}]) {
    assert.throws(() => validarBloques('inicio', {...home, diapositivas:[{...segunda, ...invalido}]}), /Estilo|Contraste/);
  }
});

test('los estilos del panel derecho son independientes del carrusel y admiten los colores originales', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  home.fondo = [{src: '', opacidad: '34'}];
  const panel = validarBloques('inicio', home).fondo[0];
  assert.equal(panel.colorTitulo, 'Original');
  assert.equal(panel.fondoBotones, 'Original');
  Object.assign(panel, {tamTitulo:'Grande', colorTitulo:'Azul', tamTextos:'Pequeño', colorTextos:'Tinta',
    tamBotones:'Extra grande', fondoBotones:'Azul profundo', colorBotones:'Blanco'});
  home.fondo = [panel];
  assert.deepEqual(validarBloques('inicio', home), home);
  for (const bad of [{tamTextos:'400px'}, {colorTitulo:'rojo'}, {colorBotones:'Original'}, {colorBotones:'Azul'}]) {
    assert.throws(() => validarBloques('inicio', {...home, fondo:[{...panel, ...bad}]}), /Estilo|Contraste/);
  }
});

import { estiloBotonPanel } from '../src/lib/portada';

test('los seis botones heredan el panel y admiten estilos independientes', () => {
  const home = structuredClone(bloquesIniciales.inicio);
  delete home.botonesPanel;
  const {botonesPanel, fondo} = validarBloques('inicio', home);
  assert.equal(botonesPanel.length, 6);
  const panel = fondo[0];
  assert.equal(estiloBotonPanel(panel, botonesPanel[3]).personalizado, false);
  botonesPanel[0] = {tamBotones:'Grande', fondoBotones:'Azul', colorBotones:'Blanco'};
  home.botonesPanel = botonesPanel;
  assert.deepEqual(validarBloques('inicio', home), home);
  assert.equal(estiloBotonPanel(panel, botonesPanel[0]).variables['--tam-botones'], '1.2');
  assert.equal(estiloBotonPanel(panel, botonesPanel[1]).variables['--tam-botones'], '1');
  botonesPanel[0].colorBotones = 'Panel';
  assert.throws(() => validarBloques('inicio', home), /Contraste/);
  botonesPanel.pop();
  assert.throws(() => validarBloques('inicio', home), /Lista/);
});

import { integrantesDe } from '../src/lib/integrantes';

test('el directorio agrupa por sección, admite contactos compartidos y correo opcional', () => {
  const grupos = structuredClone(bloquesIniciales.contacto);
  const codigos = grupos.directorio.map(x => x.codigo).filter(Boolean);
  assert.equal(new Set(codigos).size, codigos.length);
  const tarjeta = grupos.directorio.find(x => x.codigo === 'agronomia')!;
  const persona = { nombre: 'María', cargo: 'Administración', telefono: '2923-123456', email: '' };
  tarjeta.integrantes = JSON.stringify([persona, {...persona, nombre: 'Daniel'}]);
  const guardado = validarBloques('contacto', grupos).directorio.find(x => x.codigo === 'agronomia')!;
  assert.equal(integrantesDe(guardado.integrantes).length, 2);
  for (const valor of ['{}', 'texto', JSON.stringify([{...persona, email: 'invalido'}]), JSON.stringify([{...persona, telefono: 'abc'}])]) {
    tarjeta.integrantes = valor;
    assert.throws(() => validarBloques('contacto', grupos));
  }
});

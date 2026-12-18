import { test } from 'node:test';
import assert from 'node:assert/strict';
import { documento, htmlArticulo, prefijo, validarArticulo } from '../src/lib/articulo';

test('el texto anterior mantiene párrafos y saltos, sin interpretar etiquetas',()=>{
  assert.equal(htmlArticulo('Uno\nDos\n\n<b>Tres</b>'),'<p>Uno<br>Dos</p><p>&lt;b&gt;Tres&lt;/b&gt;</p>');
});
test('el artículo conserva formato, enlaces y fotos entre párrafos',()=>{
  const doc = {type:'doc',content:[
    {type:'paragraph',attrs:{textAlign:'center'},content:[{type:'text',text:'Hola',marks:[
      {type:'textStyle',attrs:{fontFamily:'Georgia',fontSize:'24px',color:'#083b80'}},{type:'bold'}
    ]}]},
    {type:'image',attrs:{src:'/api/uploads/foto.jpg',alt:'Día "de campo"',width:50}},
    {type:'paragraph',content:[{type:'text',text:'Ver',marks:[{type:'link',attrs:{href:'/insumos'}}]}]}
  ]};
  const content = validarArticulo(prefijo+JSON.stringify(doc));
  assert.deepEqual(documento(content),doc);
  const rendered = htmlArticulo(content);
  assert.match(rendered,/text-align:center.*<strong>.*font-family:Georgia;font-size:24px;color:#083b80.*Hola/);
  assert.match(rendered,/img .*alt="Día &quot;de campo&quot;" style="width:50%".*href="\/insumos"/);
});
test('el servidor rechaza cuerpos vacíos y fotos externas y descarta estilos y enlaces no permitidos',()=>{
  assert.throws(()=>validarArticulo('  '));
  const article=(node:object)=>prefijo+JSON.stringify({type:'doc',content:[node]});
  assert.throws(()=>validarArticulo(article({type:'image',attrs:{src:'https://example.com/foto.png'}})));
  assert.throws(()=>validarArticulo(article({type:'script'})));
  assert.equal(htmlArticulo(article({type:'text',text:'<texto>',marks:[
    {type:'link',attrs:{href:'javascript:alert(1)'}},{type:'textStyle',attrs:{fontFamily:'bad;',color:'red;',fontSize:'999px'}}
  ]})),'&lt;texto&gt;');
});

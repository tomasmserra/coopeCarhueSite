import React, { useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle, Color, FontFamily, FontSize } from '@tiptap/extension-text-style';
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Link2, Unlink, Undo2, Redo2,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, RemoveFormatting, ImagePlus, Minus, Eye, Pencil } from 'lucide-react';
import { documento, enlaceValido, fuentes, tamanos, htmlArticulo, prefijo, imagenValida } from '@/lib/articulo';
import '@/styles/articulo.css';

export async function subirImagen(file:File):Promise<string> {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch('/api/noticias/imagen',{method:'POST',body});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'No se pudo cargar la imagen');
  return data.file.url;
}

const Foto = Image.extend({
  addAttributes() {
    return {
      src:{default:null}, alt:{default:''},
      width:{default:100,parseHTML:()=>100,renderHTML:attrs => ({style:'width:'+attrs.width+'%'})}
    };
  },
  parseHTML() {
    return [{tag:'img[src]',getAttrs:el=>imagenValida(el.getAttribute('src') || '') ? {} : false}];
  }
});
const extensions = [
  StarterKit.configure({heading:{levels:[2,3]}, link:{openOnClick:false,defaultProtocol:'https'}}),
  TextAlign.configure({types:['heading','paragraph']}), Foto, TextStyle, Color, FontFamily, FontSize,
];
const control = 'rounded-md border border-brand-border bg-white px-2 py-2 text-xs text-brand-deep';
type Props = {initial:string; busy:boolean; onBusy:(v:boolean)=>void; onChange:(v:string)=>void; onError:(v:string)=>void};

export default function EditorArticulo({initial,busy,onBusy,onChange,onError}:Props) {
  const [preview,setPreview] = useState('');
  const [link,setLink] = useState<string|null>(null);
  const upload = useRef<HTMLInputElement>(null);
  const uploading = useRef(false);
  const content = useMemo(()=>documento(initial),[initial]);
  const editor = useEditor({
    extensions, content, shouldRerenderOnTransaction:true,
    editorProps:{
      attributes:{class:'articulo min-h-80 p-5 sm:p-8 outline-none text-base sm:text-lg', role:'textbox','aria-label':'Cuerpo del artículo','aria-multiline':'true'},
      handlePaste(_,e) {
        const file=e.clipboardData?.files[0];
        if (!file) return false;
        void insertImage(file);
        return true;
      },
      handleDrop(_,e) {
        const file=e.dataTransfer?.files[0];
        if (!file) return false;
        void insertImage(file);
        return true;
      }
    },
    onUpdate:({editor})=>onChange(prefijo+JSON.stringify(editor.getJSON()))
  });
  async function insertImage(file:File) {
    if (!editor || busy || uploading.current) return;
    uploading.current=true;
    onBusy(true); onError('');
    try {
      const src = await subirImagen(file);
      editor.chain().focus().setImage({src,alt:''}).run();
      editor.state.doc.descendants((node,pos)=>{
        if (node.type.name === 'image' && node.attrs.src === src) editor.commands.setNodeSelection(pos);
      });
    } catch(err) { onError((err as Error).message); }
    finally { uploading.current=false; onBusy(false); }
  }
  if (!editor) return <p>Cargando editor…</p>;
  const chain=()=>editor.chain().focus();
  const style=editor.getAttributes('textStyle');
  const image=editor.getAttributes('image');
  const tool=(label:string,Icon:typeof Bold,action:()=>void,active=false)=>(
    <button type="button" key={label} title={label} aria-label={label} aria-pressed={active}
      onMouseDown={e=>e.preventDefault()} onClick={action}
      className={'rounded-md p-2 '+(active?'bg-brand-primary text-white':'text-brand-deep hover:bg-brand-pale/50')}>
      <Icon size={17}/>
    </button>);
  function addLink() {
    const href=link?.trim();
    if (!href || !enlaceValido(href)) return onError('Usá un enlace con https://, una ruta del sitio, mailto: o tel:.');
    const c=chain().extendMarkRange('link');
    if (editor!.state.selection.empty && !editor!.isActive('link')) {
      c.insertContent({type:'text',text:href,marks:[{type:'link',attrs:{href}}]});
    } else c.setLink({href});
    c.run(); setLink(null); onError('');
  }
  return <section className="space-y-2">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-bold text-brand-deep">Cuerpo del artículo *</h2>
      <button type="button" className="flex items-center gap-2 text-sm font-semibold text-brand-primary" onClick={()=>{
        if (preview) return setPreview('');
        try { setPreview(htmlArticulo(prefijo+JSON.stringify(editor.getJSON()))); }
        catch(err) { onError((err as Error).message); }
      }}>{preview?<><Pencil size={16}/>Seguir editando</>:<><Eye size={16}/>Vista previa</>}</button>
    </div>
    <div className="rounded-xl border border-brand-border bg-white focus-within:border-brand-sky">
      <div hidden={!!preview}>
        <div className="sticky top-0 z-10 space-y-1 rounded-t-xl border-b border-brand-border bg-brand-wash p-2" role="group" aria-label="Formato del artículo">
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Tipo de párrafo" className={control} value={editor.getAttributes('heading').level || ''}
              onChange={e=>e.target.value ? chain().setHeading({level:Number(e.target.value) as 2|3}).run() : chain().setParagraph().run()}>
              <option value="">Párrafo</option><option value="2">Título</option><option value="3">Subtítulo</option>
            </select>
            <select aria-label="Tipografía" className={control} value={style.fontFamily || ''}
              onChange={e=>e.target.value ? chain().setFontFamily(e.target.value).run() : chain().unsetFontFamily().run()}>
              <option value="">Fuente del sitio</option>{fuentes.map(f=><option key={f}>{f}</option>)}
            </select>
            <select aria-label="Tamaño del texto" className={control} value={style.fontSize || ''}
              onChange={e=>e.target.value ? chain().setFontSize(e.target.value).run() : chain().unsetFontSize().run()}>
              <option value="">Tamaño</option>{tamanos.map(n=><option key={n} value={n+'px'}>{n} px</option>)}
            </select>
            <label className="inline-flex items-center gap-1 text-xs text-brand-deep">Color
              <input type="color" className="h-8 w-8 cursor-pointer" value={style.color || '#102d50'} onChange={e=>chain().setColor(e.target.value).run()}/>
            </label>
            <button type="button" disabled={busy} className={control+' inline-flex items-center gap-2 font-bold'} onClick={()=>upload.current?.click()}>
              <ImagePlus size={16}/>{busy?'Subiendo…':'Imagen'}</button>
            <input ref={upload} hidden type="file" accept="image/jpeg,image/png,image/gif,image/webp" onChange={e=>{
              const file=e.target.files?.[0];e.target.value='';if(file) void insertImage(file);
            }}/>
          </div>
          <div className="flex flex-wrap items-center gap-0.5">
            {tool('Deshacer',Undo2,()=>chain().undo().run())}
            {tool('Rehacer',Redo2,()=>chain().redo().run())}
            {tool('Negrita',Bold,()=>chain().toggleBold().run(),editor.isActive('bold'))}
            {tool('Cursiva',Italic,()=>chain().toggleItalic().run(),editor.isActive('italic'))}
            {tool('Subrayado',Underline,()=>chain().toggleUnderline().run(),editor.isActive('underline'))}
            {tool('Tachado',Strikethrough,()=>chain().toggleStrike().run(),editor.isActive('strike'))}
            {tool('Alinear a la izquierda',AlignLeft,()=>chain().setTextAlign('left').run(),editor.isActive({textAlign:'left'}))}
            {tool('Centrar',AlignCenter,()=>chain().setTextAlign('center').run(),editor.isActive({textAlign:'center'}))}
            {tool('Alinear a la derecha',AlignRight,()=>chain().setTextAlign('right').run(),editor.isActive({textAlign:'right'}))}
            {tool('Justificar',AlignJustify,()=>chain().setTextAlign('justify').run(),editor.isActive({textAlign:'justify'}))}
            {tool('Viñetas',List,()=>chain().toggleBulletList().run(),editor.isActive('bulletList'))}
            {tool('Lista numerada',ListOrdered,()=>chain().toggleOrderedList().run(),editor.isActive('orderedList'))}
            {tool('Cita',Quote,()=>chain().toggleBlockquote().run(),editor.isActive('blockquote'))}
            {tool('Separador',Minus,()=>chain().setHorizontalRule().run())}
            {tool('Enlace',Link2,()=>setLink(link===null?editor.getAttributes('link').href||'':null),editor.isActive('link'))}
            {tool('Quitar enlace',Unlink,()=>chain().extendMarkRange('link').unsetLink().run())}
            {tool('Limpiar formato',RemoveFormatting,()=>chain().unsetAllMarks().clearNodes().run())}
          </div>
          {link!==null && <div className="flex flex-wrap gap-2">
            <input aria-label="Destino del enlace" autoFocus className={control+' flex-1'} value={link} placeholder="https://…" onChange={e=>setLink(e.target.value)}
              onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();addLink();}if(e.key==='Escape')setLink(null);}}/>
            <button type="button" className={control} onClick={addLink}>Aplicar enlace</button>
          </div>}
          {editor.isActive('image') && <div className="flex flex-wrap gap-2">
            <input aria-label="Descripción de la imagen" className={control+' flex-1'} placeholder="Descripción de la imagen" value={image.alt||''}
              onChange={e=>editor.commands.updateAttributes('image',{alt:e.target.value})}/>
            <select className={control} aria-label="Ancho de la imagen" value={image.width||100} onChange={e=>chain().updateAttributes('image',{width:Number(e.target.value)}).run()}>
              {[25,50,75,100].map(w=><option key={w} value={w}>{w} %</option>)}
            </select>
            <button type="button" className={control} onClick={()=>chain().deleteSelection().run()}>Quitar imagen</button>
          </div>}
        </div>
        <EditorContent editor={editor}/>
      </div>
      {preview && <article className="articulo mx-auto max-w-3xl p-6 text-base sm:text-lg" dangerouslySetInnerHTML={{__html:preview}}/>}
    </div>
    <p className="text-xs text-brand-slate">Seleccioná texto para darle formato. Podés subir, pegar o arrastrar fotos de hasta 5 MB. Hacé clic en una foto para ajustar su ancho y descripción.</p>
  </section>;
}

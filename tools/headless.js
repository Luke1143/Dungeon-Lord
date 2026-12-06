// The game without a browser (code review, stage 6, December 2026): measuring and balancing runs on all cores at once, with no browser to start.
// The scripts of index.html load in order into one Node context (vm), as the browser loads them, on a page that draws nothing:
//  - the document is a small tree of elements made from index.html: elements keep what is set on them (attributes, ids, classes, text, values,
//    styles), innerHTML is parsed, and the selectors the game uses work (tag, #id, .class, [attr] with its operators, :checked, :not() and the
//    like, the four combinators);
//  - a canvas draws nothing (its 2D context takes every call; measureText guesses a width, getImageData gives transparent pixels);
//  - storage lives in memory and starts empty, as in a fresh browser, but with the 3D view off (it needs WebGL; it is only the look);
//  - the clock moves only when told: waitForTimeout(ms) runs the timers that come due (the game's own tick loop among them); a frame is never
//    drawn (requestAnimationFrame calls back only when an evaluate waits for one), so the game plays what gameTick is asked for;
//  - no sound (the game plays on without a Web Audio context), no WebGL, no images that load.
// The simulation is the same bit for bit as in the browser: tests/headless.js plays the same in both and compares (world maps, saves).
//   const { open }=require('../tools/headless');  const { browser, page, errs }=await open();
// page is the small part of Playwright's page the tools use: evaluate(fn, arg) (fn runs in the game; arg and result pass as JSON),
// click(selector), fill(selector, text), waitForTimeout(ms), keyboard.press(key). errs collects what the browser would report (uncaught errors,
// console.error), as tests/lib.js does. game is the page's global object, for a look from Node (game.state). tools/tune.js and tools/golden.js
// take it by default (BROWSER=1: Chromium, through tests/lib.js).
const vm=require('vm'), fs=require('fs'), path=require('path');
const GAME=process.env.GAME||path.resolve(__dirname,'..');
const SEED=process.env.SEED||'Testwelt';
const VIEWPORT={ width:1440, height:900 };       // (as tests/lib.js)
const LOG=!!process.env.HEADLESS_LOG;       // HEADLESS_LOG=1: the page's console.log shows

// ---------- the page: runs inside the context, before the game's scripts (it is turned into text: it must not use any name from out here) ----------
function pagePrelude(cfg){
  'use strict';
  const G=globalThis;
  G.window=G; G.self=G; G.top=G; G.parent=G; G.frames=G;
  const H=G.__headless={ report:null, out:null };       // (report and out are set from Node: an error the browser would report, a console line)
  const VIEW={ w:cfg.viewport.width, h:cfg.viewport.height };
  const say=(kind,text)=>{ if(H.out) H.out(kind,text); };
  const fail=(e)=>{ if(H.report) H.report('page: '+(e&&e.message!==undefined?e.message:String(e)), e&&e.stack); };

  // ---- the clock: moves only when told ----
  let now=0, seq=0, frameSeq=0;
  const timers=new Map(), frames=new Map();
  G.setTimeout=(fn,ms,...args)=>{ const id=++seq; timers.set(id,{ id, at:now+Math.max(0,+ms||0), fn, args, every:0 }); return id; };
  G.setInterval=(fn,ms,...args)=>{ const id=++seq, every=Math.max(1,+ms||0); timers.set(id,{ id, at:now+every, fn, args, every }); return id; };
  G.clearTimeout=G.clearInterval=id=>{ timers.delete(id); };
  G.requestAnimationFrame=fn=>{ const id=++frameSeq; frames.set(id,fn); return id; };
  G.cancelAnimationFrame=id=>{ frames.delete(id); };
  G.performance={ now:()=>now, timeOrigin:0, mark(){}, measure(){}, clearMarks(){}, clearMeasures(){}, getEntriesByName:()=>[], getEntriesByType:()=>[] };
  // the next timer due by `until` runs (the earliest; of two at once the one set first): true when one ran
  H.runNext=until=>{
    let next=null; for(const t of timers.values()) if(t.at<=until && (!next || t.at<next.at || t.at===next.at && t.id<next.id)) next=t;
    if(!next) return false;
    now=Math.max(now,next.at);
    if(next.every) next.at+=next.every; else timers.delete(next.id);
    try{ if(typeof next.fn==='function') next.fn(...next.args); }catch(e){ fail(e); }
    return true;
  };
  H.setNow=t=>{ now=Math.max(now,t); };
  H.now=()=>now;
  H.pending=()=>timers.size;
  // the frames asked for so far are drawn (only when an evaluate waits for one): true when there was one
  H.runFrames=()=>{ if(!frames.size) return false; const fs=[...frames.values()]; frames.clear(); for(const f of fs){ try{ f(now); }catch(e){ fail(e); } } return true; };

  // ---- the console: an error is reported as the browser's would be ----
  const show=a=>a.map(x=>{ if(typeof x==='string') return x; if(x && x.stack && x.message!==undefined) return x.stack; try{ return JSON.stringify(x); }catch(e){ return String(x); } }).join(' ');
  const con={};
  for(const k of ['log','info','debug','trace','table','dir','group','groupCollapsed','warn']) con[k]=(...a)=>say(k,show(a));
  con.error=(...a)=>{ const t=show(a); if(H.report) H.report('console: '+t.slice(0,200)); say('error',t); };
  con.assert=(c,...a)=>{ if(!c) con.error('Assertion failed:',...a); };
  for(const k of ['groupEnd','time','timeEnd','timeLog','count','countReset','clear']) con[k]=()=>{};
  G.console=con;

  // ---- events ----
  const LISTENERS=new WeakMap();
  class EventTarget{
    addEventListener(type,fn,opt){ if(!fn) return; let m=LISTENERS.get(this); if(!m) LISTENERS.set(this,m=[]); if(m.some(l=>l.type===type&&l.fn===fn)) return; m.push({ type, fn, once:!!(opt&&typeof opt==='object'&&opt.once) }); }
    removeEventListener(type,fn){ const m=LISTENERS.get(this); if(!m) return; const i=m.findIndex(l=>l.type===type&&l.fn===fn); if(i>=0) m.splice(i,1); }
    dispatchEvent(ev){
      if(!ev.target) ev.target=this;
      const chain=[this]; if(ev.bubbles){ for(let n=this.parentNode;n;n=n.parentNode) chain.push(n); if(chain[chain.length-1]===DOC) chain.push(G); }
      ev._path=chain;
      for(const node of chain){
        ev.currentTarget=node;
        const m=LISTENERS.get(node);
        if(m) for(const l of m.filter(l=>l.type===ev.type)){
          if(l.once) node.removeEventListener(l.type,l.fn);
          try{ if(typeof l.fn==='function') l.fn.call(node,ev); else if(l.fn && typeof l.fn.handleEvent==='function') l.fn.handleEvent(ev); }catch(e){ fail(e); }
          if(ev._stopNow) break;
        }
        const h=node['on'+ev.type]; if(typeof h==='function'){ try{ h.call(node,ev); }catch(e){ fail(e); } }
        if(ev._stop) break;
      }
      ev.currentTarget=null;
      return !ev.defaultPrevented;
    }
  }
  class Event{
    constructor(type,init){ init=init||{}; this.type=String(type); this.bubbles=!!init.bubbles; this.cancelable=!!init.cancelable; this.composed=!!init.composed;
      this.defaultPrevented=false; this.target=null; this.currentTarget=null; this.timeStamp=now; this.isTrusted=false; this._stop=false; this._stopNow=false; this._path=[]; }
    preventDefault(){ if(this.cancelable) this.defaultPrevented=true; }
    stopPropagation(){ this._stop=true; }
    stopImmediatePropagation(){ this._stop=this._stopNow=true; }
    composedPath(){ return this._path.slice(); }
  }
  class CustomEvent extends Event{ constructor(t,i){ super(t,i); this.detail=i&&i.detail!==undefined?i.detail:null; } }
  class UIEvent extends Event{ constructor(t,i){ super(t,i); this.detail=(i&&i.detail)||0; this.view=(i&&i.view)||null; } }
  class FocusEvent extends UIEvent{ constructor(t,i){ super(t,i); this.relatedTarget=(i&&i.relatedTarget)||null; } }
  class InputEvent extends UIEvent{ constructor(t,i){ super(t,i); this.data=(i&&i.data)||null; this.inputType=(i&&i.inputType)||''; } }
  const MODS=['ctrlKey','shiftKey','altKey','metaKey'];
  class MouseEvent extends UIEvent{
    constructor(t,i){ super(t,i); i=i||{};
      for(const k of ['clientX','clientY','screenX','screenY','pageX','pageY','offsetX','offsetY','movementX','movementY','button','buttons']) this[k]=+i[k]||0;
      for(const k of MODS) this[k]=!!i[k]; this.relatedTarget=i.relatedTarget||null; this.x=this.clientX; this.y=this.clientY; }
    getModifierState(){ return false; }
  }
  class PointerEvent extends MouseEvent{ constructor(t,i){ super(t,i); i=i||{}; this.pointerId=i.pointerId||1; this.pointerType=i.pointerType||'mouse'; this.isPrimary=i.isPrimary!==false; this.pressure=+i.pressure||0; this.width=1; this.height=1; } }
  class WheelEvent extends MouseEvent{ constructor(t,i){ super(t,i); i=i||{}; this.deltaX=+i.deltaX||0; this.deltaY=+i.deltaY||0; this.deltaZ=+i.deltaZ||0; this.deltaMode=+i.deltaMode||0; } }
  class KeyboardEvent extends UIEvent{
    constructor(t,i){ super(t,i); i=i||{}; this.key=i.key||''; this.code=i.code||''; this.keyCode=i.keyCode||0; this.which=this.keyCode; this.repeat=!!i.repeat; this.location=0;
      for(const k of MODS) this[k]=!!i[k]; }
    getModifierState(){ return false; }
  }
  class TouchEvent extends UIEvent{ constructor(t,i){ super(t,i); this.touches=[]; this.targetTouches=[]; this.changedTouches=[]; } }

  // ---- the document: a small tree ----
  const HTML_NS='http://www.w3.org/1999/xhtml', SVG_NS='http://www.w3.org/2000/svg';
  const VOID=new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
  const RAW=new Set(['script','style','textarea','title']);
  const ATTRS=new WeakMap(), STYLES=new WeakMap(), VALUES=new WeakMap(), CHECKED=new WeakMap(), SELECTED=new WeakMap(), CONTEXTS=new WeakMap();
  const IDS=new Map();       // id -> the elements that got it (getElementById takes the first one in the document)
  const attrsOf=el=>{ let m=ATTRS.get(el); if(!m) ATTRS.set(el,m=new Map()); return m; };
  function setAttr(el,k,v){ k=String(k).toLowerCase(); v=String(v); const m=attrsOf(el); m.set(k,v);
    if(k==='id' && v){ let s=IDS.get(v); if(!s) IDS.set(v,s=[]); if(!s.includes(el)) s.push(el); } }
  function removeAttr(el,k){ attrsOf(el).delete(String(k).toLowerCase()); }

  class Node extends EventTarget{
    constructor(){ super(); this.parentNode=null; this.childNodes=[]; }
    get parentElement(){ const p=this.parentNode; return p && p.nodeType===1 ? p : null; }
    get firstChild(){ return this.childNodes[0]||null; }
    get lastChild(){ return this.childNodes[this.childNodes.length-1]||null; }
    get nextSibling(){ const p=this.parentNode; return p ? p.childNodes[p.childNodes.indexOf(this)+1]||null : null; }
    get previousSibling(){ const p=this.parentNode; return p ? p.childNodes[p.childNodes.indexOf(this)-1]||null : null; }
    get isConnected(){ let n=this; while(n.parentNode) n=n.parentNode; return n===DOC; }
    get ownerDocument(){ return DOC; }
    getRootNode(){ let n=this; while(n.parentNode) n=n.parentNode; return n; }
    hasChildNodes(){ return this.childNodes.length>0; }
    appendChild(c){ return this.insertBefore(c,null); }
    insertBefore(c,ref){
      if(c.nodeType===11){ for(const k of c.childNodes.slice()) this.insertBefore(k,ref); return c; }
      if(c.parentNode) c.parentNode.removeChild(c);
      const i=ref ? this.childNodes.indexOf(ref) : -1;
      if(i<0) this.childNodes.push(c); else this.childNodes.splice(i,0,c);
      c.parentNode=this; return c;
    }
    removeChild(c){ const i=this.childNodes.indexOf(c); if(i>=0){ this.childNodes.splice(i,1); c.parentNode=null; } return c; }
    replaceChild(n,o){ this.insertBefore(n,o); return this.removeChild(o); }
    contains(n){ for(;n;n=n.parentNode) if(n===this) return true; return false; }
    get textContent(){
      if(this.nodeType===3 || this.nodeType===8) return this.data;
      if(this.nodeType===9) return null;
      let s=''; for(const c of this.childNodes) if(c.nodeType!==8) s+=c.textContent; return s;
    }
    set textContent(v){
      if(this.nodeType===3 || this.nodeType===8){ this.data=v==null?'':String(v); return; }
      for(const c of this.childNodes) c.parentNode=null;
      this.childNodes=[]; v=v==null?'':String(v); if(v!=='') this.appendChild(new Text(v));
    }
    get nodeValue(){ return null; }
    cloneNode(deep){
      let n;
      if(this.nodeType===3) n=new Text(this.data); else if(this.nodeType===8) n=new Comment(this.data); else if(this.nodeType===11) n=new DocumentFragment();
      else { n=makeElement(this.localName,this.namespaceURI); for(const [k,v] of attrsOf(this)) setAttr(n,k,v); const st=STYLES.get(this); if(st) Object.assign(n.style,st); }
      if(deep && this.nodeType!==3 && this.nodeType!==8) for(const c of this.childNodes) n.appendChild(c.cloneNode(true));
      return n;
    }
    // the tree's own queries (an element, a fragment and the document share them)
    querySelector(s){ return query(this,s,true); }
    querySelectorAll(s){ return query(this,s,false); }
    getElementsByClassName(c){ return query(this,String(c).trim().split(/\s+/).map(x=>'.'+x).join(''),false); }
    getElementsByTagName(t){ return query(this,String(t),false); }
    append(...ns){ for(const n of ns) this.appendChild(n && typeof n==='object' ? n : new Text(String(n))); }
    prepend(...ns){ const f=new DocumentFragment(); f.append(...ns); this.insertBefore(f,this.firstChild); }
    replaceChildren(...ns){ for(const c of this.childNodes) c.parentNode=null; this.childNodes=[]; this.append(...ns); }
    get children(){ return this.childNodes.filter(c=>c.nodeType===1); }
    get childElementCount(){ return this.children.length; }
    get firstElementChild(){ return this.children[0]||null; }
    get lastElementChild(){ const c=this.children; return c[c.length-1]||null; }
  }
  Object.assign(Node,{ ELEMENT_NODE:1, TEXT_NODE:3, COMMENT_NODE:8, DOCUMENT_NODE:9, DOCUMENT_FRAGMENT_NODE:11 });
  class CharacterData extends Node{
    constructor(d){ super(); this.data=d==null?'':String(d); }
    get nodeValue(){ return this.data; } set nodeValue(v){ this.data=v==null?'':String(v); }
    get length(){ return this.data.length; }
    remove(){ if(this.parentNode) this.parentNode.removeChild(this); }
  }
  class Text extends CharacterData{ get nodeType(){ return 3; } get nodeName(){ return '#text'; } get wholeText(){ return this.data; } }
  class Comment extends CharacterData{ get nodeType(){ return 8; } get nodeName(){ return '#comment'; } }
  class DocumentFragment extends Node{ get nodeType(){ return 11; } get nodeName(){ return '#document-fragment'; } getElementById(id){ return byId(this,String(id)); } }

  class DOMTokenList{
    constructor(el){ this._el=el; }
    _get(){ const v=this._el.getAttribute('class'); return v ? v.split(/\s+/).filter(Boolean) : []; }
    _set(a){ setAttr(this._el,'class',a.join(' ')); }
    get length(){ return this._get().length; }
    get value(){ return this._get().join(' '); }
    item(i){ return this._get()[i]||null; }
    contains(c){ return this._get().includes(String(c)); }
    add(...cs){ const a=this._get(); for(const c of cs) if(!a.includes(String(c))) a.push(String(c)); this._set(a); }
    remove(...cs){ const out=cs.map(String); this._set(this._get().filter(c=>!out.includes(c))); }
    toggle(c,force){ const has=this.contains(c), on=force===undefined?!has:!!force; if(on&&!has) this.add(c); else if(!on&&has) this.remove(c); return on; }
    replace(a,b){ const l=this._get(), i=l.indexOf(String(a)); if(i<0) return false; l[i]=String(b); this._set(l); return true; }
    forEach(f,t){ this._get().forEach(f,t); }
    [Symbol.iterator](){ return this._get()[Symbol.iterator](); }
    toString(){ return this.value; }
  }
  // a style: what is set on it, by its camelCase name ('background-color' and backgroundColor are one); what is not set reads '' (as a known property)
  class CSSStyleDeclaration{
    setProperty(k,v){ this[styleKey(String(k))]=v==null?'':String(v); }
    removeProperty(k){ k=styleKey(String(k)); const v=this[k]; delete this[k]; return v===undefined?'':v; }
    getPropertyValue(k){ const v=this[styleKey(String(k))]; return v===undefined?'':String(v); }
    get cssText(){ return Object.keys(this).map(k=>(k.startsWith('--')?k:kebab(k))+': '+this[k]+';').join(' '); }
    set cssText(t){ for(const k of Object.keys(this)) delete this[k]; for(const p of String(t||'').split(';')){ const i=p.indexOf(':'); if(i>0) this[styleKey(p.slice(0,i).trim())]=p.slice(i+1).trim(); } }
    get length(){ return Object.keys(this).length; }
  }
  const newStyle=()=>new Proxy(new CSSStyleDeclaration(),{
    get:(t,k,r)=>typeof k!=='string' || k in t ? Reflect.get(t,k,r) : k==='then'||k==='toJSON' ? undefined : '',
    set:(t,k,v)=>{ if(typeof k==='string' && !(k in CSSStyleDeclaration.prototype)) t[styleKey(k)]=v==null?'':String(v); else Reflect.set(t,k,v); return true; },
  });
  const camel=s=>s.replace(/-([a-z])/g,(m,c)=>c.toUpperCase()), kebab=s=>s.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()), styleKey=k=>k.startsWith('--')?k:camel(k);
  const datasetOf=el=>new Proxy({},{
    get:(t,k)=>{ if(typeof k!=='string') return undefined; const v=el.getAttribute('data-'+kebab(k)); return v===null?undefined:v; },
    set:(t,k,v)=>{ setAttr(el,'data-'+kebab(String(k)),v); return true; },
    has:(t,k)=>typeof k==='string' && el.hasAttribute('data-'+kebab(k)),
    deleteProperty:(t,k)=>{ removeAttr(el,'data-'+kebab(String(k))); return true; },
    ownKeys:()=>[...attrsOf(el).keys()].filter(k=>k.startsWith('data-')).map(k=>camel(k.slice(5))),
    getOwnPropertyDescriptor:(t,k)=>{ const v=typeof k==='string'?el.getAttribute('data-'+kebab(k)):null; return v===null?undefined:{ value:v, writable:true, enumerable:true, configurable:true }; },
  });
  const rect=(w,h)=>({ x:0, y:0, left:0, top:0, right:w, bottom:h, width:w, height:h, toJSON(){ return this; } });

  class Element extends Node{
    constructor(tag,ns){ super(); this.localName=String(tag).toLowerCase(); this.namespaceURI=ns||HTML_NS; this.scrollTop=0; this.scrollLeft=0; }
    get nodeType(){ return 1; }
    get tagName(){ return this.namespaceURI===HTML_NS ? this.localName.toUpperCase() : this.localName; }
    get nodeName(){ return this.tagName; }
    getAttribute(k){ const v=attrsOf(this).get(String(k).toLowerCase()); return v===undefined?null:v; }
    setAttribute(k,v){ setAttr(this,k,v); }
    removeAttribute(k){ removeAttr(this,k); }
    hasAttribute(k){ return attrsOf(this).has(String(k).toLowerCase()); }
    toggleAttribute(k,force){ const has=this.hasAttribute(k), on=force===undefined?!has:!!force; if(on&&!has) setAttr(this,k,''); else if(!on&&has) removeAttr(this,k); return on; }
    getAttributeNames(){ return [...attrsOf(this).keys()]; }
    get attributes(){ return [...attrsOf(this)].map(([name,value])=>({ name, value })); }
    setAttributeNS(ns,k,v){ setAttr(this,k,v); }
    getAttributeNS(ns,k){ return this.getAttribute(k); }
    get id(){ return this.getAttribute('id')||''; } set id(v){ setAttr(this,'id',v); }
    get className(){ return this.getAttribute('class')||''; } set className(v){ setAttr(this,'class',v); }
    get classList(){ return new DOMTokenList(this); }
    get dataset(){ return datasetOf(this); }
    get style(){ let s=STYLES.get(this); if(!s) STYLES.set(this,s=newStyle()); return s; }
    set style(v){ this.style.cssText=v; }
    get innerHTML(){ return this.childNodes.map(serialize).join(''); }
    set innerHTML(v){ for(const c of this.childNodes) c.parentNode=null; this.childNodes=[]; parseInto(this,v==null?'':String(v)); }
    get outerHTML(){ return serialize(this); }
    insertAdjacentHTML(pos,html){ const f=new DocumentFragment(); parseInto(f,String(html)); this.insertAdjacentElement(pos,f); }
    insertAdjacentText(pos,t){ this.insertAdjacentElement(pos,new Text(t)); }
    insertAdjacentElement(pos,el){
      switch(String(pos).toLowerCase()){
        case 'beforebegin': if(this.parentNode) this.parentNode.insertBefore(el,this); break;
        case 'afterbegin': this.insertBefore(el,this.firstChild); break;
        case 'beforeend': this.appendChild(el); break;
        case 'afterend': if(this.parentNode) this.parentNode.insertBefore(el,this.nextSibling); break;
      }
      return el;
    }
    before(...ns){ if(!this.parentNode) return; const f=new DocumentFragment(); f.append(...ns); this.parentNode.insertBefore(f,this); }
    after(...ns){ if(!this.parentNode) return; const f=new DocumentFragment(); f.append(...ns); this.parentNode.insertBefore(f,this.nextSibling); }
    replaceWith(...ns){ if(!this.parentNode) return; const p=this.parentNode, f=new DocumentFragment(); f.append(...ns); p.insertBefore(f,this); p.removeChild(this); }
    remove(){ if(this.parentNode) this.parentNode.removeChild(this); }
    get nextElementSibling(){ const p=this.parentNode; if(!p) return null; const c=p.children; return c[c.indexOf(this)+1]||null; }
    get previousElementSibling(){ const p=this.parentNode; if(!p) return null; const c=p.children; return c[c.indexOf(this)-1]||null; }
    matches(s){ return matches(this,s); }
    closest(s){ for(let n=this;n&&n.nodeType===1;n=n.parentNode) if(matches(n,s)) return n; return null; }
    // the layout: every element is as big as the window (a canvas as its own size): nothing is laid out here
    get clientWidth(){ return VIEW.w; } get clientHeight(){ return VIEW.h; }
    get offsetWidth(){ return this.clientWidth; } get offsetHeight(){ return this.clientHeight; }
    get scrollWidth(){ return this.clientWidth; } get scrollHeight(){ return this.clientHeight; }
    get offsetLeft(){ return 0; } get offsetTop(){ return 0; } get offsetParent(){ return this.parentElement; }
    getBoundingClientRect(){ return rect(this.clientWidth,this.clientHeight); }
    getClientRects(){ return [this.getBoundingClientRect()]; }
    focus(){ DOC.activeElement=this; }
    blur(){ if(DOC.activeElement===this) DOC.activeElement=DOC.body; }
    click(){ this.dispatchEvent(new MouseEvent('click',{ bubbles:true, cancelable:true, detail:1 })); }
    scrollIntoView(){} scrollTo(){} scrollBy(){}
    animate(){ return { finished:Promise.resolve(), cancel(){}, finish(){}, play(){}, pause(){}, reverse(){}, onfinish:null, addEventListener(){} }; }
    requestPointerLock(){} requestFullscreen(){ return Promise.resolve(); }
    setPointerCapture(){} releasePointerCapture(){} hasPointerCapture(){ return false; }
    getBBox(){ return { x:0, y:0, width:0, height:0 }; }
    getTotalLength(){ return 0; } getPointAtLength(){ return { x:0, y:0 }; }
  }
  // the attributes that are properties too
  const reflect=(proto,props,bool)=>props.forEach(([p,a])=>Object.defineProperty(proto,p,{ configurable:true, enumerable:true,
    get(){ return bool ? this.hasAttribute(a) : (this.getAttribute(a)||''); },
    set(v){ if(bool) this.toggleAttribute(a,!!v); else setAttr(this,a,v); } }));
  class HTMLElement extends Element{
    get innerText(){ return this.textContent; } set innerText(v){ this.textContent=v; }
    get title(){ return this.getAttribute('title')||''; } set title(v){ setAttr(this,'title',v); }
    get type(){ const t=this.getAttribute('type'); return (t||(this.localName==='input'?'text':this.localName==='button'?'submit':this.localName==='select'?'select-one':'')).toLowerCase(); }
    set type(v){ setAttr(this,'type',v); }
    get tabIndex(){ const v=this.getAttribute('tabindex'); return v===null?-1:+v; } set tabIndex(v){ setAttr(this,'tabindex',v); }
    // a form field's value and check, and a list's choice
    get value(){
      const t=this.localName;
      if(t==='select'){ const o=this.options[this.selectedIndex]; return o ? o.value : ''; }
      if(t==='option'){ const v=this.getAttribute('value'); return v!==null ? v : this.textContent.trim(); }
      if(VALUES.has(this)) return VALUES.get(this);
      if(t==='textarea') return this.textContent;
      const v=this.getAttribute('value'); return v!==null ? v : (this.type==='checkbox'||this.type==='radio' ? 'on' : '');
    }
    set value(v){
      const t=this.localName; v=v==null?'':String(v);
      if(t==='select'){ SELECTED.set(this,this.options.findIndex(o=>o.value===v)); return; }
      if(t==='option'){ setAttr(this,'value',v); return; }
      VALUES.set(this,v);
    }
    get valueAsNumber(){ const n=parseFloat(this.value); return isNaN(n)?NaN:n; } set valueAsNumber(n){ this.value=String(n); }
    get checked(){ return CHECKED.has(this) ? CHECKED.get(this) : this.hasAttribute('checked'); }
    set checked(v){ CHECKED.set(this,!!v); }
    get defaultChecked(){ return this.hasAttribute('checked'); }
    get options(){ return this.localName==='select' ? query(this,'option',false) : undefined; }
    get selectedIndex(){
      if(this.localName!=='select') return undefined;
      const os=this.options; if(SELECTED.has(this)){ const i=SELECTED.get(this); return i<os.length ? i : -1; }
      const i=os.findIndex(o=>o.hasAttribute('selected')); return i>=0 ? i : os.length ? 0 : -1;
    }
    set selectedIndex(i){ SELECTED.set(this,+i); }
    get selectedOptions(){ const o=this.options&&this.options[this.selectedIndex]; return o ? [o] : []; }
    get selected(){ const s=this.parentElement && this.parentElement.closest('select'); return s ? s.options[s.selectedIndex]===this : this.hasAttribute('selected'); }
    set selected(v){ const s=this.parentElement && this.parentElement.closest('select'); if(s && v) SELECTED.set(s,s.options.indexOf(this)); }
    get text(){ return this.textContent; } set text(v){ this.textContent=v; }
    add(o){ this.appendChild(o); }
    select(){} setSelectionRange(){} setCustomValidity(){} checkValidity(){ return true; } reportValidity(){ return true; }
    get labels(){ return []; }
    get form(){ return this.closest('form'); }
  }
  reflect(HTMLElement.prototype,[['hidden','hidden'],['disabled','disabled'],['readOnly','readonly'],['multiple','multiple'],['autofocus','autofocus'],['open','open'],['draggable','draggable']],true);
  reflect(HTMLElement.prototype,[['name','name'],['lang','lang'],['dir','dir'],['htmlFor','for'],['href','href'],['src','src'],['alt','alt'],['min','min'],['max','max'],['step','step'],['rel','rel'],['target','target'],['role','role'],['accessKey','accesskey'],['download','download']]);
  class HTMLInputElement extends HTMLElement{ get placeholder(){ return this.getAttribute('placeholder')||''; } set placeholder(v){ setAttr(this,'placeholder',v); } }
  class HTMLTextAreaElement extends HTMLElement{ get placeholder(){ return this.getAttribute('placeholder')||''; } set placeholder(v){ setAttr(this,'placeholder',v); } }
  class HTMLSelectElement extends HTMLElement{}
  class HTMLOptionElement extends HTMLElement{}
  class HTMLButtonElement extends HTMLElement{}
  class HTMLDivElement extends HTMLElement{}
  class HTMLSpanElement extends HTMLElement{}
  class HTMLLabelElement extends HTMLElement{}
  class HTMLScriptElement extends HTMLElement{}       // (a script added later never loads: three.js for the 3D view, not here)
  class HTMLDialogElement extends HTMLElement{ show(){ this.toggleAttribute('open',true); } showModal(){ this.toggleAttribute('open',true); } close(){ this.toggleAttribute('open',false); } }
  class HTMLImageElement extends HTMLElement{       // never loads (only the figure lab makes one)
    get complete(){ return !this.getAttribute('src'); } get naturalWidth(){ return 0; } get naturalHeight(){ return 0; }
    get width(){ return +(this.getAttribute('width')||0); } set width(v){ setAttr(this,'width',Math.floor(+v||0)); }
    get height(){ return +(this.getAttribute('height')||0); } set height(v){ setAttr(this,'height',Math.floor(+v||0)); }
    decode(){ return new Promise(()=>{}); }
  }
  class HTMLCanvasElement extends HTMLElement{
    get width(){ const v=this.getAttribute('width'); return v===null ? 300 : Math.floor(+v||0); } set width(v){ setAttr(this,'width',Math.max(0,Math.floor(+v||0))); }
    get height(){ const v=this.getAttribute('height'); return v===null ? 150 : Math.floor(+v||0); } set height(v){ setAttr(this,'height',Math.max(0,Math.floor(+v||0))); }
    get clientWidth(){ const w=parseFloat(this.style.width); return isNaN(w) ? this.width : w; }
    get clientHeight(){ const h=parseFloat(this.style.height); return isNaN(h) ? this.height : h; }
    getContext(kind){ if(kind!=='2d') return null; let c=CONTEXTS.get(this); if(!c) CONTEXTS.set(this,c=new CanvasRenderingContext2D(this)); return c; }       // (no WebGL)
    toDataURL(){ return 'data:image/png;base64,'; }
    toBlob(cb){ setTimeout(()=>cb(null),0); }
    captureStream(){ return null; }
  }
  class SVGElement extends Element{}
  const CLASSES={ input:HTMLInputElement, textarea:HTMLTextAreaElement, select:HTMLSelectElement, option:HTMLOptionElement, button:HTMLButtonElement,
    div:HTMLDivElement, span:HTMLSpanElement, label:HTMLLabelElement, script:HTMLScriptElement, dialog:HTMLDialogElement, img:HTMLImageElement, canvas:HTMLCanvasElement };
  function makeElement(tag,ns){ tag=String(tag); if(ns && ns!==HTML_NS) return new SVGElement(tag,ns); const C=CLASSES[tag.toLowerCase()]||HTMLElement; return new C(tag,HTML_NS); }

  // ---- HTML in and out ----
  const ENT={ amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:'\u00a0', times:'×', middot:'·', hellip:'…', mdash:'—', ndash:'–', rarr:'→', larr:'←', uarr:'↑', darr:'↓', copy:'©', deg:'°', plusmn:'±', bull:'•', laquo:'«', raquo:'»', thinsp:'\u2009', ensp:'\u2002', emsp:'\u2003', minus:'−', frac12:'½', check:'✓' };
  const decode=s=>s.indexOf('&')<0 ? s : s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi,(m,e)=>e[0]==='#' ? String.fromCodePoint(e[1]==='x'||e[1]==='X' ? parseInt(e.slice(2),16) : +e.slice(1)) : ENT[e]!==undefined ? ENT[e] : m);
  const escText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\u00a0/g,'&nbsp;');
  const escAttr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/\u00a0/g,'&nbsp;');
  function serialize(n){
    if(n.nodeType===3){ const p=n.parentNode&&n.parentNode.localName; return p==='script'||p==='style' ? n.data : escText(n.data); }
    if(n.nodeType===8) return '<!--'+n.data+'-->';
    if(n.nodeType===11) return n.childNodes.map(serialize).join('');
    const st=STYLES.get(n), attrs=new Map(attrsOf(n)); if(st && st.length) attrs.set('style',st.cssText);
    const open='<'+n.localName+[...attrs].map(([k,v])=>' '+k+'="'+escAttr(v)+'"').join('')+'>';
    return VOID.has(n.localName) ? open : open+n.childNodes.map(serialize).join('')+'</'+n.localName+'>';
  }
  const TOKEN=/<!--([\s\S]*?)-->|<![^>]*>|<\/\s*([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+|<)/g;
  const ATTR=/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  function parseInto(parent,html){
    const stack=[parent]; let m;
    const re=new RegExp(TOKEN.source,'g');
    while((m=re.exec(html))){
      const top=stack[stack.length-1];
      if(m[1]!==undefined){ top.appendChild(new Comment(m[1])); continue; }
      if(m[2]){ const t=m[2].toLowerCase(); for(let i=stack.length-1;i>0;i--) if(stack[i].localName===t){ stack.length=i; break; } continue; }
      if(m[3]){
        const t=m[3].toLowerCase(), svg=t==='svg' || top.namespaceURI===SVG_NS && t!=='foreignobject';
        const el=makeElement(svg?m[3]:t, svg?SVG_NS:null); let a; const ar=new RegExp(ATTR.source,'g');
        const attrText=m[4]||''; while((a=ar.exec(attrText))){ if(a[1]==='/') continue; setAttr(el,a[1],decode(a[2]!==undefined?a[2]:a[3]!==undefined?a[3]:a[4]!==undefined?a[4]:'')); }
        top.appendChild(el);
        if(RAW.has(t)){ const end=html.toLowerCase().indexOf('</'+t,re.lastIndex), text=html.slice(re.lastIndex,end<0?html.length:end);
          if(text) el.appendChild(new Text(t==='script'||t==='style' ? text : decode(text)));
          re.lastIndex=end<0 ? html.length : html.indexOf('>',end)+1; continue; }
        if(!VOID.has(t) && !/\/\s*$/.test(attrText)) stack.push(el);
        continue;
      }
      if(m[5]!==undefined) top.appendChild(new Text(decode(m[5])));
    }
  }

  // ---- selectors: tag, #id, .class, [attr], [attr="v"] (=, ~=, ^=, $=, *=, |=), :checked, :disabled, :not(...), descendant, child, siblings ----
  const SELECTORS=new Map();
  function splitTop(s,ch){ const out=[]; let depth=0, q=null, cur=''; for(const c of s){ if(q){ if(c===q) q=null; } else if(c==='"'||c==="'") q=c; else if(c==='['||c==='(') depth++; else if(c===']'||c===')') depth--; else if(c===ch && depth===0){ out.push(cur); cur=''; continue; } cur+=c; } out.push(cur); return out; }
  function parseCompound(s){
    const c={ tag:null, id:null, classes:[], attrs:[], pseudos:[] }; let m;
    const re=/^(\*|[a-zA-Z][\w-]*)|#([\w-]+)|\.([\w-]+)|\[\s*([\w:-]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]+)))?\s*\]|:([\w-]+)(?:\(((?:[^()]|\([^()]*\))*)\))?/g;
    let pos=0;
    while(pos<s.length && (m=re.exec(s))){
      if(m.index!==pos) throw new Error('headless: selector not understood: '+s);
      pos=re.lastIndex;
      if(m[1]) c.tag=m[1].toLowerCase(); else if(m[2]) c.id=m[2]; else if(m[3]) c.classes.push(m[3]);
      else if(m[4]) c.attrs.push({ name:m[4].toLowerCase(), op:m[5]||null, val:m[6]!==undefined?m[6]:m[7]!==undefined?m[7]:m[8] });
      else if(m[9]) c.pseudos.push({ name:m[9], arg:m[10] });
    }
    if(pos!==s.length) throw new Error('headless: selector not understood: '+s);
    return c;
  }
  function parseSelector(sel){
    let p=SELECTORS.get(sel); if(p) return p;
    p=splitTop(sel,',').map(part=>{
      const toks=part.trim().replace(/\s*([>+~])\s*/g,' $1 ').split(/\s+/).filter(Boolean), compounds=[], combs=[];
      for(let i=0;i<toks.length;i++){ if(/^[>+~]$/.test(toks[i])){ combs[compounds.length-1]=toks[i]; continue; } if(compounds.length>combs.length) combs.push(' '); compounds.push(parseCompound(toks[i])); }
      return { compounds, combs };
    });
    SELECTORS.set(sel,p); return p;
  }
  function matchCompound(el,c){
    if(el.nodeType!==1) return false;
    if(c.tag && c.tag!=='*' && el.localName!==c.tag) return false;
    if(c.id!==null && el.getAttribute('id')!==c.id) return false;
    if(c.classes.length){ const cl=(el.getAttribute('class')||'').split(/\s+/); for(const k of c.classes) if(!cl.includes(k)) return false; }
    for(const a of c.attrs){
      const v=el.getAttribute(a.name); if(v===null) return false;
      if(a.op==='=' && v!==a.val || a.op==='~=' && !v.split(/\s+/).includes(a.val) || a.op==='^=' && !v.startsWith(a.val) || a.op==='$=' && !v.endsWith(a.val)
        || a.op==='*=' && !v.includes(a.val) || a.op==='|=' && v!==a.val && !v.startsWith(a.val+'-')) return false;
    }
    for(const p of c.pseudos){
      if(p.name==='checked'){ if(!el.checked) return false; }
      else if(p.name==='disabled'){ if(!el.disabled) return false; }
      else if(p.name==='enabled'){ if(el.disabled) return false; }
      else if(p.name==='not'){ if(matches(el,p.arg)) return false; }
      else if(p.name==='first-child'){ if(!el.parentNode || el.parentNode.children[0]!==el) return false; }
      else if(p.name==='last-child'){ if(!el.parentNode || el.parentNode.lastElementChild!==el) return false; }
      else if(p.name==='scope'){ /* (a query's own root: taken as any element) */ }
      else throw new Error('headless: selector :'+p.name+' is not known here');
    }
    return true;
  }
  function matchFrom(el,s,i){       // el matches s.compounds[i]: do the ones left of it match too?
    if(i===0) return true;
    const comb=s.combs[i-1], c=s.compounds[i-1];
    if(comb==='>'){ const p=el.parentNode; return !!p && matchCompound(p,c) && matchFrom(p,s,i-1); }
    if(comb==='+'){ const q=el.previousElementSibling; return !!q && matchCompound(q,c) && matchFrom(q,s,i-1); }
    if(comb==='~'){ for(let q=el.previousElementSibling;q;q=q.previousElementSibling) if(matchCompound(q,c) && matchFrom(q,s,i-1)) return true; return false; }
    for(let p=el.parentNode;p&&p.nodeType===1;p=p.parentNode) if(matchCompound(p,c) && matchFrom(p,s,i-1)) return true;
    return false;
  }
  function matches(el,sel){ for(const s of parseSelector(String(sel))){ const n=s.compounds.length-1; if(matchCompound(el,s.compounds[n]) && matchFrom(el,s,n)) return true; } return false; }
  function query(root,sel,first){
    const list=parseSelector(String(sel)), out=[];
    // a lone #id: straight from the index
    if(list.length===1 && list[0].compounds.length===1){ const c=list[0].compounds[0];
      if(c.id && !c.tag && !c.classes.length && !c.attrs.length && !c.pseudos.length){ const hit=idHits(root,c.id); return first ? hit[0]||null : hit; } }
    const walk=n=>{ for(const c of n.childNodes){ if(c.nodeType!==1) continue; if(matches(c,sel)){ out.push(c); if(first) return true; } if(walk(c)) return true; } return false; };
    walk(root);
    return first ? out[0]||null : out;
  }
  // the elements under root with this id, in the document's order (an element keeps its place in the index when its id changes: checked here)
  function idHits(root,id){ const hit=(IDS.get(id)||[]).filter(e=>e!==root && e.getAttribute('id')===id && root.contains(e)); if(hit.length>1) hit.sort(docOrder); return hit; }
  function byId(root,id){ return idHits(root,id)[0]||null; }
  function docOrder(a,b){       // which of two elements comes first in the document
    if(a===b) return 0;
    const pa=[], pb=[]; for(let n=a;n;n=n.parentNode) pa.unshift(n); for(let n=b;n;n=n.parentNode) pb.unshift(n);
    let i=0; while(i<pa.length && i<pb.length && pa[i]===pb[i]) i++;
    if(i===pa.length) return -1; if(i===pb.length) return 1;
    const p=pa[i-1]; return p ? p.childNodes.indexOf(pa[i])-p.childNodes.indexOf(pb[i]) : 0;
  }

  class Document extends Node{
    constructor(){ super(); this.activeElement=null; this.hidden=false; this.visibilityState='visible'; this.readyState='loading'; this.cookie=''; this.referrer='';
      this.pointerLockElement=null; this.fullscreenElement=null; this.fonts={ ready:Promise.resolve(), check:()=>true, load:()=>Promise.resolve([]), add(){}, forEach(){}, addEventListener(){} }; }
    get nodeType(){ return 9; } get nodeName(){ return '#document'; }
    get documentElement(){ return this.childNodes.find(n=>n.nodeType===1)||null; }
    get head(){ return query(this,'head',true); }
    get body(){ return query(this,'body',true); }
    get title(){ const t=query(this,'title',true); return t ? t.textContent : ''; }
    set title(v){ let t=query(this,'title',true); if(!t){ t=makeElement('title'); if(this.head) this.head.appendChild(t); } t.textContent=v; }
    get defaultView(){ return G; }
    get location(){ return G.location; }
    get URL(){ return G.location.href; }
    createElement(tag){ return makeElement(String(tag).toLowerCase()); }
    createElementNS(ns,tag){ return makeElement(tag,ns); }
    createTextNode(t){ return new Text(t); }
    createComment(t){ return new Comment(t); }
    createDocumentFragment(){ return new DocumentFragment(); }
    createEvent(){ return new Event(''); }
    createTreeWalker(root,what){
      what=what===undefined ? 0xFFFFFFFF : what; const list=[];
      const walk=n=>{ for(const c of n.childNodes){ if(c.nodeType===3 && what&4 || c.nodeType===1 && what&1 || c.nodeType===8 && what&128) list.push(c); walk(c); } };
      walk(root); let i=-1;
      return { root, get currentNode(){ return i<0 ? root : list[Math.min(i,list.length-1)]; }, nextNode(){ if(i<list.length) i++; return list[i]||null; } };
    }
    getElementById(id){ return byId(this,String(id)); }
    hasFocus(){ return true; }
    elementFromPoint(){ return null; } elementsFromPoint(){ return []; }
    exitPointerLock(){} exitFullscreen(){ return Promise.resolve(); }
    execCommand(){ return false; } getSelection(){ return null; }
  }
  const DOC=new Document();
  DOC.appendChild(makeElement('html'));
  parseInto(DOC.documentElement,cfg.body);
  if(!DOC.head) DOC.documentElement.insertBefore(makeElement('head'),DOC.documentElement.firstChild);
  if(!DOC.body) DOC.documentElement.appendChild(makeElement('body'));
  DOC.activeElement=DOC.body;
  G.document=DOC;

  // ---- the canvas: takes every call, draws nothing ----
  class CanvasGradient{ addColorStop(){} }
  class CanvasPattern{ setTransform(){} }
  class TextMetrics{ constructor(w,size){ this.width=w; this.actualBoundingBoxLeft=0; this.actualBoundingBoxRight=w; this.actualBoundingBoxAscent=size*0.75; this.actualBoundingBoxDescent=size*0.25; this.fontBoundingBoxAscent=size*0.9; this.fontBoundingBoxDescent=size*0.3; } }
  class ImageData{ constructor(a,b,c){ if(typeof a==='number'){ this.width=Math.max(1,a|0); this.height=Math.max(1,b|0); this.data=new Uint8ClampedArray(this.width*this.height*4); } else { this.data=a; this.width=b; this.height=c||Math.floor(a.length/4/b); } this.colorSpace='srgb'; } }
  class DOMMatrix{
    constructor(m){ m=Array.isArray(m)?m:[1,0,0,1,0,0]; [this.a,this.b,this.c,this.d,this.e,this.f]=m; }
    get is2D(){ return true; } get isIdentity(){ return this.a===1&&this.b===0&&this.c===0&&this.d===1&&this.e===0&&this.f===0; }
    multiply(o){ const { a,b,c,d,e,f }=this; return new DOMMatrix([a*o.a+c*o.b, b*o.a+d*o.b, a*o.c+c*o.d, b*o.c+d*o.d, a*o.e+c*o.f+e, b*o.e+d*o.f+f]); }
    inverse(){ const { a,b,c,d,e,f }=this, det=a*d-b*c||1; return new DOMMatrix([d/det, -b/det, -c/det, a/det, (c*f-d*e)/det, (b*e-a*f)/det]); }
    translate(x=0,y=0){ return this.multiply(new DOMMatrix([1,0,0,1,x,y])); }
    scale(x=1,y=x){ return this.multiply(new DOMMatrix([x,0,0,y,0,0])); }
    transformPoint(p){ p=p||{}; const x=p.x||0, y=p.y||0; return { x:this.a*x+this.c*y+this.e, y:this.b*x+this.d*y+this.f, z:0, w:1 }; }
  }
  const STATE_KEYS=['fillStyle','strokeStyle','globalAlpha','lineWidth','lineCap','lineJoin','miterLimit','lineDashOffset','font','textAlign','textBaseline','direction',
    'globalCompositeOperation','imageSmoothingEnabled','imageSmoothingQuality','shadowBlur','shadowColor','shadowOffsetX','shadowOffsetY','filter','letterSpacing'];
  class CanvasRenderingContext2D{
    constructor(canvas){ this.canvas=canvas; this.fillStyle='#000000'; this.strokeStyle='#000000'; this.globalAlpha=1; this.lineWidth=1; this.lineCap='butt'; this.lineJoin='miter';
      this.miterLimit=10; this.lineDashOffset=0; this.font='10px sans-serif'; this.textAlign='start'; this.textBaseline='alphabetic'; this.direction='ltr';
      this.globalCompositeOperation='source-over'; this.imageSmoothingEnabled=true; this.imageSmoothingQuality='low'; this.shadowBlur=0; this.shadowColor='rgba(0, 0, 0, 0)';
      this.shadowOffsetX=0; this.shadowOffsetY=0; this.filter='none'; this.letterSpacing='0px'; this._saved=[]; this._m=[1,0,0,1,0,0]; this._dash=[]; }
    save(){ const s={}; for(const k of STATE_KEYS) s[k]=this[k]; s._m=this._m.slice(); s._dash=this._dash; this._saved.push(s); }
    restore(){ const s=this._saved.pop(); if(s) Object.assign(this,s); }
    reset(){ this._saved=[]; this._m=[1,0,0,1,0,0]; }
    measureText(t){ const size=parseFloat((/(\d+(?:\.\d+)?)px/.exec(this.font)||[0,10])[1]); return new TextMetrics(String(t).length*size*0.55,size); }
    getImageData(x,y,w,h){ return new ImageData(Math.abs(w|0)||1,Math.abs(h|0)||1); }
    createImageData(w,h){ return typeof w==='object' ? new ImageData(w.width,w.height) : new ImageData(Math.abs(w|0)||1,Math.abs(h|0)||1); }
    createLinearGradient(){ return new CanvasGradient(); } createRadialGradient(){ return new CanvasGradient(); } createConicGradient(){ return new CanvasGradient(); }
    createPattern(){ return new CanvasPattern(); }
    getTransform(){ return new DOMMatrix(this._m.slice()); }
    setTransform(a,b,c,d,e,f){ this._m=typeof a==='object'&&a ? [a.a,a.b,a.c,a.d,a.e,a.f] : a===undefined ? [1,0,0,1,0,0] : [a,b,c,d,e,f]; }
    resetTransform(){ this._m=[1,0,0,1,0,0]; }
    transform(a,b,c,d,e,f){ this._m=new DOMMatrix(this._m).multiply(new DOMMatrix([a,b,c,d,e,f])); this._m=[this._m.a,this._m.b,this._m.c,this._m.d,this._m.e,this._m.f]; }
    translate(x,y){ this.transform(1,0,0,1,x,y); }
    scale(x,y){ this.transform(x,0,0,y,0,0); }
    rotate(r){ const c=Math.cos(r), s=Math.sin(r); this.transform(c,s,-s,c,0,0); }
    getLineDash(){ return this._dash.slice(); } setLineDash(d){ this._dash=Array.isArray(d)?d.slice():[]; }
    isPointInPath(){ return false; } isPointInStroke(){ return false; }
    getContextAttributes(){ return { alpha:true, desynchronized:false, colorSpace:'srgb', willReadFrequently:false }; }
  }
  for(const f of ['beginPath','closePath','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','arc','arcTo','ellipse','rect','roundRect','fill','stroke','clip',
    'fillRect','strokeRect','clearRect','fillText','strokeText','drawImage','putImageData','drawFocusIfNeeded']) CanvasRenderingContext2D.prototype[f]=function(){};
  class Path2D{ constructor(){ } addPath(){} }
  for(const f of ['moveTo','lineTo','bezierCurveTo','quadraticCurveTo','arc','arcTo','ellipse','rect','roundRect','closePath']) Path2D.prototype[f]=function(){};

  // ---- storage: in memory, as a fresh browser's ----
  class Storage{
    getItem(k){ k=String(k); return Object.prototype.hasOwnProperty.call(this,k) ? this[k] : null; }
    setItem(k,v){ this[String(k)]=String(v); }
    removeItem(k){ delete this[String(k)]; }
    clear(){ for(const k of Object.keys(this)) delete this[k]; }
    key(i){ const k=Object.keys(this)[i]; return k===undefined ? null : k; }
    get length(){ return Object.keys(this).length; }
  }
  const local=new Storage(); for(const k in cfg.storage) local.setItem(k,cfg.storage[k]);

  // ---- the window ----
  const q=cfg.href.indexOf('?');
  Object.assign(G,{
    EventTarget, Event, CustomEvent, UIEvent, FocusEvent, InputEvent, MouseEvent, PointerEvent, WheelEvent, KeyboardEvent, TouchEvent,
    Node, CharacterData, Text, Comment, DocumentFragment, Element, HTMLElement, HTMLInputElement, HTMLTextAreaElement, HTMLSelectElement, HTMLOptionElement,
    HTMLButtonElement, HTMLDivElement, HTMLSpanElement, HTMLLabelElement, HTMLScriptElement, HTMLDialogElement, HTMLImageElement, HTMLCanvasElement, SVGElement,
    Document, DOMTokenList, CSSStyleDeclaration, CanvasRenderingContext2D, CanvasGradient, CanvasPattern, TextMetrics, ImageData, DOMMatrix, Path2D, Storage,
    NodeFilter:{ SHOW_ALL:0xFFFFFFFF, SHOW_ELEMENT:1, SHOW_TEXT:4, SHOW_COMMENT:128, FILTER_ACCEPT:1, FILTER_REJECT:2, FILTER_SKIP:3 },
    localStorage:local, sessionStorage:new Storage(),
    location:{ href:cfg.href, search:q>=0 ? cfg.href.slice(q) : '', hash:'', pathname:cfg.href.replace(/^file:\/\//,'').replace(/\?.*$/,''), protocol:'file:', host:'', hostname:'', port:'', origin:'null',
      reload(){ /* (the language switch reloads the page: not here) */ }, assign(){}, replace(){}, toString(){ return this.href; } },
    history:{ length:1, state:null, pushState(){}, replaceState(){}, back(){}, forward(){}, go(){} },
    navigator:{ userAgent:'Mozilla/5.0 (X11; Linux x86_64) headless (Node)', language:'en-US', languages:['en-US','en'], platform:'Linux x86_64', vendor:'', onLine:true, cookieEnabled:true,
      hardwareConcurrency:4, maxTouchPoints:0, webdriver:true, clipboard:{ writeText:()=>Promise.resolve(), readText:()=>Promise.resolve('') }, getGamepads:()=>[], vibrate:()=>false },
    screen:{ width:VIEW.w, height:VIEW.h, availWidth:VIEW.w, availHeight:VIEW.h, colorDepth:24, pixelDepth:24, orientation:{ type:'landscape-primary', angle:0, addEventListener(){} } },
    innerWidth:VIEW.w, innerHeight:VIEW.h, outerWidth:VIEW.w, outerHeight:VIEW.h, devicePixelRatio:1, scrollX:0, scrollY:0, pageXOffset:0, pageYOffset:0, isSecureContext:false, origin:'null', name:'',
    getComputedStyle:el=>{ const s=newStyle(); if(el && STYLES.get(el)) Object.assign(s,STYLES.get(el)); if(!s.display) s.display=el&&el.hidden?'none':'block'; return s; },
    matchMedia:media=>({ matches:false, media, onchange:null, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){} }),
    alert(){}, confirm(){ return false; }, prompt(){ return null; },       // (Playwright dismisses dialogs: confirm says no, prompt gives nothing)
    focus(){}, blur(){}, scrollTo(){}, scrollBy(){}, open(){ return null; }, close(){}, print(){}, postMessage(){}, getSelection(){ return null; },
    MutationObserver:class{ observe(){} disconnect(){} takeRecords(){ return []; } },
    Image:function Image(w,h){ const i=makeElement('img'); if(w!==undefined) i.width=w; if(h!==undefined) i.height=h; return i; },
    Option:function Option(text,value,defSel,sel){ const o=makeElement('option'); if(text!==undefined) o.textContent=text; if(value!==undefined) setAttr(o,'value',value); if(defSel) setAttr(o,'selected',''); if(sel) o.selected=true; return o; },
    queueMicrotask:f=>{ Promise.resolve().then(f); },
    structuredClone:v=>v===undefined ? undefined : JSON.parse(JSON.stringify(v)),
  });
  // window's own events (EventTarget's methods on the global object)
  for(const k of ['addEventListener','removeEventListener','dispatchEvent']) G[k]=EventTarget.prototype[k].bind(G);

  // ---- driving the page from Node (Playwright's click, fill, keyboard.press) ----
  const find=sel=>{ const el=DOC.querySelector(sel); if(!el) throw new Error('headless: no element matches '+sel); return el; };
  H.click=sel=>{ const el=find(sel), init={ bubbles:true, cancelable:true, composed:true, button:0, buttons:1, detail:1, view:G };
    if(el.disabled) throw new Error('headless: '+sel+' is disabled');
    el.dispatchEvent(new PointerEvent('pointerdown',init)); el.dispatchEvent(new MouseEvent('mousedown',init));
    if(/^(input|textarea|select|button)$/.test(el.localName)) DOC.activeElement=el;
    el.dispatchEvent(new PointerEvent('pointerup',Object.assign({},init,{ buttons:0 }))); el.dispatchEvent(new MouseEvent('mouseup',Object.assign({},init,{ buttons:0 })));
    el.dispatchEvent(new MouseEvent('click',Object.assign({},init,{ buttons:0 })));
    if(el.localName==='input' && (el.type==='checkbox'||el.type==='radio')){ el.checked=el.type==='radio' ? true : !el.checked; el.dispatchEvent(new Event('input',{ bubbles:true })); el.dispatchEvent(new Event('change',{ bubbles:true })); }
  };
  H.fill=(sel,text)=>{ const el=find(sel); DOC.activeElement=el; el.value=text; el.dispatchEvent(new InputEvent('input',{ bubbles:true, data:String(text) })); el.dispatchEvent(new Event('change',{ bubbles:true })); };
  H.press=key=>{ const el=DOC.activeElement||DOC.body, k=String(key), init={ bubbles:true, cancelable:true, key:k, code:k.length===1?(/\d/.test(k)?'Digit'+k:'Key'+k.toUpperCase()):k };
    el.dispatchEvent(new KeyboardEvent('keydown',init)); el.dispatchEvent(new KeyboardEvent('keyup',init)); };
  H.loaded=()=>{ DOC.readyState='interactive'; DOC.dispatchEvent(new Event('DOMContentLoaded',{ bubbles:true })); DOC.readyState='complete'; G.dispatchEvent(new Event('load')); };
}

// ---------- the page's scripts, in the order of index.html ----------
const compiled=new Map();       // file -> { mtime, script }: a script is compiled once for all the pages a tool opens
function readPage(){
  const html=fs.readFileSync(path.join(GAME,'index.html'),'utf8');
  const scripts=[];
  for(const m of html.matchAll(/<script(?:\s+src="([^"?]+)(?:\?v=[0-9a-f]*)?")?\s*>([\s\S]*?)<\/script>/g)){       // (a file's address without its version stamp, see tools/stamp.js)
    if(m[1]){
      const file=path.join(GAME,m[1]), mtime=fs.statSync(file).mtimeMs, have=compiled.get(file);
      if(have && have.mtime===mtime){ scripts.push(have.script); continue; }
      const script=new vm.Script(fs.readFileSync(file,'utf8'),{ filename:file });
      compiled.set(file,{ mtime, script }); scripts.push(script);
    } else if(m[2].trim()) scripts.push(new vm.Script(m[2],{ filename:path.join(GAME,'index.html')+' (inline)' }));
  }
  // the page's body, without the scripts (they are run above, not parsed as text)
  const body=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/^[\s\S]*?<html[^>]*>/i,'').replace(/<\/html>[\s\S]*$/i,'');
  return { body, scripts };
}

// a page on the main menu, as tests/lib.js opens one in Chromium: the game loaded, 800 ms passed, the menu's seed field set to SEED
async function open(opts={}){
  const t0=Date.now(), { body, scripts }=readPage(), errs=[], listeners={ console:[], pageerror:[] };
  const ctx=vm.createContext(vm.constants && vm.constants.DONT_CONTEXTIFY!==undefined ? vm.constants.DONT_CONTEXTIFY : {});       // (an ordinary global object: the game's
  // names are found as fast as in the browser; a contextified one asks Node for each and runs about ten times slower)
  const cfg={ body, href:'file://'+path.join(GAME,'index.html')+'?dev', viewport:opts.viewport||VIEWPORT, storage:Object.assign({ 'dungeon-lord-3d':'0' },opts.storage||{}) };
  new vm.Script('('+pagePrelude.toString()+')('+JSON.stringify(cfg)+')',{ filename:__filename+' (the page)' }).runInContext(ctx);
  const H=ctx.__headless;
  H.report=(text,stack)=>{ errs.push(text); if(process.env.HEADLESS_STACK && stack) console.error(stack); for(const f of listeners.pageerror) f({ message:text }); };
  H.out=(kind,text)=>{ if(LOG) console.log('  [page '+kind+'] '+text); for(const f of listeners.console) f({ type:()=>kind==='warn'?'warning':kind, text:()=>text }); };
  if(opts.seedRandom!==undefined) new vm.Script('('+((seed)=>{ let a=seed>>>0; Math.random=()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^t>>>15,1|t); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }).toString()+')('+JSON.stringify(opts.seedRandom)+')').runInContext(ctx);
  for(const s of scripts){ try{ s.runInContext(ctx); }catch(e){ H.report('page: '+(e&&e.message), e&&e.stack); } }       // (as the browser: a script that fails does not stop the next)
  await flush();
  H.loaded(); await flush();
  const page=makePage(ctx,H);
  await page.waitForTimeout(800);
  await page.evaluate(s=>{ const el=document.getElementById('seedInput'); if(el) el.value=s; }, SEED);
  if(process.env.HEADLESS_TIME) console.log('  headless page ready in '+(Date.now()-t0)+' ms');
  const browser={ close:async()=>{}, newPage:()=>{ throw new Error('headless: one page per open()'); } };
  page.on=(type,fn)=>{ if(listeners[type]) listeners[type].push(fn); };
  return { browser, page, errs, game:ctx };
}
const flush=()=>new Promise(r=>setImmediate(r));       // the promise jobs the page has queued (the game's init awaits its storage)

function makePage(ctx,H){
  const toNode=v=>v===undefined ? undefined : JSON.parse(JSON.stringify(v));       // (as Playwright: the result passes as plain data)
  const rethrow=e=>{ const err=new Error('page.evaluate: '+(e&&e.name?e.name+': ':'')+(e&&e.message!==undefined?e.message:String(e))); if(e&&e.stack) err.stack=err.message+'\n'+String(e.stack).split('\n').slice(1).join('\n'); throw err; };
  // a promise of the page settles as its timers run: the clock jumps to the next one (or a frame is drawn) until it has (at most an hour of game time)
  async function settle(p){
    let done=false, val, err; p.then(v=>{ done=true; val=v; },e=>{ done=true; err=e; });
    const until=H.now()+3600e3;
    while(!done){
      await flush(); if(done) break;
      if(H.now()>until) throw new Error('page.evaluate: the promise did not settle within an hour of the page\'s time');
      if(!H.runNext(until) && !H.runFrames()) throw new Error('page.evaluate: the promise never settles (no timer, no frame is waiting)');
    }
    if(err!==undefined) rethrow(err);
    return val;
  }
  return {
    async evaluate(fn,arg){
      let r;
      try{
        if(typeof fn==='function'){
          const f=new vm.Script('('+fn.toString()+')',{ filename:'page.evaluate' }).runInContext(ctx);
          r=arg===undefined ? f() : f(ctx.JSON.parse(JSON.stringify(arg)));
        } else r=new vm.Script(String(fn),{ filename:'page.evaluate' }).runInContext(ctx);
      }catch(e){ rethrow(e); }
      if(r && typeof r.then==='function') r=await settle(r);
      return toNode(r);
    },
    // the clock moves on by ms: the timers that come due run in their order (the game's tick loop among them), the promise jobs between them
    async waitForTimeout(ms){ const end=H.now()+Math.max(0,+ms||0); while(H.runNext(end)) await flush(); H.setNow(end); await flush(); },
    async click(sel){ H.click(sel); await flush(); },
    async fill(sel,text){ H.fill(sel,text); await flush(); },
    keyboard:{ async press(key){ H.press(key); await flush(); } },
    async screenshot(){ throw new Error('headless: nothing is drawn here (BROWSER=1 runs the tool in Chromium)'); },
    async waitForFunction(fn,arg,o){ const until=H.now()+((o&&o.timeout)||30000); for(;;){ if(await this.evaluate(fn,arg)) return true; if(H.now()>=until) throw new Error('page.waitForFunction: timeout'); await this.waitForTimeout(50); } },
  };
}

// many plays at once (tools/tune.js, tools/golden.js): job(arg) for each arg, each in a worker thread of its own with its own page, as many at a time
// as the machine has cores (JOBS=n: n), the results in the order of the args. job is the function `name` exported by the module `file`, the tool's
// own file: so a tool starts its work only when it is run itself (require.main===module), not when a worker loads it. BROWSER=1: one after
// another, here, in Chromium (tests/lib.js).
async function runJobs(file,name,args,n){
  if(process.env.BROWSER){ const job=require(file)[name], out=[]; for(const a of args) out.push(await job(a)); return out; }
  const { Worker }=require('worker_threads'), os=require('os');
  n=Math.max(1,Math.min(args.length,n||+process.env.JOBS||(os.availableParallelism ? os.availableParallelism() : os.cpus().length)));
  const code="const { parentPort, workerData:w }=require('worker_threads'); Promise.resolve(require(w.file)[w.name](w.arg)).then(r=>parentPort.postMessage(r));";
  const out=new Array(args.length); let next=0;
  const lane=async()=>{
    for(let i=next++;i<args.length;i=next++) out[i]=await new Promise((res,rej)=>{
      let got=false, val; const w=new Worker(code,{ eval:true, workerData:{ file, name, arg:args[i] }, resourceLimits:{ maxYoungGenerationSizeMb:192 } });       // (a larger young heap: fewer collections, some 6 % faster)
      w.on('message',r=>{ got=true; val=r; }); w.on('error',rej);
      w.on('exit',c=>got ? res(val) : rej(new Error('job '+i+' ended without a result (exit code '+c+')')));
    });
  };
  await Promise.all(Array.from({ length:n },lane));
  return out;
}

module.exports={ open, runJobs };

/* Browser-local Hindi InScript core practice layout. Based on XKB Indian Devanagari
   basic/shift key map, not claimed identical to every SSC exam vendor implementation.
   Device keyboard remains available for Remington/other installed variants. */
(function(g){
 const rows=[
 [['Backquote','~','ॊ','ऒ'],['Digit1','1','१','ऍ'],['Digit2','2','२','ॅ'],['Digit3','3','३','#'],['Digit4','4','४','$'],['Digit5','5','५','%'],['Digit6','6','६','^'],['Digit7','7','७','&'],['Digit8','8','८','*'],['Digit9','9','९','('],['Digit0','0','०',')'],['Minus','-','-','ः'],['Equal','=','ृ','ऋ']],
 [['KeyQ','Q','ौ','औ'],['KeyW','W','ै','ऐ'],['KeyE','E','ा','आ'],['KeyR','R','ी','ई'],['KeyT','T','ू','ऊ'],['KeyY','Y','ब','भ'],['KeyU','U','ह','ङ'],['KeyI','I','ग','घ'],['KeyO','O','द','ध'],['KeyP','P','ज','झ'],['BracketLeft','[','ड','ढ'],['BracketRight',']','़','ञ'],['Backslash','\\','ॉ','ऑ']],
 [['KeyA','A','ो','ओ'],['KeyS','S','े','ए'],['KeyD','D','्','अ'],['KeyF','F','ि','इ'],['KeyG','G','ु','उ'],['KeyH','H','प','फ'],['KeyJ','J','र','ऱ'],['KeyK','K','क','ख'],['KeyL','L','त','थ'],['Semicolon',';','च','छ'],['Quote',"'","ट","ठ"]],
 [['KeyZ','Z','ॆ','ऎ'],['KeyX','X','ं','ँ'],['KeyC','C','म','ण'],['KeyV','V','न','ऩ'],['KeyB','B','व','ऴ'],['KeyN','N','ल','ळ'],['KeyM','M','स','श'],['Comma',',',',','ष'],['Period','.','.','।'],['Slash','/','य','य़']]
 ];
 const keys=new Map(rows.flat().map(k=>[k[0],k]));
 function key(code,shift=false,latin=false){if(latin&&/^Digit[0-9]$/.test(code)&&!shift)return code.slice(-1);return keys.get(code)?.[shift?3:2]??null}
 function install(input,opts={}){
 let inserts=0,edits=0,started=false;const layout=opts.layout||'device';
 function handle(e){if(input.disabled||e.isComposing||(e.ctrlKey&&!(layout==='gail'&&e.getModifierState?.('AltGraph')))||e.metaKey||(e.altKey&&!(layout==='gail'&&e.getModifierState?.('AltGraph')))||e.repeat)return;
  if(e.code==='Backspace'||e.code==='Delete'){if(started)edits++;return}
  if(layout!=='inscript'&&layout!=='gail')return;
  const start=input.selectionStart,end=input.selectionEnd;const alt=!!e.getModifierState?.('AltGraph');const edit=layout==='gail'?g.MMRemingtonGail.edit(input.value.slice(0,start),e.code,e.shiftKey,alt):{remove:0,text:key(e.code,e.shiftKey,opts.latin)};if(!edit||edit.text===null){if(e.code==='Space'||e.code==='Enter'){started=true;inserts++}return}
  e.preventDefault();started=true;inserts++;input.setRangeText(edit.text,Math.max(0,start-edit.remove),end,'end');input.dispatchEvent(new Event('input',{bubbles:true}));
 }
 // InScript mode permits mapped physical typing only; do not count OS IME commits as physical strokes.
 function guard(e){if(layout!=='device'&&e.inputType==='insertText'&&e.data&&e.isTrusted&&e.data!==' '&&e.data!=='\n')e.preventDefault()}
 input.addEventListener('keydown',handle);input.addEventListener('beforeinput',guard);
 return {stats:()=>({inserts:layout!=='device'?inserts:null,edits,layout}),dispose:()=>{input.removeEventListener('keydown',handle);input.removeEventListener('beforeinput',guard)}}
 }
 function chart(root,latin=false,layout='inscript'){const d=root.ownerDocument,box=d.createElement('details');box.className='mm-inscript-chart';const title=d.createElement('summary');title.textContent=layout==='gail'?'Remington GAIL (SIL) key reference':'InScript key reference';box.append(title);const p=d.createElement('p');p.textContent=layout==='gail'?'Normal / Shift chart for SIL Unicode practice layout; AltGr also available. Not certified SSC software. Use Device mode for installed CBI or other IME.':'Lower symbol = normal key; upper symbol = Shift. This is the core XKB InScript practice map. Layout variants and special shortcuts may differ in the actual test.';box.append(p);for(const row of rows){const line=d.createElement('div');line.className='mm-inscript-row';for(const [code,letter] of row){const k=d.createElement('span');k.className='mm-inscript-key';const a=d.createElement('small'),b=d.createElement('strong'),c=d.createElement('span');a.textContent=letter;b.textContent=layout==='gail'?(g.MMRemingtonGail.key(code,true)||'–'):key(code,true,latin);c.textContent=layout==='gail'?(g.MMRemingtonGail.key(code)||'–'):key(code,false,latin);k.append(a,b,c);line.append(k)}box.append(line)}root.append(box);return box}
 g.MMHindiKeyboard=Object.freeze({key,rows,install,chart});
})(window);

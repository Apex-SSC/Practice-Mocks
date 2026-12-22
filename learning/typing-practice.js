/* Original practice benchmark; not a reproduction of SSC's proprietary evaluator. */
(function(g){
 const segment=(s,lang)=>lang==='hi'?Array.from(new Intl.Segmenter('hi',{granularity:'grapheme'}).segment(String(s).normalize('NFC')),x=>x.segment):Array.from(String(s).normalize('NFC'));
 // Banded prefix edit alignment. Untyped tail is separate, so a single missing character does not invalidate every later character.
 function evaluate(expected,typed,lang='en'){
  const a=segment(expected,lang),b=segment(typed,lang),n=b.length;
  if(n>6000)return null;
  const band=Math.min(160,Math.max(40,Math.ceil(n*.12))),limit=Math.min(a.length,n+band);
  let prev=new Map();
  for(let j=0;j<=Math.min(band,limit);j++)prev.set(j,{cost:j,match:0,sub:0,omit:j,add:0});
  const step=(p,kind)=>p?{cost:p.cost+(kind==='match'?0:1),match:p.match+(kind==='match'?1:0),sub:p.sub+(kind==='sub'?1:0),omit:p.omit+(kind==='omit'?1:0),add:p.add+(kind==='add'?1:0)}:null;
  const best=(x,y)=>!x?y:!y?x:y.cost<x.cost||y.cost===x.cost&&y.match>x.match?y:x;
  for(let i=1;i<=n;i++){
   const cur=new Map();
   for(let j=Math.max(0,i-band);j<=Math.min(limit,i+band);j++){
    let v=step(prev.get(j),'add');
    if(j>0){v=best(v,step(prev.get(j-1),a[j-1]===b[i-1]?'match':'sub'));v=best(v,step(cur.get(j-1),'omit'));}
    if(v)cur.set(j,v);
   }
   if(!cur.size)return null;prev=cur;
  }
  let out=null,end=0;
  for(const [j,v] of prev){if(!out||v.cost<out.cost||v.cost===out.cost&&(v.match>out.match||v.match===out.match&&j>end)){out=v;end=j}}
  if(!out)return null;
  return {...out,typed:n,covered:end,remaining:a.length-end,accuracy:out.match+out.cost?100*out.match/(out.match+out.cost):0};
 }
 // Full/half mistake practice estimate, informed by SSC's published typing-error categories.
 // 2022 SSC revised guidance: spelling, additions, omissions, incomplete words: full.
 // Spacing, punctuation, adjacent word transposition and English case: half. This is a bounded heuristic, not the Commission's evaluator.
 function wordErrors(expected,typed,lang='en'){
  const tokenize=s=>{const value=String(s).normalize('NFC').replace(/\r\n/g,'\n');const parts=[...value.matchAll(/\S+/gu)];return {words:parts.map(x=>x[0]),gaps:parts.map((x,i)=>value.slice(i?parts[i-1].index+parts[i-1][0].length:0,x.index))}};
  const A=tokenize(expected),B=tokenize(typed),a=A.words,b=B.words,n=b.length;
  if(!n)return {full:0,half:0,weighted:0,covered:0,remaining:a.length,typed:0};
  if(n>800||a.length>2000||b.some(w=>w.length>80))return null;
  const band=32,limit=Math.min(a.length,n+band);
  const stripPunc=x=>x.replace(/\p{P}/gu,'');
  const compare=(i,j)=>{const x=a[j],y=b[i];if(x===y)return 0;
   if(lang==='en'&&x.toLowerCase()===y.toLowerCase())return 1;
   const sx=stripPunc(x),sy=stripPunc(y);if(sx&&sx===sy)return 1;
   return 2;};
  const add=(o,units,match=0)=>o?{cost:o.cost+units,full:o.full+(units===2?1:0),half:o.half+(units===1?1:0),match:o.match+match}:null;
  const best=(x,y)=>!x?y:!y?x:y.cost<x.cost||y.cost===x.cost&&y.match>x.match?y:x;
  let prev2=null,prev=new Map();for(let j=0;j<=Math.min(band,limit);j++)prev.set(j,{cost:2*j,full:j,half:0,match:0});
  for(let i=1;i<=n;i++){const cur=new Map();
   for(let j=Math.max(0,i-band);j<=Math.min(limit,i+band);j++){
    let z=add(prev.get(j),2);
    if(j>0){let units=compare(i-1,j-1);
     // Exact neighboring words allow a reliable separator comparison without
     // charging merged/split-word paths twice. Paragraph indentation is estimated.
     if(units===0&&((i===1&&j===1)||(i>1&&j>1&&a[j-2]===b[i-2]))&&A.gaps[j-1]!==B.gaps[i-1])units=1;
     z=best(z,add(prev.get(j-1),units,units===0?1:0));z=best(z,add(cur.get(j-1),2));}
    if(j>1&&a[j-2]+a[j-1]===b[i-1])z=best(z,add(prev.get(j-2),1));
    if(i>1&&j>0&&b[i-2]+b[i-1]===a[j-1])z=best(z,add(prev2?.get(j-1),1));
    if(i>1&&j>1&&a[j-2]===b[i-1]&&a[j-1]===b[i-2]&&a[j-2]!==a[j-1])z=best(z,add(prev2?.get(j-2),1,2));
    if(z)cur.set(j,z);
   }
   if(!cur.size)return null;prev2=prev;prev=cur;
  }
  let out=null,end=0;for(const[j,z]of prev){if(!out||z.cost<out.cost||(z.cost===out.cost&&(z.match>out.match||z.match===out.match&&j>end))){out=z;end=j}}
  if(!out)return null;
  return {full:out.full,half:out.half,weighted:out.cost/2,covered:end,remaining:a.length-end,typed:n};
 }
 // SSC-style paragraph practice: preserve complete words and sentence boundaries.
 function paragraphPassage(parts,minLength,pick=a=>a[Math.floor(Math.random()*a.length)]){
  if(!parts.length)return '';const paragraphs=[];let size=0;
  while(size<minLength){const para='\t'+pick(parts)+' '+pick(parts);paragraphs.push(para);size+=para.length+1;}
  return paragraphs.join('\n');
 }
 // Plain Tab inserts an actual tab; Shift+Tab retains keyboard navigation.
 function enableParagraphTab(input,enabled=()=>true){
  input.addEventListener('keydown',e=>{if(e.key!=='Tab'||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||input.disabled||!enabled())return;
   e.preventDefault();input.setRangeText('\t',input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input',{bubbles:true}));
  });
 }
 function editDelta(before,after){
  let start=0,end=0;while(start<before.length&&start<after.length&&before[start]===after[start])start++;
  while(end<before.length-start&&end<after.length-start&&before[before.length-1-end]===after[after.length-1-end])end++;
  return {start,removed:before.slice(start,before.length-end),inserted:after.slice(start,after.length-end)};
 }
 function wordFeedback(expected,typed,lang='en'){
  const x=wordErrors(expected,typed,lang);return x?'Estimated word errors: '+x.full+' full · '+x.half+' half · weighted '+x.weighted.toFixed(1)+' · '+x.remaining+' untyped words separate. Based on SSC revised 2022 categories; alignment and paragraph classification are approximate, not SSC qualification.':'Word-error estimate unavailable for this passage.';
 }
 // Original passage components, with independently combined paragraphs (not official papers).
 const hiSubjects=['जिला पुस्तकालय','नगर कार्यालय','प्रशिक्षण केंद्र','विद्यालय समिति','स्वास्थ्य विभाग','अभिलेख शाखा','सामुदायिक समूह','सेवा केंद्र','ग्राम पंचायत','योजना प्रकोष्ठ'];
 const hiActions=['ने कार्य की समीक्षा के लिए बैठक आयोजित की।','ने प्राप्त आवेदनों का विवरण तैयार किया।','ने सभी अभिलेखों को क्रमबद्ध किया।','ने आगामी सप्ताह की कार्ययोजना बनाई।','ने उपलब्ध संसाधनों का आकलन किया।','ने कर्मचारियों के लिए अभ्यास कार्यक्रम बनाया।'];
 const hiEnd=['सभी सदस्यों ने सुझावों पर विचार किया और समय सीमा के भीतर कार्य पूरा करने का निर्णय लिया।','सूचना की शुद्धता बनाए रखने के लिए प्रत्येक प्रविष्टि की दोबारा जाँच की गई।','प्रगति का आकलन करने के बाद आवश्यक सुधार दर्ज किए गए और जिम्मेदारियाँ निर्धारित की गईं।','नियमित अभ्यास से कार्य की गति तथा गुणवत्ता में सुधार संभव है।','निर्धारित प्रक्रिया का पालन करने से अनावश्यक त्रुटियों को कम किया जा सकता है।','समय का उचित उपयोग करने के लिए महत्वपूर्ण कार्यों को प्राथमिकता दी गई।'];
 function hindiPassage(length=1500,pick=a=>a[Math.floor(Math.random()*a.length)],paragraphs=false){
  let chunks=[],n=0;while(n<=length){const x=pick(hiSubjects)+' '+pick(hiActions)+' '+pick(hiEnd)+' '+pick(hiEnd);chunks.push(x);n+=x.length+1;}return paragraphs?chunks.map(x=>'\t'+x).join('\n'):chunks.join(' ');
 }
 // Standard Linux XKB Devanagari/InScript letter rows; reference only, not an in-browser IME.
 const layout=[
  [['Q','ौ','औ'],['W','ै','ऐ'],['E','ा','आ'],['R','ी','ई'],['T','ू','ऊ'],['Y','ब','भ'],['U','ह','ङ'],['I','ग','घ'],['O','द','ध'],['P','ज','झ'],['[','ड','ढ'],[']','़','ञ']],
  [['A','ो','ओ'],['S','े','ए'],['D','्','अ'],['F','ि','इ'],['G','ु','उ'],['H','प','फ'],['J','र','ऱ'],['K','क','ख'],['L','त','थ'],[';','च','छ'],["'",'ट','ठ']],
  [['Z','ॆ','ऎ'],['X','ं','ँ'],['C','म','ण'],['V','न','ऩ'],['B','व','ऴ'],['N','ल','ळ'],['M','स','श'],[',',',','ष'],['.','.','।'],['/','य','य़']]
 ];
 function guide(host){
  const d=host.ownerDocument,box=d.createElement('details'),sum=d.createElement('summary');sum.textContent='Hindi keyboard practice reference';box.append(sum);
  const p=d.createElement('p');p.textContent='Enable the Hindi InScript keyboard in your operating system for practice. The chart shows common letter-row positions (normal / Shift). It does not change the device keyboard. This is not an exact SSC keyboard emulator. Check your specific examination instructions for the permitted InScript, Krutidev or Remington layout.';box.append(p);
  for(const row of layout){const r=d.createElement('div');r.className='mmt-hi-keyrow';for(const [key,normal,shift] of row){const cell=d.createElement('span');cell.className='mmt-hi-key';cell.textContent=key+' · '+normal+' / '+shift;r.append(cell)}box.append(r)}host.append(box);
 }
 g.MMTypingPractice=Object.freeze({evaluate,segment,wordErrors,wordFeedback,hindiPassage,paragraphPassage,enableParagraphTab,editDelta,layout,guide});
})(window);

/* Staff-only authoring aid. Explicit insertion; never reinterpret prose or silently solve. */
(function(g){
 const snippets={
  'Inline algebra':String.raw`\(x^2+2x+1=0\)`,
  'Fraction':String.raw`\(\frac{a}{b}\)`,
  'Square root':String.raw`\(\sqrt{x}\)`,
  'Simultaneous equations':String.raw`\[\begin{aligned}2x+y&=7\\x-y&=2\end{aligned}\]`,
  'Matrix':String.raw`\(\begin{pmatrix}a&b\\c&d\end{pmatrix}\)`,
  'Piecewise rule':String.raw`\(f(x)=\begin{cases}x^2&x\geq0\\0&x<0\end{cases}\)`,
  'Physics — units':String.raw`\(v=20\,\mathrm{m\,s^{-1}}\)`,
  'Chemistry — balanced equation':String.raw`\(2\mathrm{H}_2+\mathrm{O}_2\rightarrow2\mathrm{H}_2\mathrm{O}\)`,
  'Charge and isotope':String.raw`\({}^{23}_{11}\mathrm{Na}^{+}\)`,
  'Statistics':String.raw`\(\bar{x}=\frac{\sum_{i=1}^{n}x_i}{n}\)`,
  'Probability':String.raw`\(P(A\mid B)=\frac{P(A\cap B)}{P(B)}\)`,
  'Vector':String.raw`\(\vec{a}\cdot\vec{b}=|\vec a||\vec b|\cos\theta\)`,
  'Inequality & set':String.raw`\(x\in\mathbb{R},\quad x\geq 0\)`,
  'Ratio and percentage':String.raw`\(\frac{3}{5}=60\%\)`
 };
 function wrap(value,display=false){value=String(value??'').trim();if(!value||value.length>3000)throw Error('Enter a formula of 1–3000 characters');if(value.includes('\\(')||value.includes('\\)')||value.includes('\\[')||value.includes('\\]')||value.includes('$'))throw Error('Enter the expression without outer math delimiters');return display?'\\['+value+'\\]':'\\('+value+'\\)';}
 function attach(parent,target,fields,preview){
  const d=parent.ownerDocument,add=(root,tag,value)=>{const n=d.createElement(tag);if(value)n.textContent=value;root.append(n);return n};
  const box=add(parent,'details');add(box,'summary','Equation & science notation');add(box,'p','Insert explicit math into the selected question, option or solution field. Ordinary prose and Hindi text stay unchanged.');
  const select=add(box,'select');select.setAttribute('aria-label','Equation example');for(const key of Object.keys(snippets)){const n=add(select,'option',key);n.value=key;}
  const edit=add(box,'textarea');edit.rows=3;edit.setAttribute('aria-label','Equation source');edit.value=snippets[select.value]||Object.values(snippets)[0];select.onchange=()=>edit.value=snippets[select.value];
  const status=add(box,'p');status.setAttribute('role','status');const sample=add(box,'div');sample.className='mm-math-box';
  const action=(name,fn)=>{const b=add(box,'button',name);b.type='button';b.onclick=()=>{try{fn();status.textContent=''}catch(e){status.textContent=e.message}}};
  action('Wrap inline math',()=>{edit.value=wrap(edit.value)});
  action('Wrap display math',()=>{edit.value=wrap(edit.value,true)});
  function render(){const v=edit.value.trim();if(!v)throw Error('Enter an expression');if(!g.katex||!g.MMMath)throw Error('Math renderer not available');sample.textContent=v;g.MMMath.render(sample);if(sample.querySelector('.katex-error')||!sample.querySelector('.katex'))throw Error('No valid formula rendered. Check delimiters and commands.');return v}
  action('Preview equation',render);
  action('Insert verified preview',()=>{const token=render(),field=fields.find(f=>f[0]===target.value)?.[1];if(!field)throw Error('Choose a destination field');const start=field.selectionStart??field.value.length,end=field.selectionEnd??start;field.value=field.value.slice(0,start)+token+field.value.slice(end);field.dispatchEvent(new Event('input',{bubbles:true}));preview?.();});
 }
 g.MMBlock2Math=Object.freeze({snippets,wrap,attach});
})(window);

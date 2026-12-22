const q = selector => document.querySelector(selector);
const chapters = [
 ['La nostra materia','Dalla pietra.','Ogni superficie porta con sé una storia, ancora prima di prendere forma.','Lava.','#317368'],
 ['Il nostro mestiere','Tra le mani.','Un gesto alla volta, la pietra prende la forma di un simbolo che attraversa le generazioni.','Fatto a mano.','#32688c'],
 ['Il nostro carattere','Mettici colore.','Napoli è energia, creatività e voglia di sorridere.','A colori.','#cc2636'],
 ['Il nostro augurio','’A ciorta!','Un piccolo augurio da regalare e portare con sé.','Buona fortuna!','#36856b']
];
const path = q('#viaggio'), stage = q('.stage');
const strip = q('.strip span');
strip.textContent = strip.textContent.repeat(4);
const distance = () => path.offsetHeight - stage.offsetHeight;
chapters.forEach(([name],i)=>{
 const btn=document.createElement('button');
 btn.setAttribute('aria-label',name);
 btn.onclick=()=>window.scrollTo(0,path.offsetTop-68+distance()*(i+.1)/4);
 q('.dots').append(btn);
});
let previous=-1;
function scrollStory(){
 const progress=Math.min(1,Math.max(0,(68-path.getBoundingClientRect().top)/distance()));
 const index=Math.min(3,Math.floor(progress*4));
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  q('.road').style.backgroundPosition='0 '+progress*1200+'px';
 if(index===previous)return;
 previous=index;
 const [tag,title,body,token,color]=chapters[index];
 q('article small').textContent=tag;
 q('article h2').textContent=title;
 q('article p').textContent=body;
 q('.stage aside').textContent=token;
 stage.style.backgroundColor=color;
 [...q('.dots').children].forEach((item,i)=>item.classList.toggle('active',i===index));
}
addEventListener('scroll',scrollStory,{passive:true});
addEventListener('resize',scrollStory);
scrollStory();

const names=['Rosso','Blu e rosso','Dorato'];
const originals=['brand-rosso.png','brand-blu.png','brand-oro.png'];
const photos=[...originals];
const descriptions=['Rosso lucido dalla base alla punta.','Blu intenso con una punta di rosso.','Giallo dorato sul nero della pietra lavica.'];
const quantities=[0,0,0];
const dialog=q('dialog'),content=q('#content');

function openPanel(title){
 content.replaceChildren();
 const heading=document.createElement('h3');
 heading.textContent=title;
 content.append(heading);
 if(!dialog.open)dialog.showModal();
}
function image(i){
 const img=new Image();
 img.src=photos[i];
 img.alt='Anteprima '+names[i];
 img.className='photo';
 return img;
}
function action(label,handler,parent=content){
 const button=document.createElement('button');
 button.textContent=label;
 button.onclick=handler;
 parent.append(button);
 return button;
}
function bag(){
 openPanel('La tua borsa');
 const total=quantities.reduce((a,b)=>a+b,0);
 q('#bag span').textContent=total;
 quantities.forEach((amount,i)=>{
  if(!amount)return;
  const row=document.createElement('div');
  row.className='row';
  const name=document.createElement('strong');
  name.textContent=names[i];
  row.append(name);
  for(const delta of [-1,1]){
   if(delta===1)row.append(String(amount));
   action(delta===1?'+':'−',()=>{quantities[i]+=delta;bag()},row)
    .setAttribute('aria-label',(delta===1?'Aumenta ':'Riduci ')+names[i]);
  }
  content.append(row);
 });
 const note=document.createElement('p');
 note.textContent=total?'Borsa dimostrativa. Ordini e pagamenti sono disattivati.':'La borsa è vuota.';
 content.append(note);
 action('Esplora la collezione',()=>{dialog.close();q('#corni').scrollIntoView()});
}
q('#bag').onclick=bag;
function catalog(){
 q('.products').replaceChildren();
 names.forEach((name,i)=>{
  const card=action(name+'　+',()=>{
   openPanel(name);
   content.append(image(i));
   const note=document.createElement('p');
   note.textContent=descriptions[i];
   content.append(note);
   action('Aggiungi alla borsa demo',()=>{quantities[i]++;bag()});
  },q('.products'));
  card.prepend(image(i));
 });
}
catalog();
q('#custom').onclick=()=>{
 openPanel('Personalizza anteprima');
 content.append('Le immagini restano in questa pagina fino al prossimo aggiornamento.');
 ['Logo',...names].forEach((title,i)=>{
  const label=document.createElement('label');
  label.textContent=title;
  const input=document.createElement('input');
  input.type='file';
  input.accept='image/png,image/jpeg,image/webp';
  input.onchange=()=>{
   const file=input.files[0];
   if(!file)return;
   const img=new Image();
   img.alt=i?names[i-1]:'Curniciello';
   img.onload=()=>{
    if(i===0){q('h1').replaceChildren(img);q('.brand img').src=img.src}
    else{photos[i-1]=img.src;if(i===1)q('.split img').src=img.src;catalog()}
   };
   img.onerror=()=>alert('Scegli una foto valida.');
   img.src=URL.createObjectURL(file);
  };
  label.append(input);
  content.append(label);
 });
 action('Ripristina anteprima',()=>{
  q('h1 img').src=q('.brand img').src='brand-logo.png';
  originals.forEach((url,i)=>photos[i]=url);
  q('.split img').src=photos[0];
  catalog();
  dialog.close();
 });
};

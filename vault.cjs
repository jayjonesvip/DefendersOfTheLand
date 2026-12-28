const {samples}=require('./amazon-samples.cjs');
const fs=require('node:fs'),path=require('node:path');
const sectionId=text=>'vault-story-'+text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');

// The supplied Markdown is content, never executable HTML or build instructions.
function renderArticle(source,esc,items=[]){
 let inCast=false;
 const cast={'Super Zerdo':[5,'seth'],'Inspector Billy':[0,'billy'],'Doc Dork':[5,'doc'],'Fist-O-Mite':[4,'fist'],'Flaming Head':[10,'flaming-head'],"Bouncin' Bob":[items.findIndex(item=>item.id==='bob-turns-on-doc'),null]};
 const inline=text=>esc(text).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
 const narrative=source.replace(/^\uFEFF/,'').split(/^## Included files in this batch/m)[0].trim();
 return narrative.split(/\r?\n\s*\r?\n/).map(block=>{
  if(/^# /.test(block))return '';
  if(/^---$/.test(block))return '<hr>';
  if(/^## /.test(block)){const title=block.slice(3),close=inCast?'</div>':'';inCast=title==='Meet the Original Cast';return `${close}<h3 id="${sectionId(title)}">${inline(title)}</h3>${inCast?'<div class="vault-cast-grid">':''}`;}
  const name=block.match(/^(?:And )?\*\*([^*]+)\*\*/)?.[1];
  if(inCast&&cast[name]){const [index,id]=cast[name];return `<div class="vault-cast-card"><h4>${esc(name)}</h4><p>${inline(block)}</p><div class="vault-cast-links">${index!==null&&index>=0?`<a href="${esc(items[index].original)}" data-vault-index="${index}">View notebook page →</a>`:`<span class="vault-missing">Notebook artwork for this character isn’t included in this collection.</span>`}<a href="characters.html${id?'#'+id:''}">Characters →</a></div></div>`;}
  if(inCast&&name===undefined&&!block.startsWith('Some familiar')){inCast=false;return `</div><p>${inline(block)}</p>`;}
  const callout=block==='*"Catch me if you can, wimp!"*'||block==='**THE END, DUDE.**';
  if(callout)return `<p class="vault-pullquote">${inline(block)}</p>`;
  if(block==='**Book One: Origins is now published**, bringing the world that began in those notebooks to a new audience.')return '<p>All five Defenders of the Land books—Origins, Aftershock, Lava Lips, Clash in Cleveland, and Bouncin’ Bob—are now available in paperback and Kindle.</p>';
  if(block==='And **Book Two is on the way.**')return '';
  // Repair a single damaged separator for display; preserve the source bytes.
  return `<p>${inline(block.replace(/\uFFFD/g,'—').replace(/\r?\n/g,' '))}</p>`;
 }).join('\n');
}

const sketches=[
 ['Super Zerdo, Inspector Billy & Fist-O-Mite','Super Zerdo flies overhead while Inspector Billy peers through a magnifying glass at a speeding red glove.'],
 ['Pink Blur, Doc Dork & Jaws O’ Death','Jenny races toward Doc Dork’s bubbling flask and the jagged grin of Jaws O’ Death.'],
 ['Flaming Head, Chemical Dude & Flummox','Flaming Head streaks past Chemical Dude as Flummox struts along with his cologne.'],
 ['Lava Lips, Super Perch & Swiggle Swaggle','Lava Lips blows a tiny flame while Super Perch swims above a rainbow-colored Swiggle Swaggle.']
].map(([title,alt],i)=>({
 title,alt,label:String(i+1),caption:'AI-generated notebook sketch · '+alt,
 width:1448,height:1086,original:`assets/vault-what-if-${i+1}-1448.webp`,
 preview:`assets/vault-what-if-${i+1}-640.webp`
}));

function sketchSection(esc){
 return `<section id="what-if-1990" aria-labelledby="what-if-title">
  <div class="vault-section-heading">
   <p class="eyebrow">NEW SKETCHES · 12 CHARACTERS</p>
   <h2 id="what-if-title">What If I Drew Them All in 1990?</h2>
   <p>Some of these characters didn’t exist when I filled my first notebooks. I used AI to imagine how they might have looked alongside the original gang, using my childhood drawings and the book art as guides.</p>
  </div>
  <div class="vault-grid sketch-grid">${sketches.map((item,i)=>`
   <figure class="vault-card">
    <a href="${item.original}" data-vault-index="${i}" data-sketch aria-label="Enlarge sketch ${item.label} — ${esc(item.title)}">
     <img src="${item.preview}" srcset="${item.preview} 640w, ${item.original} 1448w" sizes="(min-width: 1040px) 456px, (min-width: 680px) 44vw, 90vw" width="${item.width}" height="${item.height}" alt="${esc(item.alt)}" loading="lazy" decoding="async">
    </a>
    <figcaption><h3>${esc(item.title)}</h3></figcaption>
   </figure>`).join('')}
  </div>
 </section>`;
}

function createVault({root,escape:esc,link,books,site,img}){
 const items=JSON.parse(fs.readFileSync(path.join(root,'content/vault/gallery.json'),'utf8'));
 const source=fs.readFileSync(path.join(root,'content/vault/1990Vault.md'),'utf8');
 const headings=source.split(/^## Included files in this batch/m)[0].match(/^## .+$/gm).map(h=>h.slice(3));
 const toc=`<details class="vault-toc" open><summary>In this story</summary><nav aria-label="Retrospective sections"><ol>${headings.map(h=>`<li><a href="#${sectionId(h)}">${esc(h)}</a></li>`).join('')}</ol></nav></details>`;
 const preview=(index,eager=false)=>{const item=items[index],image=item.previews[eager?1:0];return `<a href="${esc(item.original)}" data-vault-index="${index}" aria-label="View ${esc(item.title)} at full resolution"><img src="${esc(image.file)}" width="${image.width}" height="${Math.round(image.width*item.height/item.width)}" alt="${esc(item.alt)}" loading="${eager?'eager':'lazy'}" decoding="async"></a>`;};
 const pair=(name,index,id)=>{const c=JSON.parse(fs.readFileSync(path.join(root,'content/characters',id+'.json'),'utf8'));return `<section class="vault-comparison"><h3>${name}</h3><div><figure>${preview(index)}<figcaption>1990</figcaption></figure><figure>${link('characters.html#'+id,img(c.costumeImage||c.image,c.costumeAlias||c.alias))}<figcaption>Today</figcaption></figure></div></section>`;};
 const thenNow=`<section class="vault-then-now" aria-labelledby="vault-then-now-title"><h2 id="vault-then-now-title">Then and now</h2><div class="vault-comparisons">${pair('Fist-O-Mite',4,'fist')}${pair('Super Zerdo',5,'seth')}</div></section>`;
 const shareUrl='https://clevelandsuperheroes.com/1990-vault.html';
 const sharing=`<section class="vault-share" aria-labelledby="vault-share-title"><h3 id="vault-share-title">Share this page</h3><div><button type="button" data-vault-copy hidden>Copy link</button><a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" rel="noopener">Facebook</a><a href="https://www.reddit.com/submit?url=${encodeURIComponent(shareUrl)}" rel="noopener">Reddit</a></div><p data-vault-share-status role="status" aria-live="polite"></p></section>`;
 const amazon=(url,text)=>`<a href="${esc(url)}" class="button secondary" rel="noopener">${text}</a>`;
 const closing=`<section class="vault-books" aria-labelledby="vault-books-heading"><p class="eyebrow">DEFENDERS OF THE LAND · JAY JONES</p><h2 id="vault-books-heading">From notebook to bookshelf</h2><p>Explore the series in reading order.</p><ol class="vault-book-strip">${books.map(b=>`<li>${link(b.id+'.html',img(b.cover,`${b.title} by ${b.author} cover`)+`<span>Book ${b.number}</span><strong>${esc(b.title)}</strong>`)}</li>`).join('')}</ol><div class="actions">${link(samples.origins,'Read sample on Amazon →','button')}${link('downloads.html','Free sample','button secondary')}${amazon(site.amazonSeriesUrl,'Get the full series on Amazon')}${amazon(site.paperback.url,'Buy Origins paperback')}${amazon(site.ebook.url,'Buy Origins Kindle')}</div><p>${link('paperback.html','Paperback & Kindle editions →')} · ${link('origins.html','Read the Book One preview →')}</p></section>`;
 const cardMarkup=items.map((item,index)=>`<figure class="vault-card" id="vault-page-${esc(item.label.toLowerCase().replace(/ /g,'-'))}"><a class="vault-art" href="${esc(item.original)}" data-vault-index="${index}" aria-label="View ${esc(item.title)} at full resolution"><span class="vault-stamp" aria-hidden="true">${esc(item.label==='END'?'FINAL PAGE':item.label.startsWith('PHOTO ')?'ARCHIVE '+item.label.slice(6):item.label.startsWith('ARCHIVE ')?item.label:'PAGE '+item.label)}</span><img src="${esc(item.previews[0].file)}" srcset="${item.previews.map(p=>`${esc(p.file)} ${p.width}w`).join(', ')}" sizes="(min-width: 900px) 300px, (min-width: 600px) 45vw, 90vw" width="${item.width}" height="${item.height}" alt="${esc(item.alt)}" loading="lazy" decoding="async"><span class="vault-view" aria-hidden="true">View restored page ↗</span></a><figcaption><h3>${esc(item.title)}</h3><p>${esc(item.caption)}</p></figcaption></figure>`);
 const groups=[{id:"notebook-story",title:"The original notebook adventure",copy:"The nine restored pages that opened the vault, kept in their original page order.",indices:items.map((_,i)=>i).filter(i=>i<9)},{id:"early-discoveries",title:"Early discoveries",copy:"The first recovered sketch sheet, origin issue, unfinished strip and ensemble cover.",indices:items.map((_,i)=>i).filter(i=>i>=9&&i<13)},... ["Covers and origins","Character studies","Action pages"].map((title,i)=>({id:"recovered-"+i,title,copy:i===0?"More early titles and a different take on Flaming Head’s beginnings.":i===1?"Repeated drawings show familiar characters taking shape.":"Fist-O-Mite in motion, Flaming Head at the bank, and Bouncin’ Bob turning on Doc Dork.",indices:items.map((item,i)=>item.group===title?i:-1).filter(i=>i>=0)}))];
 const cards=groups.filter(group=>group.indices.length).map(group=>`<section class="vault-collection" aria-labelledby="${group.id}"><h3 id="${group.id}">${esc(group.title)}</h3><p>${esc(group.copy)}</p><div class="vault-grid">${group.indices.map(i=>cardMarkup[i]).join('')}</div></section>`).join('');
 return {items,sketches,body:`<div class="vault-page"><nav class="vault-breadcrumb" aria-label="Breadcrumb">${link('index.html','Home')}<span aria-hidden="true">/</span>${link('author.html','Author')}<span aria-hidden="true">/</span><span aria-current="page">1990 Vault</span></nav><header class="vault-hero"><div class="vault-hero-copy"><p class="eyebrow">EST. 1990 · COLLECTION 01</p><h1>Before the Books,<br>There Were Notebooks.</h1><p class="vault-deck">A kid. A notebook. A whole lot of imagination.</p><p>${items.length} restored archive pieces from the earliest adventures of the characters who became <em>Defenders of the Land</em>. Pencil marks, punchlines, and all.</p><div class="actions">${link('#vault-gallery','Open the archive ↓','button')}${link('#vault-retrospective','Read the story','button secondary')}</div><p class="vault-sketch-jump"><a href="#what-if-1990">What If I Drew Them All in 1990? ↓</a></p><p class="vault-catalog">COLLECTION 01 / COMIC PAGES, EARLY ORIGINS & CHARACTER SKETCHES / CIRCA 1990</p></div><figure class="vault-feature-image">${preview(0,true)}</figure></header><aside class="vault-note" aria-label="About these early concepts"><strong>Original concepts. A different chapter of history.</strong><p>These are authentic childhood drawings from the early archive, preserved as historical material. Character identities, designs and origins may differ from the published books; these pages are not current book canon. These restored views have been cleaned for readability, with flattened perspective, reduced photographic shadows and a consistent archival paper tone. They preserve the early concepts rather than updating them to the modern books.</p></aside><section id="vault-gallery" aria-labelledby="vault-gallery-heading"><div class="vault-section-heading"><p class="eyebrow">THE NOTEBOOK FILES</p><h2 id="vault-gallery-heading">${items.length} pieces of the beginning.</h2><p>Read the original notebook adventure, then explore covers, alternate origins, character studies and action pages. Duplicate photographs are represented by one restored view of each sheet. Select any piece to see the full-resolution restoration. Captions describe the surviving sheets; they do not establish a chronology between separate sketches.</p></div><p class="vault-start-hint">Where to start: <a href="#vault-page-08">page 8 — Inspector Billy in: Jungle Heat</a>, or the adventure’s closing page, <a href="#vault-page-end">The End, Dude.</a> You can also jump to <a href="#recovered-0">covers and origins</a>, <a href="#recovered-1">character studies</a> or <a href="#recovered-2">action pages</a>.</p>${cards}<noscript><p>Each artwork link opens its full-resolution original. Enable JavaScript for the gallery viewer.</p></noscript></section>${thenNow}${sketchSection(esc)}<div class="vault-reading-layout">${toc}<article id="vault-retrospective" class="vault-article" aria-labelledby="vault-article-heading"><p class="eyebrow">THE RETROSPECTIVE</p><h2 id="vault-article-heading">The 1990 Origins of Cleveland’s Superheroes</h2>${renderArticle(source,esc,items)}${sharing}</article></div>${closing}<footer class="vault-source-footer"><a href="vault/1990/1990Vault.md" download>Download the original text</a></footer></div><dialog class="vault-lightbox" aria-labelledby="vault-lightbox-title" aria-describedby="vault-lightbox-help"><div class="vault-lightbox-bar"><p id="vault-lightbox-position" role="status" aria-live="polite" aria-atomic="true"></p><button type="button" data-vault-close autofocus aria-label="Close artwork viewer">Close ×</button></div><div class="vault-lightbox-stage"><img id="vault-lightbox-image" alt=""><p id="vault-lightbox-error" hidden>Unable to load this page. Use the original image link below to try again.</p></div><div class="vault-lightbox-caption"><h2 id="vault-lightbox-title"></h2><p id="vault-lightbox-caption"></p></div><div class="vault-lightbox-controls"><button type="button" data-vault-prev aria-label="Previous artwork">← Previous</button><a id="vault-lightbox-original" target="_blank" rel="noopener">Open original ↗</a><button type="button" data-vault-next aria-label="Next artwork">Next →</button></div><p id="vault-lightbox-help">Arrow keys to browse · Escape to close · Swipe the artwork on mobile</p></dialog><script type="application/json" id="vault-gallery-data">${JSON.stringify(items).replace(/</g,'\\u003c')}</script><script type="application/json" id="vault-sketch-data">${JSON.stringify(sketches).replace(/</g,'\\u003c')}</script><script defer src="vault-gallery.js?v=2"></script>`};
}
module.exports={createVault,renderArticle};

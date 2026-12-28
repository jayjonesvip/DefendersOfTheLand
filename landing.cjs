const {signupUrl}=require('./landing-settings.cjs');
const archive=require('./content/vault/gallery.json').find(item=>item.original.endsWith('/vault-1990-flaming-head-origin-cleaned.webp'));

function createLanding({books,site,escape:esc,img,link}){
 const total=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'][books.length]||books.length;
 const eager=(file,alt)=>img(file,alt).replace('loading="lazy"','loading="eager"');
 const shelf=books.map(b=>`
  <li><a href="${b.id}.html">
   ${img(b.number===1?site.coverImage:b.cover, b.title)}
   <span>Book ${b.number}</span>${b.number===books.length?'<strong>New</strong>':''}
  </a></li>`).join('');
 const places=[
  ['characters.html','Meet the Heroes','billy-portrait-transparent-v1.webp'],
  ['web-comics.html','Free Comics','chapter4-glove-punch-design-v1.webp'],
  ['game.html','Play Sky Dash','character-super-perch-v1.png'],
  ['map.html','Explore Cleveland','book-three-chapter-01-lakefront-v1.webp']
 ];
 let signup='';
 if(signupUrl){
  const url=new URL(signupUrl);
  if(url.protocol!=='https:'||url.username||url.password)throw Error('BOOK_SIGNUP_URL must be a public HTTPS signup page');
  signup=link(esc(url.href),'Parents: get email updates →','launch-signup');
 }
 return `<div class="launch-page">
 <section class="launch-hero" aria-labelledby="launch-title">
  <div class="home-wrap hero-layout">
   <div class="hero-copy">
    <p class="home-kicker">Cleveland, Ohio &nbsp; ★ &nbsp; 1987</p>
    <h1 id="launch-title">Defenders <span><small>of the</small> Land</span></h1>
    <p class="home-hook">${total} books. One Cleveland. A whole lot of trouble.</p>
    <p class="home-byline">An illustrated superhero series by Jay Jones for ages 9–14.</p>
    <div class="hero-primary">
     ${link('origins-chapter-1.html','Read Chapter 1 Free','home-read')}
     <a href="${esc(site.paperback.url)}" rel="noopener" aria-label="Buy Origins paperback on Amazon">Buy on Amazon</a>
    </div>
   </div>
   <div class="hero-art">
    <svg viewBox="0 0 600 210" preserveAspectRatio="none" aria-hidden="true">
     <path fill="currentColor" d="M0 210V125h28v-12h17v12h15V85h28v54h22V91h14V65h6V49h8V28h5V7h3v21h5v21h8v16h6v26h14v33h18V75h39v66h22V96h36v35h29V79h20v50h41V64h18V49h12V27h4v22h13v15h18v73h15V52l20-39 20 39v68h27V82h30v49h39v79Z"/>
    </svg>
    ${eager('zerdo-costume-transparent-v1.webp','Super Zerdo')}
    ${eager('jenny-pink-blur-transparent-v1.webp','Pink Blur')}
    <a href="origins.html">${eager(site.coverImage,'Origins, Book One').replace('<img ','<img fetchpriority="high" ')}</a>
   </div>
  </div>
 </section>
 <section class="home-wrap home-books" aria-labelledby="shelf-title">
  <div class="home-heading"><h2 id="shelf-title">${total} books. One adventure.</h2>${link('books.html','All books →')}</div>
  <ol class="home-shelf">${shelf}</ol>
 </section>
 <section class="home-wrap home-explore" aria-labelledby="explore-title" data-reveal>
  <div class="home-heading"><h2 id="explore-title">Explore the Land</h2>${link('activities.html','Printable activities →')}</div>
  <div class="home-tiles">${places.map(([href,title,art])=>link(href,img(art,'')+'<span>'+title+'</span>')).join('')}</div>
 </section>
 <section class="home-wrap home-author" aria-labelledby="notebook-title" data-reveal>
  <a class="home-art" href="1990-vault.html" aria-label="Visit the 1990 comic archive">
   <img width="432" height="576" loading="lazy" src="${esc(archive.previews[0].file)}" alt="Jay’s original Flaming Head comic">
   ${img('character-flaming-head-v1.png','Flaming Head today')}
  </a>
  <div><h2 id="notebook-title">From Notebook to Novel</h2>
   <p>I drew these superheroes in my notebooks when I was a kid. Years later, I gave them a whole city to defend and turned their adventures into books.</p>
   ${link('author.html','Meet Jay Jones →')} ${link('1990-vault.html','See the original comics →')} ${signup}
  </div>
 </section></div>`;
}
const metadata={
 'index.html':{
  title:'Defenders of the Land | Cleveland Superhero Books for Kids',
  description:'Explore Jay Jones’s illustrated superhero series for ages 9–14, set in Cleveland in 1987. Read Chapter 1 of Origins free and discover all seven books.',
  lastModified:'2026-12-27'
 }
};
module.exports={createLanding,metadata};

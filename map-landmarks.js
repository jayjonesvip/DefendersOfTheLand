// One marker per real location. Each appearance supplies verified book copy and a
// public preview or book page URL. Fictional positions are author-selected
// approximations, not real addresses.
// Optional photo: {src:'assets/approved-photo.webp',alt:'Describe the photo',width:1200,height:800,caption:'Author-supplied date/context'}.
(function(root){
 const landmarks=[
  {id:'lakefront',name:'Lake Erie waterfront',lat:41.5096,lng:-81.6965,book:1,blurb:'A strange flash over Lake Erie sets Cleveland’s unlikely heroes in motion.',chapterUrl:'origins-chapter-1.html',photo:null,appearances:{
   6:{blurb:'Super Zerdo and Pink Blur watch a bright light approach the shore.',chapterUrl:'book-six.html'},
   2:{blurb:'The lakefront remains part of the Defenders’ Cleveland.',chapterUrl:'book-two-chapter-1.html'},
   3:{blurb:'Laura Baxter looks out over Lake Erie as her story begins.',chapterUrl:'book-three-chapter-1.html'}
  }},
  {id:'public-square',name:'Public Square',lat:41.499644,lng:-81.693752,book:1,blurb:'At the heart of Cleveland, ordinary city life meets extraordinary trouble.',chapterUrl:'origins-chapter-1.html',photo:null,appearances:{
   6:{blurb:'A crowd gathers in Public Square for a speech.',chapterUrl:'book-six.html'},
   2:{blurb:'Jenny listens to shopkeepers after the trouble downtown.',chapterUrl:'book-two-chapter-1.html'},
   4:{blurb:'Dork brings a stolen Army tank into Public Square.',chapterUrl:'book-four-chapter-1.html'}
  }},
  {id:'union-terminal',name:'Tower City / Union Terminal',lat:41.498254,lng:-81.693879,book:1,blurb:'Plans for Tower City reflect the changing Cleveland of 1987.',chapterUrl:'origins-chapter-1.html',photo:null,appearances:{
   4:{name:'Terminal Tower',blurb:'Dork has a shelf picked out for Terminal Tower.',chapterUrl:'book-four-chapter-1.html'}
  }},
  {id:'main-library',name:'Main Library',lat:41.501272,lng:-81.691381,book:1,blurb:'Jenny directs people toward safety at the Main Library.',chapterUrl:'origins-chapter-1.html',photo:null,appearances:{
   2:{blurb:'Jenny checks the records behind a waterfront claim.',chapterUrl:'book-two-chapter-1.html'}
  }},
  {id:'defenders-hq',name:'Defenders HQ',lat:41.5079,lng:-81.6993,book:3,fictional:true,shortLabel:'HQ',blurb:'The Defenders’ base for training, planning and regrouping.',chapterUrl:'book-three-chapter-1.html',photo:null,appearances:{
   7:{blurb:'Billy and Jenny examine a perfume bottle at headquarters.',chapterUrl:'book-seven.html'},
   5:{blurb:'Billy and Jenny compare clues at headquarters as they follow a delivery.',chapterUrl:'book-five.html'},
   6:{blurb:'The team makes use of a high-ceilinged holding area at headquarters.',chapterUrl:'book-six.html'},
   4:{blurb:'The Defenders’ base for training, planning and regrouping.',chapterUrl:'book-four-chapter-1.html'}
  }},
  // Representative point on Superior Avenue East in the bundled street geometry.
  {id:'superior-avenue',name:'Superior Avenue',lat:41.5035,lng:-81.686162,book:1,blurb:'Jenny races to help people on Superior Avenue as a giant robot moves down the street.',chapterUrl:'origins-chapter-1.html',appearances:{
   2:{blurb:'Jenny asks questions about the cars overturned on Superior Avenue.',chapterUrl:'book-two-chapter-1.html'}
  }},
  // Author-selected area only. This marker does not identify a real house.
  {id:'bobs-house',name:'Bob’s house',lat:41.5039,lng:-81.7016,book:5,fictional:true,
   blurb:'A narrow path leads to Robert Smith’s porch. Billy keeps watch from across the street.',
   chapterUrl:'book-five.html',appearances:{}}
 ];
 for(const p of landmarks){
  p.appearances[p.book]={name:p.name,blurb:p.blurb,chapterUrl:p.chapterUrl};
  p.books=Object.keys(p.appearances).map(Number);
 }
 if(typeof module==='object'&&module.exports)module.exports=landmarks;
 else root.defendersLandmarks=landmarks;
})(typeof window==='undefined'?globalThis:window);

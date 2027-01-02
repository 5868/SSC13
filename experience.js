/* Public single-page scrollspy and visibility-aware slideshow. */
(() => {
  const home=document.getElementById('homeView');
  const hero=document.getElementById('hero');
  if(!home||!hero) return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const sectionKeys=[['home','hero'],['school','schoolSection'],['members','membersView'],['gallery','galleryView'],['programs','programsView']];
  let queued=false;
  function syncNav(){
    queued=false;
    if(home.hidden)return;
    const offset=(document.querySelector('.site-header')?.getBoundingClientRect().height||78)+Math.min(150,innerHeight*.2);
    let current='home';
    for(const [key,id] of sectionKeys){
      const el=document.getElementById(id);
      if(el&&el.getBoundingClientRect().top<=offset)current=key;
    }
    if(typeof setNavSection==='function')setNavSection(current);
  }
  function onScroll(){if(!queued){queued=true;requestAnimationFrame(syncNav);}}
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll,{passive:true});
  if('IntersectionObserver'in window){
    new IntersectionObserver(entries=>{if(typeof setHeroInView==='function')setHeroInView(entries[0].isIntersecting)},{threshold:.1}).observe(hero);
  }
  if(motion.addEventListener)motion.addEventListener('change',()=>{
    if(motion.matches&&typeof playing!=='undefined'){playing=false;syncSlidePause();scheduleSlides();}
  });
})();

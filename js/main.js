/* Young Bucks interactions */
(function(){
  "use strict";

  /* ============================================================
     LEAD FORM CONFIG — the ONE place the Web3Forms access key
     lives. Every lead form on the site (quote modal, contact page,
     homepage consultation form) reads this constant rather than
     the placeholder value sitting in each form's hidden input, so
     swapping in the real production key here is enough to wire up
     every form at once.
     ============================================================ */
  var WEB3FORMS_ACCESS_KEY = "3a52c6fe-2954-4995-8b3d-f5bcec61491f";
  var WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

  /* ============================================================
     REVIEWS — read from the centralized window.YB_REVIEWS_ALL
     (js/reviews-data.js, loaded before this file). Selects the
     most relevant real reviews per page by tag overlap so no
     testimonial is ever hardcoded into a page's markup.
     ============================================================ */
  var YB_ALL_REVIEWS = window.YB_REVIEWS_ALL || [];

  function pickReviews(tags, count, pool){
    pool = pool || YB_ALL_REVIEWS;
    var scored = pool.map(function(r){
      var score = 0;
      (r.tags||[]).forEach(function(t){ if(tags.indexOf(t)>-1) score++; });
      return {r:r, score:score};
    }).filter(function(x){ return x.score>0; });
    scored.sort(function(a,b){ return b.score-a.score; });
    return scored.slice(0,count).map(function(x){ return x.r; });
  }

  /* homepage carousel data: curated "featured" set, unless the
     page already defines window.YB_REVIEWS explicitly */
  if(!window.YB_REVIEWS){
    window.YB_REVIEWS = YB_ALL_REVIEWS.filter(function(r){ return r.featured; })
      .map(function(r){ return {name:r.name, initials:r.initials, quote:r.quote}; });
  }

  /* [data-review-mount data-tags="a,b,c" data-count="3"] or [data-featured]:
     Google review cards (verbatim quotes from js/reviews-data.js) */
  var YB_REVIEWS_URL="https://www.google.com/maps/place/?q=place_id:ChIJY66PqvKcfmURJIswvCgZnqA";
  var G_SVG='<svg class="rv-g" width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  document.querySelectorAll("[data-review-mount]").forEach(function(mount){
    var tags = (mount.getAttribute("data-tags")||"").split(",").map(function(s){ return s.trim(); }).filter(Boolean);
    var count = parseInt(mount.getAttribute("data-count"),10) || 3;
    var picks = mount.hasAttribute("data-featured")
      ? YB_ALL_REVIEWS.filter(function(r){ return r.featured; }).slice(0,count)
      : pickReviews(tags, count);
    mount.innerHTML = picks.map(function(r){
      return '<figure class="rv-card">'+
        '<div class="rv-src">'+G_SVG+'<span>Google review</span></div>'+
        '<blockquote class="rv-quote">&ldquo;'+esc(r.quote)+'&rdquo;</blockquote>'+
        '<figcaption class="rv-who"><span class="rv-avatar" aria-hidden="true">'+esc(r.initials)+'</span><span class="rv-name">'+esc(r.name)+'</span></figcaption>'+
      '</figure>';
    }).join("");
    if(!mount.hasAttribute("data-no-link")){
      mount.insertAdjacentHTML("afterend",'<p class="rv-more"><a href="'+YB_REVIEWS_URL+'" target="_blank" rel="noopener">'+G_SVG+'Read all reviews on Google <span aria-hidden="true">&rarr;</span></a></p>');
    }
  });

  /* --- analytics helpers (safe no-ops if GA/Clarity aren't loaded) --- */
  function track(name,params){
    if(typeof window.gtag==="function"){ window.gtag("event",name,params||{}); }
  }
  /* --- lead attribution: approved, non-personal parameters only (no names, contacts, messages, or addresses) --- */
  var LEAD_SERVICE_CATEGORY={
    "sprinkler-blowout":"sprinkler-winterization","sprinkler blowout / winterization":"sprinkler-winterization",
    "tree-trimming":"tree-trimming","tree trimming":"tree-trimming",
    "tree-removal":"tree-removal","tree removal":"tree-removal",
    "storm-tree":"emergency-tree-service","storm damage / emergency tree":"emergency-tree-service","storm damage / emergency tree work":"emergency-tree-service",
    "irrigation":"irrigation","irrigation repair":"irrigation",
    "landscaping":"landscaping",
    "lawn-maintenance":"lawn-maintenance","lawn maintenance":"lawn-maintenance",
    "retaining-wall":"retaining-walls","retaining wall":"retaining-walls",
    "hardscaping":"hardscapes-pavers",
    "snow-removal":"snow-removal","snow removal":"snow-removal",
    "snow-commercial":"snow-removal","commercial snow & ice management":"snow-removal",
    "commercial":"commercial-property-maintenance","commercial property maintenance":"commercial-property-maintenance",
    "not-sure":"not-sure","other / not sure":"not-sure"
  };
  var LEAD_AREA_PAGES=["wenatchee","east-wenatchee","cashmere","leavenworth","ephrata","chelan","manson","moses-lake"];
  function leadParams(formType,serviceValue,sourcePage){
    var src=sourcePage||location.pathname;
    var p={form_type:formType,source_page:src};
    var cat=LEAD_SERVICE_CATEGORY[String(serviceValue||"").trim().toLowerCase()];
    if(cat) p.service_category=cat;
    var m=src.match(/^\/service-areas\/([a-z-]+?)(?:\.html)?\/?$/);
    if(m && LEAD_AREA_PAGES.indexOf(m[1])>=0) p.service_area_page=m[1];
    return p;
  }
  function trackClarity(name){
    if(typeof window.clarity==="function"){ window.clarity("event",name); }
  }

  /* --- sticky nav (light -> dark after 40px) --- */
  var nav=document.querySelector(".nav");
  function onScroll(){ if(nav) nav.classList.toggle("scrolled",window.scrollY>40); }
  window.addEventListener("scroll",onScroll,{passive:true});
  onScroll();

  /* --- skip link --- */
  if(!document.querySelector(".skip-link")){
    var skip=document.createElement("a");
    skip.href="#main";
    skip.className="skip-link";
    skip.textContent="Skip to content";
    document.body.insertBefore(skip,document.body.firstChild);
  }
  if(!document.getElementById("main")){
    var landmark=document.querySelector("header.page-hero");
    if(landmark) landmark.id="main";
  }

  /* --- mobile drawer (accessible: focus trap, Escape, aria-expanded, focus return) --- */
  var drawer=document.getElementById("drawer");
  var burger=document.getElementById("burger");
  var drawerLastFocus=null;
  function getFocusable(container){
    return Array.prototype.slice.call(container.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'));
  }
  function openDrawer(){
    if(!drawer) return;
    drawerLastFocus=document.activeElement;
    drawer.classList.add("open");
    document.body.style.overflow="hidden";
    if(burger) burger.setAttribute("aria-expanded","true");
    var panel=drawer.querySelector(".drawer-panel");
    var focusables=panel?getFocusable(panel):[];
    if(focusables.length) focusables[0].focus();
    document.addEventListener("keydown",onDrawerKeydown,true);
  }
  function closeDrawer(){
    if(!drawer) return;
    drawer.classList.remove("open");
    document.body.style.overflow="";
    if(burger) burger.setAttribute("aria-expanded","false");
    document.removeEventListener("keydown",onDrawerKeydown,true);
    if(drawerLastFocus&&typeof drawerLastFocus.focus==="function") drawerLastFocus.focus();
  }
  function onDrawerKeydown(e){
    if(!drawer.classList.contains("open")) return;
    if(e.key==="Escape"){ e.preventDefault(); closeDrawer(); return; }
    if(e.key==="Tab"){
      var panel=drawer.querySelector(".drawer-panel");
      var focusables=getFocusable(panel);
      if(!focusables.length) return;
      var first=focusables[0], last=focusables[focusables.length-1];
      if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
    }
  }
  if(burger&&drawer){
    burger.setAttribute("aria-expanded","false");
    burger.setAttribute("aria-controls","drawer");
    burger.addEventListener("click",function(){
      if(drawer.classList.contains("open")) closeDrawer(); else openDrawer();
    });
    var scrim=drawer.querySelector(".drawer-scrim");
    if(scrim) scrim.addEventListener("click",closeDrawer);
    var dc=document.getElementById("drawerClose");
    if(dc) dc.addEventListener("click",closeDrawer);
    drawer.querySelectorAll("a[href^='#'],a[href$='.html']").forEach(function(a){
      a.addEventListener("click",closeDrawer);
    });
  }

  /* --- smooth scroll (in-page anchors only) --- */
  document.querySelectorAll("a[href^='#']").forEach(function(a){
    a.addEventListener("click",function(e){
      var id=a.getAttribute("href");
      if(id.length<2) return;
      var el=document.querySelector(id);
      if(el){ e.preventDefault(); window.scrollTo({top:el.getBoundingClientRect().top+window.scrollY-90,behavior:"smooth"}); }
    });
  });

  /* --- scroll reveal: below-the-fold groups fade in once, a little before they scroll into view.
     Hero, forms, CTA bands, and notices are never hidden. If anything fails, content stays visible. --- */
  var revealEls=Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NO_REVEAL=".page-hero,form,.media-form,.cta,.notice-bar,.emergency-bar,.promo-backdrop,.qm-backdrop,.nav,.drawer";
  var vh0=window.innerHeight||document.documentElement.clientHeight;
  var armed=reduceMotion?[]:revealEls.filter(function(el){ return !el.closest(NO_REVEAL)&&el.getBoundingClientRect().top>vh0; });
  armed.forEach(function(el){ el.classList.add("armed"); });
  function show(el){
    /* reveal the whole section together so a heading never waits for its text or buttons */
    var group=el.closest("section,article,.svc-feature")||el;
    [].forEach.call(group.querySelectorAll(".reveal.armed:not(.in)"),function(x){ x.classList.add("in"); });
    el.classList.add("in");
  }
  function sweep(){
    var vh=window.innerHeight||document.documentElement.clientHeight;
    for(var i=armed.length-1;i>=0;i--){
      if(armed[i].classList.contains("in")){ armed.splice(i,1); continue; }
      if(armed[i].getBoundingClientRect().top<vh*1.15){ show(armed[i]); armed.splice(i,1); }
    }
  }
  function onReveal(){}
  if(armed.length){
    if("IntersectionObserver" in window){
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(en){ if(en.isIntersecting){ show(en.target); io.unobserve(en.target); } });
      },{rootMargin:"0px 0px 15% 0px",threshold:0});
      armed.forEach(function(el){ io.observe(el); });
    }
    /* backup for fast scrolling, jumps, and missed observer callbacks */
    var ticking=false;
    onReveal=function(){ if(!ticking){ ticking=true; requestAnimationFrame(function(){ sweep(); ticking=false; }); } };
    window.addEventListener("scroll",onReveal,{passive:true});
    window.addEventListener("resize",onReveal);
    window.addEventListener("load",onReveal);
    setTimeout(sweep,1500);
  }

  sweep();

  /* --- generic IntersectionObserver one-shot reveal (process steps, before/after pulse) --- */
  function onEnterOnce(el,cb){
    if(!("IntersectionObserver" in window)){ cb(); return; }
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){ cb(); io.unobserve(entry.target); }
      });
    },{threshold:.4});
    io.observe(el);
  }

  /* --- process timeline stagger reveal --- */
  document.querySelectorAll(".process-step").forEach(function(step,i){
    onEnterOnce(step,function(){
      setTimeout(function(){ step.classList.add("is-in"); },i*130);
    });
  });

  /* --- Google reviews: show more toggle --- */
  var grToggle=document.getElementById("grToggle");
  var grMore=document.getElementById("grMore");
  if(grToggle&&grMore){
    grToggle.addEventListener("click",function(){
      var expanded=grToggle.getAttribute("aria-expanded")==="true";
      grMore.hidden=expanded;
      grToggle.setAttribute("aria-expanded",String(!expanded));
      grToggle.innerHTML=expanded?'Read More Reviews <span class="arr">&rarr;</span>':'Show Fewer Reviews <span class="arr">&rarr;</span>';
      if(!expanded) grMore.scrollIntoView({behavior:"smooth",block:"start"});
    });
  }

  /* --- review carousel --- */
  var rcQuote=document.getElementById("rcQuote");
  if(rcQuote){
    var rcData=window.YB_REVIEWS||[];
    var rcAvatar=document.getElementById("rcAvatar");
    var rcName=document.getElementById("rcName");
    var rcDotsWrap=document.getElementById("rcDots");
    var rcIndex=0;
    var rcTimer;
    function renderDots(){
      rcDotsWrap.innerHTML="";
      rcData.forEach(function(_,i){
        var b=document.createElement("button");
        b.type="button";
        b.setAttribute("aria-label","Review "+(i+1));
        if(i===rcIndex) b.className="on";
        b.addEventListener("click",function(){ setReview(i); restartTimer(); });
        rcDotsWrap.appendChild(b);
      });
    }
    function setReview(i){
      rcIndex=(i+rcData.length)%rcData.length;
      var r=rcData[rcIndex];
      rcQuote.style.opacity=0;
      setTimeout(function(){
        rcQuote.textContent=r.quote;
        rcAvatar.textContent=r.initials;
        rcName.textContent=r.name;
        rcQuote.style.opacity=1;
      },180);
      Array.prototype.forEach.call(rcDotsWrap.children,function(d,di){ d.classList.toggle("on",di===rcIndex); });
    }
    function restartTimer(){ clearInterval(rcTimer); rcTimer=setInterval(function(){ setReview(rcIndex+1); },7000); }
    if(rcData.length){
      renderDots();
      setReview(0);
      restartTimer();
      var rcPrev=document.getElementById("rcPrev");
      var rcNext=document.getElementById("rcNext");
      if(rcPrev) rcPrev.addEventListener("click",function(){ setReview(rcIndex-1); restartTimer(); });
      if(rcNext) rcNext.addEventListener("click",function(){ setReview(rcIndex+1); restartTimer(); });
    }
  }

  /* --- gallery filmstrip --- */
  var filmstrip=document.getElementById("filmstrip");
  if(filmstrip){
    var fsData=window.YB_GALLERY||[];
    var fsIndex=0;
    var fsPrevImg=document.getElementById("fsPrev");
    var fsMainImg=document.getElementById("fsMain");
    var fsNextImg=document.getElementById("fsNext");
    var fsCounter=document.getElementById("fsCounter");
    var fsCaption=document.getElementById("fsCaption");
    function pad2(n){ return String(n).padStart(2,"0"); }
    function at(i){ return fsData[(i+fsData.length)%fsData.length]; }
    function renderFs(){
      var prev=at(fsIndex-1), cur=at(fsIndex), next=at(fsIndex+1);
      fsPrevImg.src=prev.src; fsPrevImg.alt=prev.alt;
      fsMainImg.src=cur.src; fsMainImg.alt=cur.alt;
      fsNextImg.src=next.src; fsNextImg.alt=next.alt;
      fsCounter.textContent=pad2(fsIndex+1)+" / "+pad2(fsData.length);
      fsCaption.textContent=cur.caption||"";
    }
    function go(delta){
      fsIndex=(fsIndex+delta+fsData.length)%fsData.length;
      renderFs();
      track("project_view",{page_path:location.pathname,index:fsIndex});
    }
    if(fsData.length){
      renderFs();
      var gp=document.getElementById("galleryPrev");
      var gn=document.getElementById("galleryNext");
      if(gp) gp.addEventListener("click",function(){ go(-1); });
      if(gn) gn.addEventListener("click",function(){ go(1); });
      filmstrip.querySelector(".fs-prev").addEventListener("click",function(){ go(-1); });
      filmstrip.querySelector(".fs-next").addEventListener("click",function(){ go(1); });
    }
  }

  /* --- our work: category filters + accessible lightbox (native dialog) --- */
  var pfGrid=document.getElementById("pfGrid");
  if(pfGrid){
    var pfFilters=Array.prototype.slice.call(document.querySelectorAll(".pf-filter"));
    var pfItems=Array.prototype.slice.call(document.querySelectorAll("[data-cat]"));
    var pfCount=document.getElementById("pfCount");
    var pfBox=document.getElementById("pfLightbox");
    var pfImg=document.getElementById("pfLbImg");
    var pfCap=document.getElementById("pfLbCaption");
    var pfNum=document.getElementById("pfLbCount");
    var pfActive=[];
    var pfCurrent=0;
    function pfCards(){ return pfItems.filter(function(el){ return el.classList.contains("pf-card") && !el.hidden; }); }
    function pfApply(cat){
      pfItems.forEach(function(el){ el.hidden=!(cat==="all"||el.getAttribute("data-cat")===cat); });
      pfFilters.forEach(function(b){ b.setAttribute("aria-pressed",String(b.getAttribute("data-filter")===cat)); });
      if(cat==="before-after"){
        pfCount.textContent="Showing the before and after comparison";
      } else {
        var n=pfCards().length;
        pfCount.textContent="Showing "+n+(n===1?" photo":" photos");
      }
    }
    function pfShow(){
      var card=pfActive[pfCurrent];
      var img=card.querySelector("img");
      pfImg.src=img.getAttribute("src");
      pfImg.alt=img.alt;
      pfCap.textContent=card.querySelector(".pf-caption p").textContent;
      pfNum.textContent=(pfCurrent+1)+" / "+pfActive.length;
    }
    function pfStep(delta){
      pfCurrent=(pfCurrent+delta+pfActive.length)%pfActive.length;
      pfShow();
    }
    pfFilters.forEach(function(b){
      b.addEventListener("click",function(){ pfApply(b.getAttribute("data-filter")); });
    });
    pfGrid.querySelectorAll(".pf-open").forEach(function(btn){
      btn.addEventListener("click",function(){
        pfActive=pfCards();
        pfCurrent=pfActive.indexOf(btn.closest(".pf-card"));
        pfShow();
        if(pfBox.showModal) pfBox.showModal(); else pfBox.setAttribute("open","");
        track("project_view",{page_path:location.pathname,index:pfCurrent});
      });
    });
    if(pfBox){
      var pfPrev=pfBox.querySelector(".pf-lb-prev");
      var pfNext=pfBox.querySelector(".pf-lb-next");
      var pfClose=pfBox.querySelector(".pf-lb-close");
      if(pfPrev) pfPrev.addEventListener("click",function(){ pfStep(-1); });
      if(pfNext) pfNext.addEventListener("click",function(){ pfStep(1); });
      if(pfClose) pfClose.addEventListener("click",function(){ pfBox.close(); });
      pfBox.addEventListener("click",function(e){ if(e.target===pfBox) pfBox.close(); });
      pfBox.addEventListener("keydown",function(e){
        if(e.key==="ArrowLeft"){ e.preventDefault(); pfStep(-1); }
        if(e.key==="ArrowRight"){ e.preventDefault(); pfStep(1); }
      });
    }
    pfApply("all");
  }

  /* --- blog index: renders window.YB_BLOG_POSTS from js/blog-posts.js (textContent only) --- */
  var blogGrid=document.getElementById("blogGrid");
  if(blogGrid){
    var blogPosts=window.YB_BLOG_POSTS||[];
    var blogEmpty=document.getElementById("blogEmpty");
    var blogFilters=document.getElementById("blogFilters");
    var blogCats=[];
    blogPosts.forEach(function(p){ if(blogCats.indexOf(p.category)<0) blogCats.push(p.category); });
    function blogRender(cat){
      blogGrid.textContent="";
      blogPosts.forEach(function(p){
        if(cat!=="all" && p.category!==cat) return;
        var art=document.createElement("article");
        art.className="blog-card";
        var a=document.createElement("a");
        a.className="blog-card-link";
        a.href=p.href;
        var frame=document.createElement("span");
        frame.className="media-frame";
        var img=document.createElement("img");
        img.src=p.image;
        img.alt=p.imageAlt||"";
        img.loading="lazy";
        frame.appendChild(img);
        var cat1=document.createElement("span"); cat1.className="blog-cat"; cat1.textContent=p.category;
        var h=document.createElement("h2"); h.className="blog-card-title"; h.textContent=p.title;
        var ex=document.createElement("p"); ex.className="blog-card-excerpt"; ex.textContent=p.excerpt;
        var dt=document.createElement("time"); dt.className="blog-card-date"; dt.setAttribute("datetime",p.date); dt.textContent=p.dateLabel;
        a.appendChild(frame); a.appendChild(cat1); a.appendChild(h); a.appendChild(ex); a.appendChild(dt);
        art.appendChild(a);
        blogGrid.appendChild(art);
      });
    }
    if(!blogPosts.length){
      if(blogEmpty) blogEmpty.hidden=false;
      if(blogFilters) blogFilters.hidden=true;
    } else {
      if(blogEmpty) blogEmpty.hidden=true;
      if(blogFilters){
        ["all"].concat(blogCats).forEach(function(c){
          var b=document.createElement("button");
          b.type="button"; b.className="pf-filter"; b.setAttribute("data-filter",c);
          b.textContent=c==="all"?"All Articles":c;
          b.setAttribute("aria-pressed",String(c==="all"));
          b.addEventListener("click",function(){
            blogFilters.querySelectorAll(".pf-filter").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); });
            blogRender(c);
          });
          blogFilters.appendChild(b);
        });
      }
      blogRender("all");
    }
  }

  /* --- before/after slider + tabs (accessible) --- */
  function clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
  var baPairs=Array.prototype.slice.call(document.querySelectorAll(".ba"));
  baPairs.forEach(function(ba){
    ba.querySelectorAll("img").forEach(function(img){
      img.setAttribute("draggable","false");
      img.style.pointerEvents="none";
    });
    var handle=ba.querySelector(".ba-handle");
    var dragging=false;
    var baInteracted=false;
    function reportBaInteraction(){
      if(baInteracted) return;
      baInteracted=true;
      track("before_after_interaction",{page_path:location.pathname});
    }
    function setSplit(clientX){
      var r=ba.getBoundingClientRect();
      var pct=clamp((clientX-r.left)/r.width*100, 2, 98);
      ba.style.setProperty("--split",pct+"%");
      ba.setAttribute("aria-valuenow",Math.round(pct));
    }
    function onDown(e){ e.preventDefault(); dragging=true; ba.setPointerCapture(e.pointerId); setSplit(e.clientX); reportBaInteraction(); }
    function onMove(e){ if(!dragging) return; e.preventDefault(); setSplit(e.clientX); }
    function onUp(){ dragging=false; }
    ba.addEventListener("pointerdown",onDown);
    ba.addEventListener("pointermove",onMove);
    ba.addEventListener("pointerup",onUp);
    ba.addEventListener("pointercancel",onUp);
    ba.addEventListener("touchstart",function(e){ e.preventDefault(); reportBaInteraction(); },{ passive:false });
    ba.addEventListener("touchmove",function(e){ e.preventDefault(); setSplit(e.touches[0].clientX); },{ passive:false });
    ba.setAttribute("role","slider");
    ba.setAttribute("tabindex","0");
    ba.setAttribute("aria-label","Drag to compare before and after");
    ba.setAttribute("aria-valuemin","0");
    ba.setAttribute("aria-valuemax","100");
    ba.setAttribute("aria-valuenow","50");
    ba.addEventListener("keydown",function(e){
      var current=parseFloat(ba.style.getPropertyValue("--split"))||50;
      var step=5;
      if(e.key==="ArrowLeft"){ e.preventDefault(); current=clamp(current-step,2,98); }
      else if(e.key==="ArrowRight"){ e.preventDefault(); current=clamp(current+step,2,98); }
      else if(e.key==="Home"){ e.preventDefault(); current=2; }
      else if(e.key==="End"){ e.preventDefault(); current=98; }
      else if(e.key==="0"){ e.preventDefault(); current=50; }
      else return;
      ba.style.setProperty("--split",current+"%");
      ba.setAttribute("aria-valuenow",Math.round(current));
      reportBaInteraction();
    });
    if(handle){
      onEnterOnce(ba,function(){
        handle.classList.add("pulse-once");
        setTimeout(function(){ handle.classList.remove("pulse-once"); },1200);
      });
    }
  });

  /* --- FAQ accordion (single open, CSS grid-rows handles the animation) --- */
  document.querySelectorAll(".faq-q").forEach(function(q){
    q.addEventListener("click",function(){
      var item=q.closest(".faq-item");
      var isOpen=item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach(function(i){
        i.classList.remove("open");
        var btn=i.querySelector(".faq-q");
        if(btn) btn.setAttribute("aria-expanded","false");
      });
      if(!isOpen){
        item.classList.add("open");
        q.setAttribute("aria-expanded","true");
      }
    });
    q.addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){ e.preventDefault(); q.click(); }
    });
  });

  /* --- deep FAQ accordion (homepage oxblood section) --- */
  document.querySelectorAll(".faq-deep-q").forEach(function(q){
    q.addEventListener("click",function(){
      var item=q.closest(".faq-deep-item");
      var isOpen=item.classList.contains("open");
      document.querySelectorAll(".faq-deep-item").forEach(function(i){
        i.classList.remove("open");
        var btn=i.querySelector(".faq-deep-q");
        if(btn) btn.setAttribute("aria-expanded","false");
      });
      if(!isOpen){
        item.classList.add("open");
        q.setAttribute("aria-expanded","true");
      }
    });
    q.addEventListener("keydown",function(e){
      if(e.key==="Enter"||e.key===" "){ e.preventDefault(); q.click(); }
    });
  });

  /* --- seasonal priority config ---
     Drives the JS-controlled seasonal pieces (popup content + which
     quote-modal service is offered first/highlighted). This is a
     static site with no templating, so hero/section copy for next
     season still needs a manual HTML edit at the <!-- SEASONAL -->
     comment anchors in each page — this object does not (and can't)
     rewrite markup on its own. */
  var YB_SEASON={ primary:"tree-trimming", secondary:"snow-commercial" };

  /* ============================================================
     QUOTE MODAL  (5-step wizard, shared by every "Get a Free
     Estimate" CTA sitewide)
     ============================================================ */
  var QM_SERVICES=[
    {id:"tree-removal",label:"Tree Removal"},
    {id:"storm-tree",label:"Storm Damage / Emergency Tree"},
    {id:"tree-trimming",label:"Tree Trimming"},
    {id:"snow-removal",label:"Snow Removal"},
    {id:"commercial",label:"Commercial Maintenance"},
    {id:"landscaping",label:"Landscaping"},
    {id:"lawn-maintenance",label:"Lawn Maintenance"},
    {id:"retaining-wall",label:"Retaining Wall"},
    {id:"hardscaping",label:"Hardscaping"},
    {id:"irrigation",label:"Irrigation"},
    {id:"sprinkler-blowout",label:"Sprinkler Blowout"},
    {id:"not-sure",label:"Not Sure Yet"}
  ];
  var QM_TIMELINES=[
    {id:"asap",label:"ASAP"},
    {id:"30-days",label:"Within 30 Days"},
    {id:"1-3-months",label:"1–3 Months"},
    {id:"planning",label:"Just Planning"}
  ];
  var QM_STEPS=[
    {label:"Location"},{label:"Project"},{label:"Timeline"},{label:"Details"},{label:"Contact"}
  ];
  /* lead emails carry the readable label (e.g. "Tree Removal"), matching the page forms */
  function qmLabel(list,id){
    for(var i=0;i<list.length;i++){ if(list[i].id===id) return list[i].label; }
    return id;
  }

  (function initQuoteModal(){
    var backdrop=document.getElementById("qmBackdrop");
    if(!backdrop) return;
    var modal=backdrop.querySelector(".qm-modal");
    var closeBtn=document.getElementById("qmClose");
    var progressEl=document.getElementById("qmProgress");
    var bodyEl=document.getElementById("qmBody");
    var footerEl=document.getElementById("qmFooter");
    var lastFocus=null;
    var step=1;
    var submitted=false;
    var submitError="";
    var data={zip:"",service:"",timeline:"",details:"",photoName:"",firstName:"",lastName:"",phone:"",email:""};
    var errors={};

    function renderProgress(){
      progressEl.innerHTML="";
      QM_STEPS.forEach(function(s,i){
        var n=i+1;
        var wrap=document.createElement("div");
        wrap.className="qm-step-ind"+(n===step?" active":"")+(n<step?" done":"");
        wrap.innerHTML='<div class="qm-step-circle">'+(n<step?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>':n)+'</div><div class="qm-step-lbl">'+s.label+"</div>";
        progressEl.appendChild(wrap);
      });
    }

    function fieldRow(label,id,type,extra){
      extra=extra||{};
      var err=errors[id];
      return '<div class="qm-field-group">'+
        '<label class="qm-label" for="qm_'+id+'">'+label+'</label>'+
        '<input class="qm-input" id="qm_'+id+'" name="'+id+'" type="'+type+'" value="'+(data[id]||"").replace(/"/g,"&quot;")+'"'+
        (extra.placeholder?' placeholder="'+extra.placeholder+'"':'')+
        (extra.autocomplete?' autocomplete="'+extra.autocomplete+'"':'')+
        (extra.inputmode?' inputmode="'+extra.inputmode+'"':'')+
        ' aria-invalid="'+(err?"true":"false")+'"'+(err?' aria-describedby="qm_'+id+'_err"':'')+'>'+
        (err?'<span class="qm-err" id="qm_'+id+'_err">'+err+'</span>':'')+
        '</div>';
    }

    function renderStep(){
      renderProgress();
      var html="";
      if(step===1){
        html+='<h3>Where Is The Project?</h3><span class="qm-sub">Enter your ZIP code so we can confirm your service area.</span>';
        html+=fieldRow("ZIP Code*","zip","text",{placeholder:"98801",inputmode:"numeric",autocomplete:"postal-code"});
      } else if(step===2){
        html+='<h3>What Can We Help With?</h3><span class="qm-sub">Choose the service that fits best.</span>';
        html+='<div class="qm-card-grid" role="group" aria-label="Service">';
        QM_SERVICES.forEach(function(s){
          html+='<button type="button" class="qm-card'+(data.service===s.id?" sel":"")+'" data-service="'+s.id+'">'+
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6L9 17l-5-5" style="display:'+(data.service===s.id?'block':'none')+'"/><circle cx="12" cy="12" r="9" style="display:'+(data.service===s.id?'none':'block')+'"/></svg>'+
            s.label+'</button>';
        });
        html+='</div>';
        if(errors.service) html+='<span class="qm-err">'+errors.service+'</span>';
      } else if(step===3){
        html+='<h3>When Are You Looking To Start?</h3><span class="qm-sub">This helps us plan your site visit.</span>';
        html+='<div class="qm-card-grid" role="group" aria-label="Timeline">';
        QM_TIMELINES.forEach(function(t){
          html+='<button type="button" class="qm-card'+(data.timeline===t.id?" sel":"")+'" data-timeline="'+t.id+'">'+t.label+'</button>';
        });
        html+='</div>';
        if(errors.timeline) html+='<span class="qm-err">'+errors.timeline+'</span>';
      } else if(step===4){
        html+='<h3>Tell Us About The Project</h3><span class="qm-sub">Optional, but it helps us prep for your estimate.</span>';
        html+='<textarea class="qm-textarea" id="qm_details" name="details" placeholder="Size, scope, access, anything we should know...">'+(data.details||"")+'</textarea>';
        html+='<label class="qm-file-label" for="qm_photo"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg><span>'+(data.photoName?data.photoName:"Attach a photo (optional)")+'</span><input type="file" id="qm_photo" name="photo" accept="image/*"></label>';
      } else if(step===5){
        if(submitted){
          html+='<div class="qm-success"><div class="qm-success-icon"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg></div>'+
            '<h3>Request Received.</h3>'+
            '<p>Thanks, '+(data.firstName||"there")+'. Young Bucks received your project request and will follow up to schedule your estimate. For an active tree emergency, <a href="tel:+15094705684" aria-label="Call Young Bucks Landscaping" style="color:var(--red);font-weight:700">Call Now</a>.</p>'+
            '<button type="button" class="btn btn-ink" id="qmDone">Close</button></div>';
        } else {
          html+='<h3>Tell Us How To Reach You</h3><span class="qm-sub">We\'ll follow up to confirm your estimate.</span>';
          html+='<div class="qm-field-row">'+
            fieldRow("First Name*","firstName","text",{autocomplete:"given-name"})+
            fieldRow("Last Name*","lastName","text",{autocomplete:"family-name"})+
          '</div>';
          html+='<div class="qm-field-row">'+
            fieldRow("Phone","phone","tel",{placeholder:"(509) 000-0000",autocomplete:"tel"})+
            fieldRow("Email","email","email",{autocomplete:"email"})+
            '<p class="field-hint">Add a phone number or an email address so we can reach you. At least one is required.</p>'+
          '</div>';
          if(submitError) html+='<div class="qm-submit-error" role="alert">'+submitError+'</div>';
        }
      }
      bodyEl.innerHTML=html;
      bindStepInputs();
      renderFooter();
    }

    function bindStepInputs(){
      if(step===1){
        var zip=document.getElementById("qm_zip");
        if(zip) zip.addEventListener("input",function(){ data.zip=zip.value; });
      } else if(step===2){
        bodyEl.querySelectorAll("[data-service]").forEach(function(btn){
          btn.addEventListener("click",function(){ data.service=btn.getAttribute("data-service"); renderStep(); });
        });
      } else if(step===3){
        bodyEl.querySelectorAll("[data-timeline]").forEach(function(btn){
          btn.addEventListener("click",function(){ data.timeline=btn.getAttribute("data-timeline"); renderStep(); });
        });
      } else if(step===4){
        var ta=document.getElementById("qm_details");
        if(ta) ta.addEventListener("input",function(){ data.details=ta.value; });
        var file=document.getElementById("qm_photo");
        if(file) file.addEventListener("change",function(){
          data.photoName=file.files&&file.files[0]?file.files[0].name:"";
          var lbl=bodyEl.querySelector(".qm-file-label span");
          if(lbl) lbl.textContent=data.photoName||"Attach a photo (optional)";
        });
      } else if(step===5&&!submitted){
        ["firstName","lastName","phone","email"].forEach(function(id){
          var el=document.getElementById("qm_"+id);
          if(el) el.addEventListener("input",function(){ data[id]=el.value; });
        });
      }
    }

    function validateStep(){
      errors={};
      if(step===1){
        if(!/^\d{5}$/.test((data.zip||"").trim())) errors.zip="Enter a valid 5-digit ZIP code.";
      } else if(step===2){
        if(!data.service) errors.service="Select a service to continue.";
      } else if(step===3){
        if(!data.timeline) errors.timeline="Select a timeline to continue.";
      } else if(step===5){
        if(!(data.firstName||"").trim()) errors.firstName="First name is required.";
        if(!(data.lastName||"").trim()) errors.lastName="Last name is required.";
        /* at least one contact method: phone or email (same rule as the page forms) */
        var qPhone=(data.phone||"").trim(), qEmail=(data.email||"").trim();
        if(!qPhone && !qEmail){
          errors.phone="Add a phone number or an email address so we can reach you.";
        } else {
          if(qPhone && !/^[\d\s()+-]{7,}$/.test(qPhone)) errors.phone="Enter a valid phone number.";
          if(qEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(qEmail)) errors.email="Enter a valid email address.";
        }
      }
      return Object.keys(errors).length===0;
    }

    function renderFooter(){
      if(step===5&&submitted){ footerEl.innerHTML=""; footerEl.style.display="none"; return; }
      footerEl.style.display="flex";
      var backHtml=step>1?'<button type="button" class="btn btn-outline" id="qmBack"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-right:2px"><path d="M15 18l-6-6 6-6"/></svg>Back</button>':'<span></span>';
      var nextLabel=step===5?"Request My Estimate":"Continue";
      footerEl.innerHTML=backHtml+'<button type="button" class="btn btn-red" id="qmNext">'+nextLabel+' <span class="arr">→</span></button>';
      var back=document.getElementById("qmBack");
      if(back) back.addEventListener("click",function(){ step=Math.max(1,step-1); renderStep(); });
      var next=document.getElementById("qmNext");
      if(next) next.addEventListener("click",onNext);
    }

    function onNext(){
      if(!validateStep()){ renderStep(); return; }
      if(step<5){
        if(step===1) track("quote_start",{page_path:location.pathname});
        step++;
        renderStep();
        return;
      }
      submitQuote();
    }

    var submitting=false;
    var leadSent=false;
    function submitQuote(){
      if(submitting) return;
      submitting=true;
      submitError="";
      var next=document.getElementById("qmNext");
      if(next){ next.disabled=true; next.textContent="Sending..."; }
      var fd=new FormData();
      fd.append("access_key",WEB3FORMS_ACCESS_KEY);
      /* honeypot: the hidden botcheck checkbox is never ticked by people; if it is, Web3Forms rejects the lead */
      var hp=document.querySelector("#qmBackdrop input[name=botcheck]");
      if(hp&&hp.checked) fd.append("botcheck","on");
      window.__ybFormBusy=true;
      fd.append("subject","New estimate request from www.youngbuckslandscapingllc.com (quote modal)");
      fd.append("from_name","Young Bucks Website");
      fd.append("zip_code",data.zip);
      fd.append("service",qmLabel(QM_SERVICES,data.service));
      fd.append("timeline",qmLabel(QM_TIMELINES,data.timeline));
      fd.append("message",data.details);
      fd.append("first_name",data.firstName);
      fd.append("last_name",data.lastName);
      fd.append("phone",data.phone);
      fd.append("email",data.email);
      fetch(WEB3FORMS_ENDPOINT,{method:"POST",headers:{Accept:"application/json"},body:fd})
        .then(function(r){ return r.json(); })
        .then(function(res){
          submitting=false;
          window.__ybFormBusy=false;
          if(res && res.success){
            submitted=true;
            if(!leadSent){
              leadSent=true;
              track("generate_lead",Object.assign({page_path:location.pathname,service:data.service},leadParams("quote_modal",data.service)));
            }
            trackClarity("quote_submit");
            renderStep();
          } else {
            submitError='We couldn\'t send your request. Please try again or <a href="tel:+15094705684" aria-label="Call Young Bucks Landscaping" style="color:var(--red-dark);font-weight:700;text-decoration:underline">Call Now</a>.';
            renderStep();
          }
        })
        .catch(function(){
          submitting=false;
          window.__ybFormBusy=false;
          submitError='Unable to send. Please check your connection and try again, or <a href="tel:+15094705684" aria-label="Call Young Bucks Landscaping" style="color:var(--red-dark);font-weight:700;text-decoration:underline">Call Now</a>.';
          renderStep();
        });
    }

    function getFocusableQm(){
      return Array.prototype.slice.call(modal.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'));
    }
    function onQmKeydown(e){
      if(!backdrop.classList.contains("open")) return;
      if(e.key==="Escape"){ e.preventDefault(); closeModal(); return; }
      if(e.key==="Tab"){
        var focusables=getFocusableQm();
        if(!focusables.length) return;
        var first=focusables[0], last=focusables[focusables.length-1];
        if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
      }
    }

    window.__qmIsOpen=false;
    function openModal(presetService){
      lastFocus=document.activeElement;
      step=1; submitted=false; submitting=false;
      errors={}; submitError="";
      data={zip:"",service:presetService||"",timeline:"",details:"",photoName:"",firstName:"",lastName:"",phone:"",email:""};
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden","false");
      document.body.style.overflow="hidden";
      window.__qmIsOpen=true;
      renderStep();
      document.addEventListener("keydown",onQmKeydown,true);
      setTimeout(function(){ var f=getFocusableQm(); if(f.length) f[0].focus(); },50);
      track("quote_open",{page_path:location.pathname});
      trackClarity("quote_open");
      closePromo();
    }
    function closeModal(){
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden","true");
      document.body.style.overflow="";
      window.__qmIsOpen=false;
      document.removeEventListener("keydown",onQmKeydown,true);
      if(lastFocus&&typeof lastFocus.focus==="function") lastFocus.focus();
    }

    bodyEl.addEventListener("click",function(e){
      if(e.target&&e.target.id==="qmDone") closeModal();
    });
    if(closeBtn) closeBtn.addEventListener("click",closeModal);
    backdrop.addEventListener("mousedown",function(e){ if(e.target===backdrop) closeModal(); });

    document.querySelectorAll("[data-open-quote]").forEach(function(trigger){
      trigger.addEventListener("click",function(e){
        e.preventDefault();
        openModal(trigger.getAttribute("data-service")||"");
        track("service_cta_click",{page_path:location.pathname,placement:trigger.getAttribute("data-placement")||"unknown"});
      });
    });

    window.YB_openQuoteModal=openModal;
  })();

  /* ============================================================
     PROMOTIONAL POPUP
     ============================================================ */
  var PROMO_KEY="youngBucks.promoPopupDismissed";
  /* a dismissal (or a click on one of its buttons) is remembered in this browser for 30 days */
  var PROMO_QUIET_MS=30*24*60*60*1000;
  /* phones: the popup opens there too (Jay, 2026-12-07) */
  var PROMO_ON_PHONES=false;
  function promoDismissed(){
    try{
      var t=parseInt(localStorage.getItem(PROMO_KEY)||"0",10);
      if(t&&(Date.now()-t)<PROMO_QUIET_MS) return true;
      return sessionStorage.getItem(PROMO_KEY)==="1";
    }catch(e){ return false; }
  }
  function setPromoDismissed(){
    try{ sessionStorage.setItem(PROMO_KEY,"1"); }catch(e){}
    try{ localStorage.setItem(PROMO_KEY,String(Date.now())); }catch(e){}
  }
  function closePromo(){
    var pb=document.getElementById("promoBackdrop");
    if(pb) pb.classList.remove("open");
  }

  (function initPromo(){
    var backdrop=document.getElementById("promoBackdrop");
    if(!backdrop||promoDismissed()) return;
    var closeBtn=document.getElementById("promoClose");
    var dismissBtn=document.getElementById("promoDismiss");
    var scheduleBtn=document.getElementById("promoSchedule");
    var shown=false;

    /* once per visit: a session flag stops a second popup on later pages */
    var SHOWN_KEY="youngBucks.promoPopupShownThisVisit";
    function shownThisVisit(){ try{ return sessionStorage.getItem(SHOWN_KEY)==="1"; }catch(e){ return false; } }
    function markShownThisVisit(){ try{ sessionStorage.setItem(SHOWN_KEY,"1"); }catch(e){} }
    /* phones: no automatic popup, so testimonials and content stay clear */
    var isPhone=!PROMO_ON_PHONES&&window.matchMedia&&window.matchMedia("(max-width: 640px)").matches;
    function videoPlaying(){
      return [].some.call(document.querySelectorAll("video:not(.hero-bg-video)"),function(v){ return !v.paused&&!v.ended; });
    }
    function show(){
      /* never over the quote modal, an active form submission, or a phone screen */
      if(shown||promoDismissed()||shownThisVisit()||isPhone) return;
      /* busy (form sending or quote modal open): try again shortly rather than giving up for this visit */
      if(window.__qmIsOpen||window.__ybFormBusy){ setTimeout(show,3000); return; }
      if(videoPlaying()){
        /* wait for playback to stop, then try again */
        [].forEach.call(document.querySelectorAll("video:not(.hero-bg-video)"),function(v){
          v.addEventListener("pause",function(){ setTimeout(show,400); },{once:true});
          v.addEventListener("ended",function(){ setTimeout(show,400); },{once:true});
        });
        return;
      }
      shown=true;
      markShownThisVisit();
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden","false");
      track("promo_view",{page_path:location.pathname,promo:"winter_tree_safety"});
      trackClarity("promo_shown");
    }
    /* following an estimate link closes the popup without saving a dismissal */
    document.addEventListener("click",function(e){
      if(e.target&&e.target.closest&&e.target.closest("[data-estimate-link]")&&backdrop.classList.contains("open")){
        backdrop.classList.remove("open");
        backdrop.setAttribute("aria-hidden","true");
      }
    },true);
    /* if a video starts while the popup is open, close it without persisting a dismissal */
    document.addEventListener("play",function(e){
      if(e.target&&e.target.tagName==="VIDEO"&&!e.target.classList.contains("hero-bg-video")&&backdrop.classList.contains("open")){
        backdrop.classList.remove("open");
        backdrop.setAttribute("aria-hidden","true");
      }
    },true);
    function dismiss(reason){
      var wasOpen=backdrop.classList.contains("open");
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden","true");
      setPromoDismissed();
      if(wasOpen&&typeof reason==="string") track("promo_dismiss",{page_path:location.pathname,promo:"winter_tree_safety",method:reason});
    }

    var delay=12000+Math.random()*6000;
    var timer=setTimeout(show,delay);
    function onScrollTrigger(){
      var doc=document.documentElement;
      var scrolled=(doc.scrollTop)/(doc.scrollHeight-doc.clientHeight);
      if(scrolled>=0.45){
        clearTimeout(timer);
        window.removeEventListener("scroll",onScrollTrigger);
        show();
      }
    }
    window.addEventListener("scroll",onScrollTrigger,{passive:true});

    if(closeBtn) closeBtn.addEventListener("click",function(){ dismiss("close_button"); });
    if(dismissBtn) dismissBtn.addEventListener("click",function(){ dismiss("no_thanks"); });
    backdrop.addEventListener("mousedown",function(e){ if(e.target===backdrop) dismiss("backdrop"); });
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape"&&backdrop.classList.contains("open")) dismiss("escape");
    });
    if(scheduleBtn){
      /* a real link to /contact#estimate; the season's service and this page ride along for attribution */
      scheduleBtn.setAttribute("href",estimateHref(YB_SEASON.primary,"promo_popup"));
      scheduleBtn.addEventListener("click",function(){
        track("promo_cta_click",{page_path:location.pathname,promo:"winter_tree_safety",cta:"estimate"});
        dismiss();
      });
    }
    /* the call button is counted once, as click_to_call (placement promo_popup), by the shared phone handler */
    [].forEach.call(backdrop.querySelectorAll("[data-promo-cta]"),function(el){
      el.addEventListener("click",function(){
        track("promo_cta_click",{page_path:location.pathname,promo:"winter_tree_safety",cta:el.getAttribute("data-promo-cta")});
        setPromoDismissed();
      });
    });
  })();

  /* ============================================================
     HERO BACKGROUND VIDEO
     The poster image is the first paint. The video file is only
     requested on wider screens with motion allowed and no data
     saver or slow connection, so phones keep the still photo.
     ============================================================ */
  (function initHeroVideo(){
    var v=document.querySelector("video.hero-bg-video[data-src]");
    if(!v) return;
    var mm=window.matchMedia;
    if(mm&&mm("(prefers-reduced-motion: reduce)").matches) return;
    if(mm&&mm("(max-width: 640px)").matches) return;
    var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
    if(c&&(c.saveData||/(^|-)2g$|^3g$/.test(c.effectiveType||""))) return;
    function start(){
      v.muted=true;
      v.src=v.getAttribute("data-src");
      v.addEventListener("playing",function(){ v.classList.add("is-playing"); },{once:true});
      var p=v.play();
      if(p&&p.catch) p.catch(function(){ /* autoplay refused: the poster stays */ });
    }
    if(document.readyState==="complete") start();
    else window.addEventListener("load",start,{once:true});
  })();

  /* ============================================================
     FLOATING CONTACT BUTTON
     ============================================================ */
  (function initFab(){
    var fab=document.getElementById("fab");
    if(!fab) return;
    var btn=document.getElementById("fabBtn");
    var menu=fab.querySelector(".fab-menu");
    function toggle(open){
      fab.classList.toggle("open",open);
      btn.setAttribute("aria-expanded",String(open));
    }
    function showFab(){ if(window.scrollY>400) fab.classList.add("is-visible"); else fab.classList.remove("is-visible"); }
    window.addEventListener("scroll",showFab,{passive:true});
    showFab();
    btn.addEventListener("click",function(){ toggle(!fab.classList.contains("open")); });
    document.addEventListener("click",function(e){
      if(fab.classList.contains("open")&&!fab.contains(e.target)) toggle(false);
    });
    document.addEventListener("keydown",function(e){
      if(e.key==="Escape"&&fab.classList.contains("open")){ toggle(false); btn.focus(); }
    });
    menu.querySelectorAll('a[href^="tel:"]').forEach(function(a){
      a.addEventListener("click",function(){ track("click_to_call",{page_path:location.pathname,placement:"floating_button"}); trackClarity("phone_click"); });
    });
  })();


  /* ============================================================
     ESTIMATE LINKS → /contact#estimate (one short form)
     Buttons are real links, so they work without JavaScript. Here we add the
     page the visitor came from (src) and the button placement (cta) for
     attribution, and on the contact page we scroll to the form instead.
     ============================================================ */
  var EST_LABELS={"tree-removal":"Tree Removal","storm-tree":"Storm Damage / Emergency Tree Work","tree-trimming":"Tree Trimming",
    "snow-removal":"Snow Removal","snow-commercial":"Commercial Snow & Ice Management","commercial":"Commercial Property Maintenance",
    "landscaping":"Landscaping","lawn-maintenance":"Lawn Maintenance","retaining-wall":"Retaining Wall","hardscaping":"Hardscaping",
    "irrigation":"Irrigation Repair","sprinkler-blowout":"Sprinkler Blowout / Winterization","not-sure":"Other / Not Sure"};
  function estimateHref(service,placement){
    var q=[];
    if(service) q.push("service="+encodeURIComponent(service));
    q.push("src="+encodeURIComponent(location.pathname));
    if(placement) q.push("cta="+encodeURIComponent(placement));
    return "/contact?"+q.join("&")+"#estimate";
  }
  function prefillEstimate(form,service,src,cta){
    if(!form) return;
    var sel=form.querySelector("[name=service]");
    if(sel&&service&&EST_LABELS[service]){
      for(var i=0;i<sel.options.length;i++){ if(sel.options[i].text===EST_LABELS[service]){ sel.selectedIndex=i; break; } }
    }
    var sp=form.querySelector("[name=source_page]");
    if(sp&&src) sp.value=src;
    if(cta) form.setAttribute("data-cta",cta);
  }
  var estForm=document.querySelector("#estimate .estimate-form");
  if(estForm){
    var qs=new URLSearchParams(location.search);
    var refPath="";
    try{ var r=document.referrer?new URL(document.referrer):null; if(r&&r.host===location.host) refPath=r.pathname; }catch(e){}
    var srcParam=qs.get("src");
    var srcPath=(srcParam&&srcParam.charAt(0)==="/")?srcParam:(refPath||location.pathname);
    prefillEstimate(estForm,qs.get("service")||"",srcPath,qs.get("cta")||"");
  }
  document.addEventListener("click",function(e){
    var a=e.target&&e.target.closest?e.target.closest("[data-estimate-link]"):null;
    if(!a) return;
    var svc=a.getAttribute("data-service")||"", pl=a.getAttribute("data-placement")||"unknown";
    track("service_cta_click",{page_path:location.pathname,placement:pl});
    if(estForm){
      e.preventDefault();
      prefillEstimate(estForm,svc,location.pathname,pl);
      var anchor=document.getElementById("estimate");
      if(anchor) anchor.scrollIntoView({behavior:"smooth",block:"start"});
      var nameEl=estForm.querySelector("[name=name]");
      if(nameEl) setTimeout(function(){ try{ nameEl.focus({preventScroll:true}); }catch(err){ nameEl.focus(); } },450);
      return;
    }
    a.setAttribute("href",estimateHref(svc,pl));
  },true);

  /* --- Web3Forms AJAX submit (contact page + homepage consultation form) --- */
  var contactForms=document.querySelectorAll(".w3f-form");
  contactForms.forEach(function(form){
    var started=false;
    var submittingForm=false;
    var leadSent=false;
    var btn=form.querySelector("[type=submit]");
    var btnDefaultLabel=btn?btn.innerHTML:"";
    var success=form.nextElementSibling;
    var errEl=document.createElement("div");
    errEl.className="field-submit-error";
    errEl.setAttribute("role","alert");
    errEl.hidden=true;
    form.appendChild(errEl);

    form.addEventListener("focusin",function(){
      if(started) return;
      started=true;
      track("quote_start",{page_path:location.pathname});
      trackClarity("quote_open");
    },{once:true});

    form.addEventListener("submit",function(e){
      e.preventDefault();
      if(submittingForm) return;
      /* at least one contact method: phone or email */
      var phoneEl=form.querySelector("[name=phone]"), emailEl=form.querySelector("[name=email]");
      var hasPhone=!!(phoneEl&&phoneEl.value.trim()), hasEmail=!!(emailEl&&emailEl.value.trim());
      if(!hasPhone&&!hasEmail){
        errEl.textContent="Please add a phone number or an email address so we can reach you.";
        errEl.hidden=false;
        if(phoneEl){ phoneEl.setAttribute("aria-invalid","true"); phoneEl.focus(); }
        track("form_error",{page_path:location.pathname,form_type:form.getAttribute("data-form-type")||"contact",reason:"missing_contact"});
        return;
      }
      if(phoneEl) phoneEl.removeAttribute("aria-invalid");
      /* one visible name field; the lead email and CRM still receive first_name / last_name */
      var fullEl=form.querySelector("[name=name]");
      if(fullEl){
        var parts=fullEl.value.trim().split(/\s+/);
        var fn=form.querySelector("[name=first_name]"), ln=form.querySelector("[name=last_name]");
        if(fn) fn.value=parts.shift()||"";
        if(ln) ln.value=parts.join(" ");
      }
      submittingForm=true;
      window.__ybFormBusy=true;
      errEl.hidden=true;
      if(btn){ btn.disabled=true; btn.textContent="Sending..."; }
      var fd=new FormData(form);
      fd.set("access_key",WEB3FORMS_ACCESS_KEY);
      fetch(WEB3FORMS_ENDPOINT,{
        method:"POST",
        headers:{ "Accept":"application/json" },
        body:fd
      })
      .then(function(r){ return r.json(); })
      .then(function(data){
        submittingForm=false;
        window.__ybFormBusy=false;
        if(data && data.success){
          form.style.display="none";
          if(success){ success.hidden=false; try{ success.focus({preventScroll:true}); }catch(err){} success.scrollIntoView({block:"center"}); }
          if(!leadSent){
            leadSent=true;
            var svcEl=form.querySelector("[name=service]");
            var srcEl=form.querySelector("[name=source_page]");
            var lp=leadParams(form.getAttribute("data-form-type")||"contact",svcEl?svcEl.value:"",srcEl&&srcEl.value?srcEl.value:"");
            if(form.getAttribute("data-cta")) lp.cta_placement=form.getAttribute("data-cta");
            track("generate_lead",Object.assign({page_path:location.pathname},lp));
          }
          trackClarity("quote_submit");
        } else {
          if(btn){ btn.disabled=false; btn.innerHTML=btnDefaultLabel; }
          errEl.innerHTML='We couldn\'t send your request. Please try again or <a href="tel:+15094705684" aria-label="Call Young Bucks Landscaping" style="color:var(--red-dark);font-weight:700;text-decoration:underline">Call Now</a>.';
          errEl.hidden=false;
          track("form_error",{page_path:location.pathname,form_type:form.getAttribute("data-form-type")||"contact",reason:"send_failed"});
        }
      })
      .catch(function(){
        submittingForm=false;
        window.__ybFormBusy=false;
        if(btn){ btn.disabled=false; btn.innerHTML=btnDefaultLabel; }
        errEl.innerHTML='Unable to send. Please check your connection and try again, or <a href="tel:+15094705684" aria-label="Call Young Bucks Landscaping" style="color:var(--red-dark);font-weight:700;text-decoration:underline">Call Now</a>.';
        errEl.hidden=false;
        track("form_error",{page_path:location.pathname,form_type:form.getAttribute("data-form-type")||"contact",reason:"network"});
      });
    });
  });

  /* --- click-to-call / email tracking --- */
  function placementFor(el){
    if(el.closest(".mobile-cta-bar")) return "mobile_bar";
    if(el.closest(".promo-modal")) return "promo_popup";
    if(el.closest(".fab")) return "floating_button";
    if(el.closest(".nav")) return "header";
    if(el.closest(".page-hero")) return "hero";
    if(el.closest(".footer")) return "footer";
    if(el.closest(".drawer")) return "mobile_menu";
    if(el.closest(".form-card,.contact-info-block,.media-form")) return "contact_page";
    if(el.closest(".cta,.faq-deep,.dark-feature,.util-bar")) return "cta_section";
    return "body";
  }
  document.querySelectorAll('a[href^="tel:"]').forEach(function(a){
    a.addEventListener("click",function(){
      track("click_to_call",{page_path:location.pathname,placement:placementFor(a)});
      trackClarity("phone_click");
    });
  });
  document.querySelectorAll('a[href^="mailto:"]').forEach(function(a){
    a.addEventListener("click",function(){
      track("email_click",{page_path:location.pathname,placement:placementFor(a)});
    });
  });
  /* --- mobile conversion bar (injected once, all pages) --- */
  if(!document.querySelector(".mobile-cta-bar")){
    var bar=document.createElement("div");
    bar.className="mobile-cta-bar";
    bar.innerHTML=
      '<a href="tel:+15094705684" aria-label="Call Young Bucks Landscaping" class="mcb-call">Call Now</a>'+
      '<a href="/contact#estimate" class="mcb-quote" data-estimate-link data-placement="mobile_bar">Get Free Estimate</a>';
    document.body.appendChild(bar);
    bar.querySelectorAll('a[href^="tel:"]').forEach(function(a){
      a.addEventListener("click",function(){
        track("click_to_call",{page_path:location.pathname,placement:"mobile_bar"});
        trackClarity("phone_click");
      });
    });
    /* carry the page's service (set on the floating/menu estimate link) into the form */
    var pageLink=document.querySelector('#fab [data-estimate-link][data-service]')||document.querySelector('[data-estimate-link][data-service][data-placement="mobile_menu"]');
    var barQuote=bar.querySelector(".mcb-quote");
    if(pageLink){ barQuote.setAttribute("data-service",pageLink.getAttribute("data-service")); barQuote.setAttribute("href","/contact?service="+encodeURIComponent(pageLink.getAttribute("data-service"))+"#estimate"); }
  }

  /* --- year stamp --- */
  var y=document.getElementById("yr");
  if(y) y.textContent=new Date().getFullYear();
})();

/* --- desktop Services menu: click/tap toggle, Escape, outside click, focus leave --- */
(function(){
  var dd=document.getElementById("navDd");
  if(!dd) return;
  var btn=dd.querySelector(".nav-dd-btn");
  function setOpen(on){dd.classList.toggle("open",on);btn.setAttribute("aria-expanded",on?"true":"false");}
  btn.addEventListener("click",function(e){e.stopPropagation();setOpen(!dd.classList.contains("open"));});
  document.addEventListener("click",function(e){if(!dd.contains(e.target)) setOpen(false);});
  dd.addEventListener("keydown",function(e){if(e.key==="Escape"&&dd.classList.contains("open")){setOpen(false);btn.focus();}});
  dd.addEventListener("focusout",function(e){if(e.relatedTarget&&!dd.contains(e.relatedTarget)) setOpen(false);});
})();

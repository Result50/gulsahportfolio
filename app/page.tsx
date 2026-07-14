/* eslint-disable */
// @ts-nocheck
"use client";

import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    // ---------- custom cursor ----------
      const cur=document.getElementById('cursor');
      let cx=innerWidth/2,cy=innerHeight/2,tx=cx,ty=cy;
      addEventListener('mousemove',e=>{tx=e.clientX;ty=e.clientY;cur.classList.remove('hidden');});
      addEventListener('mouseleave',()=>cur.classList.add('hidden'));
      (function loop(){cx+=(tx-cx)*.2;cy+=(ty-cy)*.2;cur.style.left=cx+'px';cur.style.top=cy+'px';requestAnimationFrame(loop);})();
      function bindHover(el){el.addEventListener('mouseenter',()=>cur.classList.add('ring'));el.addEventListener('mouseleave',()=>cur.classList.remove('ring'));}
      document.querySelectorAll('a,button,.flip-corner,.cover-closed,.chips span,.c-tile').forEach(bindHover);

      // ---------- nav ----------
      const header=document.getElementById('header');
      addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>60));
      const mb=document.getElementById('menuBtn'),nl=document.getElementById('navLinks');
      mb.onclick=()=>{mb.classList.toggle('open');nl.classList.toggle('open');};
      nl.querySelectorAll('a').forEach(a=>a.onclick=()=>{mb.classList.remove('open');nl.classList.remove('open');});

      // "Projelere geç" -> centre the book AND its controls, allowing for the fixed header
      function centerBook(){
        const stage=document.querySelector('.stage');   // book + controls together
        if(!stage) return;
        const headerH=(document.getElementById('header')?.offsetHeight)||70;
        const r=stage.getBoundingClientRect();
        const usable=window.innerHeight-headerH;        // space actually visible under the header
        const target=window.scrollY+r.top-headerH-Math.max(0,(usable-r.height)/2);
        window.scrollTo({top:Math.max(0,target),behavior:'smooth'});
      }
      // measure after layout settles, otherwise the first click lands short
      document.getElementById('toWork').addEventListener('click',e=>{
        e.preventDefault();
        requestAnimationFrame(()=>requestAnimationFrame(centerBook));
      });

      // ---------- load sequence ----------
      // Run straight away rather than waiting for window 'load': in Next.js the
      // component mounts after that event has already fired, so a listener here
      // would never run and the portrait/headline would stay invisible.
      function playIntro(){
        const pt=document.getElementById('portrait');
        if(pt) pt.classList.add('in');
        const fills=document.querySelectorAll('.intro-copy h1 .f');
        fills.forEach((f,i)=>{
          f.style.transition='transform .9s cubic-bezier(.2,.8,.2,1)';
          f.style.transitionDelay=(.15+i*.12)+'s';
          requestAnimationFrame(()=>{ f.style.transform='translateY(0)'; });
        });
      }
      requestAnimationFrame(()=>requestAnimationFrame(playIntro));

      // ---------- reveals ----------
      const io=new IntersectionObserver((es)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.14});
      document.querySelectorAll('[data-cv]').forEach(el=>io.observe(el));

      // ---------- page-flip sound (Web Audio, no files) ----------
      let audioCtx=null;
      function ensureAudio(){ if(!audioCtx){ try{ audioCtx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } }
      function paperFlip(){
        if(!audioCtx) return;
        const ctx=audioCtx, now=ctx.currentTime, dur=0.55;
        const len=Math.floor(ctx.sampleRate*dur);
        const buf=ctx.createBuffer(1, len, ctx.sampleRate);
        const d=buf.getChannelData(0);

        // Paper rustle = dense high-frequency crackle, not a low thump.
        // Build noise whose density swells in the middle (page passing) and
        // sprinkle sharp micro-transients on top (fibres separating).
        for(let i=0;i<len;i++){
          const t=i/len;
          // swell: quiet -> loud -> quiet, weighted slightly to the front
          const swell=Math.pow(Math.sin(Math.PI*Math.pow(t,0.85)),1.6);
          d[i]=(Math.random()*2-1)*swell*0.35;
        }
        // micro-crackles
        const crackles=26;
        for(let c=0;c<crackles;c++){
          const pos=Math.floor((0.1+Math.random()*0.85)*len);
          const amp=(0.15+Math.random()*0.5);
          for(let j=0;j<40 && pos+j<len;j++){
            d[pos+j]+=(Math.random()*2-1)*amp*Math.exp(-j/6);
          }
        }
        // normalise softly
        for(let i=0;i<len;i++){ d[i]=Math.max(-1,Math.min(1,d[i])); }

        const src=ctx.createBufferSource(); src.buffer=buf;

        // Kill the low end entirely -- that was the "bass drum" problem.
        const hp=ctx.createBiquadFilter(); hp.type='highpass';
        hp.frequency.setValueAtTime(1400, now);
        hp.Q.value=0.5;

        // Bright band that sweeps up then settles, like paper sliding past the ear.
        const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=0.6;
        bp.frequency.setValueAtTime(2600, now);
        bp.frequency.linearRampToValueAtTime(6500, now+dur*0.45);
        bp.frequency.linearRampToValueAtTime(3200, now+dur);

        const g=ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.32, now+0.07);
        g.gain.exponentialRampToValueAtTime(0.18, now+dur*0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, now+dur);

        src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(ctx.destination);
        src.start(now); src.stop(now+dur);
      }

      // ---------- FLIPBOOK ----------
      const projects=[
        {cat:'Konut', t:'Kıyı Evi', d:'Denize açılan iki kütle arasında, gölgeli bir avlu etrafında kurgulanan yazlık konut.', loc:'Çeşme', yr:'2025'},
        {cat:'Kültür', t:'Sanat Pavyonu', d:'Doğal ışığı tavandan süzen, esnek sergi mekânları sunan hafif bir kültür yapısı.', loc:'İzmir', yr:'2024'},
        {cat:'Restorasyon', t:'Taş Konak', d:'Tarihi taş dokuyu koruyarak çağdaş bir yaşam alanına dönüştürülen restorasyon.', loc:'Ayvalık', yr:'2023'},
        {cat:'Kamusal', t:'Meydan Düzenlemesi', d:'Yayaya öncelik veren, su ve gölge ögeleriyle tanımlanmış kentsel buluşma alanı.', loc:'İstanbul', yr:'2023'},
        {cat:'Konut', t:'İki Avlulu Ev', d:'Mahremiyet ve ışığı dengeleyen, iç içe iki avlu çevresinde örgütlenmiş aile konutu.', loc:'Bodrum', yr:'2022'}
      ];
      // Gerçek foto için pg-img içindeki .grid yerine <img src="..."> koyun.
      const imgPage=(p)=>`<div class="pg pg-img"><div class="grid"></div><div class="tag">${p.cat} · ${p.loc}</div></div>`;
      const txtPage=(p,i)=>`<div class="pg pg-txt"><div class="folio">${String(i+1).padStart(2,'0')}</div>
          <div><div class="cat">${p.cat}</div><h3>${p.t}</h3><p class="desc">${p.d}</p></div>
          <div class="meta"><span><b>${p.loc}</b></span><span>${p.yr}</span></div></div>`;
      const firstPage=()=>`<div class="pg pg-txt"><div class="folio">—</div><div><div class="cat">Portfolyo</div><h3>Işık, boşluk<br>ve malzeme</h3><p class="desc">Beş proje boyunca ilerleyen bir defter. Sağ köşeden çevirin.</p></div><div class="meta"><span><b>Cilt I</b></span><span>2022—25</span></div></div>`;
      const endPage=()=>`<div class="pg pg-end"><div class="fin">— son —</div><a href="#contact">Tüm projeler için yazın →</a></div>`;
      const blank=()=>`<div class="pg pg-blank"></div>`;

      const pages=[{t:'first'}];
      projects.forEach((p,i)=>{pages.push({t:'img',p,i});pages.push({t:'txt',p,i});});
      pages.push({t:'end'});
      if(pages.length%2) pages.push({t:'blank'});
      const render=(pg)=>pg.t==='first'?firstPage():pg.t==='img'?imgPage(pg.p):pg.t==='txt'?txtPage(pg.p,pg.i):pg.t==='end'?endPage():blank();

      const leavesData=[];
      for(let k=0;k*2<pages.length;k++) leavesData.push({front:pages[2*k],back:pages[2*k+1]||{t:'blank'}});
      const totalLeaves=leavesData.length;

      const leavesEl=document.getElementById('leaves');
      leavesData.forEach((ld,k)=>{
        const lf=document.createElement('div');lf.className='leaf';lf.style.zIndex=(totalLeaves-k)+10;
        lf.innerHTML=`<div class="face front">${render(ld.front)}</div><div class="face back">${render(ld.back)}</div>`;
        leavesEl.appendChild(lf);
      });
      const leaves=[...leavesEl.children];
      leaves.forEach(lf=>lf.querySelectorAll('a').forEach(bindHover));

      const book=document.getElementById('book'),coverClosed=document.getElementById('coverClosed');
      const countEl=document.getElementById('bCount');
      const bPrev=document.getElementById('bPrev'),bNext=document.getElementById('bNext');
      const cNext=document.getElementById('cNext'),cPrev=document.getElementById('cPrev');
      let current=0,opened=false,busy=false;

      function ui(){
        leaves.forEach((lf,k)=>{ lf.style.zIndex = k<current ? 10+k : 10+(totalLeaves-k); });
        countEl.textContent = !opened ? 'Kapak' : (current>=totalLeaves ? 'Son' : current+' / '+(totalLeaves-1));
        bPrev.disabled=!opened;
        bNext.disabled=opened&&current>=totalLeaves;
        cNext.style.display=(opened&&current<totalLeaves)?'block':'none';
        cPrev.style.display=(opened&&current>0)?'block':'none';
      }
      function openBook(){ if(opened) return; ensureAudio(); if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume(); opened=true; coverClosed.classList.add('gone'); book.classList.add('open'); paperFlip(); ui(); }
      function flipNext(){
        if(!opened){openBook();return;}
        if(busy||current>=totalLeaves) return; busy=true;
        ensureAudio(); if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume(); paperFlip();
        const lf=leaves[current]; lf.classList.add('turning','flipped'); current++; ui();
        setTimeout(()=>{lf.classList.remove('turning');busy=false;},1050);
      }
      function flipPrev(){
        if(busy||!opened||current<=0) return; busy=true;
        ensureAudio(); if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume(); paperFlip();
        current--; const lf=leaves[current]; lf.classList.add('turning'); lf.classList.remove('flipped'); ui();
        setTimeout(()=>{lf.classList.remove('turning');busy=false;},1050);
      }
      coverClosed.onclick=openBook;
      cNext.onclick=flipNext; cPrev.onclick=flipPrev; bNext.onclick=flipNext; bPrev.onclick=flipPrev;
      const scene=document.getElementById('scene');
      scene.tabIndex=0;
      scene.addEventListener('keydown',e=>{
        if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();flipNext();}
        if(e.key==='ArrowLeft'){e.preventDefault();flipPrev();}
      });
      ui();
  }, []);

  return (
    <>
        <div className="cursor" id="cursor"></div>

        <header id="header"><div className="wrap nav">
          <div className="logo"><span className="blip"></span>Gülşah Seran</div>
          <ul className="nav-links" id="navLinks">
            <li><a href="#about">Hakkında</a></li>
            <li><a href="#work">Projeler</a></li>
            <li><a href="#contact">İletişim</a></li>
          </ul>
          <button className="menu-btn" id="menuBtn"><span></span><span></span><span></span></button>
        </div></header>


        <section className="intro" id="about">
          <div className="wrap">
            <div className="intro-top">
      
              <div className="portrait" id="portrait">
                <div className="frame"></div>
        
                <div className="ph">Portre · S/B foto</div>
                <div className="badge">Mimar · İstanbul</div>
              </div>

              <div className="intro-copy">
                <div className="eyebrow"><span className="bar"></span>Hakkında</div>
                <h1>
                  <span className="line"><span className="f">Gülşah Seran<span className="mm">, mimar</span></span></span>
                </h1>
                <p>Kadir Has Üniversitesi Mimarlık mezunuyum. Proje odaklı tasarım geliştirme, teknik ürün danışmanlığı ve müşteri yönelimli çözümler üretme deneyimim var. Şu anda HEKA Lighting &amp; Design'da proje geliştirme departmanında; aydınlatma stratejileri, iç mekân ve mekânsal ürün tasarımı, teknik hesaplamalar ve teklif hazırlığıyla mimari projelere katkı sunuyorum.</p>
                <p>Mimarlar, proje paydaşları ve satış ekipleriyle birlikte çalışarak hem işlevsel hem ticari olarak uygulanabilir çözümler geliştiriyorum. Hızlı, esnek ve analitik çalışmayı; sürdürülebilir ve yenilikçi yaklaşımları önemsiyorum.</p>
                <div className="intro-actions">
                  <a href="/cv-gulsah-seran-tr.pdf" className="btn solid" download>↓ CV (Türkçe)</a>
                  <a href="/cv-gulsah-seran-en.pdf" className="btn solid" download>↓ CV (English)</a>
                  <a href="#work" className="btn ghost" id="toWork">Projelere geç →</a>
                </div>
              </div>
            </div>

    
            <div className="cv">
              <div className="cv-block wide" data-cv>
                <h4><span className="n">i.</span>Deneyim</h4>
                <div className="cv-row"><div className="yr">2024—</div><div><div className="role">Mimar &amp; Aydınlatma Proje Uzmanı</div><div className="org">HEKA Lighting &amp; Design · Başakşehir, İstanbul</div></div></div>
                <div className="cv-row"><div className="yr">2024</div><div><div className="role">Stajyer Mimar</div><div className="org">APEX Yapı &amp; Mimarlık · Caddebostan, İstanbul</div></div></div>
                <div className="cv-row"><div className="yr">2023—24</div><div><div className="role">Mimari İlişkiler Satış Stajyeri</div><div className="org">Eczacıbaşı Vitra Karo · Levent, İstanbul</div></div></div>
                <div className="cv-row"><div className="yr">2023</div><div><div className="role">Mimar &amp; Tasarımcı İlişkileri Pazarlama Stajyeri</div><div className="org">Eczacıbaşı Vitra Karo · Levent, İstanbul</div></div></div>
                <div className="cv-row"><div className="yr">2022</div><div><div className="role">Stajyer Mimar</div><div className="org">Sera Group · Topkapı 29 Şantiyesi, İstanbul</div></div></div>
              </div>

              <div className="cv-block wide" data-cv>
                <h4><span className="n">ii.</span>Eğitim</h4>
                <div className="cv-row"><div className="yr">2020—24</div><div><div className="role">Mimarlık Lisans</div><div className="org">Kadir Has Üniversitesi · GPA 3.07 / 4.00</div></div></div>
              </div>

              <div className="cv-block wide" data-cv>
                <h4><span className="n">iii.</span>Sertifikalar</h4>
                <div className="cv-row"><div className="yr">2024</div><div><div className="role">Autodesk 3ds Max Achievement Certificate</div><div className="org">Academy of Arts and Design, Londra</div></div></div>
                <div className="cv-row"><div className="yr">2020</div><div><div className="role">İletişim &amp; Networking Eğitimi</div><div className="org">YTÜ Kalite ve Verimlilik Kulübü</div></div></div>
                <div className="cv-row"><div className="yr">2020</div><div><div className="role">Case Yıldız — Vaka Analizi Eğitimi</div><div className="org">YTÜ Kalite ve Verimlilik Kulübü</div></div></div>
              </div>

              <div className="cv-block" data-cv>
                <h4><span className="n">iv.</span>Programlar</h4>
                <div className="chips"><span>AutoCAD</span><span>Rhinoceros 3D</span><span>3ds Max</span><span>SketchUp</span><span>Chaos Corona</span><span>Chaos V-Ray</span><span>Photoshop</span><span>Illustrator</span><span>InDesign</span><span>MS Office</span></div>
              </div>

              <div className="cv-block" data-cv>
                <h4><span className="n">v.</span>Gönüllü Deneyim</h4>
                <div className="cv-row"><div className="yr">2020—21</div><div><div className="role">Yönetim Kurulu Üyesi</div><div className="org">Kadir Has Üniv. Mimarlık Kulübü</div></div></div>
                <div className="cv-row"><div className="yr">2020—23</div><div><div className="role">Organizasyon Ekibi Üyesi</div><div className="org">YTÜ Kalite ve Verimlilik Kulübü</div></div></div>
              </div>

              <div className="cv-block" data-cv>
                <h4><span className="n">vi.</span>İletişim &amp; Diller</h4>
                <div className="cv-row"><div className="yr">E</div><div><div className="role">gulsahserann@gmail.com</div><div className="org">Yeni projeler için</div></div></div>
                <div className="cv-row"><div className="yr">T</div><div><div className="role">+90 542 342 40 83</div><div className="org">İstanbul, TR</div></div></div>
                <div className="cv-row"><div className="yr">—</div><div><div className="role">Türkçe (ana dil) · İngilizce (C2)</div><div className="org">Ehliyet: B sınıfı</div></div></div>
              </div>
            </div>
          </div>
        </section>


        <section className="work" id="work">
          <div className="wrap">
            <div className="eyebrow-w"><span className="bar"></span>Portfolyo — 01</div>
            <div className="work-head">
              <h2>Seçilmiş <span className="it">projeler</span></h2>
              <p className="work-note">Kitabı açın, köşeden çevirin. Her açılımda solda görsel, sağda künye.</p>
            </div>

            <div className="stage">
              <div className="book-scene" id="scene">
                <div className="book" id="book">
                  <div className="spread"><div className="side l"></div><div className="side r"></div></div>
                  <div className="spine"></div>
                  <div id="leaves"></div>
                  <div className="flip-corner" id="cNext"></div>
                  <div className="flip-corner left" id="cPrev" style={{display:'none'}}></div>
                </div>
                <div className="cover-closed" id="coverClosed">
                  <div className="grid"></div>
                  <div className="cc">
                    <div className="top"><span>Portfolyo</span><span>2022—25</span></div>
                    <h3>Beş<br/>proje,<br/>bir <span className="it">defter</span>.</h3>
                    <span className="open-hint"><span className="dot"></span>Açmak için tıklayın</span>
                  </div>
                </div>
              </div>

              <div className="book-ctrl">
                <button id="bPrev" aria-label="Önceki">←</button>
                <span className="count" id="bCount">Kapak</span>
                <button id="bNext" aria-label="Sonraki">→</button>
              </div>
            </div>
          </div>
        </section>


        <section className="contact" id="contact">
          <div className="grid-bg"></div>
          <div className="wrap">
            <div className="eyebrow2"><span className="bar"></span>İletişim<span className="bar"></span></div>
            <div className="contact-grid">
              <a href="mailto:gulsahserann@gmail.com" className="c-tile">
                <span className="c-lbl">E-posta</span>
                <span className="c-val">gulsahserann@gmail.com</span>
                <span className="c-arr">↗</span>
              </a>
              <a href="tel:+905423424083" className="c-tile">
                <span className="c-lbl">Telefon</span>
                <span className="c-val">+90 542 342 40 83</span>
                <span className="c-arr">↗</span>
              </a>
              <a href="https://www.linkedin.com/in/gülşah-seran" target="_blank" rel="noopener" className="c-tile">
                <span className="c-lbl">Sosyal</span>
                <span className="c-val">LinkedIn</span>
                <span className="c-arr">↗</span>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener" className="c-tile">
                <span className="c-lbl">Sosyal</span>
                <span className="c-val">Instagram</span>
                <span className="c-arr">↗</span>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener" className="c-tile">
                <span className="c-lbl">Sosyal</span>
                <span className="c-val">Twitter / X</span>
                <span className="c-arr">↗</span>
              </a>
            </div>
          </div>
        </section>

        <footer><div className="wrap foot">
          <div className="logo">Gülşah Seran</div>
          <div>Mimar · İstanbul</div>
          <div>© 2026 — Tüm hakları saklıdır</div>
        </div></footer>
    </>
  );
}

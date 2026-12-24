/* Semear · animações e interações do site */
(() => {
  const WHATS_NUMERO = "5548988299881";
  const WHATS_MSG = "Olá! Vim pelo site da Semear e gostaria de um orçamento.";
  const linkWhats = (msg = WHATS_MSG) => `https://wa.me/${WHATS_NUMERO}?text=${encodeURIComponent(msg)}`;

  // todos os botões de WhatsApp
  document.querySelectorAll("[data-whats]").forEach((a) => {
    a.href = linkWhats(a.dataset.whats || undefined); // data-whats="..." = mensagem própria
    a.target = "_blank";
    a.rel = "noopener";
  });

  const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap;
  const hero = document.querySelector(".hero");
  const cupula = document.querySelector(".hero-cupula");

  /* ---------- menu do celular ---------- */
  const botaoMenu = document.querySelector(".topo-menu");
  const menuCel = document.getElementById("menu-celular");
  const fecharMenu = () => { menuCel.hidden = true; botaoMenu.setAttribute("aria-expanded", "false"); };
  botaoMenu.addEventListener("click", () => {
    const abrir = menuCel.hidden;
    menuCel.hidden = !abrir;
    botaoMenu.setAttribute("aria-expanded", String(abrir));
  });
  menuCel.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecharMenu));

  /* ---------- logos dos clientes: 10 por vez (5 em cima, 5 embaixo), troca sozinha a cada 5 s ---------- */
  const gradeLogos = document.querySelector(".logos");
  if (gradeLogos) {
    const logos = [...gradeLogos.children], POR_VEZ = 10;
    const grupos = Math.ceil(logos.length / POR_VEZ);
    let grupo = 0, trocando = false;
    const mostrar = (g) => logos.forEach((li, k) => li.classList.toggle("fora", Math.floor(k / POR_VEZ) !== g));
    mostrar(0);
    const visiveis = () => logos.filter((li) => !li.classList.contains("fora"));
    const trocar = () => {
      if (trocando || document.hidden || grupos < 2) return;
      const prox = (grupo + 1) % grupos;
      if (semMovimento) { grupo = prox; mostrar(grupo); return; }
      trocando = true;
      setTimeout(() => { trocando = false; }, 2500); // nunca fica travado
      gsap.to(visiveis().map((li) => li.querySelector("img")), { opacity: 0, y: -14, scale: 0.92, duration: 0.35, stagger: 0.05, ease: "power2.in",
        onComplete: () => {
          grupo = prox; mostrar(grupo);
          const novas = visiveis().map((li) => li.querySelector("img"));
          gsap.fromTo(novas, { opacity: 0, y: 14, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.05, ease: "power3.out", onComplete: () => { trocando = false; } });
        } });
    };
    setInterval(trocar, 5000);
  }

  /* ---------- depoimentos: setas passam de 3 em 3 (1 em 1 no celular); arrastar também funciona ---------- */
  const trilhoDepo = document.querySelector(".depoimentos");
  if (trilhoDepo) {
    const ant = document.querySelector(".depo-ant"), prox = document.querySelector(".depo-prox"), pontos = document.querySelector(".depo-pontos");
    const cards = trilhoDepo.children;
    const porVez = () => Math.max(1, Math.floor((trilhoDepo.clientWidth + 24) / (cards[0].getBoundingClientRect().width + 24)));
    const paginas = () => Math.ceil(cards.length / porVez());
    const passo = () => (cards[porVez()] || cards[cards.length - 1]).offsetLeft - cards[0].offsetLeft || trilhoDepo.clientWidth;
    const atual = () => Math.round(trilhoDepo.scrollLeft / passo());
    const desenhar = () => {
      const n = paginas(), a = Math.min(atual(), n - 1);
      if (pontos.children.length !== n) pontos.innerHTML = "<i></i>".repeat(n);
      [...pontos.children].forEach((p, k) => p.classList.toggle("ativo", k === a));
      ant.disabled = trilhoDepo.scrollLeft < 5;
      prox.disabled = trilhoDepo.scrollLeft + trilhoDepo.clientWidth >= trilhoDepo.scrollWidth - 5;
    };
    // a faixa fica da altura do(s) depoimento(s) na tela: bolinhas e setas acompanham a caixa (pedido do Lucas).
    // Só depois que a rolagem para: mudar a altura no meio do arrasto atrapalhava o encaixe no celular.
    const celular = window.matchMedia("(max-width: 900px)");
    const ajustarAltura = (vizinhos = false) => {
      // celular/tablet: todos os depoimentos têm a mesma altura (CSS), a faixa não muda de tamanho (pedido do Lucas)
      if (celular.matches) { if (trilhoDepo.style.height) trilhoDepo.style.height = ""; return; }
      const pv = porVez(), a = Math.min(atual(), paginas() - 1);
      // durante o arrasto, cabe também o depoimento de cada lado (nada fica cortado); ao parar, só o da tela
      const visiveis = [...cards].slice(Math.max(0, (vizinhos ? a - 1 : a) * pv), (vizinhos ? a + 2 : a + 1) * pv);
      const cs = getComputedStyle(trilhoDepo);
      const alto = Math.max(...visiveis.map((c) => c.offsetHeight)) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      if (alto > 0 && Math.abs(trilhoDepo.offsetHeight - alto) > 1) trilhoDepo.style.height = alto + "px";
    };
    const assentou = () => { desenhar(); ajustarAltura(); };
    let rolando = false;
    const ir = (dir) => {
      const alvo = cards[Math.min(cards.length - 1, Math.max(0, (atual() + dir) * porVez()))];
      trilhoDepo.scrollTo({ left: alvo.offsetLeft - trilhoDepo.firstElementChild.offsetLeft, behavior: "smooth" });
    };
    // celular/tablet: o próprio site controla o arrasto com o dedo. Cada arrasto anda exatamente 1 depoimento
    // (o encaixe nativo do navegador variava entre aparelhos: parava no meio ou pulava 2, principalmente no fim)
    if (window.matchMedia("(pointer: coarse)").matches) {
      trilhoDepo.classList.add("depo-toque");
      let x0 = 0, y0 = 0, s0 = 0, t0 = 0, pag0 = 0, eixo = null, dx = 0;
      trilhoDepo.addEventListener("touchstart", (e) => {
        const t = e.touches[0];
        x0 = t.clientX; y0 = t.clientY; s0 = trilhoDepo.scrollLeft; t0 = performance.now();
        pag0 = Math.min(atual(), paginas() - 1); eixo = null; dx = 0;
      }, { passive: true });
      trilhoDepo.addEventListener("touchmove", (e) => {
        const t = e.touches[0];
        dx = t.clientX - x0;
        const dy = t.clientY - y0;
        if (!eixo && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
          eixo = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
          if (eixo === "x") { rolando = true; ajustarAltura(true); }
        }
        if (eixo === "x") trilhoDepo.scrollLeft = s0 - dx; // o dedo leva a faixa junto
      }, { passive: true });
      const soltar = () => {
        if (eixo !== "x") return;
        const rapido = Math.abs(dx) / (performance.now() - t0) > 0.35; // um "peteleco" rápido também conta
        const dir = (Math.abs(dx) > 50 || (rapido && Math.abs(dx) > 15)) ? (dx < 0 ? 1 : -1) : 0;
        const pag = Math.min(paginas() - 1, Math.max(0, pag0 + dir));
        const alvo = cards[Math.min(cards.length - 1, pag * porVez())];
        trilhoDepo.scrollTo({ left: alvo.offsetLeft - trilhoDepo.firstElementChild.offsetLeft, behavior: "smooth" });
        eixo = null;
      };
      trilhoDepo.addEventListener("touchend", soltar, { passive: true });
      trilhoDepo.addEventListener("touchcancel", soltar, { passive: true });
    }
    ant.addEventListener("click", () => ir(-1));
    prox.addEventListener("click", () => ir(1));
    let fimRolagem;
    trilhoDepo.addEventListener("scroll", () => {
      desenhar();
      if (!rolando) { rolando = true; ajustarAltura(true); }
      clearTimeout(fimRolagem); fimRolagem = setTimeout(() => { rolando = false; assentou(); }, 180);
    }, { passive: true });
    trilhoDepo.addEventListener("scrollend", () => { rolando = false; assentou(); });
    // só quando a LARGURA muda: no celular a barra de endereço some/aparece ao rolar e dispara "resize" na altura
    let larguraAntes = innerWidth;
    window.addEventListener("resize", () => {
      if (innerWidth === larguraAntes) return;
      larguraAntes = innerWidth; trilhoDepo.style.height = ""; assentou();
    });
    window.addEventListener("load", assentou);
    assentou();
  }

  /* ---------- manifesto (vídeo de 2020) ---------- */
  const manifesto = document.getElementById("manifesto");
  if (manifesto) {
    const video = manifesto.querySelector("video");
    document.querySelectorAll("[data-abre-manifesto]").forEach((b) => b.addEventListener("click", () => {
      manifesto.showModal();
      if (window.lenisSemear) window.lenisSemear.stop();
      video.play().catch(() => {});
    }));
    // pausa o vídeo na hora de fechar (não depende do evento "close", que nem todo navegador dispara a tempo)
    const parar = () => { video.pause(); if (window.lenisSemear) window.lenisSemear.start(); };
    const fechar = () => { parar(); manifesto.close(); };
    manifesto.querySelector(".manifesto-fechar").addEventListener("click", fechar);
    manifesto.addEventListener("click", (e) => { if (e.target === manifesto) fechar(); });
    manifesto.addEventListener("cancel", parar); // tecla Esc
    manifesto.addEventListener("close", parar);
  }

  /* ---------- privacidade ---------- */
  const dialogo = document.getElementById("privacidade");
  document.querySelectorAll(".link-privacidade").forEach((b) => b.addEventListener("click", () => dialogo.showModal()));
  dialogo.querySelector(".priv-fechar").addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });

  /* ---------- formulário: manda e-mail para semear@semearsolucoesambientais.com.br (contato-envio.php) ----------
     Se o envio falhar (ou o site ainda não estiver publicado), oferece a mesma mensagem pelo WhatsApp. */
  const form = document.getElementById("form-contato");
  const abertoEm = Date.now();
  const botaoEnviar = form.querySelector('button[type="submit"]');
  const avisoOk = form.querySelector(".form-ok");
  const avisoFalha = form.querySelector(".form-falha");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((c) => {
      const vazio = !c.value.trim();
      c.classList.toggle("erro", vazio);
      if (vazio) ok = false;
    });
    const campoEmail = form.elements.email;
    const emailRuim = campoEmail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campoEmail.value.trim());
    campoEmail.classList.toggle("erro", !!emailRuim);
    if (emailRuim) ok = false;
    if (!ok) { form.querySelector(".erro").focus(); return; }
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
    avisoOk.hidden = true; avisoFalha.hidden = true;
    botaoEnviar.disabled = true; botaoEnviar.textContent = "Enviando…";
    try {
      const r = await fetch("contato-envio.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...d, tempo: Date.now() - abertoEm }),
      });
      const resp = await r.json().catch(() => null);
      if (!r.ok || !resp || !resp.ok) throw new Error("envio");
      avisoOk.hidden = false;
      form.reset();
    } catch {
      const msg = [
        "Olá! Vim pelo site da Semear.",
        `Nome: ${d.nome}`,
        d.empresa && `Empresa: ${d.empresa}`,
        `Telefone: ${d.telefone}`,
        d.email && `E-mail: ${d.email}`,
        d.cidade && `Cidade: ${d.cidade}`,
        `Mensagem: ${d.mensagem}`,
      ].filter(Boolean).join("\n");
      avisoFalha.querySelector("a").href = linkWhats(msg);
      avisoFalha.hidden = false;
    } finally {
      botaoEnviar.disabled = false; botaoEnviar.textContent = "Enviar";
    }
  });

  const pronto = () => document.documentElement.classList.remove("carregando");

  if (semMovimento) {
    pronto();
    document.documentElement.classList.add("sem-movimento");
    hero.appendChild(cupula); // os números viram um bloco normal, logo abaixo da abertura
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  // sem camadas 3D temporárias: elas deixavam texto e símbolo "borrados" durante a entrada e davam um tranco ao terminar
  gsap.config({ force3D: false });
  ScrollTrigger.config({ ignoreMobileResize: true }); // a barra do navegador do celular não faz a página "pular"
  window.scrollTo(0, 0);

  /* ---------- rolagem suave ---------- */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  window.lenisSemear = lenis; // a janela do manifesto pausa a rolagem suave enquanto está aberta
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // links do menu: rolagem suave até a seção (a abertura presa conta no cálculo)
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const alvo = id === "#inicio" ? 0 : id === "#numeros" ? heroST.end : document.querySelector(id);
      if (alvo === null || alvo === undefined) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: typeof alvo === "number" ? 0 : -20, duration: 1.4 });
    });
  });

  /* ---------- 1. ABERTURA: entrada ---------- */
  const fo = document.querySelector(".folhas"), pe = document.querySelector(".petala");
  const linhas = gsap.utils.toArray(".ht > span");
  const entrada = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  entrada
    .from(".hero-fundo", { opacity: 0, duration: 1.2, ease: "power2.out" })
    .from(linhas, { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.15)
    // a entrada mexe nas "camadas" (.sl-*); a rolagem mexe nos desenhos dentro delas, assim uma não desfaz a outra
    // sem "scale" na entrada: com as camadas fixas, crescer a partir de pequeno deixaria o símbolo borrado
    .from(".sl-fo", { yPercent: 35, opacity: 0, duration: 1.6 }, 0.35)
    .from(".sl-pe", { yPercent: 45, rotation: -12, opacity: 0, transformOrigin: "50% 75%", duration: 1.7, ease: "back.out(1.4)" }, 0.6)
    // botões já nascem no lugar (pedido do Lucas): só aparecem, sem subir
    .from(".hero-botoes .btn", { opacity: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }, 1)
    .from(".topo-nav", { y: -30, opacity: 0, duration: 1 }, 0.9)
    .from(".hero-rolar", { opacity: 0, duration: 1 }, 1.3)
    .from(".hero-arco path", { strokeDasharray: 3000, strokeDashoffset: 3000, duration: 2.4, ease: "power2.inOut", stagger: 0.2 }, 0.2);

  /* símbolo segue o mouse em profundidades diferentes */
  if (window.matchMedia("(pointer: fine)").matches) {
    const camadas = [
      [".sl-fo", 14], [".sl-pe", 28], [".hero-mancha.m1", -30], [".hero-mancha.m2", 30],
    ].map(([sel, forca]) => ({
      x: gsap.quickTo(sel, "x", { duration: 1.2, ease: "power3" }),
      y: gsap.quickTo(sel, "y", { duration: 1.2, ease: "power3" }),
      forca,
    }));
    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      camadas.forEach((c) => { c.x(nx * c.forca); c.y(ny * c.forca); });
    });
  }

  /* ---------- 1 → 2. ABERTURA presa: o símbolo se abre e o verde sobe com os números ---------- */
  let contou = false;
  const contar = () => {
    if (contou) return;
    contou = true;
    document.querySelectorAll(".contador").forEach((el) => {
      const alvo = +el.dataset.alvo, obj = { v: 0 };
      gsap.to(obj, { v: alvo, duration: 2, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(obj.v)) });
    });
  };
  document.querySelectorAll(".contador").forEach((el) => (el.textContent = "0"));

  const saida = gsap.timeline({
    defaults: { ease: "none" },
    // scrub curto: com 1 s a abertura "atrasava" atrás da rolagem e parecia travar no começo (a rolagem suave já suaviza)
    scrollTrigger: { trigger: hero, start: "top top", end: "+=170%", scrub: 0.3, pin: true, anticipatePin: 1 },
  });
  const heroST = saida.scrollTrigger;
  saida
    .to(".hero-rolar", { opacity: 0, duration: 0.1 }, 0)
    .to(".ht-a, .ht-b", { yPercent: -60, opacity: 0, stagger: 0.04, duration: 0.45 }, 0)
    .to(".ht-c, .ht-e", { yPercent: 80, opacity: 0, stagger: 0.03, duration: 0.4 }, 0.02)
    .to(".hero-botoes", { y: 80, opacity: 0, duration: 0.3 }, 0)
    .to(".simbolo", { yPercent: -34, scale: 1.12, duration: 0.6 }, 0)
    // ao voltar para o topo, o símbolo completo se refaz
    .fromTo(fo, { scaleX: 1, scaleY: 1 }, { scaleX: 1.22, scaleY: 0.94, duration: 0.6 }, 0.05)
    .fromTo(pe, { yPercent: 0, scale: 1 }, { yPercent: -16, scale: 1.18, duration: 0.6 }, 0.05)
    .to(".hero-arco", { scale: 1.3, opacity: 0, transformOrigin: "50% 100%", duration: 0.6 }, 0)
    .fromTo(cupula, { clipPath: "circle(0% at 50% 115%)" }, { clipPath: "circle(150% at 50% 115%)", duration: 0.55, ease: "power1.in" }, 0.42)
    .from(".num", { y: 60, opacity: 0, stagger: 0.06, duration: 0.25 }, 0.72)
    .call(contar, null, 0.8)
    .to({}, { duration: 0.15 });

  /* ---------- entradas das seções (cada uma com um movimento diferente) ---------- */
  const aoEntrar = (alvo, vars, gatilho, inicio = "top 82%") =>
    gsap.from(alvo, { ...vars, scrollTrigger: { trigger: gatilho || alvo, start: inicio, once: true } });

  // cabeçalhos: rótulo → título → texto
  gsap.utils.toArray(".cab, .campo-cab, .contato-info").forEach((cab) => {
    aoEntrar(cab.querySelectorAll(".rotulo, .titulo, .lead"), { y: 40, opacity: 0, duration: 1.1, stagger: 0.1, ease: "power3.out" }, cab);
  });

  // serviços: sobem retos, em cascata
  aoEntrar(".cartao", { y: 50, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, ".cartoes", "top 88%");

  // passos do método: a planta cresce de baixo para cima
  gsap.utils.toArray(".passo").forEach((p) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: p, start: "top 78%", once: true } });
    tl.from(p, { x: 80, opacity: 0, duration: 1, ease: "power3.out" })
      .from(p.querySelectorAll(".caule"), { scaleY: 0, transformOrigin: "50% 100%", duration: 0.8, ease: "power2.out" }, 0.2)
      .from(p.querySelectorAll(".semente, .folha, .broto, .passo-planta use"), { scale: 0, transformOrigin: "50% 100%", duration: 0.9, stagger: 0.1, ease: "back.out(2)" }, 0.45);
  });

  // por que: cartões de vidro crescem; letreiro gigante corre para o lado
  // por que: cada peça do mosaico entra de um lado; depois o ícone se desenha
  const deOnde = { esq: { x: -70 }, dir: { x: 70 }, cima: { y: -50 }, baixo: { y: 60 }, zoom: { scale: 0.88 } };
  gsap.utils.toArray(".peca").forEach((peca, i) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: peca, start: "top 88%", once: true } });
    tl.from(peca, { ...(deOnde[peca.dataset.entra] || { y: 50 }), opacity: 0, duration: 1.1, delay: (i % 3) * 0.08, ease: "power3.out" })
      .from(peca.querySelectorAll(".peca-icone path"), { strokeDashoffset: 1, duration: 1, stagger: 0.12, ease: "power2.inOut" }, "-=0.6")
      .from(peca.querySelectorAll(".peca-marca"), { scale: 0.7, rotation: -10, opacity: 0, transformOrigin: "50% 100%", duration: 1.4, ease: "power3.out" }, "<");
  });

  // ética: o vidro "limpa" em volta do mouse (só no computador)
  const vidro = document.querySelector(".m-etica");
  if (vidro && window.matchMedia("(pointer: fine)").matches) {
    vidro.addEventListener("pointermove", (e) => {
      const r = vidro.getBoundingClientRect();
      vidro.style.setProperty("--mx", (e.clientX - r.left) + "px");
      vidro.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }
  if (vidro) gsap.from(vidro.querySelectorAll(".vidro-simbolo"), { yPercent: 18, scale: 0.85, opacity: 0, transformOrigin: "50% 50%", duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: vidro, start: "top 80%", once: true } });

  // sob medida: a régua desliza para dentro e o marcador corre até "a medida certa"
  const regua = document.querySelector(".m-medida .regua");
  if (regua) {
    gsap.timeline({ scrollTrigger: { trigger: regua, start: "top 95%", once: true }, delay: 0.4 })
      .from(regua.querySelectorAll(".regua-escala, .regua-num"), { xPercent: -30, opacity: 0, duration: 1.2, ease: "power3.out" })
      .from(regua.querySelector(".regua-marca"), { left: "4%", opacity: 0, duration: 1.4, ease: "power3.inOut" }, "-=0.6");
  }

  // atualização: cada esfera da legislação "sincroniza" e fica atualizada
  const sync = document.querySelector(".m-atual .sync");
  if (sync) {
    const linhas = sync.querySelectorAll(".sync-lista li");
    linhas.forEach((li) => {
      gsap.set(li.querySelector(".sync-barra i"), { scaleX: 0 });
      gsap.set(li.querySelector(".sync-gira"), { opacity: 1 });
      gsap.set(li.querySelectorAll(".sync-ok, em"), { opacity: 0 });
    });
    const tl = gsap.timeline({ scrollTrigger: { trigger: sync, start: "top 82%", once: true }, delay: 0.5 });
    linhas.forEach((li, k) => {
      const t = k * 0.45;
      tl.to(li.querySelector(".sync-barra i"), { scaleX: 1, duration: 1.1 + k * 0.2, ease: "power2.inOut" }, t)
        .to(li.querySelector(".sync-gira"), { opacity: 0, duration: 0.2 }, ">-0.05")
        .to(li.querySelectorAll(".sync-ok, em"), { opacity: 1, duration: 0.35 }, "<");
    });
  }

  // prazos: os dias vão sendo riscados até o dia do prazo, que ganha um círculo terra
  const cal = document.querySelector(".m-prazos .cal");
  if (cal) {
    gsap.set(cal.querySelectorAll(".cal-risco i"), { scaleX: 0 });
    gsap.set(cal.querySelectorAll(".prazo-circulo, .cal-ok path"), { strokeDashoffset: 1 });
    gsap.set(cal.querySelector(".cal-ok"), { opacity: 0, y: 8 });
    gsap.timeline({ scrollTrigger: { trigger: cal, start: "top 80%", once: true }, delay: 0.5 })
      .to(cal.querySelectorAll(".cal-risco i"), { scaleX: 1, duration: 0.18, stagger: 0.05, ease: "power1.out" })
      .to(cal.querySelector(".prazo-circulo"), { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut" }, "+=0.1")
      .to(cal.querySelector(".cal-ok"), { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, "-=0.2")
      .to(cal.querySelector(".cal-ok path"), { strokeDashoffset: 0, duration: 0.4, ease: "power2.out" }, "-=0.3");
  }
  gsap.to(".faixa-gigante span", { xPercent: -38, ease: "none", scrollTrigger: { trigger: ".porque", start: "top bottom", end: "bottom top", scrub: 1 } });

  // história: a linha se desenha conforme a rolagem e cada marco aparece quando ela chega nele
  const lista = document.querySelector(".lt-lista");
  gsap.to(".lt-preenche", { scaleY: 1, ease: "none", scrollTrigger: { trigger: lista, start: "top 60%", end: "bottom 60%", scrub: 0.6 } });
  gsap.fromTo(".lt-semente", { top: "0%" }, { top: "100%", ease: "none", scrollTrigger: { trigger: lista, start: "top 60%", end: "bottom 60%", scrub: 0.6 } });
  const largo = window.matchMedia("(min-width: 901px)").matches;
  gsap.utils.toArray(".marco").forEach((m, i) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: m, start: "top 62%", toggleActions: "play none none reverse" } });
    tl.from(m.querySelector(".marco-no"), { scale: 0, rotate: -90, duration: 0.8, ease: "back.out(1.8)" })
      .from(m.querySelector(".marco-txt"), { x: largo ? (i % 2 ? -70 : 70) : 50, opacity: 0, duration: 0.9, ease: "power3.out" }, 0.1);
  });

  // em campo: no computador, o bloco fica preso e as fotos andam para o lado
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    const trilho = document.querySelector(".campo-trilho");
    const distancia = () => trilho.scrollWidth - (innerWidth - trilho.getBoundingClientRect().left) + 40;
    gsap.to(trilho, {
      x: () => -distancia(), ease: "none",
      scrollTrigger: { trigger: ".campo", start: "top top", end: () => "+=" + distancia(), scrub: 1, pin: true, invalidateOnRefresh: true },
    });
    gsap.utils.toArray(".foto-campo img").forEach((img) => gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".campo", start: "top top", end: () => "+=" + distancia(), scrub: 1 } }));
  });
  mm.add("(max-width: 900px)", () => {
    aoEntrar(".foto-campo", { x: 120, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out" }, ".campo-trilho");
  });

  // ESG: os três cartões sobem em cascata; fotos aparecem uma a uma
  aoEntrar(".esg-cartao", { y: 50, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", clearProps: "transform" }, ".esg-letras");
  aoEntrar(".esg-texto > :not(.btn)", { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", clearProps: "transform" }, ".esg-texto");
  aoEntrar(".esg-texto .btn", { opacity: 0, duration: 0.8, delay: 0.3, ease: "power2.out" }, ".esg-texto");
  aoEntrar(".esg-foto", { y: 50, opacity: 0, scale: 0.96, duration: 1, stagger: 0.1, ease: "power3.out", clearProps: "transform" }, ".esg-fotos");

  // custo: cada documento cai na mesa; depois leva o carimbo (com tranco) ou as fitas de embargo
  gsap.utils.toArray(".doc-item").forEach((item, i) => {
    const doc = item.querySelector(".doc"), leg = item.querySelector(".doc-legenda");
    const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 80%", once: true }, delay: i * 0.12 });
    tl.from(doc, { y: 90, rotation: (i % 2 ? 9 : -9), opacity: 0, duration: 1, ease: "power3.out" })
      .from(leg, { y: 30, opacity: 0, duration: 0.8, ease: "power3.out" }, "-=0.5");
    const carimbo = doc.querySelector(".carimbo");
    if (carimbo) {
      tl.from(carimbo, { scale: 2.6, opacity: 0, duration: 0.3, ease: "power4.in" }, "-=0.1")
        .to(doc, { keyframes: [{ x: -7, y: 4 }, { x: 6, y: -3 }, { x: -3, y: 2 }, { x: 0, y: 0 }], duration: 0.3, ease: "none" });
    }
    const fitas = doc.querySelectorAll(".fita");
    if (fitas.length) {
      // o recorte deixa 30px de folga em volta: a sombra já entra junto com a fita (antes chegava atrasada)
      const F = "-30px", w = (f) => f.offsetWidth + 30 + "px";
      tl.fromTo(fitas[0], { clipPath: () => `inset(${F} ${w(fitas[0])} ${F} ${F})` }, { clipPath: `inset(${F} ${F} ${F} ${F})`, duration: 0.55, ease: "power2.out", clearProps: "clipPath" }, "-=0.1")
        .fromTo(fitas[1], { clipPath: () => `inset(${F} ${F} ${F} ${w(fitas[1])})` }, { clipPath: `inset(${F} ${F} ${F} ${F})`, duration: 0.55, ease: "power2.out", clearProps: "clipPath" }, "-=0.2");
    }
  });
  const traco = document.querySelector(".sublinhado path");
  const tam = traco.getTotalLength();
  gsap.set(traco, { strokeDasharray: tam, strokeDashoffset: tam });
  gsap.to(traco, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: ".custo-fecho", start: "top 70%", once: true } });
  aoEntrar(".custo-fecho > p", { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", clearProps: "transform" }, ".custo-fecho");
  // o botão já nasce no lugar, colado na frase (pedido do Lucas): só aparece, sem deslizar
  aoEntrar(".custo-fecho .btn", { opacity: 0, duration: 0.8, delay: 0.3, ease: "power2.out" }, ".custo-fecho");

  // clientes: cortina que se abre
  // entrada sem recorte (o recorte cortava as sombras, que apareciam atrasadas)
  aoEntrar(".logos li", { y: 40, opacity: 0, scale: 0.96, duration: 0.9, stagger: 0.06, ease: "power3.out" }, ".logos");
  aoEntrar(".depo", { y: 80, opacity: 0, rotate: (i) => [-3, 0, 3][i % 3], duration: 1.1, stagger: 0.12, ease: "power3.out" }, ".depoimentos");
  aoEntrar(".titulo-m", { y: 40, opacity: 0, duration: 1 }, ".titulo-m");

  // contato
  aoEntrar(".form", { x: 100, rotate: 2, opacity: 0, duration: 1.2, ease: "power3.out" }, ".contato-grade");
  aoEntrar(".dados > div, .btn-whats-grande", { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", clearProps: "transform" }, ".contato-grade");
  aoEntrar(".endereco", { y: 60, opacity: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", clearProps: "transform" }, ".enderecos", "top 90%");
  aoEntrar(".avaliar-faixa", { scale: 0.9, opacity: 0, duration: 1, ease: "back.out(1.6)" }, ".avaliar");

  // menu ganha sombra depois da abertura
  ScrollTrigger.create({ start: 80, onToggle: (s) => document.querySelector(".topo-nav").classList.toggle("rolou", s.isActive) });

  // começa a entrada só quando as fontes estiverem prontas (no máximo 1,5 s de espera)
  const fontesProntas = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontesProntas, new Promise((r) => setTimeout(r, 1500))]).then(() => {
    window.__entradaEm = Math.round(performance.now());
    ScrollTrigger.refresh();
    pronto();
    entrada.play();
  });
  // (o ScrollTrigger já se recalcula sozinho quando a página termina de carregar; um segundo recálculo aqui causava um tranco)
})();

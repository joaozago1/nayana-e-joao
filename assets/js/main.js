(function () {
  'use strict';

  // 1º de maio de 2027, 14h no horário de Brasília (UTC-3)
  var WEDDING = new Date('2027-05-01T14:00:00-03:00');
  var VENUE = 'Villa Casarão, Rod. Baldicero Filomeno, 11789 - Ribeirão da Ilha, Florianópolis - SC, 88064-002';
  // Prazo do RSVP: 15/01/2027, até 23h59 em Brasília
  var RSVP_DEADLINE = new Date('2027-01-15T23:59:59-03:00');

  /* ---------- Para onde vão as confirmações ----------
     Funciona com um Google Forms (respostas caem numa planilha):
     1. Crie o formulário com as perguntas abaixo (todas como "resposta curta"/"parágrafo").
     2. Em ⋮ > "Gerar link pré-preenchido", preencha tudo e copie o link: ele mostra os
        códigos entry.XXXXXXX de cada pergunta.
     3. Cole aqui o endereço terminando em /formResponse e os códigos de cada campo. */
  var RSVP_FORM = {
    action: 'https://docs.google.com/forms/d/e/1FAIpQLSe7gyoZPU3WGAgeq4ynFxIC-wJ9uXfHgd7LGAvPua43Kr8d_A/formResponse',
    fields: {
      nome: 'entry.1239469285',
      presenca: 'entry.2077747102',   // "Sim" ou "Não"
      pessoas: 'entry.573099491',     // número (0 se não vier)
      observacoes: 'entry.1271502599' // restrição alimentar / recado (opcional)
    }
  };

  /* ---------- Hospedagem ---------- */
  var STAYS = [
    {
      area: 'Ribeirão da Ilha',
      search: 'Ribeirão da Ilha, Florianópolis',
      dist: '5–15 min',
      price: '$$ – $$$',
      badge: 'Mais perto',
      text: 'O próprio bairro do casamento. Pousadas charmosas e casas de temporada à beira-mar, em clima de vila açoriana. Poucas opções, então reserve cedo.'
    },
    {
      area: 'Campeche e Armação',
      search: 'Campeche, Florianópolis',
      dist: '25–40 min',
      price: '$ – $$$',
      text: 'Praias lindas do Sul da Ilha, com grande oferta de casas, apartamentos e pousadas para todos os bolsos. Ideal para quem quer emendar uns dias de praia.'
    },
    {
      area: 'Centro',
      search: 'Centro, Florianópolis',
      dist: '40–50 min',
      price: '$ – $$',
      text: 'A maior oferta de hotéis da cidade, inclusive redes econômicas. Perto do Mercado Público, da Ponte Hercílio Luz e de restaurantes.'
    },
    {
      area: 'Lagoa da Conceição',
      search: 'Lagoa da Conceição, Florianópolis',
      dist: '45–55 min',
      price: '$ – $$',
      text: 'O coração boêmio de Floripa: bares, restaurantes e hostels. Boa escolha para quem quer ficar mais dias e aproveitar a vida noturna.'
    }
  ];

  function bookingUrl(q) {
    return 'https://www.booking.com/searchresults.pt-br.html?ss=' + encodeURIComponent(q) +
      '&checkin=2027-04-30&checkout=2027-05-02&group_adults=2';
  }
  function airbnbUrl(q) {
    return 'https://www.airbnb.com.br/s/' + encodeURIComponent(q.replace(', ', '--')) +
      '/homes?checkin=2027-04-30&checkout=2027-05-02&adults=2';
  }

  /* ---------- O que fazer em Floripa ----------
     cost: 0 = gratuito, 1 = $, 2 = $$, 3 = $$$ ; near = Sul da Ilha, perto do casamento */
  var PLACES = [
    {
      name: 'Freguesia do Ribeirão',
      region: 'Ribeirão da Ilha', cost: 0, near: true,
      text: 'Um dos núcleos mais antigos da Ilha, com casario açoriano colorido, a Igreja Nossa Senhora da Lapa e um passeio tranquilo à beira-mar.',
      q: 'Freguesia do Ribeirão da Ilha'
    },
    {
      name: 'Ostras do Ribeirão',
      region: 'Ribeirão da Ilha', cost: 2, costMax: 3, near: true,
      text: 'Floripa é a maior produtora de ostras do país, e o Ribeirão é a capital delas. Restaurantes tradicionais à beira d’água, como o Ostradamus e o Rancho Açoriano.',
      q: 'restaurantes ostras Ribeirão da Ilha'
    },
    {
      name: 'Trilha de Naufragados',
      region: 'Sul da Ilha', cost: 0, near: true,
      text: 'Começa na Caieira da Barra do Sul, pertinho do casamento. Cerca de 1h de caminhada leve pela mata até uma praia isolada, um farol e ruínas de uma fortaleza.',
      q: 'Trilha de Naufragados Caieira da Barra do Sul'
    },
    {
      name: 'Lagoinha do Leste',
      region: 'Sul da Ilha', cost: 0, near: true,
      text: 'Para muitos, a praia mais bonita da Ilha. Acesso só por trilha (cerca de 1h30, nível moderado) a partir do Pântano do Sul ou do Matadeiro.',
      q: 'Lagoinha do Leste Florianópolis'
    },
    {
      name: 'Ilha do Campeche',
      region: 'Sul da Ilha', cost: 2, near: true,
      text: 'Águas cristalinas e inscrições rupestres. Barcos saem da Armação e do Campeche; fora da temporada os horários são reduzidos, então confira antes.',
      q: 'Ilha do Campeche Florianópolis'
    },
    {
      name: 'Praias do Sul',
      region: 'Sul da Ilha', cost: 0, near: true,
      text: 'Armação, Matadeiro, Solidão e Campeche: praias amplas e bonitas, ótimas para caminhar e ver o pôr do sol, mesmo fora do verão.',
      q: 'Praia do Matadeiro Florianópolis'
    },
    {
      name: 'Lagoa da Conceição',
      region: 'Leste', cost: 1,
      text: 'Centrinho com bares e restaurantes. Pegue o barco de linha até a Costa da Lagoa, uma vila sem acesso por carro, e almoce à beira d’água.',
      q: 'Lagoa da Conceição Florianópolis'
    },
    {
      name: 'Dunas da Joaquina',
      region: 'Leste', cost: 1,
      text: 'Dunas enormes onde é possível alugar pranchas de sandboard. A praia da Joaquina, ao lado, é famosa pelo surf.',
      q: 'Dunas da Joaquina'
    },
    {
      name: 'Centro Histórico',
      region: 'Centro', cost: 0,
      text: 'Mercado Público, Praça XV com sua figueira centenária, Catedral e a travessia a pé pela Ponte Hercílio Luz, cartão-postal da cidade.',
      q: 'Mercado Público de Florianópolis'
    },
    {
      name: 'Mirante do Morro da Cruz',
      region: 'Centro', cost: 0,
      text: 'A vista mais completa da cidade, com as pontes, a baía e o continente. Vá no fim da tarde para ver as luzes acendendo.',
      q: 'Mirante Morro da Cruz Florianópolis'
    },
    {
      name: 'Santo Antônio de Lisboa',
      region: 'Norte', cost: 2, costMax: 3,
      text: 'Vila açoriana na baía norte, com ruas de pedra, restaurantes de frutos do mar e um dos pores do sol mais bonitos de Floripa.',
      q: 'Santo Antônio de Lisboa Florianópolis'
    },
    {
      name: 'Fortaleza de Anhatomirim',
      region: 'Norte', cost: 2,
      text: 'Passeio de escuna saindo de Canasvieiras até uma fortaleza do século XVIII, com paradas em praias. Programa para o dia todo.',
      q: 'Passeio escuna Fortaleza de Anhatomirim Canasvieiras'
    }
  ];

  function costLabel(n) { return n === 0 ? 'Gratuito' : new Array(n + 1).join('$'); }

  function el(tag, attrs, html) {
    var node = document.createElement(tag);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (html != null) node.innerHTML = html;
    return node;
  }

  function renderStays() {
    var root = document.getElementById('stays');
    if (!root) return;
    STAYS.forEach(function (s) {
      var item = el('article', { 'class': 'stay reveal' },
        '<div class="stay__dist">' + s.dist + '<small>até a Villa</small></div>' +
        '<div><h3>' + s.area + ' <span class="price">' + s.price + '</span>' +
          (s.badge ? ' <span class="badge">' + s.badge + '</span>' : '') + '</h3>' +
          '<p>' + s.text + '</p></div>' +
        '<div class="stay__links">' +
          '<a href="' + bookingUrl(s.search) + '" target="_blank" rel="noopener">Booking</a>' +
          '<a href="' + airbnbUrl(s.search) + '" target="_blank" rel="noopener">Airbnb</a>' +
        '</div>');
      root.appendChild(item);
    });
  }

  function renderPlaces() {
    var root = document.getElementById('places');
    if (!root) return;
    PLACES.forEach(function (p) {
      var costs = [p.cost];
      if (p.costMax) for (var c = p.cost + 1; c <= p.costMax; c++) costs.push(c);
      var price = costLabel(p.cost) + (p.costMax ? ' – ' + costLabel(p.costMax) : '');
      var card = el('article', {
        'class': 'place reveal' + (p.near ? ' place--near' : ''),
        'data-cost': costs.join(' '),
        'data-near': p.near ? '1' : '0'
      },
        '<div class="place__meta"><span>' + (p.near ? 'Perto do casamento' : p.region) + '</span>' +
          '<span class="price">' + price + '</span></div>' +
        '<h3>' + p.name + '</h3>' +
        '<p>' + p.text + '</p>' +
        '<a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.q + ', Florianópolis') +
          '" target="_blank" rel="noopener">Ver no mapa →</a>');
      root.appendChild(card);
    });

    var chips = document.querySelectorAll('.chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        var f = chip.getAttribute('data-filter');
        root.querySelectorAll('.place').forEach(function (card) {
          var show = f === 'all' ||
            (f === 'perto' ? card.dataset.near === '1' : card.dataset.cost.split(' ').indexOf(f) !== -1);
          card.hidden = !show;
          if (show) card.classList.add('is-visible');
        });
      });
    });
  }

  /* ---------- Contagem regressiva ---------- */
  function startCountdown() {
    var box = document.getElementById('countdown');
    if (!box) return;
    var units = {};
    box.querySelectorAll('[data-unit]').forEach(function (n) { units[n.dataset.unit] = n; });
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function tick() {
      var diff = WEDDING - new Date();
      if (diff <= 0) {
        box.classList.add('is-done');
        box.textContent = 'Hoje é o grande dia!';
        return;
      }
      var s = Math.floor(diff / 1000);
      units.dias.textContent = Math.floor(s / 86400);
      units.horas.textContent = pad(Math.floor(s % 86400 / 3600));
      units.min.textContent = pad(Math.floor(s % 3600 / 60));
      units.seg.textContent = pad(s % 60);
      setTimeout(tick, 1000);
    }
    tick();
  }

  /* ---------- Adicionar à agenda ---------- */
  function setupCalendar() {
    var title = 'Casamento Nayana & João Gabriel';
    var details = 'Traje: social. Após a cerimônia, os convidados serão recepcionados no mesmo local. Mais informações em https://nayanaejoao.com.br';
    // 14h às 23h em Brasília = 17h às 02h UTC
    var start = '20270501T170000Z', end = '20270502T020000Z';

    var g = document.getElementById('googleCal');
    if (g) {
      g.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
        '&text=' + encodeURIComponent(title) +
        '&dates=' + start + '/' + end +
        '&details=' + encodeURIComponent(details) +
        '&location=' + encodeURIComponent(VENUE);
    }

    var b = document.getElementById('icsDownload');
    if (b) {
      b.addEventListener('click', function () {
        var ics = [
          'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nayana e Joao Gabriel//Casamento//PT',
          'BEGIN:VEVENT',
          'UID:casamento-nayana-joaogabriel-20270501',
          'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
          'DTSTART:' + start, 'DTEND:' + end,
          'SUMMARY:' + title,
          'DESCRIPTION:' + details.replace(/,/g, '\\,'),
          'LOCATION:' + VENUE.replace(/,/g, '\\,'),
          'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Amanhã é o casamento!', 'END:VALARM',
          'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
        var a = el('a', { href: url, download: 'casamento-nayana-joao-gabriel.ics' });
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    }
  }

  /* ---------- Confirmação de presença ---------- */
  function setupRsvp() {
    var form = document.getElementById('rsvpForm');
    if (!form) return;
    var status = document.getElementById('rsvpStatus');
    var ifYes = document.getElementById('rsvpIfYes');
    var countOut = document.getElementById('rsvpPessoas');
    var more = document.getElementById('rsvpMore');
    var obs = document.getElementById('rsvp-obs');
    var MAX_PEOPLE = 6;
    var count = 1;

    if (new Date() > RSVP_DEADLINE) {
      form.hidden = true;
      document.getElementById('rsvpClosed').hidden = false;
      return;
    }

    function say(msg, kind) {
      status.textContent = msg;
      status.className = 'rsvp__status' + (kind ? ' is-' + kind : '');
    }

    form.querySelectorAll('input[name="presenca"]').forEach(function (r) {
      r.addEventListener('change', function () {
        r.closest('.field').classList.remove('is-invalid');
        ifYes.hidden = r.value !== 'Sim';
        say('');
      });
    });
    form.elements.nome.addEventListener('input', function () {
      this.closest('.field').classList.remove('is-invalid');
    });

    function setCount(n) {
      count = Math.max(1, Math.min(MAX_PEOPLE, n));
      countOut.textContent = count;
      form.querySelector('[data-step="-1"]').disabled = count === 1;
      form.querySelector('[data-step="1"]').disabled = count === MAX_PEOPLE;
    }
    form.querySelectorAll('.stepper__btn').forEach(function (b) {
      b.addEventListener('click', function () { setCount(count + Number(b.dataset.step)); });
    });
    setCount(1);

    more.addEventListener('click', function () {
      obs.hidden = false;
      more.hidden = true;
      more.setAttribute('aria-expanded', 'true');
      obs.focus();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = form.elements.nome.value.trim();
      var choice = form.querySelector('input[name="presenca"]:checked');
      form.querySelectorAll('.is-invalid').forEach(function (n) { n.classList.remove('is-invalid'); });
      if (!nome || !choice) {
        if (!nome) form.elements.nome.closest('.field').classList.add('is-invalid');
        if (!choice) form.querySelector('input[name="presenca"]').closest('.field').classList.add('is-invalid');
        say(!nome ? 'Escreva seu nome, por favor.' : 'Conte pra gente se você vem.', 'error');
        (nome ? form.querySelector('input[name="presenca"]') : form.elements.nome).focus();
        return;
      }
      if (!RSVP_FORM.action) {
        say('A confirmação on-line ainda não está ativa. Volte em breve ou fale diretamente com os noivos.', 'error');
        return;
      }

      var going = choice.value === 'Sim';
      var values = {
        nome: nome,
        presenca: choice.value,
        pessoas: going ? String(count) : '0',
        observacoes: obs.value.trim()
      };
      var body = new FormData();
      Object.keys(values).forEach(function (k) {
        if (RSVP_FORM.fields[k]) body.append(RSVP_FORM.fields[k], values[k]);
      });

      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      say('Enviando…');
      // O Google Forms não libera CORS: o envio funciona, mas a resposta é opaca.
      fetch(RSVP_FORM.action, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () {
          var first = nome.split(' ')[0];
          form.innerHTML = '<div class="rsvp__done">' +
            '<span class="seal" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></span>' +
            '<h3>' + (going ? 'Obrigado, ' : 'Obrigado por avisar, ') + first.replace(/[<>&"]/g, '') + '!</h3>' +
            '<p>' + (going
              ? (count > 1 ? 'Confirmamos ' + count + ' pessoas. ' : 'Presença confirmada. ') +
                'Nos vemos no dia 1º de maio!'
              : 'Sentiremos sua falta, mas ficamos felizes com o carinho.') + '</p></div>';
        })
        .catch(function () {
          btn.disabled = false;
          say('Não conseguimos enviar agora. Verifique sua conexão e tente de novo.', 'error');
        });
    });
  }

  /* ---------- Menu ---------- */
  function setupMenu() {
    var bar = document.getElementById('topbar');
    var toggle = document.getElementById('menuToggle');
    var menu = document.getElementById('menu');

    function onScroll() { bar.classList.toggle('is-scrolled', window.scrollY > 20); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function close() {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
    }
    toggle.addEventListener('click', function () {
      var open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    // Destaca no menu a seção visível
    if ('IntersectionObserver' in window) {
      var links = {};
      menu.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && links[en.target.id]) {
            Object.keys(links).forEach(function (k) { links[k].classList.remove('is-current'); });
            links[en.target.id].classList.add('is-current');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
    }
  }

  /* ---------- Animação ao rolar ---------- */
  function setupReveal() {
    document.querySelectorAll('.section__head, .details, .dress, .map-wrap, .tip, .formality, .look, .heads-up, .rsvp__form, .gifts > *')
      .forEach(function (n) { n.classList.add('reveal'); });
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Música ----------
     Navegadores não deixam tocar som sozinho: a música começa no primeiro toque/clique
     na página (ou no botão). Se a pessoa pausar, a escolha fica guardada. */
  function setupMusic() {
    var audio = document.getElementById('bgMusic');
    var btn = document.getElementById('musicToggle');
    if (!audio || !btn) return;
    var label = btn.querySelector('.music__label');
    var KEY = 'nj-musica-off';
    // Eventos que os navegadores aceitam como "gesto" para liberar o som
    var GESTURES = ['pointerdown', 'pointerup', 'touchend', 'keydown'];
    var userOff = false;
    try { userOff = localStorage.getItem(KEY) === '1'; } catch (e) {}

    audio.volume = 0.5;
    btn.hidden = false;
    // Se o arquivo não existir, some com o botão
    function missing() { btn.hidden = true; stopAuto(); }
    audio.addEventListener('error', missing);
    if (audio.error || audio.networkState === audio.NETWORK_NO_SOURCE) missing();

    function render(playing) {
      btn.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-pressed', String(playing));
      btn.setAttribute('aria-label', playing ? 'Pausar música' : 'Tocar música');
      label.textContent = playing ? 'Pausar' : 'Tocar música';
    }
    audio.addEventListener('play', function () { render(true); });
    audio.addEventListener('pause', function () { render(false); });

    function play() {
      var p = audio.play();
      if (p && p.then) p.then(stopAuto, function () { render(false); });
      else stopAuto();
    }
    function remember(off) { try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) {} }

    btn.addEventListener('click', function () {
      stopAuto();
      if (audio.paused) { remember(false); play(); }
      else { remember(true); audio.pause(); }
    });

    function auto(e) { if (!btn.contains(e.target) && audio.paused) play(); }
    function stopAuto() {
      GESTURES.forEach(function (t) { document.removeEventListener(t, auto, true); });
    }
    if (!userOff && !btn.hidden) {
      GESTURES.forEach(function (t) { document.addEventListener(t, auto, true); });
    }
  }

  renderStays();
  renderPlaces();
  startCountdown();
  setupCalendar();
  setupRsvp();
  setupMenu();
  setupReveal();
  setupMusic();
})();

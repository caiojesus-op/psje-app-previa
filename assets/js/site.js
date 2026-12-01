(function () {
  var cfg = window.PSJE_CONFIG || {};

  // Menu completo ("Mais" na barra de abas do celular)
  var menu = document.getElementById('menu');
  var botoesMenu = document.querySelectorAll('[data-abrir-menu]');
  function marcarMenu(aberto) {
    botoesMenu.forEach(function (b) { b.setAttribute('aria-expanded', aberto ? 'true' : 'false'); });
  }
  function fecharMenu(devolverFoco) {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    marcarMenu(false);
    if (devolverFoco && botoesMenu[0]) botoesMenu[0].focus();
  }
  if (menu) {
    botoesMenu.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var aberto = menu.classList.toggle('open');
        marcarMenu(aberto);
        if (aberto) {
          var primeiro = menu.querySelector('a, button');
          if (primeiro) primeiro.focus();
        }
      });
    });
    menu.querySelectorAll('[data-fechar-menu]').forEach(function (b) {
      b.addEventListener('click', function () { fecharMenu(true); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fecharMenu(true);
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('open') && !menu.contains(e.target)) fecharMenu(false);
    });
  }

  // Aviso de cookies: a escolha vale para todas as páginas
  var aviso = document.getElementById('cookie');
  var chave = 'psje-cookies';
  var escolha = null;
  try { escolha = localStorage.getItem(chave); } catch (e) {}
  if (aviso) {
    if (escolha) aviso.hidden = true;
    aviso.querySelectorAll('button[data-escolha]').forEach(function (b) {
      b.addEventListener('click', function () {
        try { localStorage.setItem(chave, b.getAttribute('data-escolha')); } catch (e) {}
        aviso.hidden = true;
      });
    });
  }
  document.querySelectorAll('[data-rever-cookies]').forEach(function (b) {
    b.addEventListener('click', function () {
      try { localStorage.removeItem(chave); } catch (e) {}
      if (aviso) aviso.hidden = false;
    });
  });

  // Copiar chave PIX
  document.querySelectorAll('[data-copiar]').forEach(function (b) {
    b.addEventListener('click', function () {
      var texto = b.getAttribute('data-copiar');
      var rotulo = b.textContent;
      var feito = function () {
        b.textContent = 'Chave copiada!';
        setTimeout(function () { b.textContent = rotulo; }, 2500);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(texto).then(feito, function () {});
      }
    });
  });

  // Links que dependem da configuração (ex.: site da Arquidiocese)
  document.querySelectorAll('[data-config-link]').forEach(function (a) {
    var url = cfg[a.getAttribute('data-config-link')];
    if (url) { a.href = url; a.hidden = false; } else { a.hidden = true; }
  });

  // Abas (Notícias)
  document.querySelectorAll('[role="tablist"]').forEach(function (lista) {
    var abas = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));
    function mostrar(aba, foco) {
      abas.forEach(function (a) {
        var ativa = a === aba;
        a.setAttribute('aria-selected', ativa ? 'true' : 'false');
        a.tabIndex = ativa ? 0 : -1;
        document.getElementById(a.getAttribute('aria-controls')).hidden = !ativa;
      });
      if (foco) aba.focus();
    }
    abas.forEach(function (a, i) {
      a.addEventListener('click', function () {
        mostrar(a, false);
        history.replaceState(null, '', '#' + a.getAttribute('aria-controls'));
      });
      a.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
        if (j === null) return;
        e.preventDefault();
        mostrar(abas[(j + abas.length) % abas.length], true);
      });
    });
    var pedida = abas.filter(function (a) { return '#' + a.getAttribute('aria-controls') === location.hash; })[0];
    mostrar(pedida || abas[0], false);
    lista.hidden = false;
  });

  // Ao vivo: player com fachada leve; o iframe só carrega depois do clique
  var player = document.getElementById('player');
  if (player) {
    var handle = cfg.youtubeHandle || 'psjemiliani';
    var pagina = cfg.facebookPage || 'psjemiliani';
    var linkYt = 'https://www.youtube.com/@' + encodeURIComponent(handle) + '/live';
    var linkFb = 'https://www.facebook.com/' + encodeURIComponent(pagina) + '/live';
    document.querySelectorAll('[data-live="youtube"]').forEach(function (a) { a.href = linkYt; });
    document.querySelectorAll('[data-live="facebook"]').forEach(function (a) { a.href = linkFb; });
    document.querySelectorAll('[data-live="anteriores"]').forEach(function (a) {
      a.href = 'https://www.youtube.com/@' + encodeURIComponent(handle) + '/streams';
    });

    function montarPlayer(src, titulo) {
      var quadro = document.createElement('iframe');
      quadro.src = src;
      quadro.title = titulo;
      quadro.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      quadro.allowFullscreen = true;
      quadro.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(quadro);
    }

    // Última missa transmitida: pôster do vídeo; o player do YouTube só carrega no toque
    var video = cfg.ultimaMissaVideoId;
    var tituloMissa = cfg.ultimaMissaTitulo;
    var fachada = player.querySelector('.fachada');
    document.querySelectorAll('[data-titulo-missa]').forEach(function (el) {
      if (tituloMissa) el.textContent = tituloMissa;
    });
    if (video && fachada) {
      var id = encodeURIComponent(video);
      var botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'fachada poster';
      botao.innerHTML = fachada.innerHTML;
      botao.style.backgroundImage = 'url("https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg")';
      botao.setAttribute('aria-label', 'Assistir à última missa transmitida' + (tituloMissa ? ': ' + tituloMissa : ''));
      botao.querySelector('[data-legenda]').textContent = 'Toque para assistir aqui no app';
      fachada.replaceWith(botao);
      botao.addEventListener('click', function () {
        montarPlayer('https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0',
          'Última missa transmitida' + (tituloMissa ? ' — ' + tituloMissa : ''));
      });
    } else if (fachada) {
      fachada.href = linkYt;
    }

    // Ao vivo agora: tentativa de mostrar a transmissão do canal; YouTube e Facebook ficam sempre visíveis
    var aoVivo = null;
    if (cfg.restreamEmbedUrl) {
      aoVivo = cfg.restreamEmbedUrl;
    } else if (cfg.youtubeChannelId) {
      aoVivo = 'https://www.youtube-nocookie.com/embed/live_stream?channel=' +
        encodeURIComponent(cfg.youtubeChannelId) + '&autoplay=1';
    }
    document.querySelectorAll('[data-assistir-ao-vivo]').forEach(function (b) {
      if (!aoVivo) return;
      b.hidden = false;
      b.addEventListener('click', function () {
        montarPlayer(aoVivo, 'Transmissão ao vivo da Santa Missa');
        player.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  // Instalar o app
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var instalado = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    navigator.standalone === true;
  var pedidoInstalacao = null;
  var gatilhos = document.querySelectorAll('[data-instalar]');
  function esconderInstalar() {
    gatilhos.forEach(function (el) { el.hidden = true; });
    document.querySelectorAll('[data-instalar-bloco]').forEach(function (el) { el.hidden = true; });
  }
  if (instalado) {
    esconderInstalar();
  } else {
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      pedidoInstalacao = e;
    });
    window.addEventListener('appinstalled', esconderInstalar);
    gatilhos.forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (pedidoInstalacao) {
          e.preventDefault();
          fecharMenu(false);
          pedidoInstalacao.prompt();
          pedidoInstalacao.userChoice.then(function () { pedidoInstalacao = null; });
          return;
        }
        var ajuda = document.getElementById(ios ? 'ajuda-iphone' : 'ajuda-android');
        if (ajuda) {
          e.preventDefault();
          fecharMenu(false);
          document.querySelectorAll('.instalar-ajuda').forEach(function (p) { p.hidden = p !== ajuda; });
          ajuda.focus();
          ajuda.scrollIntoView({ block: 'center' });
        }
      });
    });
  }

  // Funcionamento offline e instalação (service worker)
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();

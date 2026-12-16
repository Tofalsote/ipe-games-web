/* Juegos de las unidades 5 a 9 y el final: ¿Qué contrato es?, El cuadrante, ¿Legal o ilegal?, Tu nómina,
   Fin de contrato, Mi DAFO y hoja de ruta, y la escape room del CPD. */
(function (G) {
  'use strict';
  const GAMES = (G.IPE_GAMES = G.IPE_GAMES || {});
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const r2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
  const pc = (x) => x.toFixed(2).replace('.', ',') + ' %';
  const eur = (x) => r2(x).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const num = (s) => {
    s = String(s || '').trim().replace(/\s|€/g, '');
    if (!s) return NaN;
    if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else s = s.replace(/,/g, '');
    return parseFloat(s);
  };

  /* =====================================================================
     5 · ¿QUÉ CONTRATO ES?
     ===================================================================== */
  const MODS = {
    ind: 'Indefinido',
    fd: 'Fijo discontinuo',
    cp: 'Circunstancias de la producción',
    sus: 'Sustitución',
    alt: 'Formación en alternancia',
    pp: 'Obtención de práctica profesional',
    obra: 'Obra o servicio',
  };
  const CASOS_C = [
    ['Una empresa de soporte necesita reforzar su helpdesk durante 4 meses por un pico de trabajo imprevisto al implantar un ERP.', 'cp', 'Aumento ocasional e imprevisible de la actividad: hasta 6 meses (12 si lo amplía el convenio).'],
    ['Hay que cubrir a Laura, técnica de sistemas, mientras disfruta del permiso por nacimiento y cuidado de menor.', 'sus', 'Sustituir a una persona con derecho a reserva del puesto.'],
    ['Acabaste ASIR hace 6 meses y te contratan para estrenar el título como técnico junior.', 'pp', 'Es el contrato formativo para quien tiene el título desde hace menos de 3 años.'],
    ['Estudias 2.º de ASIR y una empresa te contrata a media jornada para trabajar en lo que estudias, con un tutor.', 'alt', 'Compagina trabajo y formación relacionada: formación en alternancia.'],
    ['Un CPD contrata a un técnico de sistemas para un puesto estable, sin fecha de fin.', 'ind', 'Es la regla general: el contrato indefinido.'],
    ['Una universidad necesita técnicos de soporte cada año de septiembre a noviembre, para las matrículas.', 'fd', 'Trabajo que se repite en fechas ciertas: fijo discontinuo.'],
    ['Un hotel de costa contrata cada verano al mismo técnico para su red wifi.', 'fd', 'Actividad de temporada que se repite cada año: fijo discontinuo.'],
    ['El inventario anual de equipos se hace cada diciembre durante dos semanas y ya está previsto.', 'cp', 'Situación ocasional y previsible de duración reducida: máximo 90 días al año, no seguidos.'],
    ['Hay que cubrir un puesto de técnico mientras dura el proceso de selección para contratar a alguien fijo.', 'sus', 'La sustitución también sirve para cubrir un puesto durante su proceso de selección, como máximo 3 meses.'],
    ['Para un proyecto de migración a la nube que durará 2 años, la empresa quiere el contrato «de obra o servicio».', 'ind', 'El contrato por obra o servicio desapareció con la reforma de 2021: un proyecto largo no justifica un temporal, así que lo normal es el indefinido.'],
    ['Estudias el curso de especialización en ciberseguridad y te contratan para aplicar lo que aprendes en el SOC de la empresa.', 'alt', 'Trabajo + formación del sistema educativo relacionada con el puesto: formación en alternancia.'],
    ['Encadenas tres contratos temporales en la misma empresa durante 20 meses dentro de un periodo de 24.', 'ind', 'Más de 18 meses en 24 con contratos temporales: pasas a ser fijo.'],
  ];
  GAMES.contrato = {
    title: '¿Qué contrato es?',
    icon: '📜',
    tag: 'Elige la modalidad para cada situación',
    mount(root, api) {
      let deck;
      let i;
      let ok;
      let ans;
      function start() {
        deck = shuffle(CASOS_C).slice(0, 8);
        i = 0;
        ok = 0;
        ans = null;
        draw();
      }
      function draw() {
        if (i >= deck.length) {
          const sc = (ok / deck.length) * 100;
          if (ok === deck.length) api.award('contrato');
          api.done(sc, ok === deck.length ? '¡Pleno! Podrías trabajar en una asesoría laboral.' : 'Repasa la tabla de modalidades de la ficha 5.');
          root.innerHTML = `<div class="finish${ok >= 5 ? '' : ' fail'}"><div class="big">${ok}/${deck.length}</div><div><b>Partida terminada</b><p>Recuerda: desde 2022 la regla es el indefinido, y el temporal necesita una causa concreta.</p><button type="button" class="btn primary" data-new>Otra partida</button></div></div>`;
          return;
        }
        const [t, a, why] = deck[i];
        root.innerHTML =
          `<div class="pips">${deck.map((x, k) => `<i class="${k < i ? 'ok' : k === i ? 'now' : ''}"></i>`).join('')}</div>` +
          `<div class="card-big"><small>Situación ${i + 1} de ${deck.length}</small><p>${esc(t)}</p></div><div class="opts grid2">` +
          Object.keys(MODS).map((k) => `<button type="button" class="opt${ans ? (k === a ? ' ok' : k === ans ? ' bad' : '') : ''}" data-m="${k}"${ans ? ' disabled' : ''}>${MODS[k]}${k === 'obra' ? ' <small>(¿existe?)</small>' : ''}</button>`).join('') +
          '</div>' +
          (ans ? `<p class="fb ${ans === a ? 'ok' : 'bad'}">${ans === a ? '✓' : '✗'} ${esc(why)}</p><button type="button" class="btn primary" data-next>Siguiente →</button>` : '');
      }
      root.addEventListener('click', (e) => {
        const m = e.target.closest('[data-m]');
        if (m && !ans) {
          ans = m.dataset.m;
          const good = ans === deck[i][1];
          if (good) ok++;
          api.say(good ? 'Correcto.' : ans === 'obra' ? 'Trampa: el contrato de obra o servicio ya no existe.' : 'No es ese. Lee la explicación.', good ? 'happy' : 'oops');
          return draw();
        }
        if (e.target.closest('[data-next]')) {
          i++;
          ans = null;
          return draw();
        }
        if (e.target.closest('[data-new]')) start();
      });
      start();
      api.say('Ocho situaciones reales del sector. Ojo, que hay alguna trampa.', '');
    },
  };

  /* =====================================================================
     5b · LA ENTREVISTA: roleplay en RRHH con cara que reacciona
     ===================================================================== */
  /* Escena del despacho con Marta, de RRHH. La clase .m-good / .m-neutral /
     .m-bad del contenedor decide qué cejas y boca se muestran (el CSS oculta
     los otros gestos), así la cara reacciona a cada respuesta. */
  const HR_SCENE =
    '<svg viewBox="0 0 340 240" preserveAspectRatio="xMidYMid meet">' +
    '<defs>' +
    '<radialGradient id="hrSkin" cx="48%" cy="40%" r="66%"><stop offset="0%" stop-color="#f4cca7"/><stop offset="66%" stop-color="#e8b188"/><stop offset="100%" stop-color="#d79d74"/></radialGradient>' +
    '<linearGradient id="hrHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c7622a"/><stop offset="55%" stop-color="#a84617"/><stop offset="100%" stop-color="#83340f"/></linearGradient>' +
    '<linearGradient id="hrBlazer" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b4b69"/><stop offset="100%" stop-color="#293750"/></linearGradient>' +
    '<linearGradient id="hrWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#efe9dc"/><stop offset="100%" stop-color="#e1d8c6"/></linearGradient>' +
    '<linearGradient id="hrSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#cceafe"/><stop offset="100%" stop-color="#ebf5fb"/></linearGradient>' +
    '<linearGradient id="hrDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c49869"/><stop offset="100%" stop-color="#a97e4c"/></linearGradient>' +
    '</defs>' +
    '<rect x="0" y="0" width="340" height="180" fill="url(#hrWall)"/>' +
    '<rect x="0" y="174" width="340" height="7" fill="#d2c9b4"/>' +
    '<rect x="20" y="22" width="90" height="82" rx="5" fill="#eef1f3" stroke="#b9c0c7" stroke-width="3"/>' +
    '<rect x="25" y="27" width="80" height="72" rx="2" fill="url(#hrSky)"/>' +
    '<circle cx="94" cy="44" r="8" fill="#ffe08a"/>' +
    '<rect x="30" y="70" width="15" height="29" fill="#aec6da"/><rect x="48" y="58" width="14" height="41" fill="#c2d6e4"/><rect x="66" y="74" width="16" height="25" fill="#aec6da"/><rect x="85" y="64" width="13" height="35" fill="#c2d6e4"/>' +
    '<line x1="65" y1="27" x2="65" y2="99" stroke="#eef1f3" stroke-width="4"/><line x1="25" y1="63" x2="105" y2="63" stroke="#eef1f3" stroke-width="4"/>' +
    '<rect x="236" y="30" width="72" height="56" rx="3" fill="#fbf7ee" stroke="#b7a788" stroke-width="3"/>' +
    '<rect x="242" y="36" width="60" height="44" fill="#eaf1ee"/>' +
    '<path d="M252 74 q8 -26 20 -30 q-10 12 -8 30 z" fill="#6ba36f"/><path d="M272 74 q4 -30 16 -34 q-8 16 -4 34 z" fill="#4f8a58"/><path d="M262 74 q-2 -24 6 -32 q-10 14 -2 32 z" fill="#5a9663"/>' +
    '<path d="M298 150 q2 -6 10 -6 l16 0 q8 0 10 6 l-5 22 q-1 4 -5 4 l-16 0 q-4 0 -5 -4 z" fill="#b9693f" stroke="#7d3f22" stroke-width="1.5"/>' +
    '<path d="M316 150 q-14 -16 -6 -34" fill="none" stroke="#3c955b" stroke-width="5" stroke-linecap="round"/><path d="M316 150 q12 -14 8 -32" fill="none" stroke="#49a869" stroke-width="5" stroke-linecap="round"/><path d="M316 150 q0 -20 0 -36" fill="none" stroke="#3c955b" stroke-width="5" stroke-linecap="round"/><path d="M316 150 q7 -18 19 -24" fill="none" stroke="#49a869" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse class="hair" cx="170" cy="47" rx="21" ry="15" fill="url(#hrHair)"/>' +
    '<path d="M157 43 Q170 55 183 43" fill="none" stroke="#7c3410" stroke-width="1.6" opacity=".45"/>' +
    '<path class="hair" d="M138 118 C133 100 134 92 140 86 C142 100 142 110 146 120 Z" fill="url(#hrHair)"/>' +
    '<path class="hair" d="M202 118 C207 100 206 92 200 86 C198 100 198 110 194 120 Z" fill="url(#hrHair)"/>' +
    '<path d="M98 184 C98 152 126 140 150 139 L170 151 L190 139 C214 140 242 152 242 184 Z" fill="url(#hrBlazer)"/>' +
    '<path d="M150 139 L170 157 L190 139 C197 150 197 167 188 180 L152 180 C143 167 143 150 150 139 Z" fill="#f1ebdf"/>' +
    '<path d="M150 139 L170 157 L155 182 L136 150 Z" fill="#30405c"/>' +
    '<path d="M190 139 L170 157 L185 182 L204 150 Z" fill="#30405c"/>' +
    '<path d="M158 160 Q170 171 182 160" fill="none" stroke="#d8c074" stroke-width="1.6"/><circle cx="170" cy="169" r="2.2" fill="#e8d089"/>' +
    '<path d="M160 123 L180 123 L180 142 Q170 148 160 142 Z" fill="url(#hrSkin)"/>' +
    '<path d="M152 127 Q170 139 188 127 Q170 133 152 127 Z" fill="#000" opacity=".10"/>' +
    '<path d="M170 55 C152 55 140 66 138 86 C137 99 139 111 147 121 C153 128 162 133 170 133 C178 133 187 128 193 121 C201 111 203 99 202 86 C200 66 188 55 170 55 Z" fill="url(#hrSkin)"/>' +
    '<path d="M196 86 C197 99 195 111 188 120 C193 110 194 98 193 86 Z" fill="#000" opacity=".05"/>' +
    '<path class="hair" d="M134 96 C129 64 149 49 170 49 C191 49 211 64 206 96 C203 84 196 77 189 74 C183 71 177 70 170 70 C163 70 157 71 151 74 C144 77 137 84 134 96 Z" fill="url(#hrHair)"/>' +
    '<path d="M150 72 Q170 62 190 72" fill="none" stroke="#e59a63" stroke-width="2.2" stroke-linecap="round" opacity=".5"/>' +
    '<path d="M170 51 C165 60 164 66 168 70" fill="none" stroke="#7c3410" stroke-width="1.4" stroke-linecap="round" opacity=".4"/>' +
    '<path d="M137 94 C132 94 130 100 133 105 C136 109 140 108 141 103 Z" fill="url(#hrSkin)"/>' +
    '<path d="M203 94 C208 94 210 100 207 105 C204 109 200 108 199 103 Z" fill="url(#hrSkin)"/>' +
    '<path d="M139 98 C137 100 137 103 139 105" fill="none" stroke="#c99976" stroke-width="1" stroke-linecap="round" opacity=".6"/><path d="M201 98 C203 100 203 103 201 105" fill="none" stroke="#c99976" stroke-width="1" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M149 95 C152 90 163 90 167 95 C163 100 152 100 149 95 Z" fill="#fbfaf6"/>' +
    '<path d="M173 95 C177 90 188 90 191 95 C188 100 177 100 173 95 Z" fill="#fbfaf6"/>' +
    '<circle cx="158" cy="95" r="4.3" fill="#6d4b2d"/><circle cx="182" cy="95" r="4.3" fill="#6d4b2d"/>' +
    '<circle cx="158" cy="95" r="2.1" fill="#241a12"/><circle cx="182" cy="95" r="2.1" fill="#241a12"/>' +
    '<circle cx="159.6" cy="93.3" r="1.1" fill="#fff"/><circle cx="183.6" cy="93.3" r="1.1" fill="#fff"/>' +
    '<path d="M148.5 95 C152 89.5 163 89.5 167.5 94.5" fill="none" stroke="#3b2a1d" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M172.5 94.5 C177 89.5 188 89.5 191.5 95" fill="none" stroke="#3b2a1d" stroke-width="1.5" stroke-linecap="round"/>' +
    '<path d="M148.5 95 l-2.4 -1.2" stroke="#3b2a1d" stroke-width="1.3" stroke-linecap="round"/><path d="M191.5 95 l2.4 -1.2" stroke="#3b2a1d" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M169 97 C167 103 165 107 168 110 C170 111 172 111 173 109" fill="none" stroke="#c99976" stroke-width="1.8" stroke-linecap="round"/>' +
    '<g class="brow brow-neutral"><path d="M149 83 Q158 79 167 82 Q158 80.5 149 83 Z" fill="#8a4620"/><path d="M173 82 Q182 79 191 83 Q182 80.5 173 82 Z" fill="#8a4620"/></g>' +
    '<g class="brow brow-good"><path d="M149 82 Q158 76 168 81 Q158 78.5 149 82 Z" fill="#8a4620"/><path d="M172 81 Q182 76 191 82 Q182 78.5 172 81 Z" fill="#8a4620"/></g>' +
    '<g class="brow brow-bad"><path d="M145 77 L168 87 L167 91 L145 81 Z" fill="#8a4620"/><path d="M195 77 L172 87 L173 91 L195 81 Z" fill="#8a4620"/><path d="M167 88 Q168 92 167 96" fill="none" stroke="#cf9470" stroke-width="1.4" stroke-linecap="round"/><path d="M173 88 Q172 92 173 96" fill="none" stroke="#cf9470" stroke-width="1.4" stroke-linecap="round"/></g>' +
    '<g class="eyelid eyelid-good"><path d="M151 99 Q158 102 165 99" fill="none" stroke="#caa07e" stroke-width="1.2" stroke-linecap="round"/><path d="M175 99 Q182 102 189 99" fill="none" stroke="#caa07e" stroke-width="1.2" stroke-linecap="round"/></g>' +
    '<g class="eyelid eyelid-bad"><path d="M146 88 L169 88 L168 96 C160 93 154 93 146 95 Z" fill="url(#hrSkin)"/><path d="M194 88 L171 88 L172 96 C180 93 186 93 194 95 Z" fill="url(#hrSkin)"/><path d="M146 95 C154 93 160 93 168 96" fill="none" stroke="#3b2a1d" stroke-width="1.4" stroke-linecap="round"/><path d="M194 95 C186 93 180 93 172 96" fill="none" stroke="#3b2a1d" stroke-width="1.4" stroke-linecap="round"/></g>' +
    '<g class="mouth mouth-neutral"><path d="M157 117 Q170 114 183 117 Q170 122 157 117 Z" fill="#c16a67"/><path d="M159 117 Q170 118.5 181 117" fill="none" stroke="#9c4f4d" stroke-width="1" stroke-linecap="round"/></g>' +
    '<g class="mouth mouth-good"><path d="M154 115 Q170 112 186 115 Q181 126 170 127 Q159 126 154 115 Z" fill="#bd615e"/><path d="M158 116 Q170 118 182 116 Q170 120 158 116 Z" fill="#fdf7f2"/><path d="M154 115 Q170 117 186 115" fill="none" stroke="#9c4f4d" stroke-width="1"/></g>' +
    '<g class="mouth mouth-bad"><path d="M156 123 Q170 116 184 123 Q170 120 156 123 Z" fill="#b05957"/><path d="M157 122 Q170 117 183 122" fill="none" stroke="#8f4543" stroke-width="1" stroke-linecap="round"/><path d="M156 123 q-2 2 -3 5" fill="none" stroke="#c48a6c" stroke-width="1.2" stroke-linecap="round"/><path d="M184 123 q2 2 3 5" fill="none" stroke="#c48a6c" stroke-width="1.2" stroke-linecap="round"/></g>' +
    '<g class="blush"><ellipse cx="151" cy="109" rx="6" ry="3.4" fill="#e28a84" opacity=".38"/><ellipse cx="189" cy="109" rx="6" ry="3.4" fill="#e28a84" opacity=".38"/></g>' +
    '<rect x="0" y="176" width="340" height="64" fill="url(#hrDesk)"/>' +
    '<rect x="0" y="176" width="340" height="4" fill="#d6ab72"/>' +
    '<rect x="0" y="188" width="340" height="52" fill="#9c7238"/>' +
    '<rect x="206" y="194" width="104" height="18" rx="3" fill="#232c3a"/>' +
    '<text class="hr-plate-t" x="258" y="207" text-anchor="middle">Marta · RRHH</text>' +
    '<g><path d="M36 186 L100 186 L106 194 L30 194 Z" fill="#484f59"/><rect x="42" y="154" width="52" height="33" rx="3" fill="#2f353d" stroke="#232931" stroke-width="1.5"/><circle cx="68" cy="170" r="3.5" fill="#5f6770"/></g>' +
    '<g><rect x="314" y="190" width="15" height="17" rx="2" fill="#eef4fb" stroke="#6b737b" stroke-width="1.5"/><path d="M329 194 q6 0 6 5.5 q0 5.5 -6 5.5" fill="none" stroke="#6b737b" stroke-width="2"/><ellipse cx="321.5" cy="191" rx="7.5" ry="2" fill="#7a4a2a"/></g>' +
    '<g transform="rotate(-6 150 214)"><rect x="118" y="198" width="62" height="34" rx="2" fill="#fcfbf4" stroke="#c9bb94" stroke-width="1.5"/><line x1="125" y1="206" x2="173" y2="206" stroke="#c6b78f" stroke-width="2"/><line x1="125" y1="213" x2="173" y2="213" stroke="#c6b78f" stroke-width="2"/><line x1="125" y1="220" x2="158" y2="220" stroke="#c6b78f" stroke-width="2"/></g>' +
    '<g transform="rotate(20 170 205)"><rect x="150" y="201" width="40" height="5" rx="2.5" fill="#2d6fd1"/><path d="M190 201 l8 2.5 l-8 2.5 z" fill="#f0c674"/></g>' +
    '</svg>';

  const HR_DOOR =
    '<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<rect x="18" y="8" width="164" height="238" rx="4" fill="#8a6a44" stroke="#5e472c" stroke-width="3"/>' +
    '<rect x="30" y="20" width="140" height="222" rx="3" fill="#a07d4f" stroke="#5e472c" stroke-width="2"/>' +
    '<rect x="42" y="34" width="116" height="92" rx="3" fill="#b28c59" stroke="#7a5c38" stroke-width="2"/>' +
    '<rect x="42" y="140" width="116" height="92" rx="3" fill="#b28c59" stroke="#7a5c38" stroke-width="2"/>' +
    '<rect x="52" y="48" width="96" height="40" rx="3" fill="#2b2f36"/>' +
    '<text class="hr-door-t1" x="100" y="64" text-anchor="middle">RECURSOS</text>' +
    '<text class="hr-door-t1" x="100" y="80" text-anchor="middle">HUMANOS</text>' +
    '<text class="hr-door-t2" x="100" y="104" text-anchor="middle">Sistemas del Sur</text>' +
    '<circle cx="146" cy="186" r="7" fill="#ffd24d" stroke="#8a6a1e" stroke-width="2"/>' +
    '</svg>';

  const HR_OPEN = {
    q: 'Pasa, siéntate. ¿Qué tal el viaje? Bueno, vamos al grano: cuéntame, ¿qué te llamó de esta oferta?',
    opts: [
      { t: 'Gracias. Me llamó que es un equipo de sistemas donde podría empezar y crecer; justo lo que buscaba.', m: 'good', r: 'Me gusta, se nota que te lo has mirado.', fb: 'Transmites interés real por este puesto, no por un trabajo cualquiera: es lo primero que valora quien entrevista.' },
      { t: 'Pues… que estabais contratando y me venía bien.', m: 'neutral', r: 'Ya, entiendo.', fb: 'Es sincero, pero suena a «cualquier empleo». Un motivo concreto habría sumado puntos.' },
      { t: 'La verdad, he echado el currículum a tantos sitios que no recuerdo bien el vuestro.', m: 'bad', r: 'Vaya… tomo nota.', fb: 'Reconocer que no sabes a qué empresa has venido deja muy mala impresión. Llega siempre con la oferta repasada.' },
    ],
  };
  const HR_CLOSE = {
    q: 'Pues por mi parte, hemos terminado. ¿Tienes tú alguna pregunta para mí?',
    opts: [
      { t: 'Sí, me gustaría saber cómo es el equipo y qué esperaríais de mí en los primeros meses. Gracias por tu tiempo.', m: 'good', r: 'Buena pregunta. Te llamaremos pronto.', fb: 'Cerrar con una pregunta por el equipo y las expectativas demuestra interés y madurez. Gran final de entrevista.' },
      { t: 'No, creo que me lo has explicado todo.', m: 'neutral', r: 'Perfecto, gracias.', fb: 'No está mal, pero una pregunta al final deja mejor sabor y demuestra interés.' },
      { t: 'Solo una: ¿cuántos días de vacaciones tengo y cuándo cae el primer puente largo?', m: 'bad', r: 'Vaya, vamos rápido con las vacaciones…', fb: 'Preguntar solo por vacaciones nada más empezar transmite las prioridades equivocadas. Guárdalo para más adelante.' },
    ],
  };
  const HR_MID = [
    {
      q: 'Te cuento cómo sería tu incorporación. Es un puesto para quedarte: contrato indefinido a jornada completa, con su periodo de prueba al principio.',
      opts: [
        { t: 'Me parece estupendo. El indefinido es justo lo que buscaba para asentarme, y el periodo de prueba lo veo de lo más normal.', m: 'good', r: 'Perfecto, me alegra que lo veas así.', fb: 'Bien: el indefinido es la regla general desde 2021 y da estabilidad. Mostrarte a gusto con él juega a tu favor.' },
        { t: 'Vale, lo que digáis estará bien.', m: 'neutral', r: 'De acuerdo.', fb: 'Aceptar sin más no está mal, pero mostrar que sabes lo que es un indefinido habría dado mejor imagen.' },
        { t: '¿Indefinido? Prefiero algo temporal, así si no me gusta me voy antes.', m: 'bad', r: 'Mmm, no es lo habitual pedir eso.', fb: 'Rechazar un indefinido por un temporal va contra tus propios intereses: el indefinido es el contrato más estable y protector.' },
      ],
    },
    {
      q: 'El periodo de prueba sería de seis meses, lo que marca el convenio para titulados. ¿Te encaja?',
      opts: [
        { t: 'Sí. Sé que durante esos meses cualquiera de los dos puede dejarlo sin indemnización, pero cobrando con normalidad. Sin problema.', m: 'good', r: 'Exacto, veo que lo tienes claro.', fb: 'Correcto (art. 14 ET): hasta 6 meses para titulados, cobrando tu salario. Lo dices con naturalidad, sin ponerte a la defensiva.' },
        { t: 'Supongo que sí… es para ver si valgo, ¿no?', m: 'neutral', r: 'Algo así, sí.', fb: 'La idea general es correcta, pero conviene saber que es un plazo con tope y que cobras con normalidad.' },
        { t: '¿Seis meses? O sea que me tendréis a prueba y pagándome menos, ¿no?', m: 'bad', r: 'No, no es eso para nada.', fb: 'En el periodo de prueba cobras tu salario completo. Dar por hecho que te pagarán menos suena desconfiado y desinformado.' },
      ],
    },
    {
      q: 'A veces, cuando hay un pico de trabajo puntual, arrancamos con un temporal por circunstancias de la producción y luego pasa a indefinido. ¿Cómo lo verías?',
      opts: [
        { t: 'Lo entiendo: si hay una causa real, como un pico, es correcto que sea temporal al principio. Mientras luego pase a indefinido, me parece justo.', m: 'good', r: 'Así es exactamente como funciona.', fb: 'Muy bien: el temporal solo es legal si existe una causa concreta. Lo has entendido sin verlo como una trampa.' },
        { t: 'Bueno… temporal o indefinido, me da igual con tal de trabajar.', m: 'neutral', r: 'Ya veo.', fb: 'Flexibilidad, vale, pero mejor mostrar que distingues cuándo es legal un temporal: solo si hay una causa que lo justifique.' },
        { t: 'Por mí como si es temporal, pero págame en negro y nos ahorramos el papeleo.', m: 'bad', r: 'Eso aquí no va a pasar.', fb: 'Proponer cobrar en negro es ilegal y te deja sin cotización ni derechos. Nunca lo sugieras ni lo aceptes.' },
      ],
    },
    {
      q: 'En el equipo verás de todo: ahora cubrimos a una compañera de baja por maternidad, y en campañas tiramos de fijos-discontinuos. ¿Te suena cómo funcionan esos contratos?',
      opts: [
        { t: 'Sí: la sustitución cubre a quien volverá a su puesto, y el fijo-discontinuo es para trabajo de temporada que se repite. Me viene bien saber cómo os organizáis.', m: 'good', r: 'Perfecto, controlas el tema.', fb: 'Correcto y además lo enmarcas como interés por el equipo: sustitución (puesto reservado) y fijo-discontinuo (temporada que se repite, pero es indefinido).' },
        { t: 'Algo había oído, aunque de contratos no controlo demasiado.', m: 'neutral', r: 'No pasa nada, se aprende.', fb: 'Ser honesto está bien; para la próxima, repasa estos dos: son los que más verás en un equipo así.' },
        { t: 'Mientras a mí no me metáis uno de esos raros que ni sé lo que son…', m: 'bad', r: 'Son contratos normales, eh.', fb: 'Despreciar lo que no conoces da mala imagen. Son contratos legales y habituales; mejor interesarte por ellos.' },
      ],
    },
    {
      q: 'El horario es de lunes a viernes, y de vez en cuando toca una guardia o alguna hora extra. ¿Cómo lo llevas?',
      opts: [
        { t: 'Cumplo mi jornada sin problema, y las horas extra las hago sabiendo que se pagan o se compensan con descanso. Lo veo razonable.', m: 'good', r: 'Me gusta esa actitud.', fb: 'Equilibrio perfecto: compromiso con el trabajo y a la vez claridad con tus derechos. Las horas extra, pagadas o compensadas.' },
        { t: 'Las que hagan falta, aunque sean gratis, por quedar bien al principio.', m: 'neutral', r: 'No hace falta que sean gratis.', fb: 'Buena disposición, pero ojo: las horas extra nunca son gratis, se pagan o se compensan. Regalarlas no te beneficia.' },
        { t: 'Ni una hora de más, jamás. A las cinco me voy aunque el CPD esté ardiendo.', m: 'bad', r: 'Esa rigidez no me encaja.', fb: 'Defender tu horario es legítimo, pero mostrar rigidez total y desinterés por el equipo cierra puertas en una entrevista.' },
      ],
    },
    {
      q: 'Cuando firmemos, te daremos de alta en la Seguridad Social y tendrás tu nómina cada mes. ¿Alguna duda con eso?',
      opts: [
        { t: 'Ninguna, al revés: me da tranquilidad empezar con mi alta y mi nómina en regla desde el primer día.', m: 'good', r: 'Como debe ser.', fb: 'Muy bien: el alta en la Seguridad Social y el recibo de salarios son derechos tuyos. Valorarlos habla bien de ti.' },
        { t: 'No, mientras me paguéis a fin de mes, lo demás me da igual.', m: 'neutral', r: 'Te lo daremos todo en regla.', fb: 'El sueldo importa, pero el alta y la nómina también: son los que te dan paro, baja y jubilación el día de mañana.' },
        { t: 'Si queréis puedo empezar unos días sin contrato, para ir probando.', m: 'bad', r: 'No, eso no lo hacemos.', fb: 'Trabajar sin contrato ni alta es ilegal y te deja desprotegido. Exige estar dado de alta desde el primer día.' },
      ],
    },
    {
      q: 'Hablemos de números. El salario es el que marca nuestro convenio para tu categoría. ¿Lo ves bien?',
      opts: [
        { t: 'Me parece correcto. Sé que el convenio fija un mínimo y que por encima siempre se puede hablar; de momento me encaja.', m: 'good', r: 'Me gusta, lo planteas bien.', fb: 'Bien: el convenio marca el salario mínimo de tu categoría y no puede empeorar la ley. Negociar al alza con educación es legítimo.' },
        { t: 'Bueno, lo que paguéis estará bien.', m: 'neutral', r: 'De acuerdo.', fb: 'Aceptar vale, pero conviene saber que el convenio marca un mínimo por debajo del cual no pueden pagarte.' },
        { t: '¿Solo eso? Pagáis poco; algo tendremos que apañar en negro.', m: 'bad', r: 'Eso no va a pasar aquí.', fb: 'Ni cobrar en negro ni despreciar el salario de convenio: lo primero es ilegal y lo segundo da muy mala imagen.' },
      ],
    },
    {
      q: 'Tendrás 30 días naturales de vacaciones al año, como mínimo. ¿Te suena bien?',
      opts: [
        { t: 'Sí. Sé que 30 días naturales es el mínimo legal y que el convenio puede mejorarlo. Me parece estupendo.', m: 'good', r: 'Exacto, lo tienes claro.', fb: 'Correcto: el Estatuto fija 30 días naturales mínimos; el convenio solo puede mejorarlos, nunca recortarlos.' },
        { t: 'Vale, no estaba seguro de cuántos días tocaban.', m: 'neutral', r: 'Pues ya lo sabes.', fb: 'Apúntatelo: 30 días naturales al año como mínimo, y no se cambian por dinero salvo en el finiquito.' },
        { t: '¿Solo 30? Yo de entrada pediría bastantes más.', m: 'bad', r: 'Empezamos pidiendo vacaciones…', fb: 'Son el mínimo legal y están bien; exigir más nada más llegar da una imagen de prioridades equivocadas.' },
      ],
    },
    {
      q: 'Nos gusta la gente con ganas de seguir formándose; tenemos incluso contratos de formación en alternancia para quien compagina trabajo y estudios. ¿Te interesa formarte?',
      opts: [
        { t: 'Mucho. Sé que el de formación en alternancia combina trabajo y estudio relacionado, con un tutor. Me encantaría seguir aprendiendo.', m: 'good', r: 'Perfecto, esa actitud suma.', fb: 'Muy bien: la formación en alternancia es el contrato formativo que compagina empleo y estudios relacionados con el puesto.' },
        { t: 'Si hace falta formarse, me formo.', m: 'neutral', r: 'Se agradece.', fb: 'Buena disposición; recuerda que el contrato de formación en alternancia es justo para eso: trabajar y estudiar a la vez.' },
        { t: 'No, yo ya acabé de estudiar; de cursos, nada.', m: 'bad', r: 'Vaya, en este sector hay que reciclarse.', fb: 'En sistemas la tecnología cambia sin parar: cerrarte a formarte es un punto en contra en casi cualquier entrevista.' },
      ],
    },
    {
      q: 'Como acabas de titularte, encajarías en un contrato para la obtención de la práctica profesional. ¿Sabes qué supone?',
      opts: [
        { t: 'Sí: es el formativo para estrenar el título, dentro de los 3 años desde que lo saqué. Buena forma de coger experiencia.', m: 'good', r: 'Correcto, muy bien explicado.', fb: 'Eso es: la práctica profesional es para titulados recientes (menos de 3 años), para adquirir experiencia acorde a su titulación.' },
        { t: 'Me suena, pero no lo tengo del todo claro.', m: 'neutral', r: 'Te lo explico sin problema.', fb: 'Es un contrato formativo para estrenar el título (3 años desde obtenerlo), de 6 meses a 1 año. Conviene conocerlo.' },
        { t: '¿Formativo? Eso es una excusa para pagarme menos.', m: 'bad', r: 'No es así como lo vemos.', fb: 'Sí cobra algo menos, pero es legal y pensado para ganar experiencia real con tu título; verlo solo como un abuso da mala imagen.' },
      ],
    },
    {
      q: 'Por cierto, una duda rápida de contratos: ¿sabes qué pasa si a alguien le encadenan contratos temporales mucho tiempo?',
      opts: [
        { t: 'Sí: más de 18 meses trabajados en un periodo de 24 con temporales, y esa persona pasa a ser fija.', m: 'good', r: 'Perfecto, controlas.', fb: 'Correcto: encadenar temporales más de 18 meses en 24 convierte a la persona en indefinida. Es una garantía contra el abuso.' },
        { t: 'Algo de que te acaban haciendo fijo, ¿no?', m: 'neutral', r: 'Por ahí van los tiros.', fb: 'Así es: superados 18 meses en 24 encadenando temporales, pasas a fijo. Bueno saberlo para defenderte.' },
        { t: 'Ni idea, y tampoco me preocupa.', m: 'bad', r: 'Pues debería interesarte.', fb: 'Es un derecho tuyo importante: conocerlo te protege de que te tengan en temporales eternos.' },
      ],
    },
    {
      q: 'El CPD a veces da sustos a deshora y hay semanas de mucha presión. ¿Cómo sueles reaccionar cuando se complica?',
      opts: [
        { t: 'Priorizo lo urgente, aviso si algo se me escapa y pido ayuda al equipo. Intento mantener la calma.', m: 'good', r: 'Justo lo que buscamos.', fb: 'Gran respuesta: priorizar, comunicar y apoyarte en el equipo es exactamente lo que se valora en soporte y sistemas.' },
        { t: 'Pues lo intento llevar como buenamente puedo.', m: 'neutral', r: 'Ya veo.', fb: 'Vale, pero concreta: prioridad, avisar y pedir ayuda suena mucho mejor que «como pueda».' },
        { t: 'Me pongo de mala leche y que lo solucione otro.', m: 'bad', r: 'Mmm, eso no encaja en un equipo.', fb: 'Perder las formas y escurrir el bulto bajo presión es justo lo contrario de lo que necesita un equipo de sistemas.' },
      ],
    },
    {
      q: 'Parte del puesto permite teletrabajar algunos días. ¿Cómo lo ves?',
      opts: [
        { t: 'Muy bien. Sé que el teletrabajo se acuerda por escrito y la empresa pone los medios; cumpliría igual que en la oficina.', m: 'good', r: 'Me gusta que lo tengas claro.', fb: 'Correcto: el teletrabajo regular se pacta por escrito y la empresa aporta medios y compensa gastos. No es trabajar «menos».' },
        { t: 'Me da igual, presencial o en casa.', m: 'neutral', r: 'De acuerdo.', fb: 'Flexibilidad bien; recuerda que el teletrabajo tiene sus reglas (acuerdo por escrito, medios de la empresa).' },
        { t: 'Genial, así desde casa trabajo a medio gas.', m: 'bad', r: 'No es esa la idea…', fb: 'El teletrabajo exige el mismo rendimiento que en la oficina. Plantearlo como escaquearte da muy mala impresión.' },
      ],
    },
    {
      q: 'Si más adelante tuviéramos que cambiarte el turno o algunas funciones, ¿cómo lo llevarías?',
      opts: [
        { t: 'Entiendo que un cambio importante hay que justificarlo y avisarlo con tiempo. Dentro de eso, soy flexible.', m: 'good', r: 'Razonable, me gusta.', fb: 'Bien: una modificación sustancial (horario, funciones…) requiere causa y preaviso. Mostrarte flexible dentro de la ley suma.' },
        { t: 'Lo que mande la empresa, supongo.', m: 'neutral', r: 'Ya.', fb: 'Flexible está bien, pero conviene saber que un cambio sustancial no es libre: necesita causa y preaviso.' },
        { t: 'Ni hablar, lo que firmo es lo que hay para siempre.', m: 'bad', r: 'La cosa no es tan rígida.', fb: 'Defender tu contrato es legítimo, pero negarte a todo cambio desde el inicio transmite rigidez; la ley permite modificaciones justificadas.' },
      ],
    },
    {
      q: 'Una más: si te pones enfermo y no puedes venir, ¿sabes qué hay que hacer?',
      opts: [
        { t: 'Sí: avisar cuanto antes y presentar el parte de baja. El contrato se suspende, pero conservo mi puesto.', m: 'good', r: 'Perfecto, lo tienes claro.', fb: 'Correcto: en una baja por incapacidad temporal el contrato se suspende y conservas el puesto. Avisar y presentar el parte es clave.' },
        { t: 'Pues avisar y poco más, imagino.', m: 'neutral', r: 'Más o menos.', fb: 'Avisar sí, y además presentar el parte de baja. Tranquilo: durante la baja conservas tu puesto.' },
        { t: 'Vendría igual malo, no quiero que penséis que falto.', m: 'bad', r: 'No, mejor no.', fb: 'Venir enfermo no ayuda a nadie y puede empeorar las cosas. Lo correcto es avisar y presentar la baja; es un derecho tuyo.' },
      ],
    },
    {
      q: 'En el equipo cuidamos mucho el buen ambiente y el respeto entre compañeros. ¿Qué opinas de eso?',
      opts: [
        { t: 'Me parece fundamental. Un trato respetuoso y de igualdad hace que se trabaje mejor, y cuenta conmigo para cuidarlo.', m: 'good', r: 'Nos entenderemos bien.', fb: 'Gran respuesta: el respeto y la igualdad en el trabajo son un derecho y una obligación de todos; valorarlo dice mucho de ti.' },
        { t: 'Bien, mientras me dejen hacer mi trabajo, yo a lo mío.', m: 'neutral', r: 'Ya.', fb: 'El buen ambiente es cosa de todos; «yo a lo mío» es correcto, pero implicarte en el respeto del equipo suma más.' },
        { t: 'Bah, esas cosas del ambiente son una tontería moderna.', m: 'bad', r: 'No opinamos igual.', fb: 'El respeto y la igualdad no son una moda: son derechos laborales. Restarles importancia es un punto en contra serio.' },
      ],
    },
    {
      q: 'Aquí nos regimos por el convenio colectivo del sector. ¿Sabes qué papel juega un convenio?',
      opts: [
        { t: 'Sí: fija condiciones mínimas (salario, jornada, vacaciones) que mejoran la ley, y mi contrato no puede empeorarlas. Me parece una garantía.', m: 'good', r: 'Exacto, lo tienes clarísimo.', fb: 'Correcto: el convenio mejora la ley y el contrato no puede ir por debajo (principio de norma mínima).' },
        { t: 'Me suena que marca el salario y poco más.', m: 'neutral', r: 'Marca bastante más.', fb: 'El convenio fija salario, jornada, vacaciones, categorías… siempre mejorando la ley, nunca empeorándola.' },
        { t: 'Ni idea, esas cosas me las salto.', m: 'bad', r: 'Pues conviene mirarlo.', fb: 'El convenio define tus condiciones mínimas: ignorarlo es ignorar tus propios derechos.' },
      ],
    },
    {
      q: 'Como técnico pasarás tiempo en el CPD. ¿Te tomas en serio la prevención de riesgos laborales?',
      opts: [
        { t: 'Totalmente. Usaré los EPI que haga falta, seguiré las normas del CPD y avisaré de cualquier riesgo que vea. La seguridad es lo primero.', m: 'good', r: 'Así da gusto.', fb: 'Gran respuesta: la empresa debe darte formación y medios en PRL, y tú cumplir y colaborar. Es un derecho y un deber.' },
        { t: 'Sí, bueno, lo normal.', m: 'neutral', r: 'Ya.', fb: 'La prevención no es «lo normal» sin más: es formación, EPI y avisar de riesgos. Mostrarlo suma.' },
        { t: 'Bah, esas cosas de la seguridad son para quejicas.', m: 'bad', r: 'Eso aquí no cuela.', fb: 'Restar importancia a la prevención es grave: la PRL protege tu salud y es obligación legal de todos.' },
      ],
    },
    {
      q: 'Imagina que dentro de un tiempo decides irte a otra empresa. ¿Cómo lo harías?',
      opts: [
        { t: 'Avisaría con el preaviso que marque el convenio (suelen ser 15 días) y dejaría todo ordenado para el relevo. Las cosas, bien hechas.', m: 'good', r: 'Muy profesional.', fb: 'Impecable: al dimitir hay que respetar el preaviso del convenio y hacer una buena transición.' },
        { t: 'Pues avisaría unos días antes, supongo.', m: 'neutral', r: 'Algo así.', fb: 'Correcto en la idea; conviene saber que el preaviso suele ser de 15 días según convenio.' },
        { t: 'No avisaría; un día dejaría de venir y listo.', m: 'bad', r: 'Eso trae consecuencias.', fb: 'Marcharte sin preaviso puede costarte un descuento en el finiquito y te cierra puertas para el futuro.' },
      ],
    },
    {
      q: 'El salario se reparte en doce mensualidades más dos pagas extra. ¿Lo tienes claro?',
      opts: [
        { t: 'Sí. Las dos pagas extra se devengan a lo largo del año; también se pueden prorratear en las doce nóminas. Me parece bien.', m: 'good', r: 'Correcto del todo.', fb: 'Bien: al menos dos pagas extra al año, que pueden ir aparte o prorrateadas mes a mes.' },
        { t: 'Más o menos; sé que hay pagas extra.', m: 'neutral', r: 'Eso es.', fb: 'Como mínimo dos pagas extra al año, que puedes cobrar aparte o prorrateadas en las mensualidades.' },
        { t: '¿Pagas extra? Eso es un regalo de la empresa, ¿no?', m: 'bad', r: 'No, no es un regalo.', fb: 'Las pagas extra no son un regalo: son parte de tu salario y un derecho fijado por ley y convenio.' },
      ],
    },
    {
      q: 'Te entregaremos el contrato por escrito. ¿Sabes si eso es obligatorio?',
      opts: [
        { t: 'Sé que muchos contratos deben ser por escrito (temporales, formativos, a tiempo parcial…) y que siempre puedo pedir mi copia. Mejor por escrito.', m: 'good', r: 'Muy bien visto.', fb: 'Correcto: aunque alguno puede ser verbal, la mayoría deben constar por escrito, y tienes derecho a tu copia.' },
        { t: 'Supongo que sí, siempre se firma algo.', m: 'neutral', r: 'Normalmente sí.', fb: 'En general sí: muchos contratos son obligatoriamente por escrito, y tienes derecho a una copia firmada.' },
        { t: 'Con un apretón de manos me vale, no hace falta papel.', m: 'bad', r: 'Mejor que conste.', fb: 'Sin contrato por escrito quedas desprotegido. Exige siempre tu copia firmada.' },
      ],
    },
    {
      q: 'La jornada es de 40 horas semanales de media, y fichamos la entrada y la salida. ¿Te parece bien lo de fichar?',
      opts: [
        { t: 'Sí. El registro horario es obligatorio y además me protege: deja constancia de mis horas y de las extra si las hago.', m: 'good', r: 'Lo ves como lo que es.', fb: 'Correcto: el registro de jornada es obligatorio (art. 34 ET) y te protege frente a horas no pagadas.' },
        { t: 'Bueno, si hay que fichar, se ficha.', m: 'neutral', r: 'De acuerdo.', fb: 'Fichar no es un control sin más: el registro horario es obligatorio y te sirve de prueba de tus horas.' },
        { t: 'Fichar es una vigilancia absurda, yo paso de eso.', m: 'bad', r: 'Es obligatorio, eh.', fb: 'El registro horario es obligatorio por ley y, sobre todo, te protege a ti. Negarte no es una opción.' },
      ],
    },
    {
      q: 'En esta empresa se cobra lo mismo por un trabajo de igual valor, sin importar quién lo haga. ¿Qué te parece?',
      opts: [
        { t: 'Me parece lo justo, y además es la ley: a igual trabajo, igual salario. Es de las cosas que valoro de una empresa.', m: 'good', r: 'Nos vamos a entender.', fb: 'Correcto: la igualdad retributiva por un trabajo de igual valor es un derecho. Valorarlo dice mucho de ti.' },
        { t: 'Bien, mientras a mí me paguen lo acordado…', m: 'neutral', r: 'Ya.', fb: 'Lo tuyo importa, y la igualdad salarial también: es un derecho de toda la plantilla.' },
        { t: 'Ya, aunque hay trabajos que deberían pagarse distinto según quién los haga…', m: 'bad', r: 'No, eso es discriminar.', fb: 'Pagar distinto por quién hace el trabajo (y no por el trabajo en sí) es discriminación, y es ilegal.' },
      ],
    },
  ];
  const MID_N = 10;
  let HR_BAG = [];
  function hrPick(n) {
    const chosen = [];
    const used = new Set();
    let guard = 0;
    while (chosen.length < n && guard++ < 999) {
      if (HR_BAG.length === 0) HR_BAG = shuffle(HR_MID.map((_, k) => k)).filter((k) => !used.has(k));
      const k = HR_BAG.shift();
      if (k == null || used.has(k)) continue;
      used.add(k);
      chosen.push(HR_MID[k]);
    }
    return chosen;
  }
  const HR_CAP = { ask: 'Marta te escucha…', good: '😊 Le has caído bien', neutral: '😐 Lo va anotando', bad: '😕 No le ha convencido' };
  const HR_RECAP =
    '<p class="hr-recap"><b>Los 4 contratos de la España de hoy:</b> Indefinido (fijo; incluye el fijo-discontinuo) · Temporal (por circunstancias de la producción o de sustitución) · Formativos (en alternancia o de práctica profesional). El de obra o servicio ya no existe.</p>';

  GAMES.entrevista = {
    title: 'La entrevista',
    icon: '👩‍💼',
    tag: 'Roleplay en RRHH: consigue tu contrato',
    mount(root, api) {
      let i = 0;
      let score = 0;
      let answered = false;
      let curOpts = [];
      let qs = [];
      let timer = null;
      let faceEl, bubbleEl, moodEl, dlgEl, pipsEl;

      function clearTimer() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      }

      function door() {
        clearTimer();
        root.innerHTML =
          '<div class="hr-door-wrap">' +
          '<p class="lead">Has solicitado el puesto de <b>técnico/a de sistemas</b> en <b>Sistemas del Sur</b>. Te recibe <b>Marta</b>, de Recursos Humanos. Responde como lo harías de verdad: su cara te dirá si vas bien.</p>' +
          `<div class="hr-door" id="hrDoor">${HR_DOOR}</div>` +
          '<button type="button" class="btn primary big" data-knock>🚪 Llamar a la puerta</button>' +
          '</div>';
        api.say('Llama a la puerta y entra con seguridad. Es una entrevista de verdad, con preguntas fáciles.', '');
      }

      function play() {
        clearTimer();
        i = 0;
        score = 0;
        answered = false;
        qs = [HR_OPEN].concat(hrPick(MID_N), HR_CLOSE);
        root.innerHTML =
          '<div class="game-hr">' +
          '<div class="pips" id="hrPips"></div>' +
          '<div class="hr-stage">' +
          '<p class="hr-bubble" id="hrBubble"></p>' +
          `<div class="hr-face m-neutral" id="hrFace" role="img" aria-label="Marta, de Recursos Humanos, en su despacho">${HR_SCENE}</div>` +
          '<p class="hr-mood" id="hrMood"></p>' +
          '</div>' +
          '<div class="hr-dialog" id="hrDlg"></div>' +
          '</div>';
        faceEl = root.querySelector('#hrFace');
        bubbleEl = root.querySelector('#hrBubble');
        moodEl = root.querySelector('#hrMood');
        dlgEl = root.querySelector('#hrDlg');
        pipsEl = root.querySelector('#hrPips');
        drawQ();
      }

      function setFace(m, cap) {
        faceEl.className = 'hr-face m-' + m;
        moodEl.className = 'hr-mood' + (m === 'good' ? ' good' : m === 'bad' ? ' bad' : '');
        moodEl.textContent = cap;
      }

      function drawQ() {
        answered = false;
        const q = qs[i];
        curOpts = shuffle(q.opts);
        pipsEl.innerHTML = qs.map((x, k) => `<i class="${k < i ? 'ok' : k === i ? 'now' : ''}"></i>`).join('');
        setFace('neutral', HR_CAP.ask);
        bubbleEl.textContent = 'Marta: ' + q.q;
        dlgEl.innerHTML =
          `<p class="hr-turn">Pregunta ${i + 1} de ${qs.length} · ¿qué respondes?</p>` +
          '<div class="opts">' +
          curOpts.map((o, j) => `<button type="button" class="opt" data-pick="${j}">${esc(o.t)}</button>`).join('') +
          '</div>';
      }

      function answer(j) {
        if (answered) return;
        answered = true;
        const o = curOpts[j];
        score += o.m === 'good' ? 2 : o.m === 'neutral' ? 1 : 0;
        setFace(o.m, HR_CAP[o.m]);
        bubbleEl.textContent = 'Marta: ' + o.r;
        api.say(o.m === 'good' ? '¡Bien respondido!' : o.m === 'bad' ? 'Cuidado con esa respuesta.' : 'Vas bien, pero afina.', o.m === 'good' ? 'happy' : o.m === 'bad' ? 'oops' : '');
        dlgEl.querySelectorAll('.opt').forEach((b, k) => {
          b.disabled = true;
          if (k === j) b.classList.add(o.m === 'good' ? 'ok' : o.m === 'bad' ? 'bad' : 'mid');
        });
        const fb = document.createElement('p');
        fb.className = 'fb ' + (o.m === 'good' ? 'ok' : o.m === 'bad' ? 'bad' : '');
        fb.textContent = o.fb;
        dlgEl.appendChild(fb);
        const nav = document.createElement('div');
        nav.className = 'hr-nav';
        nav.innerHTML = `<button type="button" class="btn primary" data-next>${i + 1 < qs.length ? 'Siguiente →' : 'Ver el resultado →'}</button>`;
        dlgEl.appendChild(nav);
      }

      function end() {
        clearTimer();
        const max = qs.length * 2;
        const pct = Math.round((score / max) * 100);
        const greatCut = Math.round(max * 0.8);
        const midCut = Math.round(max * 0.5);
        let mood, title, body;
        if (score >= greatCut) {
          mood = 'good';
          title = '🎉 ¡Te hacen la oferta: contrato indefinido!';
          body = 'Marta te da la mano: encajas en el equipo y te ofrece un <b>contrato indefinido</b> a jornada completa. Has llevado la entrevista con soltura y conociendo tus derechos.';
          api.award('entrevista');
          api.confetti(120);
        } else if (score >= midCut) {
          mood = 'neutral';
          title = 'Buena entrevista, pero con dudas';
          body = 'Marta ve potencial y te ofrecería empezar con un <b>temporal por circunstancias de la producción</b> antes de pasar a indefinido. Pule un par de respuestas y la próxima te llevas el fijo.';
        } else {
          mood = 'bad';
          title = 'Marta se lo va a pensar…';
          body = 'La entrevista no ha terminado de convencer: cuida cómo te presentas y repasa tus derechos básicos. Vuelve a intentarlo, que se te da mejor de lo que parece.';
        }
        root.innerHTML =
          `<div class="hr-end${pct < 55 ? ' fail' : ''}">` +
          `<div class="hr-face m-${mood}">${HR_SCENE}</div>` +
          `<div><span class="hr-score">${score}/${max} · ${pct}%</span><b>${title}</b><p>${body}</p>${HR_RECAP}` +
          '<div class="row-btns"><button type="button" class="btn primary" data-new>↻ Otra entrevista</button></div></div>' +
          '</div>';
        api.done(pct, mood === 'good' ? '¡Enhorabuena, contratado/a!' : mood === 'neutral' ? 'Casi. Repasa los contratos y lo clavas.' : 'Repasa la ficha 6 y a por otra entrevista.');
      }

      root.addEventListener('click', (e) => {
        const knock = e.target.closest('[data-knock]');
        if (knock) {
          const d = root.querySelector('#hrDoor');
          if (d) d.classList.add('knock');
          api.say('Toc, toc… «¡Adelante!»', '');
          clearTimer();
          timer = setTimeout(play, 520);
          return;
        }
        const p = e.target.closest('[data-pick]');
        if (p) return answer(+p.dataset.pick);
        if (e.target.closest('[data-next]')) {
          i++;
          if (i >= qs.length) return end();
          return drawQ();
        }
        if (e.target.closest('[data-new]')) return play();
      });

      api.onLeave(clearTimer);
      door();
    },
  };

  /* =====================================================================
     6a · EL CUADRANTE: turnos legales para cubrir el CPD
     ===================================================================== */
  const DIAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const DIAS_L = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const NIVELES = [
    {
      t: 'Arregla el horario de Ana',
      intro: 'El helpdesk abre de lunes a viernes de 9 a 17. Ana tiene este horario, que incumple varias normas. Corrígelo para que cubra el horario y sea legal.',
      who: ['Ana'],
      init: { Ana: ['8-19', '8-19', '8-19', '8-19', '8-19', '9-14', ''] },
      need: [[9, 17], [9, 17], [9, 17], [9, 17], [9, 17], null, null],
    },
    {
      t: 'Guardia de sábado',
      intro: 'Luis trabaja de lunes a viernes de 9 a 17 y ahora debe cubrir también el sábado de 10 a 14. Reajusta su semana sin pasarte de la jornada legal y sin quitarle el descanso semanal.',
      who: ['Luis'],
      init: { Luis: ['9-17', '9-17', '9-17', '9-17', '9-17', '10-14', ''] },
      need: [[9, 13], [9, 13], [9, 13], [9, 13], [9, 13], [10, 14], null],
      note: 'De lunes a viernes basta con que esté de 9 a 13; el resto de horas las repartes tú.',
    },
    {
      t: 'Turnos del CPD',
      intro: 'El CPD necesita a alguien de 7 a 23 de lunes a viernes. Organiza a Ana y Luis en turnos de mañana y tarde. ¡Cuidado si los cambias de turno a mitad de semana!',
      who: ['Ana', 'Luis'],
      init: { Ana: ['', '', '', '', '', '', ''], Luis: ['', '', '', '', '', '', ''] },
      need: [[7, 23], [7, 23], [7, 23], [7, 23], [7, 23], null, null],
    },
    {
      t: 'Semana de migración',
      intro: 'Migración de servidores: hay que cubrir de 8 a 20 de lunes a sábado. Tienes a Ana, Luis y Marta. Que nadie pase de 40 horas ni de 9 al día y todos tengan su descanso.',
      who: ['Ana', 'Luis', 'Marta'],
      init: { Ana: ['', '', '', '', '', '', ''], Luis: ['', '', '', '', '', '', ''], Marta: ['', '', '', '', '', '', ''] },
      need: [[8, 20], [8, 20], [8, 20], [8, 20], [8, 20], [8, 20], null],
    },
  ];
  /* «9-14 16-19» → [[9,14],[16,19]]; admite 8:30 y 8.5 */
  function parseCell(s) {
    s = String(s || '').trim();
    if (!s) return [];
    const out = [];
    for (const part of s.split(/[\s,;y]+/).filter(Boolean)) {
      const m = /^(\d{1,2}(?:[:.,]\d{1,2})?)\s*-\s*(\d{1,2}(?:[:.,]\d{1,2})?)$/.exec(part);
      if (!m) return null;
      const h = (x) => {
        const [a, b] = x.split(/[:.,]/);
        return +a + (b ? (/[:]/.test(x) ? +b / 60 : +('0.' + b)) : 0);
      };
      const a = h(m[1]);
      const b = h(m[2]);
      if (!(a >= 0 && b <= 24 && b > a)) return null;
      out.push([a, b]);
    }
    out.sort((x, y) => x[0] - y[0]);
    for (let k = 1; k < out.length; k++) if (out[k][0] < out[k - 1][1]) return null;
    return out;
  }
  const fmtH = (x) => (Number.isInteger(x) ? x + ' h' : Math.floor(x) + ':' + String(Math.round((x % 1) * 60)).padStart(2, '0') + ' h');
  function checkWorker(name, cells, pausa) {
    const v = [];
    const days = cells.map(parseCell);
    days.forEach((d, i) => {
      if (d === null) v.push(`${DIAS_L[i]}: no entiendo «${cells[i]}». Escribe tramos como 9-17 o 9-14 16-19.`);
    });
    if (v.length) return { v, days, total: 0 };
    let total = 0;
    days.forEach((d, i) => {
      const h = d.reduce((a, [x, y]) => a + (y - x), 0);
      total += h;
      if (h > 9) v.push(`${DIAS_L[i]}: ${fmtH(h)} en un día. Máximo 9 h ordinarias (art. 34.3 ET).`);
      for (const [x, y] of d) if (y - x > 6 && !pausa) v.push(`${DIAS_L[i]}: tramo de ${fmtH(y - x)} seguido sin pausa. Más de 6 h exige 15 min de pausa (art. 34.4 ET): marca la casilla de pausa.`);
    });
    if (total > 40) v.push(`${fmtH(total)} a la semana. Máximo 40 h (art. 34.1 ET).`);
    /* descanso entre jornadas y semanal, con la semana repitiéndose */
    const work = [];
    days.forEach((d, i) => {
      if (d.length) work.push({ i, s: i * 24 + d[0][0], e: i * 24 + d[d.length - 1][1] });
    });
    if (work.length) {
      let maxGap = 0;
      for (let k = 0; k < work.length; k++) {
        const a = work[k];
        const b = work[(k + 1) % work.length];
        const gap = k + 1 < work.length ? b.s - a.e : b.s + 168 - a.e;
        maxGap = Math.max(maxGap, gap);
        if (gap < 12) v.push(`Entre ${DIAS_L[a.i].toLowerCase()} y ${DIAS_L[b.i].toLowerCase()} solo hay ${fmtH(gap)} de descanso. Mínimo 12 h entre jornadas (art. 34.3 ET).`);
      }
      if (maxGap < 36) v.push(`El descanso semanal más largo es de ${fmtH(maxGap)}. Hace falta día y medio seguido, 36 h (art. 37.1 ET).`);
    }
    return { v, days, total };
  }
  GAMES.cuadrante = {
    title: 'El cuadrante',
    icon: '🗓️',
    tag: 'Organiza turnos legales en el CPD',
    mount(root, api) {
      let lv = 0;
      const doneLv = api.store.get('lv', []);
      let state;
      function load(n) {
        lv = n;
        const L = NIVELES[lv];
        state = { cells: JSON.parse(JSON.stringify(L.init)), pausa: Object.fromEntries(L.who.map((w) => [w, false])) };
        draw();
        api.say(L.intro, '');
      }
      function evaluate() {
        const L = NIVELES[lv];
        const res = {};
        for (const w of L.who) res[w] = checkWorker(w, state.cells[w], state.pausa[w]);
        const uncovered = [];
        L.need.forEach((n, i) => {
          if (!n) return;
          for (let h = n[0]; h < n[1]; h += 0.5) {
            const cov = L.who.some((w) => (res[w].days[i] || []).some(([a, b]) => a <= h && b >= h + 0.5));
            if (!cov) {
              uncovered.push(i);
              break;
            }
          }
        });
        return { res, uncovered: [...new Set(uncovered)] };
      }
      function timeline(ev) {
        const L = NIVELES[lv];
        const colors = { Ana: '#2d5be3', Luis: '#12804e', Marta: '#c98a00' };
        let s = '<svg viewBox="0 0 760 230" class="tl" role="img" aria-label="Cobertura de la semana">';
        for (let h = 0; h <= 24; h += 2) s += `<path d="M${60 + h * 28} 18v206" class="tl-grid"/><text x="${60 + h * 28}" y="13" class="tl-h">${h}</text>`;
        DIAS.forEach((d, i) => {
          const y = 22 + i * 29;
          s += `<text x="40" y="${y + 18}" class="tl-d">${d}</text>`;
          const n = L.need[i];
          if (n) s += `<rect x="${60 + n[0] * 28}" y="${y}" width="${(n[1] - n[0]) * 28}" height="26" class="tl-need${ev.uncovered.includes(i) ? ' bad' : ''}"/>`;
          L.who.forEach((w, k) => {
            for (const [a, b] of ev.res[w].days[i] || []) s += `<rect x="${60 + a * 28}" y="${y + 3 + k * (20 / L.who.length)}" width="${(b - a) * 28}" height="${20 / L.who.length}" rx="2" style="fill:${colors[w]}"/>`;
          });
        });
        s += '</svg>';
        return s + `<div class="tl-legend">${L.who.map((w) => `<span><i style="background:${colors[w]}"></i>${w}</span>`).join('')}<span><i class="need"></i>hay que cubrir</span><span><i class="need bad"></i>sin cubrir</span></div>`;
      }
      /* la tabla se pinta una vez por nivel; al escribir solo se refrescan totales, gráfico y avisos (no se pierde el cursor) */
      function draw() {
        const L = NIVELES[lv];
        root.innerHTML =
          `<div class="lv-tabs">${NIVELES.map((n, k) => `<button type="button" class="${k === lv ? 'on' : ''}${doneLv.includes(k) ? ' done' : ''}" data-lv="${k}">${doneLv.includes(k) ? '✓ ' : ''}${k + 1}. ${esc(n.t)}</button>`).join('')}</div>` +
          `<p class="lead">${esc(L.intro)}</p>${L.note ? `<p class="note">${esc(L.note)}</p>` : ''}` +
          '<p class="small">Escribe los tramos de cada día: <code>9-17</code>, <code>7-15</code>, o jornada partida <code>9-14 16-19</code>. Vacío = libre. Se comprueba mientras escribes.</p>' +
          `<div class="tbl-wrap"><table class="cq"><thead><tr><th></th>${DIAS_L.map((d, i) => `<th>${d}${L.need[i] ? `<small>cubrir ${L.need[i][0]}–${L.need[i][1]}</small>` : ''}</th>`).join('')}<th>Total</th><th>Pausa</th></tr></thead><tbody>` +
          L.who.map((w) => `<tr><th>${w}</th>${state.cells[w].map((c, i) => `<td data-l="${DIAS_L[i]}${L.need[i] ? ' · cubrir ' + L.need[i][0] + '–' + L.need[i][1] : ''}"><input type="text" value="${esc(c)}" data-w="${w}" data-d="${i}" aria-label="${w}, ${DIAS_L[i]}" spellcheck="false" autocomplete="off"></td>`).join('')}<td class="tot" data-tot="${w}" data-l="Total semana"></td><td data-l="Pausa"><label class="chk"><input type="checkbox" data-p="${w}"${state.pausa[w] ? ' checked' : ''}> 15 min</label></td></tr>`).join('') +
          '</tbody></table></div><div id="cqTl"></div><div class="cq-out" id="cqOut" aria-live="polite"></div>' +
          '<div class="row-btns"><button type="button" class="btn primary" data-ok disabled>Arregla lo que está en rojo</button><button type="button" class="btn" data-reset>Empezar de nuevo</button></div>';
        refresh();
      }
      function refresh() {
        const L = NIVELES[lv];
        const ev = evaluate();
        const allV = L.who.flatMap((w) => ev.res[w].v.map((x) => `<b>${w}</b>: ${esc(x)}`));
        const ok = !allV.length && !ev.uncovered.length;
        for (const w of L.who) {
          const td = root.querySelector(`[data-tot="${w}"]`);
          td.textContent = fmtH(ev.res[w].total);
          td.classList.toggle('bad', ev.res[w].total > 40);
        }
        root.querySelectorAll('[data-w]').forEach((inp) => inp.classList.toggle('bad', parseCell(inp.value) === null));
        root.querySelector('#cqTl').innerHTML = timeline(ev);
        const items = allV.concat(ev.uncovered.map((i) => `<b>Cobertura</b>: el ${DIAS_L[i].toLowerCase()} queda alguna hora sin cubrir.`));
        const MAXV = 4;
        root.querySelector('#cqOut').innerHTML = ok
          ? '<p class="fb ok">✓ Todo legal y cubierto. ¡Puedes pasar de nivel!</p>'
          : `<p class="viol-n">${items.length === 1 ? '1 cosa por arreglar' : items.length + ' cosas por arreglar'}</p><ul class="viol">${items.slice(0, MAXV).map((x) => `<li>${x}</li>`).join('')}</ul>${items.length > MAXV ? `<details class="viol-more"><summary>Ver ${items.length - MAXV} más</summary><ul class="viol">${items.slice(MAXV).map((x) => `<li>${x}</li>`).join('')}</ul></details>` : ''}`;
        const b = root.querySelector('[data-ok]');
        b.disabled = !ok;
        b.textContent = ok ? '✓ Cuadrante legal: siguiente nivel →' : 'Arregla lo que está en rojo';
      }
      root.addEventListener('input', (e) => {
        const inp = e.target.closest('[data-w]');
        if (!inp) return;
        state.cells[inp.dataset.w][+inp.dataset.d] = inp.value;
        refresh();
      });
      root.addEventListener('change', (e) => {
        const p = e.target.closest('[data-p]');
        if (p) {
          state.pausa[p.dataset.p] = p.checked;
          refresh();
        }
      });
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-lv]');
        if (b) return load(+b.dataset.lv);
        if (e.target.closest('[data-reset]')) return load(lv);
        if (e.target.closest('[data-ok]')) {
          if (!doneLv.includes(lv)) doneLv.push(lv);
          api.store.set('lv', doneLv);
          api.done((doneLv.length / NIVELES.length) * 100, doneLv.length === NIVELES.length ? '¡Todos los cuadrantes legales! Eres el terror de Recursos Humanos.' : 'Cuadrante legal. ¡Al siguiente!');
          if (doneLv.length === NIVELES.length) api.award('cuadrante');
          api.confetti(50);
          if (lv + 1 < NIVELES.length) load(lv + 1);
          else {
            draw();
            root.querySelector('#cqOut').innerHTML = '<p class="fb ok">🏆 ¡Has superado los cuatro cuadrantes! Puedes repetir cualquier nivel con las pestañas de arriba.</p>';
          }
        }
      });
      load(Math.min(doneLv.length, NIVELES.length - 1));
    },
  };
  GAMES.cuadrante._check = checkWorker;
  GAMES.cuadrante._parse = parseCell;

  /* =====================================================================
     6b · ¿LEGAL O ILEGAL?
     ===================================================================== */
  const FRASES = [
    ['Tu contrato de técnico titulado tiene un periodo de prueba de 8 meses (y el convenio no dice nada).', false, 'Para técnicos titulados el máximo es de 6 meses (art. 14 ET).'],
    ['Al terminar el contrato te pagan los días de vacaciones que no has disfrutado.', true, 'Es la única situación en que las vacaciones se pagan en dinero: en el finiquito.'],
    ['Este año llevas 100 horas extra.', false, 'El máximo legal son 80 horas extra al año (art. 35 ET).'],
    ['Tu convenio te da 32 días naturales de vacaciones.', true, 'El convenio puede mejorar el mínimo de 30 días.'],
    ['Sales del CPD a las 22:00 y te citan a las 8:00 del día siguiente.', false, 'Solo hay 10 horas: el descanso entre jornadas es de 12 como mínimo.'],
    ['Con 17 años te ponen en el turno de noche del CPD.', false, 'Los menores de 18 no pueden hacer trabajo nocturno.'],
    ['Firmas una cláusula para cobrar tus vacaciones en vez de disfrutarlas.', false, 'Las vacaciones no se pueden sustituir por dinero y los derechos son irrenunciables.'],
    ['Te contratan «por obra o servicio» para un proyecto de dos años.', false, 'Esa modalidad desapareció con la reforma laboral de 2021.'],
    ['Por tu boda te dan 15 días naturales de permiso retribuido.', true, 'Es lo que fija el art. 37.3 ET.'],
    ['Por mudarte de piso te dan 1 día de permiso.', true, 'Un día por traslado del domicilio habitual.'],
    ['Una empresa contrata a un chico de 15 años como técnico de soporte.', false, 'La edad mínima para trabajar es de 16 años.'],
    ['Trabajas 7 horas seguidas sin ninguna pausa.', false, 'Con más de 6 horas de jornada continuada hay que tener al menos 15 minutos de pausa.'],
    ['Tu nómina tiene dos pagas extra al año.', true, 'El ET obliga a al menos dos gratificaciones extraordinarias.'],
    ['Durante el periodo de prueba te pagan menos que el salario mínimo.', false, 'Nadie puede cobrar menos que el SMI, tampoco en periodo de prueba.'],
    ['La empresa evalúa los riesgos de tu puesto de teletrabajo en casa.', true, 'La evaluación de riesgos también es obligatoria en teletrabajo.'],
    ['Te niegas a subir a una escalera rota y tu jefe te sanciona por ello.', false, 'Ante un riesgo grave e inminente puedes interrumpir la actividad, y no se te puede sancionar por eso.'],
    ['La empresa te descuenta de la nómina el precio de las botas de seguridad.', false, 'El coste de la prevención nunca puede recaer en el trabajador: los EPI son gratis.'],
    ['Tienes día y medio de descanso semanal seguido.', true, 'Es el descanso semanal mínimo (art. 37.1 ET).'],
    ['Encadenas contratos temporales 20 meses en 24 y la empresa te dice que sigues siendo temporal.', false, 'Más de 18 meses en 24 con contratos temporales te convierten en fijo.'],
    ['Te declaran el despido improcedente y te ofrecen 20 días por año.', false, 'El despido improcedente se indemniza con 33 días por año (máximo 24 mensualidades).'],
    ['Una empresa de 60 trabajadores no tiene Comité de Seguridad y Salud.', false, 'Con 50 o más trabajadores es obligatorio.'],
    ['Te tuerces el tobillo yendo al trabajo y la mutua lo trata como accidente de trabajo.', true, 'Es accidente in itinere, que cuenta como accidente de trabajo.'],
    ['Tu jefe te exige contestar correos a las 23:00 aunque no estás de guardia.', false, 'Tienes derecho a la desconexión digital fuera de tu jornada.'],
    ['Tu contrato temporal es de 4 meses y tiene 3 meses de periodo de prueba.', false, 'En temporales de hasta 6 meses, el periodo de prueba no puede pasar de 1 mes (salvo convenio).'],
    ['Por el fallecimiento de tu abuelo te dan 2 días, y 4 porque tienes que viajar.', true, 'Familiares hasta 2.º grado: 2 días, ampliables a 4 con desplazamiento.'],
    ['Tu contrato indefinido a jornada completa se hizo de palabra.', true, 'El contrato puede ser verbal salvo los que la ley exige por escrito.'],
    ['Dimites para irte de viaje y cobras el paro al volver.', false, 'La baja voluntaria no da derecho a la prestación por desempleo.'],
    ['La empresa no te da de alta en la Seguridad Social hasta que pasas el periodo de prueba.', false, 'El alta debe hacerse antes de empezar a trabajar.'],
    ['El convenio permite repartir la jornada y un día trabajas 10 horas y otro 6, respetando 12 horas de descanso.', true, 'Por convenio o acuerdo se puede distribuir la jornada de forma irregular respetando los descansos.'],
    ['Te dan de baja por enfermedad común y desde el 4.º día cobras el 60 % de la base reguladora.', true, 'Es lo que paga la incapacidad temporal por enfermedad común del día 4 al 20.'],
  ];
  GAMES.legal = {
    title: '¿Legal o ilegal?',
    icon: '⚖️',
    tag: 'Juzga situaciones laborales: tres vidas',
    mount(root, api) {
      let deck;
      let i;
      let lives;
      let streak;
      let best;
      let ok;
      let shown; /* respuesta de la tarjeta actual, mientras se lee la explicación */
      function start() {
        deck = shuffle(FRASES).slice(0, 15);
        i = 0;
        lives = 3;
        streak = 0;
        best = 0;
        ok = 0;
        shown = null;
        draw();
      }
      function draw() {
        if (!shown && (i >= deck.length || lives <= 0)) {
          const sc = (ok / deck.length) * 100;
          api.done(sc, lives <= 0 ? 'Te has quedado sin vidas. ¡Otra ronda!' : `${ok} de ${deck.length}. Mejor racha: ${best}.`);
          root.innerHTML = `<div class="finish${ok >= 10 ? '' : ' fail'}"><div class="big">${ok}/${deck.length}</div><div><b>${lives <= 0 ? 'Sin vidas' : '¡Fin de la sesión!'}</b><p>Mejor racha: ${best} seguidas.</p><button type="button" class="btn primary" data-new>Jugar otra vez</button></div></div>`;
          return;
        }
        const [t, truth, why] = deck[i];
        let h =
          `<div class="lg-hud"><span>${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}</span><span>Racha <b>${streak}</b></span><span>${i + 1} / ${deck.length}</span></div>` +
          `<div class="card-big${shown ? (shown.good ? ' right' : ' wrong') : ''}"><small>${shown ? (truth ? '✓ Es legal' : '✗ Es ilegal') : '¿Esto es legal?'}</small><p>${esc(t)}</p>${shown ? `<p class="verdict">${esc(why)}</p>` : ''}</div>`;
        if (shown) h += `<p class="fb ${shown.good ? 'ok' : 'bad'}">${shown.good ? '¡Has acertado!' : 'Has fallado: pierdes una vida.'}</p><div class="row-btns"><button type="button" class="btn primary big" data-cont>${i + 1 < deck.length && lives > 0 ? 'Siguiente →' : 'Ver resultado →'}</button></div>`;
        else h += '<div class="lg-btns"><button type="button" class="btn big no" data-v="0">✗ Ilegal</button><button type="button" class="btn big yes" data-v="1">Legal ✓</button></div><p class="small">Teclas: ← ilegal · → legal</p>';
        root.innerHTML = h;
        const c = root.querySelector('[data-cont]');
        if (c) c.focus();
      }
      function answer(v) {
        if (!deck || shown || i >= deck.length || lives <= 0) return;
        const good = v === deck[i][1];
        if (good) {
          ok++;
          streak++;
          best = Math.max(best, streak);
          if (streak === 10) api.award('legal');
        } else {
          lives--;
          streak = 0;
        }
        shown = { good };
        api.say(good ? (streak >= 3 ? `¡Racha de ${streak}!` : 'Correcto.') : 'Fallo. Lee la explicación.', good ? 'happy' : 'oops');
        draw();
      }
      function next() {
        if (!shown) return;
        shown = null;
        i++;
        draw();
      }
      root.addEventListener('click', (e) => {
        const b = e.target.closest('[data-v]');
        if (b) return answer(b.dataset.v === '1');
        if (e.target.closest('[data-cont]')) return next();
        if (e.target.closest('[data-new]')) start();
      });
      const key = (e) => {
        if (e.target.closest && e.target.closest('input, textarea, dialog[open]')) return;
        if (shown && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          return next();
        }
        if (e.key === 'ArrowLeft') answer(false);
        if (e.key === 'ArrowRight') answer(true);
      };
      document.addEventListener('keydown', key);
      api.onLeave(() => document.removeEventListener('keydown', key));
      start();
      api.say('Quince situaciones. Tres fallos y fuera. ¿Cuántas seguidas eres capaz?', '');
    },
  };

  /* =====================================================================
     7 · TU NÓMINA
     ===================================================================== */
  const TIPOS26 = { cc: 4.7, mei: 0.15, desInd: 1.55, desTemp: 1.6, fp: 0.1, he: 4.7 };
  const NOMINAS = [
    { id: 'n1', t: 'Técnica de soporte, contrato indefinido', who: 'Lucía, técnica de soporte en una consultora. Contrato indefinido.', base: 1450, plus: [['Plus de convenio', 120]], pagas: { n: 2, imp: 1570, prorr: false }, he: 0, dietas: 0, irpf: 10, temp: false },
    { id: 'n2', t: 'Técnico de sistemas temporal con horas extra', who: 'Hugo, técnico de sistemas con un contrato por circunstancias de la producción. Este mes ha hecho 8 horas extra a 15 €.', base: 1300, plus: [['Plus de transporte', 60]], pagas: { n: 2, imp: 1300, prorr: true }, he: 120, dietas: 0, irpf: 8, temp: true },
    { id: 'n3', t: 'Técnica de campo con dietas', who: 'Sara, técnica de campo con contrato indefinido. Viaja a clientes y cobra 90 € en dietas exentas.', base: 1800, plus: [['Plus de convenio', 200]], pagas: { n: 2, imp: 2000, prorr: false }, he: 0, dietas: 90, irpf: 15, temp: false },
  ];
  function calcNomina(c) {
    const salariales = c.base + c.plus.reduce((a, [, v]) => a + v, 0);
    const prorrata = r2((c.pagas.n * c.pagas.imp) / 12);
    const devengado = r2(salariales + (c.pagas.prorr ? prorrata : 0) + c.he + c.dietas);
    const bccc = r2(salariales + prorrata);
    const bccp = r2(bccc + c.he);
    const birpf = r2(devengado - c.dietas);
    const d = {
      cc: r2((bccc * TIPOS26.cc) / 100),
      mei: r2((bccc * TIPOS26.mei) / 100),
      des: r2((bccp * (c.temp ? TIPOS26.desTemp : TIPOS26.desInd)) / 100),
      fp: r2((bccp * TIPOS26.fp) / 100),
      he: r2((c.he * TIPOS26.he) / 100),
      irpf: r2((birpf * c.irpf) / 100),
    };
    const total = r2(Object.values(d).reduce((a, b) => a + b, 0));
    return { salariales, prorrata, devengado, bccc, bccp, birpf, d, total, liquido: r2(devengado - total) };
  }
  GAMES.nomina = {
    title: 'Tu nómina',
    icon: '💶',
    tag: 'Rellena una nómina real paso a paso',
    mount(root, api) {
      let c;
      let k;
      let vals;
      let checked;
      let hints;
      function fields() {
        const s = [
          ['devengado', 'Total devengado', k.devengado, 'Suma de todos los devengos del mes (salariales, prorrata si viene incluida, horas extra y dietas).'],
          ['bccc', 'Base de contingencias comunes (BCCC)', k.bccc, `Remuneración sin horas extra ni dietas exentas${c.pagas.prorr ? ' (la prorrata ya va incluida)' : ' + prorrata de pagas: ' + c.pagas.n + ' × ' + c.pagas.imp + ' ÷ 12'}.`],
          ['bccp', 'Base de contingencias profesionales (BCCP)', k.bccp, 'BCCC + horas extra.'],
          ['birpf', 'Base IRPF', k.birpf, 'Total devengado sin las dietas exentas.'],
          ['cc', `Contingencias comunes · ${pc(TIPOS26.cc)}`, k.d.cc, `${pc(TIPOS26.cc)} de la BCCC.`],
          ['mei', `MEI · ${pc(TIPOS26.mei)}`, k.d.mei, `${pc(TIPOS26.mei)} de la BCCC.`],
          ['des', `Desempleo · ${pc(c.temp ? TIPOS26.desTemp : TIPOS26.desInd)}`, k.d.des, `${c.temp ? 'Contrato temporal: 1,60 %' : 'Contrato indefinido: 1,55 %'} de la BCCP.`],
          ['fp', `Formación profesional · ${pc(TIPOS26.fp)}`, k.d.fp, `${pc(TIPOS26.fp)} de la BCCP.`],
        ];
        if (c.he) s.push(['he', `Horas extra · ${pc(TIPOS26.he)}`, k.d.he, `${pc(TIPOS26.he)} del importe de las horas extra.`]);
        s.push(['irpf', `IRPF · ${pc(c.irpf)}`, k.d.irpf, `${pc(c.irpf)} de la base IRPF.`], ['total', 'Total a deducir', k.total, 'Suma de todas las deducciones.'], ['liquido', 'Líquido a percibir', k.liquido, 'Total devengado − total a deducir.']);
        return s;
      }
      function menu() {
        c = null;
        root.innerHTML =
          `<p class="lead">Tres nóminas de técnicos. Tú rellenas las casillas: bases, cotizaciones, IRPF y lo que cobra de verdad. Tipos del trabajador en 2026 (compruébalos cada año en el BOE).</p><div class="casos">` +
          NOMINAS.map((n, i) => `<button type="button" class="caso" data-n="${i}"><span>💶</span><b>${esc(n.t)}</b><small>${api.store.get(n.id, null) != null ? 'Mejor: ' + api.store.get(n.id) + ' %' : 'Sin hacer'}</small></button>`).join('') +
          '</div>';
      }
      function start(i) {
        c = NOMINAS[i];
        k = calcNomina(c);
        vals = {};
        checked = false;
        hints = false;
        draw();
        api.say('Empieza por el total devengado y sigue hacia abajo. Puedes usar la calculadora del móvil.', '');
      }
      function draw() {
        const F = fields();
        const okN = checked ? F.filter(([id, , v]) => Math.abs(num(vals[id]) - v) <= 0.02).length : 0;
        const row = ([id, label, v, hint]) => {
          const st = checked ? (Math.abs(num(vals[id]) - v) <= 0.02 ? 'ok' : 'bad') : '';
          return `<tr class="${st}"><td>${esc(label)}${hints ? `<small class="hint">${esc(hint)}</small>` : ''}</td><td class="money"><input type="text" inputmode="decimal" data-f="${id}" value="${esc(vals[id] || '')}" placeholder="0,00" aria-label="${esc(label)}"${checked ? ' readonly' : ''}>${st === 'bad' ? `<small class="sol">${eur(v)}</small>` : ''}</td></tr>`;
        };
        root.innerHTML =
          `<div class="insp-head"><button type="button" class="link" data-back>← Nóminas</button><b>${esc(c.t)}</b></div><p class="small">${esc(c.who)}</p>` +
          `<div class="payslip"><div class="ps-head"><span>RECIBO INDIVIDUAL DE SALARIOS</span><span>Mes: noviembre 2026 · 30 días</span></div><table><tbody>` +
          '<tr class="sec"><td colspan="2">I. DEVENGOS</td></tr>' +
          `<tr><td>Salario base</td><td class="money">${eur(c.base)}</td></tr>` +
          c.plus.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="money">${eur(v)}</td></tr>`).join('') +
          (c.pagas.prorr ? `<tr><td>Prorrata de pagas extra (${c.pagas.n} × ${eur(c.pagas.imp)} ÷ 12)</td><td class="money">${eur(k.prorrata)}</td></tr>` : `<tr class="muted"><td>Pagas extra: ${c.pagas.n} de ${eur(c.pagas.imp)}, se cobran aparte (no prorrateadas)</td><td class="money">—</td></tr>`) +
          (c.he ? `<tr><td>Horas extraordinarias</td><td class="money">${eur(c.he)}</td></tr>` : '') +
          (c.dietas ? `<tr><td>Dietas (percepción extrasalarial exenta)</td><td class="money">${eur(c.dietas)}</td></tr>` : '') +
          row(fields()[0]) +
          '<tr class="sec"><td colspan="2">BASES</td></tr>' + F.slice(1, 4).map(row).join('') +
          '<tr class="sec"><td colspan="2">II. DEDUCCIONES</td></tr>' + F.slice(4, F.length - 2).map(row).join('') +
          row(F[F.length - 2]) +
          '<tr class="sec"><td colspan="2">LÍQUIDO</td></tr>' + row(F[F.length - 1]) +
          '</tbody></table></div>' +
          `<div class="row-btns">${checked ? `<span class="big-n">${okN}/${F.length}</span><button type="button" class="btn" data-again>Repetir</button><button type="button" class="btn" data-back>Otra nómina</button>` : '<button type="button" class="btn primary" data-check>Comprobar</button>'}<button type="button" class="btn" data-hint>${hints ? 'Ocultar' : 'Ver'} fórmulas</button></div>` +
          '<p class="small">Escribe los importes con coma o punto decimal (1.234,56 o 1234.56). Redondea cada deducción a dos decimales.</p>';
        if (checked) {
          const sc = (okN / F.length) * 100;
          const prev = api.store.get(c.id, null);
          if (prev == null || sc > prev) api.store.set(c.id, Math.round(sc));
          const all = NOMINAS.map((n) => api.store.get(n.id, 0) || 0);
          api.done(all.reduce((a, b) => a + b, 0) / NOMINAS.length, okN === F.length ? '¡Nómina perfecta! Ya no te la cuela nadie.' : 'Mira en rojo lo que falla: la solución está debajo de cada casilla.');
          if (okN === F.length) api.award('nomina');
        }
      }
      root.addEventListener('input', (e) => {
        const f = e.target.closest('[data-f]');
        if (f) vals[f.dataset.f] = f.value;
      });
      root.addEventListener('click', (e) => {
        const n = e.target.closest('[data-n]');
        if (n) return start(+n.dataset.n);
        if (e.target.closest('[data-back]')) return menu();
        if (e.target.closest('[data-again]')) return start(NOMINAS.indexOf(c));
        if (e.target.closest('[data-hint]')) {
          hints = !hints;
          return draw();
        }
        if (e.target.closest('[data-check]')) {
          checked = true;
          draw();
        }
      });
      menu();
      api.say('La nómina se lee de arriba abajo: lo que ganas, sobre qué se cotiza, lo que te quitan y lo que cobras.', '');
    },
  };
  GAMES.nomina._calc = calcNomina;
  GAMES.nomina._cases = NOMINAS;

  /* =====================================================================
     8 · FIN DE CONTRATO: indemnización y finiquito
     ===================================================================== */
  const FINES = [
    { id: 'f1', t: 'Se acaba el contrato temporal', story: 'Marcos tenía un contrato por circunstancias de la producción de 9 meses. Termina el 15 de abril. Salario: 1.500 € al mes con 2 pagas extra de 1.500 €. Le quedan 7 días de vacaciones sin disfrutar.', mes: 1500, dias: 15, vac: 7, mesesPaga: 3.5, causa: 'temporal', anios: 0.75 },
    { id: 'f2', t: 'Despido objetivo', story: 'La empresa cierra el departamento de soporte por causas organizativas. Elena lleva 4 años. Salario: 1.800 € al mes con 2 pagas extra de 1.800 €. La despiden el 31 de octubre: 31 días trabajados, 5 días de vacaciones pendientes y 4 meses de la paga de diciembre devengados.', mes: 1800, dias: 31, vac: 5, mesesPaga: 4, causa: 'objetivo', anios: 4 },
    { id: 'f3', t: 'Despido improcedente', story: 'Un juez declara improcedente el despido de Iván, administrador de sistemas con 6 años y 6 meses de antigüedad. Salario: 2.000 € al mes con 2 pagas extra de 2.000 €. Despido el 20 de marzo: 20 días trabajados, 10 de vacaciones pendientes y 3 meses de la paga de junio.', mes: 2000, dias: 20, vac: 10, mesesPaga: 3, causa: 'improcedente', anios: 6.5 },
    { id: 'f4', t: 'Despido disciplinario procedente', story: 'Iván se descargaba datos de clientes en un USB personal. Despido disciplinario procedente el 10 de febrero tras 2 años. Salario: 1.600 € al mes con 2 pagas extra de 1.600 €. 10 días trabajados, 3 de vacaciones pendientes y 1 mes de la paga de junio.', mes: 1600, dias: 10, vac: 3, mesesPaga: 1, causa: 'disciplinario', anios: 2 },
  ];
  const DIAS_IND = { temporal: 12, objetivo: 20, improcedente: 33, disciplinario: 0 };
  const TOPE = { objetivo: 12, improcedente: 24 };
  function calcFin(c) {
    const anual = c.mes * 14;
    const diario = anual / 365;
    let ind = diario * DIAS_IND[c.causa] * c.anios;
    if (TOPE[c.causa]) ind = Math.min(ind, (anual / 12) * TOPE[c.causa]);
    const fDias = r2((c.mes / 30) * Math.min(c.dias, 30));
    const fVac = r2((c.mes / 30) * c.vac);
    const fPaga = r2((c.mes * c.mesesPaga) / 6);
    return { diario: r2(diario), ind: r2(ind), fDias, fVac, fPaga, fin: r2(fDias + fVac + fPaga) };
  }
  GAMES.fin = {
    title: 'Fin de contrato',
    icon: '🧮',
    tag: 'Calcula la indemnización y el finiquito',
    mount(root, api) {
      let c;
      let k;
      let vals;
      let checked;
      const tol = (v) => Math.max(0.05, Math.abs(v) * 0.002);
      function menu() {
        c = null;
        root.innerHTML =
          '<p class="lead">Cuatro finales de contrato. Calcula lo que le corresponde a cada persona. Reglas: salario diario para la indemnización = salario anual con pagas ÷ 365; para el finiquito, el salario del mes ÷ 30; las pagas se devengan por semestres (cada una en 6 meses).</p><div class="casos">' +
          FINES.map((f, i) => `<button type="button" class="caso" data-f="${i}"><span>🧮</span><b>${esc(f.t)}</b><small>${api.store.get(f.id, null) != null ? 'Mejor: ' + api.store.get(f.id) + ' %' : 'Sin hacer'}</small></button>`).join('') +
          '</div>';
      }
      function start(i) {
        c = FINES[i];
        k = calcFin(c);
        vals = {};
        checked = false;
        draw();
      }
      function draw() {
        const F = [
          ['diario', 'Salario diario para la indemnización (anual ÷ 365)', k.diario],
          ['ind', `Indemnización (${DIAS_IND[c.causa]} días por año${TOPE[c.causa] ? `, tope ${TOPE[c.causa]} mensualidades` : ''})`, k.ind],
          ['fDias', 'Finiquito: salario de los días trabajados del mes', k.fDias],
          ['fVac', 'Finiquito: vacaciones no disfrutadas', k.fVac],
          ['fPaga', 'Finiquito: parte proporcional de la paga extra', k.fPaga],
          ['fin', 'Total finiquito', k.fin],
        ];
        const okN = F.filter(([id, , v]) => Math.abs(num(vals[id]) - v) <= tol(v)).length;
        root.innerHTML =
          `<div class="insp-head"><button type="button" class="link" data-back>← Casos</button><b>${esc(c.t)}</b></div><div class="card-big"><p>${esc(c.story)}</p></div>` +
          '<table class="calc"><tbody>' +
          F.map(([id, label, v]) => {
            const st = checked ? (Math.abs(num(vals[id]) - v) <= tol(v) ? 'ok' : 'bad') : '';
            return `<tr class="${st}"><td>${esc(label)}</td><td class="money"><input type="text" inputmode="decimal" data-v="${id}" value="${esc(vals[id] || '')}" placeholder="0,00"${checked ? ' readonly' : ''} aria-label="${esc(label)}">${st === 'bad' ? `<small class="sol">${eur(v)}</small>` : ''}</td></tr>`;
          }).join('') +
          '</tbody></table>' +
          `<div class="row-btns">${checked ? `<span class="big-n">${okN}/${F.length}</span><button type="button" class="btn" data-again>Repetir</button><button type="button" class="btn" data-back>Otro caso</button>` : '<button type="button" class="btn primary" data-check>Comprobar</button>'}</div>` +
          (checked ? `<p class="note">Indemnización: ${eur(k.diario)} × ${DIAS_IND[c.causa]} días × ${String(c.anios).replace('.', ',')} años${TOPE[c.causa] ? ` (sin superar ${TOPE[c.causa]} mensualidades)` : ''} = <b>${eur(k.ind)}</b>. Finiquito = ${eur(k.fDias)} + ${eur(k.fVac)} + ${eur(k.fPaga)} = <b>${eur(k.fin)}</b>. ${c.causa === 'disciplinario' ? 'Aunque el despido disciplinario procedente no se indemniza, el finiquito se cobra siempre.' : ''}</p>` : '<p class="small">Se acepta la pequeña diferencia de usar el salario diario redondeado.</p>');
        if (checked) {
          const sc = (okN / F.length) * 100;
          const prev = api.store.get(c.id, null);
          if (prev == null || sc > prev) api.store.set(c.id, Math.round(sc));
          const all = FINES.map((f) => api.store.get(f.id, 0) || 0);
          api.done(all.reduce((a, b) => a + b, 0) / FINES.length, okN === F.length ? 'Cuentas claras. Así se revisa un finiquito antes de firmar.' : 'Revisa las casillas en rojo. Recuerda: firma el finiquito como «no conforme» si no te salen las cuentas.');
          if (okN === F.length) api.award('fin');
        }
      }
      root.addEventListener('input', (e) => {
        const f = e.target.closest('[data-v]');
        if (f) vals[f.dataset.v] = f.value;
      });
      root.addEventListener('click', (e) => {
        const n = e.target.closest('[data-f]');
        if (n) return start(+n.dataset.f);
        if (e.target.closest('[data-back]')) return menu();
        if (e.target.closest('[data-again]')) return start(FINES.indexOf(c));
        if (e.target.closest('[data-check]')) {
          checked = true;
          draw();
        }
      });
      menu();
      api.say('Antes de firmar un finiquito, haz las cuentas. Aquí practicas.', '');
    },
  };
  GAMES.fin._calc = calcFin;
  GAMES.fin._cases = FINES;

  /* =====================================================================
     9 · MI DAFO Y HOJA DE RUTA
     ===================================================================== */
  const SUG = {
    F: ['Me defiendo con Linux', 'Configuro redes en Packet Tracer', 'Trabajo bien en equipo', 'Aprendo rápido por mi cuenta', 'Tengo paciencia con los usuarios', 'Soy ordenado documentando'],
    D: ['Inglés técnico flojo', 'Sin experiencia en empresa', 'Me cuesta hablar en público', 'Me agobio con las urgencias', 'Poco Windows Server', 'No tengo perfil de LinkedIn'],
    O: ['Mucha demanda de técnicos de sistemas y cloud', 'La formación en empresa del ciclo', 'Certificaciones asequibles (CCNA, LPIC, AZ-900)', 'Teletrabajo en IT', 'Cursos de especialización en ciberseguridad', 'Comunidades y eventos tecnológicos'],
    A: ['Muchos candidatos con experiencia', 'Automatización de tareas básicas', 'La tecnología cambia muy rápido', 'Ofertas con muchos requisitos', 'Contratos temporales en soporte', 'Competencia de titulados universitarios'],
  };
  const QN = { D: 'Debilidades', A: 'Amenazas', F: 'Fortalezas', O: 'Oportunidades' };
  const QD = { D: 'internas · lo que te falta', A: 'externas · lo que te puede frenar', F: 'internas · lo que ya tienes', O: 'externas · lo que puedes aprovechar' };
  GAMES.dafo = {
    title: 'Mi DAFO y hoja de ruta',
    icon: '🗺️',
    tag: 'Autoconocimiento y objetivos SMART',
    mount(root, api) {
      const st = api.store.get('st', { q: { D: [], A: [], F: [], O: [] }, goals: [{ que: '', como: '', cuando: '', paso: '' }] });
      let target = 'F';
      let draftTxt = '';
      const save = () => api.store.set('st', st);
      const smart = (g) => ({
        S: g.que.trim().split(/\s+/).length >= 4,
        M: /\d|aprobar|certific|terminar|publicar|conseguir/i.test(g.como + ' ' + g.que),
        A: g.paso.trim().length >= 8,
        R: g.que.trim().length > 0,
        T: /\d{4}|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|semana|mes|trimestre|curso/i.test(g.cuando),
      });
      function draw() {
        const top = (window.localStorage && (() => {
          try {
            return JSON.parse(localStorage.getItem('ipe.g.brujula.top'));
          } catch (e) {
            return null;
          }
        })()) || null;
        const quad = (k) =>
          `<div class="dq dq-${k}${target === k ? ' on' : ''}" data-q="${k}"><h4>${QN[k]}<small>${QD[k]}</small></h4><ul>${st.q[k].map((t, i) => `<li>${esc(t)}<button type="button" class="x" data-del="${k}:${i}" aria-label="Quitar">✕</button></li>`).join('')}</ul></div>`;
        const okDafo = Object.keys(st.q).every((k) => st.q[k].length >= 2);
        let h =
          '<p class="lead">Tu DAFO personal como técnico ASIR. Elige un cuadrante (se marca en amarillo) y añade ideas: las sugeridas o las tuyas. Pon al menos dos en cada uno.</p>' +
          (top ? '<p class="note">En la Brújula profesional salió que lo tuyo es <b>' + esc({ sis: 'administración de sistemas', red: 'redes', seg: 'ciberseguridad', sop: 'soporte', cld: 'cloud y DevOps', dat: 'bases de datos y web' }[top] || top) + '</b>: úsalo en tus fortalezas y en tus objetivos.</p>' : '') +
          `<div class="dafo">${['D', 'A', 'F', 'O'].map(quad).join('')}</div>` +
          `<div class="sug"><b>Ideas para «${QN[target]}»:</b> ${SUG[target].filter((t) => !st.q[target].includes(t)).map((t) => `<button type="button" class="chipb" data-add="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>` +
          `<div class="row-btns"><input type="text" id="dfIn" value="${esc(draftTxt)}" placeholder="Escribe tu propia idea para ${QN[target].toLowerCase()}…" maxlength="80"><button type="button" class="btn" data-addown>Añadir</button></div>` +
          '<h3 class="h3">Objetivos SMART</h3><p class="small">Específico, Medible, Alcanzable, Relevante y con Tiempo. Rellena al menos uno completo.</p>';
        st.goals.forEach((g, i) => {
          const s = smart(g);
          h +=
            `<div class="goal"><div class="smart">${Object.keys(s).map((x) => `<i class="${s[x] ? 'on' : ''}" title="${{ S: 'Específico', M: 'Medible', A: 'Alcanzable', R: 'Relevante', T: 'Con tiempo' }[x]}">${x}</i>`).join('')}</div>` +
            `<label>Qué quiero conseguir<input type="text" data-g="${i}:que" value="${esc(g.que)}" placeholder="Aprobar la certificación CCNA 200-301"></label>` +
            `<label>Cómo sabré que lo he logrado<input type="text" data-g="${i}:como" value="${esc(g.como)}" placeholder="Tener el certificado / nota de 825 o más"></label>` +
            `<label>Cuándo<input type="text" data-g="${i}:cuando" value="${esc(g.cuando)}" placeholder="Junio de 2027"></label>` +
            `<label>Primer paso (esta semana)<input type="text" data-g="${i}:paso" value="${esc(g.paso)}" placeholder="Estudiar 4 horas a la semana con Packet Tracer"></label></div>`;
        });
        const okGoal = st.goals.some((g) => Object.values(smart(g)).every(Boolean));
        h += `<div class="row-btns">${st.goals.length < 3 ? '<button type="button" class="btn" data-goal>+ Otro objetivo</button>' : ''}<button type="button" class="btn primary" data-export${okDafo && okGoal ? '' : ' disabled'}>Descargar mi hoja de ruta</button>${okDafo && okGoal ? '' : `<small>${okDafo ? '' : 'Faltan ideas en algún cuadrante. '}${okGoal ? '' : 'Falta un objetivo SMART completo.'}</small>`}</div>`;
        root.innerHTML = h;
        if (okDafo && okGoal) {
          api.award('dafo');
          api.done(100);
        }
      }
      root.addEventListener('click', (e) => {
        const q = e.target.closest('[data-q]');
        const del = e.target.closest('[data-del]');
        if (del) {
          const [k, i] = del.dataset.del.split(':');
          st.q[k].splice(+i, 1);
          save();
          return draw();
        }
        if (q) {
          target = q.dataset.q;
          return draw();
        }
        const a = e.target.closest('[data-add]');
        if (a) {
          st.q[target].push(a.dataset.add);
          save();
          return draw();
        }
        if (e.target.closest('[data-addown]')) {
          const v = root.querySelector('#dfIn').value.trim();
          if (v) {
            st.q[target].push(v.slice(0, 80));
            draftTxt = '';
            save();
            draw();
          }
          return;
        }
        if (e.target.closest('[data-goal]')) {
          st.goals.push({ que: '', como: '', cuando: '', paso: '' });
          save();
          return draw();
        }
        if (e.target.closest('[data-export]')) {
          const txt =
            'MI HOJA DE RUTA · TÉCNICO ASIR\n\n' +
            ['F', 'D', 'O', 'A'].map((k) => QN[k].toUpperCase() + '\n' + st.q[k].map((t) => ' - ' + t).join('\n')).join('\n\n') +
            '\n\nOBJETIVOS SMART\n' +
            st.goals.filter((g) => g.que).map((g, i) => `${i + 1}. ${g.que}\n   Cómo lo mediré: ${g.como}\n   Cuándo: ${g.cuando}\n   Primer paso: ${g.paso}`).join('\n') +
            '\n';
          try {
            const el = document.createElement('a');
            el.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' }));
            el.download = 'mi-hoja-de-ruta.txt';
            document.body.appendChild(el);
            el.click();
            el.remove();
            api.say('Descargada. Guárdala: te servirá para la carta de presentación y la entrevista.', 'happy');
          } catch (err) {
            api.say('Tu navegador no deja descargar. Copia el texto a mano.', 'oops');
          }
        }
      });
      root.addEventListener('input', (e) => {
        if (e.target.id === 'dfIn') draftTxt = e.target.value;
        const g = e.target.closest('[data-g]');
        if (!g) return;
        const [i, f] = g.dataset.g.split(':');
        st.goals[+i][f] = g.value;
        save();
        /* actualizar solo las marcas S-M-A-R-T y el botón, sin repintar (no se pierde el cursor) */
        const s = smart(st.goals[+i]);
        const box = root.querySelectorAll('.goal')[+i];
        if (box) box.querySelectorAll('.smart i').forEach((el, k) => el.classList.toggle('on', !!s['SMART'[k]]));
        const okDafo = Object.keys(st.q).every((k) => st.q[k].length >= 2);
        const okGoal = st.goals.some((x) => Object.values(smart(x)).every(Boolean));
        const ex = root.querySelector('[data-export]');
        if (ex) ex.disabled = !(okDafo && okGoal);
        if (okDafo && okGoal) {
          api.award('dafo');
          api.done(100);
        }
      });
      root.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.id === 'dfIn') root.querySelector('[data-addown]').click();
      });
      draw();
      api.say('Aquí no hay respuestas correctas: es tu plan. Sé sincero contigo.', '');
    },
  };

  /* =====================================================================
     FINAL · ESCAPE ROOM: EL CPD CERRADO
     ===================================================================== */
  const CANDADOS = [
    { t: 'Caja del extintor', story: 'Son las 21:00, el CPD se ha cerrado contigo dentro y huele a quemado: el SAI echa humo. La caja del extintor tiene un candado de letras con el agente extintor adecuado para equipos con tensión.', q: 'Escribe el agente extintor (3 caracteres).', a: (v) => /^co(2|₂)$/i.test(v.replace(/\s/g, '')), hint: 'No es agua ni espuma: es un gas que no conduce la electricidad.', sol: 'CO2' },
    { t: 'Armario del cuadro eléctrico', story: 'Fuego apagado. Para entrar al cuadro y cortar la tensión del SAI, el armario pide un número: las horas mínimas de descanso entre el final de una jornada y el inicio de la siguiente.', q: 'Código de 2 cifras.', a: (v) => v.trim() === '12', hint: 'Si sales a las 23:00, no puedes entrar antes de las 11:00.', sol: '12' },
    { t: 'Teléfono del puesto de guardia', story: 'Hay un compañero mareado por el humo. El teléfono interno solo deja marcar un número de 3 cifras: el de emergencias.', q: 'Número de emergencias.', a: (v) => v.trim() === '112', hint: 'Es el número único europeo.', sol: '112' },
    { t: 'Tu compañero, en el suelo', story: 'El compañero del humo se ha desplomado: no responde y no respira con normalidad. El 112 te pide que empieces la RCP mientras llegan: ¿cuántas compresiones haces antes de cada 2 ventilaciones?', q: 'Número de compresiones.', a: (v) => v.trim() === '30', hint: 'El ritmo es 30:2, a unas 100-120 compresiones por minuto.', sol: '30' },
    { t: 'La señal de salida', story: 'Sin corriente, la señal de SALIDA se ha apagado y con el humo no se ve. Su batería de emergencia se activa con el color de las señales de salvamento o socorro.', q: 'Escribe el color.', a: (v) => /^verde$/i.test(v.trim()), hint: 'Es el color de las salidas de emergencia y de los primeros auxilios.', sol: 'Verde' },
    { t: 'Caja fuerte del plan de emergencia', story: 'La caja con la llave de la salida de emergencia se abre con: días naturales mínimos de vacaciones + días de permiso por matrimonio.', q: 'Suma de las dos cifras.', a: (v) => v.trim() === '45', hint: 'Vacaciones: 30 días naturales. Matrimonio: 15 días naturales.', sol: '45' },
    { t: 'Panel de la puerta', story: 'La puerta pregunta por el nivel de un riesgo con probabilidad alta y consecuencias extremadamente dañinas, el que obliga a parar el trabajo de inmediato.', q: 'Escribe el nivel de riesgo.', a: (v) => /^intolerable$/i.test(v.trim()), hint: 'Es el peor nivel de la matriz del INSST.', sol: 'Intolerable' },
    { t: 'La salida', story: 'Último candado: tres letras con el orden de actuación ante un accidente. Fuera te espera el punto de encuentro.', q: 'Las tres iniciales, en orden.', a: (v) => /^p\.?\s*a\.?\s*s\.?$/i.test(v.trim()), hint: 'Proteger, Avisar, Socorrer.', sol: 'PAS' },
  ];
  /* ---------- escena animada del CPD (SVG): se pinta una vez y se actualiza por clases y variables CSS ---------- */
  const ESC_TOTAL = 150; /* segundos: 2:30 */
  const ESC_FALLO = 10;
  const ESC_PISTA = 20;
  /* focos que se van encendiendo según se acaba el tiempo (fracción de tiempo consumido), cada vez más cerca de la salida */
  const ESC_SPREAD = [
    { at: 0.15, x: 470, y: 300, s: 0.55 },
    { at: 0.3, x: 430, y: 300, s: 0.7 },
    { at: 0.42, x: 380, y: 94, s: 0.6 },
    { at: 0.52, x: 360, y: 300, s: 0.75 },
    { at: 0.62, x: 600, y: 300, s: 0.65 },
    { at: 0.72, x: 296, y: 94, s: 0.6 },
    { at: 0.8, x: 292, y: 300, s: 0.8 },
    { at: 0.88, x: 700, y: 300, s: 0.7 },
    { at: 0.94, x: 240, y: 300, s: 0.85 },
    { at: 0.7, x: 420, y: 304, s: 1.9, big: true }, /* el gran incendio del centro */
    { at: 0.86, x: 560, y: 304, s: 1.6, big: true },
  ];
  /* dónde se para el personaje y dónde se marca el objetivo de cada candado */
  const ESC_SPOT = [
    { px: 222, tx: 212, ty: 196, tr: 40 }, /* extintor */
    { px: 618, tx: 632, ty: 156, tr: 48 }, /* cuadro eléctrico */
    { px: 700, tx: 726, ty: 238, tr: 30 }, /* teléfono */
    { px: 560, tx: 618, ty: 334, tr: 44 }, /* compañero en el suelo */
    { px: 118, tx: 92, ty: 105, tr: 34 }, /* señal de salida */
    { px: 735, tx: 738, ty: 158, tr: 36 }, /* caja fuerte */
    { px: 172, tx: 166, ty: 214, tr: 24 }, /* panel de la puerta */
    { px: 92, tx: 92, ty: 210, tr: 62 }, /* la puerta */
  ];
  function escScene() {
    let s = '<svg class="esc-svg" viewBox="0 0 800 400" role="img" aria-label="El CPD: racks, el SAI ardiendo, la puerta con ocho candados">';
    s += '<defs><linearGradient id="escSmoke" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3640" stop-opacity=".95"/><stop offset="1" stop-color="#5b5560" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="escBeam" cx="0" cy="0.5" r="1"><stop offset="0" stop-color="#ff2b1a" stop-opacity=".55"/><stop offset="1" stop-color="#ff2b1a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="escGlow"><stop offset="0" stop-color="#ffb02e" stop-opacity=".55"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="escExit" x1="0" x2="1"><stop offset="0" stop-color="#7dffb0" stop-opacity=".9"/><stop offset="1" stop-color="#7dffb0" stop-opacity="0"/></linearGradient></defs>';
    /* sala */
    s += '<rect width="800" height="300" class="e-wall"/><rect y="300" width="800" height="100" class="e-floor"/>';
    for (let x = 0; x <= 800; x += 50) s += `<path d="M${x} 300 L${400 + (x - 400) * 1.6} 400" class="e-tile"/>`;
    s += '<path d="M0 330H800M0 362H800" class="e-tile"/><rect y="296" width="800" height="6" class="e-skirt"/>';
    /* ventana con la calle (sirenas al llamar al 112) */
    s += '<g class="e-window"><rect x="690" y="34" width="92" height="62" class="e-win"/><rect x="690" y="34" width="92" height="62" class="e-siren"/><path d="M736 34v62M690 65h92" class="e-frame"/></g>';
    /* puerta de salida con ocho candados */
    s += '<rect x="44" y="96" width="96" height="18" rx="2" class="e-exit"/><rect x="40" y="92" width="104" height="26" rx="4" class="e-exitglow"/><text x="92" y="109" class="e-exit-t">SALIDA</text>';
    s += '<rect x="34" y="118" width="116" height="182" class="e-doorframe"/><rect x="40" y="124" width="104" height="176" class="e-doorway"/><rect x="40" y="124" width="104" height="176" class="e-exitlight"/>';
    s += '<g class="e-door"><rect x="40" y="124" width="104" height="176" class="e-doorleaf"/><rect x="52" y="138" width="80" height="60" class="e-doorpanel"/><rect x="118" y="214" width="18" height="6" rx="3" class="e-handle"/>';
    for (let i = 0; i < 8; i++) s += `<g class="e-pad" data-pad="${i}" transform="translate(${56 + (i % 4) * 24} ${232 + Math.floor(i / 4) * 30})"><path d="M-6 0v-6a6 6 0 0 1 12 0v6" class="e-shackle"/><rect x="-8" y="0" width="16" height="13" rx="2" class="e-padbody"/></g>`;
    s += '</g>';
    /* teclado de la puerta */
    s += '<g class="e-keypad"><rect x="156" y="196" width="22" height="36" rx="2" class="e-kp"/>';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) s += `<rect x="${160 + c * 8}" y="${208 + r * 7}" width="5" height="4" class="e-key"/>`;
    s += '<circle cx="167" cy="202" r="2.6" class="e-kpled"/></g>';
    /* caja del extintor */
    /* señal de extintor (lucha contra incendios: cuadrado rojo, dibujo blanco) y su armario */
    s += '<g class="e-cabinet"><rect x="200" y="126" width="24" height="20" rx="2" class="e-sign"/><rect x="209" y="131" width="6" height="12" rx="2.5" class="e-sign-p"/><rect x="210" y="129" width="4" height="3" class="e-sign-p"/><path d="M214 131q5 0 5 5" class="e-sign-h"/>' +
      '<rect x="190" y="150" width="44" height="94" rx="3" class="e-cab"/><rect x="196" y="156" width="32" height="82" rx="2" class="e-glass"/>' +
      '<g class="e-ext-in"><rect x="205" y="172" width="14" height="56" rx="6" class="e-ext"/><rect x="208" y="165" width="8" height="8" class="e-exthead"/><path d="M216 168q9 2 7 16" class="e-hose"/><rect x="205" y="196" width="14" height="10" class="e-label"/></g></g>';
    /* racks */
    for (let r = 0; r < 3; r++) {
      const x = 270 + r * 66;
      s += `<rect x="${x}" y="92" width="58" height="208" class="e-rack"/>`;
      for (let u = 0; u < 12; u++) {
        s += `<rect x="${x + 5}" y="${100 + u * 16}" width="48" height="12" class="e-unit"/>`;
        s += `<rect x="${x + 42}" y="${104 + u * 16}" width="4" height="4" class="e-led" style="animation-delay:-${((r * 12 + u) * 0.37) % 1.9}s"/>`;
        s += `<rect x="${x + 34}" y="${104 + u * 16}" width="4" height="4" class="e-led g" style="animation-delay:-${((r * 7 + u) * 0.53) % 2.3}s"/>`;
      }
    }
    /* SAI en llamas */
    s += '<g class="e-ups"><rect x="490" y="226" width="78" height="74" class="e-upsbox"/><rect x="498" y="236" width="30" height="12" class="e-upslcd"/><circle cx="555" cy="242" r="3" class="e-upsled"/><text x="529" y="290" class="e-tiny d">SAI</text></g>';
    s += '<g class="e-smokepuffs">' + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${512 + (i % 3) * 16}" cy="226" r="${12 + (i % 2) * 6}" class="e-puff" style="animation-delay:-${i * 0.55}s"/>`).join('') + '</g>';
    s += '<g class="e-fire"><ellipse cx="529" cy="222" rx="70" ry="40" fill="url(#escGlow)" class="e-glow"/>' +
      '<path d="M500 228c-6-22 8-30 6-48 12 10 16 22 14 34 4-8 4-16 2-24 12 12 18 26 12 38Z" class="e-flame f1"/>' +
      '<path d="M516 228c-8-28 10-40 8-62 14 14 20 30 16 46 6-8 8-18 6-28 12 16 16 32 6 44Z" class="e-flame f2"/>' +
      '<path d="M532 228c-4-18 8-26 8-40 10 10 14 22 10 32 5-5 6-12 6-18 8 12 10 20 2 26Z" class="e-flame f3"/>' +
      '<path d="M512 228c-2-12 6-18 6-28 8 8 10 18 6 28Z M532 228c-2-10 6-16 6-24 6 8 8 16 4 24Z" class="e-flame core"/></g>';
    /* focos de propagación */
    s += '<g class="e-spread">' + ESC_SPREAD.map((f, i) => `<g class="e-spot${f.big ? ' big' : ''}" data-spot="${i}" transform="translate(${f.x} ${f.y}) scale(${f.s})"><g class="e-spot-in"><ellipse cx="0" cy="-8" rx="40" ry="22" fill="url(#escGlow)" class="e-glow"/><path d="M-22 0c-5-16 6-22 5-36 9 8 12 17 10 26 3-6 3-12 2-18 9 9 13 20 9 28Z" class="e-flame f1"/><path d="M-8 0c-6-21 8-30 6-46 10 10 15 22 12 34 4-6 6-13 4-21 9 12 12 24 5 33Z" class="e-flame f2"/><path d="M-4 0c-2-9 4-14 4-21 6 6 8 13 4 21Z" class="e-flame core"/></g></g>`).join('') + '</g>';
    /* resplandor naranja que crece con el fuego */
    s += '<rect width="800" height="400" class="e-heat"/>';
    /* nube de CO2 al usar el extintor */
    s += '<g class="e-co2">' + [0, 1, 2, 3, 4].map((i) => `<circle cx="${470 + i * 14}" cy="${214 - (i % 2) * 12}" r="${14 + i * 3}" class="e-cloud" style="animation-delay:${i * 0.12}s"/>`).join('') + '<rect x="456" y="257" width="14" height="42" rx="6" class="e-ext held"/><rect x="459" y="250" width="8" height="8" class="e-exthead"/><path d="M466 253q12-6 20-20" class="e-hose"/></g>';
    /* cuadro eléctrico */
    s += '<g class="e-panel"><rect x="602" y="112" width="60" height="88" class="e-pbox"/><path d="M632 124l-7 14h7l-6 14 12-18h-7l5-10Z" class="e-bolt"/><rect x="624" y="160" width="16" height="30" class="e-slot"/><rect x="626" y="162" width="12" height="12" class="e-lever"/></g>';
    /* caja fuerte del plan de emergencia */
    s += '<g class="e-safe"><rect x="708" y="128" width="62" height="58" class="e-safebox"/><rect x="714" y="134" width="50" height="46" class="e-safein"/><text x="739" y="164" class="e-key-g">🗝</text><g class="e-safedoor"><rect x="714" y="134" width="50" height="46" class="e-safefront"/><circle cx="739" cy="157" r="9" class="e-dial"/><path d="M739 150v7" class="e-dialmark"/></g></g>';
    /* el compañero que se ha desmayado */
    s += '<g class="e-mate"><g class="e-mate-down"><circle cx="652" cy="338" r="8" class="e-head"/><path d="M644 338H596M628 338l-10 -10M628 338l-10 10M600 338l-14-6M600 338l-14 6" class="e-body"/></g><g class="e-mate-up"><circle cx="640" cy="300" r="8" class="e-head"/><path d="M640 308v20l-22 6M640 318l-12 10M640 328l18 6" class="e-body"/><text x="660" y="292" class="e-ok">¡Uf!</text></g></g>';
    /* mesa y teléfono */
    s += '<rect x="676" y="248" width="112" height="8" class="e-desk"/><path d="M684 256v44M780 256v44" class="e-deskleg"/><g class="e-phone"><rect x="712" y="234" width="30" height="14" rx="3" class="e-tel"/><path d="M710 234q17-12 34 0" class="e-handset"/></g>';
    s += '<g class="e-call"><rect x="690" y="196" width="70" height="26" rx="4" class="e-bubble"/><path d="M712 222l6 8 4-8Z" class="e-bubble"/><text x="725" y="214" class="e-call-t">112 ☎</text></g>';
    /* baliza de emergencia */
    s += '<g class="e-beacon"><g class="e-beam"><path d="M400 22 L780 -40 L780 90Z" fill="url(#escBeam)"/><path d="M400 22 L20 -40 L20 90Z" fill="url(#escBeam)"/></g><rect x="388" y="4" width="24" height="10" class="e-bbase"/><path d="M390 14a10 10 0 0 1 20 0v8h-20Z" class="e-bdome"/></g>';
    /* oscuridad al cortar la corriente y humo del techo */
    s += '<rect width="800" height="400" class="e-dark"/>';
    s += '<rect width="800" height="300" fill="url(#escSmoke)" class="e-smoke"/>';
    /* los bomberos: entran por la puerta con la manguera al final (si sobrevives) */
    const FF = (cls, lead) =>
      `<g class="${cls}"><g class="e-ff-in">` +
      '<path d="M-7 -2l3-28M7 -2l-3-28" class="e-ff-leg"/>' +
      '<path d="M-11 -62h22l3 34h-28Z" class="e-ff-coat"/><path d="M-12 -40h24M-11 -50h22" class="e-ff-band"/>' +
      `<path d="M8 -54l${lead ? '18 6' : '16 10'}" class="e-ff-arm"/><path d="M-6 -54l${lead ? '24 4' : '20 12'}" class="e-ff-arm"/>` +
      '<circle cx="0" cy="-72" r="9" class="e-head"/><path d="M-12 -74h24v-2a12 12 0 0 0-24 0Z" class="e-ff-helmet"/><path d="M-14 -74h28" class="e-ff-brim"/>' +
      (lead ? '<rect x="18" y="-56" width="14" height="6" rx="2" class="e-ff-noz"/>' : '') +
      '</g></g>';
    s += '<path d="M120 324C170 332 220 330 262 306C280 296 300 292 336 278" class="e-hose-line"/>';
    s += FF('e-ff e-ff2', false) + FF('e-ff e-ff1', true);
    s += '<g class="e-water">' + [
      'M352 276Q430 170 520 222', 'M352 278Q420 200 470 286', 'M352 280Q400 240 420 298', 'M352 274Q460 150 560 230',
    ].map((d, k) => `<path d="${d}" class="e-jet" style="animation-delay:${-k * 0.13}s"/>`).join('') +
      [0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${500 + (k % 3) * 18}" cy="${226 + (k % 2) * 10}" r="3" class="e-drop" style="animation-delay:${k * 0.15}s"/>`).join('') + '</g>';
    /* objetivo actual */
    s += '<circle class="e-target" r="40" cx="0" cy="0"/>';
    /* el personaje (tú) */
    s += '<g class="e-me"><g class="e-me-in"><circle cx="0" cy="-74" r="9" class="e-head"/><path d="M-9 -78q9-12 18 0Z" class="e-helmet"/><path d="M0 -64v30M0 -56l-12 14M0 -56l12 14M0 -34l-9 28M0 -34l9 28" class="e-body"/></g></g>';
    s += '<text x="400" y="200" class="e-big" id="escBig"></text>';
    return s + '</svg>';
  }

  GAMES.escape = {
    title: 'Escape room: el CPD cerrado',
    icon: '🔐',
    tag: 'Cuenta atrás de 2:30 para salir del CPD en llamas',
    mount(root, api) {
      let k = 0;
      let hints = 0;
      let errs = 0;
      let endAt = 0;
      let timer = null;
      let showHint = false;
      let state = 'intro'; /* intro · play · win · lose */
      const best = () => api.store.get('best', null);
      root.innerHTML =
        '<div class="esc-play"><div class="esc-stage"><div class="esc-top"><div class="esc-clock" id="escClock" aria-live="off"><span id="escT">2:30</span><small>hasta que el fuego llene la sala</small><b class="esc-pen" id="escPen"></b></div>' +
        `<div class="esc-locks" id="escLocks" aria-label="Candados">${CANDADOS.map((x, i) => `<i data-l="${i}" title="${esc(x.t)}">🔒</i>`).join('')}</div></div>` +
        `${escScene()}</div><div id="escPanel"></div></div>`;
      const svg = root.querySelector('.esc-svg');
      const panel = root.querySelector('#escPanel');
      const remaining = () => Math.max(0, (endAt - Date.now()) / 1000);
      /* que todo quepa sin scroll: la escena se queda con el alto libre de la ventana */
      function fit() {
        if (!root.isConnected) return;
        const top = svg.getBoundingClientRect().top + (document.getElementById('stage').scrollTop || 0) + window.scrollY;
        const free = window.innerHeight - top - panel.offsetHeight - 30;
        const maxByWidth = svg.parentNode.clientWidth / 2;
        let h = Math.round(Math.max(150, Math.min(free, maxByWidth)));
        const set = () => {
          svg.style.height = h + 'px';
          svg.style.width = h * 2 + 'px';
          svg.style.maxWidth = '100%';
        };
        set();
        /* lo que aún sobre por márgenes del diseño se le quita a la escena */
        const st = document.getElementById('stage');
        const over = Math.max(st.scrollHeight - st.clientHeight, document.documentElement.scrollHeight - window.innerHeight);
        if (over > 0 && h > 150) {
          h = Math.max(150, h - over - 2);
          set();
        }
      }
      window.addEventListener('resize', fit);
      const fmt = (t) => {
        const s = Math.ceil(t);
        return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      };
      function sync() {
        /* clases de estado según los candados abiertos */
        svg.classList.toggle('playing', state === 'play');
        svg.classList.toggle('fire-out', k >= 1);
        svg.classList.toggle('no-power', k >= 2);
        svg.classList.toggle('called', k >= 3);
        svg.classList.toggle('mate-ok', k >= 4);
        svg.classList.toggle('sign-on', k >= 5);
        svg.classList.toggle('safe-open', k >= 6);
        svg.classList.toggle('door-ok', k >= 7);
        svg.classList.toggle('door-open', k >= 8);
        svg.classList.toggle('lost', state === 'lose');
        svg.classList.toggle('rescue', state === 'win');
        svg.querySelectorAll('.e-pad').forEach((p, i) => p.classList.toggle('open', i < k));
        root.querySelectorAll('#escLocks i').forEach((x, i) => {
          x.textContent = i < k ? '🔓' : '🔒';
          x.className = i < k ? 'open' : i === k && state === 'play' ? 'now' : '';
        });
        const spot = ESC_SPOT[Math.min(k, ESC_SPOT.length - 1)];
        const me = svg.querySelector('.e-me');
        const px = state === 'intro' ? 420 : k >= CANDADOS.length ? 70 : spot.px;
        me.style.transform = `translate(${px}px, 330px)`;
        me.classList.toggle('gone', k >= CANDADOS.length);
        const tg = svg.querySelector('.e-target');
        tg.setAttribute('cx', spot.tx);
        tg.setAttribute('cy', spot.ty);
        tg.setAttribute('r', spot.tr);
        tg.classList.toggle('on', state === 'play' && k < CANDADOS.length);
        tick();
      }
      function tick() {
        const t = state === 'play' ? remaining() : state === 'intro' ? ESC_TOTAL : remaining();
        const frac = 1 - t / ESC_TOTAL; /* 0 al empezar, 1 sin tiempo */
        const fire = state === 'intro' ? 0.55 : 0.7 + frac * 0.9;
        const smoke = state === 'lose' ? 1 : (k >= 1 ? 0.8 : 1) * (0.12 + frac * 0.9);
        svg.style.setProperty('--fire', fire.toFixed(3));
        svg.style.setProperty('--smoke', smoke.toFixed(3));
        svg.style.setProperty('--smokeh', (0.25 + frac * 0.75).toFixed(3));
        svg.style.setProperty('--heat', state === 'intro' ? 0 : (frac * 0.35).toFixed(3));
        svg.style.setProperty('--grow', (0.6 + frac * 1.5).toFixed(3));
        svg.querySelectorAll('.e-spot').forEach((g, i) => g.classList.toggle('on', state !== 'intro' && frac >= ESC_SPREAD[i].at)); /* al ganar siguen encendidas: las apaga el gas */
        root.querySelector('#escT').textContent = fmt(t);
        const clock = root.querySelector('#escClock');
        clock.classList.toggle('panic', state === 'play' && t <= 30);
        clock.classList.toggle('warn', state === 'play' && t <= 75 && t > 30);
        if (state === 'play' && t <= 0) lose();
      }
      function penalty(sec, why) {
        endAt -= sec * 1000;
        const p = root.querySelector('#escPen');
        p.textContent = `−${sec} s`;
        p.title = why;
        p.classList.remove('show');
        void p.offsetWidth;
        p.classList.add('show');
        tick();
      }
      function start() {
        k = 0;
        hints = 0;
        errs = 0;
        showHint = false;
        state = 'play';
        endAt = Date.now() + ESC_TOTAL * 1000;
        clearInterval(timer);
        timer = setInterval(tick, 250);
        svg.querySelector('#escBig').textContent = '';
        sync();
        drawPanel();
        api.say('¡Cuenta atrás en marcha! Cada fallo resta 15 s y cada pista 30 s.', '');
      }
      function lose() {
        state = 'lose';
        clearInterval(timer);
        sync();
        setTimeout(() => {
          if (state === 'lose') svg.querySelector('#escBig').textContent = 'HAS MUERTO';
        }, 1100);
        panel.innerHTML = `<div class="finish fail esc-dead"><div class="big">☠️</div><div><b>Has muerto: el humo te ha intoxicado</b><p>En los incendios, la mayoría de las muertes las causa el humo, no las llamas. En la vida real: sal agachado (el aire limpio está abajo), toca las puertas antes de abrirlas, ciérralas al salir, nunca uses el ascensor y ve al punto de encuentro. Has abierto ${k} de ${CANDADOS.length} candados.</p><button type="button" class="btn primary" data-start>↻ Intentarlo otra vez</button></div></div>`;
        fit();
        api.say('Se acabó el tiempo… Repasa y vuelve a intentarlo.', 'oops');
      }
      function win() {
        state = 'win';
        clearInterval(timer);
        const left = remaining();
        sync();
        const score = Math.min(100, Math.round(40 + left)); /* 100 % con 1:00 o más de margen */
        const b = best();
        if (b == null || left > b) api.store.set('best', Math.round(left));
        api.award('escape');
        api.done(score, '¡Has sobrevivido! Los bomberos ya están dentro apagando el fuego y vosotros, a salvo en el punto de encuentro.');
        setTimeout(() => {
          if (state === 'win') svg.querySelector('#escBig').textContent = '¡HAS SOBREVIVIDO!';
        }, 4600);
        panel.innerHTML = `<div class="finish"><div class="big">🔓</div><div><b>¡Has sobrevivido! Saliste con ${fmt(left)} de margen.</b><p>Fallos: ${errs} · pistas: ${hints} · nota: ${score} %${b != null ? ` · tu mejor margen: ${fmt(Math.max(b, left))}` : ''}</p><p class="small">🚒 Hiciste lo correcto: tú no tienes que apagar un incendio grande. Avisaste al 112, cortaste la corriente y saliste; por eso los bomberos pudieron entrar sin riesgo de electrocución y apagarlo.</p><p class="small">La nota depende del tiempo que te sobra: con 1:00 o más, 100 %.</p><button type="button" class="btn primary" data-start>Volver a jugar</button></div></div>`;
        fit();
      }
      function drawPanel() {
        const c = CANDADOS[k];
        panel.innerHTML =
          `<div class="esc-room"><h3><small class="esc-n">Candado ${k + 1}/${CANDADOS.length}</small> ${esc(c.t)}</h3><p>${esc(c.story)}</p>` +
          `<div class="esc-ask"><label for="escIn">${esc(c.q)}</label><div class="esc-row"><input type="text" id="escIn" autocomplete="off" spellcheck="false" autocapitalize="off"><button type="button" class="btn primary" data-try>Probar</button><button type="button" class="btn" data-hint${showHint ? ' disabled' : ''}>Pista (−${ESC_PISTA} s)</button></div></div>` +
          `${showHint ? `<p class="fb">💡 ${esc(c.hint)}</p>` : ''}<p class="fb bad" id="escMsg" hidden></p></div>`;
        fit();
        const inp = panel.querySelector('#escIn');
        if (inp && !window.matchMedia('(max-width: 900px)').matches) inp.focus();
      }
      function tryIt() {
        if (state !== 'play') return;
        const inp = panel.querySelector('#escIn');
        const v = inp.value;
        if (!v.trim()) return inp.focus();
        if (CANDADOS[k].a(v)) {
          k++;
          showHint = false;
          if (k >= CANDADOS.length) return win();
          sync();
          drawPanel();
          api.say(['¡SAI apagado con CO₂! Pero el fuego sigue por los cables: corta la corriente, rápido.', '¡Corriente cortada! Solo queda la luz de emergencia.', '¡Ayuda en camino! Pero tu compañero se ha desplomado…', '¡Respira! Tu compañero vuelve en sí.', '¡La señal de salida se enciende! Ya ves la puerta.', '¡La llave de la salida! Ahora el panel de la puerta.', '¡Panel en verde! Último candado.'][k - 1], 'happy');
        } else {
          errs++;
          penalty(ESC_FALLO, 'Fallo');
          const m = panel.querySelector('#escMsg');
          m.hidden = false;
          m.textContent = `✗ No se abre. −${ESC_FALLO} s. Piensa en lo que has visto en las fichas.`;
          fit();
          inp.select();
          api.say('¡Nada! El humo sigue bajando…', 'oops');
        }
      }
      root.addEventListener('click', (e) => {
        if (e.target.closest('[data-start]')) return start();
        if (e.target.closest('[data-try]')) return tryIt();
        if (e.target.closest('[data-hint]') && !showHint && state === 'play') {
          hints++;
          showHint = true;
          penalty(ESC_PISTA, 'Pista');
          drawPanel();
        }
      });
      root.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.target.id === 'escIn') tryIt();
      });
      api.onLeave(() => {
        clearInterval(timer);
        window.removeEventListener('resize', fit);
      });
      sync();
      panel.innerHTML = `<div class="esc-intro"><p class="lead">Viernes, 21:00. Has ido al CPD a revisar una alarma y la puerta se ha cerrado detrás de ti. El SAI empieza a arder. Tienes <b>2:30</b> antes de que el humo y las llamas llenen la sala: abre los ocho candados con lo que has aprendido.</p><p class="small">Cada fallo resta ${ESC_FALLO} s y cada pista ${ESC_PISTA} s.${best() != null ? ` Tu mejor margen: ${fmt(best())}.` : ''}</p><button type="button" class="btn primary big" data-start>▶ Empezar la cuenta atrás</button></div>`;
      requestAnimationFrame(fit);
      setTimeout(fit, 300);
      api.say('El examen final, en forma de escape room. ¿Te atreves?', '');
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);

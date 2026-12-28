/* Quiet academic edition: theme toggle and optional publication filters. */
(function () {
  'use strict';
  var root = document.documentElement;
  var themeButton = document.querySelector('.theme-toggle');
  var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  function setTheme(theme, save) {
    root.setAttribute('data-theme', theme);
    if (themeButton) {
      var label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeButton.setAttribute('aria-label', label);
      themeButton.setAttribute('title', label);
    }
    if (save) { try { localStorage.setItem('han-academic-theme', theme); } catch (e) {} }
  }
  var saved = root.getAttribute('data-theme');
  setTheme(saved || (systemDark && systemDark.matches ? 'dark' : 'light'), false);
  if (themeButton) {
    themeButton.hidden = false;
    themeButton.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  // Travel photographs: native modal, independent of the legacy image popup.
  var gallery = document.querySelector('.travel-gallery');
  if (gallery && typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function') {
    var viewer = el('dialog', 'travel-viewer');
    viewer.setAttribute('aria-label', 'Travel photograph');
    viewer.innerHTML = '<div class="travel-viewer__panel"><div class="travel-viewer__bar"><div class="travel-viewer__caption"><strong class="travel-viewer__destination"></strong><span class="travel-viewer__city"></span></div><button type="button" class="travel-viewer__close" aria-label="Close photograph"><span aria-hidden="true">&times;</span> Close</button></div><div class="travel-viewer__media"><img alt=""><p class="travel-viewer__error" hidden>Photo unavailable.</p></div></div>';
    gallery.appendChild(viewer);
    var closePhoto = viewer.querySelector('.travel-viewer__close');
    var fullPhoto = viewer.querySelector('img');
    var photoError = viewer.querySelector('.travel-viewer__error');
    var activePhoto = null;
    fullPhoto.addEventListener('error', function () { fullPhoto.hidden = true; photoError.hidden = false; });
    fullPhoto.addEventListener('load', function () { fullPhoto.hidden = false; photoError.hidden = true; });
    // Capture the click before AcademicPages' legacy jQuery lightbox can open.
    gallery.addEventListener('click', function (event) {
      var link = event.target.closest('.travel-photo__image');
      if (!link || !gallery.contains(link) || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopPropagation();
      if (viewer.open) return;
      var thumb = link.querySelector('img');
      var figure = link.closest('.travel-photo');
      var destination = figure.querySelector('h2');
      var city = figure.querySelector('.travel-photo__location');
      activePhoto = link;
      viewer.querySelector('.travel-viewer__destination').textContent = destination ? destination.textContent : thumb.alt;
      viewer.querySelector('.travel-viewer__city').textContent = city ? city.textContent : '';
      fullPhoto.hidden = false;
      photoError.hidden = true;
      fullPhoto.alt = thumb.alt;
      fullPhoto.src = link.href;
      viewer.showModal();
      closePhoto.focus();
    }, true);
    closePhoto.addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('click', function (event) { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('close', function () {
      if (viewer.open) return;
      if (activePhoto && activePhoto.isConnected) activePhoto.focus({preventScroll: true});
      activePhoto = null;
    });
  }
  var archive = document.querySelector('.site-publications .archive');
  if (!archive) return;
  var groups = Array.from(archive.children).filter(function (node) {
    return /^H[1-3]$/.test(node.tagName) && !node.classList.contains('page__title') && node.nextElementSibling && node.nextElementSibling.tagName === 'UL';
  }).map(function (heading) {
    var list = heading.nextElementSibling;
    var label = heading.textContent.trim();
    var entries = Array.from(list.children).filter(function (node) { return node.tagName === 'LI'; });
    var records = entries.map(function (entry) {
      var original = entry.textContent;
      var year = original.match(/\((\d{4})\)/);
      // Transform conventional Markdown citations into title-first entries.
      // Keep the original Markdown, author order, journal wording and links intact.
      // Unrecognized or more complex citations remain in their original form.
      var citation = entry.children.length === 1 && entry.firstElementChild.tagName === 'P' ? entry.firstElementChild : entry;
      var node = citation.firstChild;
      if (node && node.nodeType === 3) {
        var parts = node.nodeValue.match(/^\s*([\s\S]*?)\s*\((\d{4})\)\.\s*([\s\S]+)$/);
        var venue = Array.from(citation.children).find(function (child) { return child.tagName === 'EM'; });
        var resources = Array.from(citation.children).filter(function (child) { return child.tagName === 'A'; });
        var simple = Array.from(citation.childNodes).slice(1).every(function (child) {
          return child.nodeType === 3 ? /^[\s.,();]*$/.test(child.nodeValue) : child === venue || resources.indexOf(child) !== -1;
        });
        if (parts && simple) {
          var titleText = parts[3].trim();
          if (!venue && resources.length) titleText = titleText.replace(/\s*\(\s*$/, '');
          titleText = titleText.replace(/\.$/, '');
          var title = el('div','pub-title',titleText);
          var authors = el('div','pub-authors');
          var authorText = parts[1].trim();
          var ownName = /\bYuan,\s*H\.(?:\u262f[\uFE0E\uFE0F]?)?/g;
          var match, offset = 0;
          while ((match = ownName.exec(authorText))) {
            authors.appendChild(document.createTextNode(authorText.slice(offset, match.index)));
            authors.appendChild(el('strong','pub-own-name',match[0]));
            offset = ownName.lastIndex;
          }
          authors.appendChild(document.createTextNode(authorText.slice(offset)));
          var meta = el('div','pub-meta');
          var bibliographic = el('span','pub-venue-year');
          if (venue) {
            bibliographic.appendChild(venue);
            bibliographic.appendChild(document.createTextNode(', '));
          }
          bibliographic.appendChild(el('span','pub-year',parts[2]));
          meta.appendChild(bibliographic);
          if (resources.length) {
            var resourceList = el('span','pub-resources');
            resources.forEach(function (link) { resourceList.appendChild(link); });
            meta.appendChild(resourceList);
          }
          entry.replaceChildren(title,authors,meta);
          entry.classList.add('pub-formatted');
        }
      }
      return {node:entry, text:original.toLowerCase(), year:year ? year[1] : ''};
    });
    return {heading:heading, label:label, list:list, entries:records};
  });
  if (!groups.length) return;
  var total = groups.reduce(function (n,g) { return n+g.entries.length; },0);
  var years = Array.from(new Set(groups.reduce(function (a,g) { return a.concat(g.entries.map(function (e) { return e.year; })); },[]).filter(Boolean))).sort().reverse();
  var tools = el('div','publication-tools');
  var fields = el('div','publication-fields');
  fields.innerHTML = '<div><label for="publication-search">Search publications</label><div class="publication-search-wrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="publication-search" type="search" placeholder="Title, author or journal" autocomplete="off"></div></div><div><label for="publication-year">Year</label><select id="publication-year"><option value="">All years</option></select></div><div><label for="publication-topic">Research area</label><select id="publication-topic"><option value="">All areas</option></select></div>';
  tools.appendChild(fields);
  var search = fields.querySelector('input');
  var yearSelect = fields.querySelector('#publication-year');
  var topicSelect = fields.querySelector('#publication-topic');
  years.forEach(function (year) { var opt=el('option','',year); opt.value=year; yearSelect.appendChild(opt); });
  groups.forEach(function (g,i) { var opt=el('option','',g.label); opt.value=String(i); topicSelect.appendChild(opt); });
  if (!years.length) yearSelect.disabled = true;
  var count = el('p','publication-count'); count.setAttribute('role','status'); count.setAttribute('aria-live','polite'); tools.appendChild(count);
  archive.insertBefore(tools,groups[0].heading);
  function update() {
    var terms=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var year=yearSelect.value, topic=topicSelect.value, visible=0;
    groups.forEach(function (g,index) {
      var shown=0;
      g.entries.forEach(function (entry) {
        var matches=(!topic || topic===String(index)) && (!year || year===entry.year) && terms.every(function (term) {return entry.text.indexOf(term)!==-1;});
        entry.node.hidden=!matches; if (matches) shown++;
      });
      g.heading.hidden=g.list.hidden=shown===0; visible+=shown;
    });
    count.textContent=visible===0?'No matching publications.':'Showing '+visible+' of '+total+' listed works';
  }
  search.addEventListener('input',update);
  yearSelect.addEventListener('change',update);
  topicSelect.addEventListener('change',update);
  update();
}());

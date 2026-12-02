/* Elvinox site script. Small, dependency-free, progressive: every page works without it. */
(function () {
  'use strict';
  var WA_NUMBER = '918088779907';

  // Header gains a border once the page scrolls.
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Close the mobile menu (a popover) after choosing a link.
  var nav = document.getElementById('site-nav');
  if (nav && nav.hidePopover) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && nav.matches(':popover-open')) nav.hidePopover();
    });
  }

  // In-page navigation: highlight the section currently in view.
  var subLinks = document.querySelectorAll('.subnav a[href^="#"]');
  if (subLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    subLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        subLinks.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
        var a = byId[en.target.id];
        if (a) {
          a.classList.add('is-active'); a.setAttribute('aria-current', 'true');
          a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    // Above the first section, nothing is current.
    var firstSection = document.getElementById(Object.keys(byId)[0]);
    window.addEventListener('scroll', function () {
      if (firstSection && firstSection.getBoundingClientRect().top > window.innerHeight * 0.4) {
        subLinks.forEach(function (a) { a.classList.remove('is-active'); a.removeAttribute('aria-current'); });
      }
    }, { passive: true });
  }

  // Remember where this visit started (landing page and source) so an enquiry can say where it came from.
  var visit;
  try {
    visit = JSON.parse(sessionStorage.getItem('evx_visit') || 'null');
    if (!visit) {
      var q = new URLSearchParams(location.search);
      var ref = document.referrer ? new URL(document.referrer).hostname : '';
      var source = q.get('utm_source') || (ref && ref !== location.hostname ? ref : 'direct');
      var medium = q.get('utm_medium') || (/google\.|bing\.|duckduckgo\.|yahoo\./.test(ref) ? 'organic' : (ref && ref !== location.hostname ? 'referral' : 'none'));
      visit = { landing: location.pathname, source: source, medium: medium, campaign: q.get('utm_campaign') || '' };
      sessionStorage.setItem('evx_visit', JSON.stringify(visit));
    }
  } catch (err) { visit = { landing: location.pathname, source: 'unknown', medium: '', campaign: '' }; }

  // Enquiry form: builds a WhatsApp message to Elvinox with the details and an enquiry reference.
  var form = document.getElementById('enquiry-form');
  if (!form) return;
  var select = form.querySelector('#f-interest');
  var note = document.getElementById('interest-note');
  var interest = new URLSearchParams(location.search).get('interest');

  function showNote() {
    var opt = select.options[select.selectedIndex];
    var text = opt && opt.getAttribute('data-note');
    note.hidden = !text;
    if (text) note.querySelector('span').textContent = text;
  }
  if (select) {
    if (interest && select.querySelector('option[value="' + interest.replace(/[^a-z-]/g, '') + '"]')) select.value = interest;
    showNote();
    select.addEventListener('change', showNote);
  }

  function ref() {
    var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    var rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    return 'EVX-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + rnd;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var f = new FormData(form);
    var id = ref();
    var label = select ? select.options[select.selectedIndex].text : '';
    var lines = [
      'Hello Elvinox, I would like to book a site survey.',
      '',
      'Enquiry: ' + label,
      'Name: ' + f.get('name'),
      'Phone: ' + f.get('phone')
    ];
    if (f.get('email')) lines.push('Email: ' + f.get('email'));
    if (f.get('area')) lines.push('Area: ' + f.get('area'));
    if (f.get('stops')) lines.push('Stops: ' + f.get('stops'));
    if (f.get('passengers')) lines.push('Passengers: ' + f.get('passengers'));
    if (f.get('message')) lines.push('', String(f.get('message')).trim());
    lines.push('', 'Ref: ' + id, 'First page: ' + visit.landing + ' · Source: ' + visit.source + (visit.medium && visit.medium !== 'none' ? ' / ' + visit.medium : '') + (visit.campaign ? ' / ' + visit.campaign : ''));
    var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));

    var done = document.getElementById('form-done');
    done.querySelector('.ref').textContent = id;
    done.querySelector('a.btn--wa').href = url;
    form.hidden = true;
    done.hidden = false;
    done.focus();
    try { sessionStorage.setItem('evx_last_enquiry', JSON.stringify({ ref: id, url: url })); } catch (err) {}
    window.open(url, '_blank', 'noopener');
  });
})();

(function () {
  // Mobile menu
  var header = document.querySelector('header'), toggle = document.querySelector('.tg');
  if (toggle) toggle.addEventListener('click', function () {
    var open = header.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });

  // Reveal-on-scroll (existing .rv behaviour)
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  } else {
    els.forEach(function (e) { e.classList.add('in'); });
  }

  // Contact form: preselect the enquiry type from ?interest= (e.g. "Book a site survey" on the home-lifts page)
  var form = document.getElementById('enq');
  if (form) {
    var interest = new URLSearchParams(location.search).get('interest');
    var select = form.querySelector('select[name="interest"]');
    var note = document.getElementById('interest-note');
    if (interest && select) {
      for (var i = 0; i < select.options.length; i++) {
        var opt = select.options[i];
        if (opt.value === interest) {
          select.value = interest;
          if (note && opt.getAttribute('data-note')) { note.textContent = opt.getAttribute('data-note'); note.hidden = false; }
        }
      }
    }
    // On phones and tablets, hide the floating Call/WhatsApp buttons while the form is on screen,
    // so they never cover the fields or the Send button.
    if ('IntersectionObserver' in window) {
      var mq = window.matchMedia('(max-width: 980px)');
      new IntersectionObserver(function (entries) {
        document.body.classList.toggle('form-in-view', mq.matches && entries[0].isIntersecting);
      }, { threshold: 0.05 }).observe(form);
    }
    // PREVIEW ONLY: sending is not connected yet (server handler comes after layout approval).
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = document.getElementById('preview-note');
      if (msg) { msg.hidden = false; msg.scrollIntoView({ block: 'nearest' }); }
    });
  }
})();

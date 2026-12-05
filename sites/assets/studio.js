(function(){
  var WA = '972502174441';
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('m-nav');
  if (btn && nav) btn.addEventListener('click', function(){
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('open', !open);
  });
  document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });

  var form = document.getElementById('lead-form');
  if (form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var f = new FormData(form);
    var lines = ['היי אורי, אשמח לדמו של אתר.'];
    if (f.get('name')) lines.push('שם: ' + f.get('name'));
    if (f.get('biz')) lines.push('העסק: ' + f.get('biz'));
    if (f.get('type')) lines.push('תחום: ' + f.get('type'));
    if (f.get('city')) lines.push('עיר: ' + f.get('city'));
    if (f.get('link')) lines.push('אינסטגרם / פייסבוק / גוגל: ' + f.get('link'));
    if (f.get('msg')) lines.push(f.get('msg'));
    window.location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
  });
})();

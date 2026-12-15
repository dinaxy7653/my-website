const menyknapp = document.querySelector('.menyknapp');
const navigasjon = menyknapp.closest('nav');
const sidepanel = navigasjon.closest('.sidepanel');
const menypunkter = Array.from(document.querySelectorAll('#hovedmeny a'), (lenke) => ({
  lenke,
  seksjon: document.getElementById(lenke.hash.slice(1))
}));
let aktivLenke = document.querySelector('#hovedmeny [aria-current]');

function settMeny(apen) {
  menyknapp.setAttribute('aria-expanded', String(apen));
}

function lukkMeny() {
  const varApen = menyknapp.getAttribute('aria-expanded') === 'true';
  if (varApen) settMeny(false);
  return varApen;
}

menyknapp.addEventListener('click', () => {
  settMeny(menyknapp.getAttribute('aria-expanded') === 'false');
});

navigasjon.addEventListener('focusout', (hendelse) => {
  if (!navigasjon.contains(hendelse.relatedTarget)) lukkMeny();
});

menypunkter.forEach(({ lenke, seksjon }) => {
  lenke.addEventListener('click', () => {
    if (lukkMeny()) seksjon.focus({ preventScroll: true });
  });
});

document.addEventListener('keydown', (hendelse) => {
  if (hendelse.key === 'Escape' && lukkMeny()) {
    menyknapp.focus();
  }
});

function oppdaterAktivLenke() {
  const side = document.documentElement;
  const rullemarg = Number.parseFloat(getComputedStyle(side).scrollPaddingTop) || 0;
  const leselinje = Math.max(rullemarg + 1, window.innerHeight * 0.2);
  const maksRull = side.scrollHeight - window.innerHeight;
  const vedBunnen = window.scrollY >= maksRull - 1;
  let menypunkt = menypunkter.findLast(({ seksjon }) => seksjon.getBoundingClientRect().top <= leselinje);

  // De siste seksjonene kan dele samme rulleposisjon.
  if (vedBunnen) {
    const maal = document.getElementById(window.location.hash.slice(1));
    const valgt = menypunkter.find(({ seksjon }) =>
      seksjon.contains(maal) && seksjon.getBoundingClientRect().bottom > 0
    );
    menypunkt = valgt ?? (maksRull > 0 ? menypunkter.at(-1) : menypunkt);
  }

  const lenke = menypunkt?.lenke ?? menypunkter[0].lenke;

  if (lenke === aktivLenke) return;
  aktivLenke?.removeAttribute('aria-current');
  lenke.setAttribute('aria-current', 'location');
  aktivLenke = lenke;
}

function oppdaterMenyhoyde() {
  document.documentElement.style.setProperty('--menyhoyde', `${sidepanel.offsetHeight}px`);
}

document.documentElement.classList.add('har-menyknapp');
oppdaterMenyhoyde();
new ResizeObserver(oppdaterMenyhoyde).observe(sidepanel);
window.matchMedia('(max-width: 48rem)').addEventListener('change', lukkMeny);
window.addEventListener('resize', oppdaterAktivLenke);
window.addEventListener('scroll', oppdaterAktivLenke, { passive: true });
window.addEventListener('hashchange', oppdaterAktivLenke);
oppdaterAktivLenke();

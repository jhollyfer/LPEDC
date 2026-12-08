// Confira das aulas: data-certo no botão certo; ao clicar, marca certo/errado e mostra o porquê.
document.querySelectorAll('.check').forEach((q) => q.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
  if (q.classList.contains('feito')) return
  q.classList.add('feito'); b.classList.add('certo' in b.dataset ? 'certo' : 'errado')
  q.querySelector('button[data-certo]')?.classList.add('certo')
})))

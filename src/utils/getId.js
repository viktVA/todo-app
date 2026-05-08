export function getId(parent) {
  // Для получения id из html
  const idHTTP = parent.querySelector('.item__number');
  return Number(idHTTP.textContent.slice(1));
}

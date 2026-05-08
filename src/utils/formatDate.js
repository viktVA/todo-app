export function formatDate(date) {
  //Правильный формат времени
  return new Date(date).toLocaleDateString('ru-RU');
}

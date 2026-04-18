import jalaali from 'jalaali-js';

export function toJalali(dateString) {
  const date = new Date(dateString);

  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  const { jy, jm, jd } = jalaali.toJalaali(gy, gm, gd);

  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')} — ${hour}:${minute}`;
}

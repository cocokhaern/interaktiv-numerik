/* Les images utilisées par plusieurs pages.
   D'abord trois petites, de 384 pixels chacune. Leurs largeurs diffèrent : on ne peut donc pas
   deviner la bonne à partir de la longueur de la file.
   Chaque texte contient les octets rouge, vert, bleu de tous les pixels, écrits en
   base64 : c'est une façon compacte de noter des octets avec des lettres. */
const Images = (() => {
  const lireImage = (L, H, base64) => {
    const o = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    return { L, H, pixels: Array.from({ length: L * H }, (_, i) => [...o.subarray(i * 3, i * 3 + 3)]) };
  };
  const TOUCAN = lireImage(24, 16, 'HYxmJqeUKrGkKrGkKrGkKrGkKrGkKaOaJ5KMKJ6VKrCkKrGkKrGkKrGkKrGkKrGkKrGkKrGkJ6iZF31gFnpcKpRrGH1eGIBkHIpjHYxmJqeXKKyhKKyhJYaDHjRDGxEnGxEnGxEnHSg5JHR1KKyhKKyhKKyhKayhLa2fKKyhKKyhJKGSGIBkS7+ERriAHIJhHItmHIpjHpBvJqedInJzGxMoGxEnGxEnLx0oQCcoHBInGxEnHSw8gotS3LhD+rw0/7wx8Lo5wLRRaKx8JqWaObCJT8SHRbeAJp+KHItmHIpjIo+BGxcsGxEnGxEnj1Yq5ZhI1Jlf0n8uLx0oGxEnu3go/6Qo/6Qo/6Qo/6Qo/6Qo/6QotaJOLKSWSL6KT8SHQLeQIpuPHpF2HltaGxEnGxEnQSgo4plOSYbdKUuDnpSTm14rGxEnu2sk/5Ij/5Ij/5Ij/5Ij/5Ij/5Ij/5Ijq5ZPKKOVSL6JU8eLI5uTIZqTHUpUGxEnGxEnVTQpy5lqOW++EBAjfIijsWssGxEnu2Ij/4Uh/4Uh/4Uh/4Uh/4Uh/4Uh/4Uh/4UhT496I5yTVsmKLaOPH5WQHVRcGxEnGxEnIRUn2IQvppiVjZiy5ZtO9NOqTURRuFYi/HQg/HQg/HQg/HQg/HQg/HQg/HQg7FsgiVFKH5WQVsmKNKiMHZGNHXV3GxEnGxEnGxEnalpd/8qN/8N//+K9//fmdm1zsEUm8Fsl8Fsl8Fsl8Fsl71sm514q6F0p1zkhsjUuHZGNOauJLZ6JHISDGyg6GxEnGxEnGxEnoJeV//fm//fm//fm//fmdm1zjlhBf2paaHJkTXxxNIR+IYuHHIyJHIyJKoSAXWZhHIyJGoiGGoeGGzNCHxQsKx08IBUtGxEnyryb//fm//fm//fm//fm//fm4tqQGoiGGoiGGoiGGoiGGoiGGoiGGoiGGoiGGoiGGoiGGIODGV5lHRIpMiNGNSVKLR9AGxEn0bp2//fm//fm//fm//fm//fm/t9xGoSCGIODGIODGIODGIODGIODGIODGIODGIODGIODFn9/Gik6KRw5NSVKNSVKMiJGGxEnqY4///DB//fm//fm//fm//DF8NJOFn9/Fn9/Fn9/Fn9/Fn9/Fn9/Fn9/Fn9/Fn9/Fn9/FW9zHBIoMyNHNSVKNSVKMiNGGxEnTz8v/tlS/+me//DB/+qk/9pVq7ZcFHp8FHp8FHp8FHp8FHp8FHp8FHp8FHp8FHp8FHp6FVZfIhYxNSVKNSVKNSVKLyBCGxEnGxEnjnU5/9hK/9hK/9hK6cVHMmRaE3V4E3V4E3V4E3V4E3V4E3V4E3dyFXloFnpgFnpcFUlUKBs5NSVKNSVKNSVKKhw7GxEnGxEnGxEnVUQwl306iHA4MCMqFUlVEXF1EXF1EXF1EXF1EXJyFXhjFnpcFnpcFnpcFnpcFEZSLB4+NSVKNSVKNSVKIxcxGxEnGxEnGxEnGxEnGxEnGxEnGxEnE1BaD2xyD2xyD2xyD2xyFHZiFnpcFnpcFnpcFHdgEnJo');
  const PAYSAGE = lireImage(32, 12, 'U1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SaU1SahF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bp4u2h2OehF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bhF+bs2uZs2uZnmWZoGaZs2uZs2uZs2uZsWuZy6PB99/m0LDJs3Ges2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZs2uZzXuJlGaRb1qUcFqUnmqQ0X2JzXuJiWKSdmGYj3mnb1qUel2TwHaL032I032I032I032I032I032I032I036J6b6m+OSz6b6l036J032I0n2IrWuE0HyI032I032I032IfmCRb1qUYFSDb1qUb1qUjGaOh2SPb1qUb1qUb1qUb1qUb1qUdl2TyoB/8JB18JB11IR8tXeE75B18JB19K6K//O4//O4//O49K6K2oV1dFN0Sj9yYUpztXN275B18JB1b1qUb1qUM0NPblqTb1qUb1qUb1qUb1qUb1qUb1qUb1qUb1qUb1qUcVuTrnmDi2eMb1qUb1qUlWqBzIdw9rmH//O4//O4/vK4tZCEU0RySj9ySj9ySj9ySj9yb1Jxz4lwb1qUa1iQGTkyXFN+b1qUVlB3b1qUb1qUb1qUb1qUb1qUb1qUb1qUb1qUb1qUbVmSYE+GUUR5Sj9ySj9yTUJzcmaBn5OTem+ESj9ySj9ySj9ySj9ySj9ySj9ySj9ySj9ypXeMeWNxFzgvXVdfnHOHLkJCpXeMpXeMpXeMpXeMpXeMpXeMpXeMpXeMoXSIlWt8k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7k2p7inRxVVdSFzgvP0tGhm1vFzgvpnyCuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWN5Mmh5Mmh5MmhuIWNuIWNuIWNuIWNuIWNuIWNuIWNuIWNHUo8G0U4G0M3HUQ4K0ZBFzgvXFpviHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCanYWc0LmiyLGhiHCaiHCaiHCaiHCaiHCaiHCaiHCaiHCaHUo8HUo8HUo8HUo8HEc6HEY5IkpBPlViW12KYl+UYl+UYl+UYl+UYl+UYl+UYl+UYl+UYl+UYl+UYl+UdXCXxLSixLSiiYGZYl+UYl+UYl+UYl+UYl+UYl+UYl+UYl+UHUo8HUo8HUo8HUo8HUo8HUo8HUo8HUo8IEtBN1BuQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGHQFGH');
  const BALLON = lireImage(16, 24, 'M4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRM4LRO4jUO4jUO4jUO4jUO4jTZZSyiGyGp6i6p6i6h2yGZZSyO4jUO4jUO4jUO4jUO4jUQo7XQo7XQo7XV4XCxZBl9L1E2Tsv+NK5+NG52Twv9LxEuoZcU4G/Qo7XQo7XQo7XSpTZSpTZVY/OzFVV8rNL7qBA2Dkv/OLJ/OLJ2Dkv7Z8/46U+sD08UozMSpTZSpTZUprcUprcnXaQ4GBI9sdO6Yg82Dow/+/U/u7U2Dow6Ig76LlBwEMsm25/k8Dpdq/jWqDfWqDfymNm5npM9sdO5Xc52kA2//HW//HW2kA25XY56LlBxl0wuk1G////+vz+YafhYafh3FtU6oxP9sdO42w420c7//HW//HW20c74ms36LlByW4zrTEqfrfnZ6riaa3kaa3k2lxW7JZR9sdO4mU33Eo///HW//HW3Eo+4WQ26LlBy3g0qzIsaa3kaa3kcbPncbPnlWB6n3VmpZBkmFVWlUZcqqq2qqq2lUZcmFRWnIhdjGNVfEljcbPncbPnebnpebnpTHCtKz+GKz+GKz+GKz+GKz+GKz+GKz+GKz+GKz+GKz+GTHCtebnpebnpgL/sgL/skKTH1oFU4rlU0WlAyUVC6t/O6t/OyUVC0Gk/1axIuWY6h5y/gL/sgL/siMXviMXviMXu1Yxr9sdO5no62T80//HW//HW2T805Xo56LlBvHVViMXuiMXviMXvkMrwkMrwkMrwqLPC9sZO6o092Dkv/u3S/u3S2Dkv6Yw86LhBoKy8kMrwkMrwkMrwl83xl83xl83xl83x1seE76VB2Dkv++DG+9/G2Dkv7qVAzsB9l83xl83xl83xl83xn9Hxn9HxpdTyud31r9Xn6cFd2T8w982298222T8w6cFcpM/ln9Hxn9Hxn9Hxn9HxwuL21uv59vv+/////P7/vdbX3GpE8rWf8rWf3GpEs9HWp9Xxp9Xxp9Xxp9Xxp9Xx/////////////////P7+t9zzi5+prtjyrtjyi5+prtjyrtjyrtjyrtjyrtjyrtjywOH00On21Or3zuf2vN/zttzykKGpttzyttzykKGpttzyttzyttzyttzyttzyttzyvuDyvuDyvuDyvuDyvuDyvuDymaivu9vsu9vsmamvvuDyv+Dyx+T0yub1xOPzvuDyxePzxePzxePzxePzxePzxePzyY1UyY1UyY1UyY1Uzef0+/3+////////////7Pb7zefzzefzzefzzefzzefzzefziloyiloyiloyiloyzefz1uv14PD34vH43e/30en01evz1evz1evz1evz1evz1evziloyiloyiloyiloy1evz1evz1evz1evz1evz1evz3O703O703O703O703O703O703O703O703O703O703O703O703O703O703O703O705PL05PL05PL05PL05PL05PL05PL05PL05PL05PL05PL05PL05PL05PL05PL05PL0');

  /* Le toucan de l'accueil, dessiné avec des formes à la taille demandée. Renvoie
     les pixels obtenus : quatre octets chacun, rouge, vert, bleu et opacité. */
  function peindreToucan(cote) {
    const c = Object.assign(document.createElement('canvas'), { width: cote, height: cote });
    const g = c.getContext('2d', { willReadFrequently: true });
    const N = 48; // les formes sont décrites sur une grille de 48
    g.scale(cote / N, cote / N);
    const ellipse = (couleur, x, y, rx, ry, angle = 0) => {
      g.fillStyle = couleur;
      g.beginPath();
      g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
      g.fill();
    };
    const fond = g.createLinearGradient(0, 0, 0, N);
    fond.addColorStop(0, '#1fa39a');
    fond.addColorStop(1, '#0b5a63');
    g.fillStyle = fond;
    g.fillRect(0, 0, N, N);
    // Feuillage
    ellipse('#167a5c', 42, 36, 5, 13, 0.9);
    ellipse('#2fb574', 39, 43, 4, 12, 1.25);
    ellipse('#167a5c', 4, 5, 4, 12, -0.8);
    ellipse('#2fb574', 1, 13, 3, 9, -0.4);
    ellipse('#56c98a', 44, 2, 3, 10, 0.9);
    // Queue, branche, corps
    ellipse('#150d20', 8, 41, 3.4, 9, 0.35);
    g.fillStyle = '#7a4526';
    g.fillRect(0, 41, N, 3.6);
    g.fillStyle = '#a5663b';
    g.fillRect(0, 41, N, 1.2);
    ellipse('#21152f', 16, 30, 9.5, 14, 0.25);
    ellipse('#372649', 11.5, 31, 4.2, 10, 0.25);
    ellipse('#21152f', 19, 15.5, 9.2, 8.8);
    // Gorge
    ellipse('#ffd84a', 22.5, 22, 6.3, 7.2, -0.2);
    ellipse('#fffaf0', 22, 20.6, 5.4, 6, -0.2);
    // Pattes
    g.fillStyle = '#5b8cff';
    g.fillRect(15, 40, 2, 3);
    g.fillRect(19, 40, 2, 3);
    // Bec
    const bec = g.createLinearGradient(0, 9, 0, 23);
    bec.addColorStop(0, '#ffc62e');
    bec.addColorStop(0.45, '#ff8a1f');
    bec.addColorStop(1, '#e8452c');
    g.beginPath();
    g.moveTo(26, 10);
    g.bezierCurveTo(34, 5.5, 45, 8, 46, 21.5);
    g.bezierCurveTo(41, 17.5, 34, 20.5, 26, 20.5);
    g.closePath();
    g.fillStyle = bec;
    g.fill();
    g.save();
    g.clip();
    ellipse('#150d20', 46, 19, 5, 6.5);
    g.fillStyle = '#150d20';
    g.fillRect(25.5, 8, 1.6, 14);
    g.restore();
    // Œil
    ellipse('#ff9a2e', 20.5, 13.5, 4, 3.8);
    ellipse('#3f8cff', 20.5, 13.5, 2.7, 2.6);
    ellipse('#0c0714', 20.5, 13.5, 1.6, 1.6);
    g.fillStyle = '#fff';
    g.fillRect(21, 12, 1, 1);
    return g.getImageData(0, 0, cote, cote).data; // 4 octets par pixel : R, V, B, opacité
  }

  return { TOUCAN, PAYSAGE, BALLON, peindreToucan };
})();

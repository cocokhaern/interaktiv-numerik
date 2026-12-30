/* La table des fuseaux horaires, pour le chapitre du temps.

   Elle vient de la « tz database », qui est dans le domaine public : https://github.com/eggert/tz.
   C'est l'état du 27 décembre 2026 (commit e499490), un peu après la version 2026f. Il contient déjà
   le changement du Groenland prévu en 2027, et les vraies dates de l'ouest du Canada, que la 2026f
   décalait exprès pour ménager d'autres logiciels. On en garde toutes les lignes « Zone » des lieux nommés dans son
   fichier zone.tab, soit 312 zones et 1 937 lignes. Les règles d'heure d'été, plus longues, n'y sont pas.

   « @ » annonce une zone. Chaque ligne suivante porte jusqu'à sept champs, séparés par « | » :
     décalage | règle d'heure d'été | nom | jusqu'au
   sont les colonnes d'origine, sans retouche, puis viennent trois nombres calculés d'avance avec les
   règles d'heure d'été, pour ne pas avoir à les recopier ni à les appliquer ici :
     l'instant où la ligne s'arrête, en secondes depuis 1970, écrit en base 36, plus courte ;
     l'heure d'été encore en vigueur juste avant cet instant, en secondes ;
     celle de la ligne suivante, juste après.
   La dernière ligne d'une zone n'a pas de fin : elle vaut toujours. */
const Fuseaux = (() => {
  const TABLE = `@Africa/Abidjan
-0:16:08|-|LMT|1912 Jan 1|-u9rgl4
0:00|-|GMT
@Africa/Algiers
0:12:12|-|LMT|1891 Mar 16|-154gb8c
0:09:21|-|PMT|1911 Mar 11|-uozn3l
0:00|Algeria|WE%sT|1940 Feb 25 2:00|-fkul40
1:00|Algeria|CE%sT|1946 Oct 7|-c4kqs0
0:00|-|WET|1956 Jan 29|-79mio0
1:00|-|CET|1963 Apr 14|-3i8is0
0:00|Algeria|WE%sT|1977 Oct 21|42lp80|3600
1:00|Algeria|CE%sT|1979 Oct 26|54et80
0:00|Algeria|WE%sT|1981 May|5wuyo0
1:00|-|CET
@Africa/Bissau
-1:02:20|-|LMT|1912 Jan 1 1:00u|-u9rek0
-1:00|-|%z|1975|2lxk40
0:00|-|GMT
@Africa/Cairo
2:05:09|-|LMT|1900 Oct|-1054wgl
2:00|Egypt|EE%sT
@Africa/Casablanca
-0:30:20|-|LMT|1913 Oct 26|-tblt9g
0:00|Morocco|%z|1984 Mar 16|7eveo0
1:00|-|%z|1986|8cm580
0:00|Morocco|%z|2018 Oct 28 3:00|phadk0|3600
1:00|Morocco|%z|2026 Sep 20 2:00|tln1g0
0:00|-|%z
@Africa/Ceuta
-0:21:16|-|LMT|1901 Jan 1 0:00u|-100edc0
0:00|-|WET|1918 May 6 23:00|-qyiys0||3600
0:00|1:00|WEST|1918 Oct 7 23:00|-qqluw0|3600
0:00|-|WET|1924|-o0atc0
0:00|Spain|WE%sT|1929|-lebhc0
0:00|-|WET|1967|-1kdmo0
0:00|SpainAfrica|WE%sT|1984 Mar 16|7eveo0
1:00|-|CET|1986|8cm580
1:00|EU|CE%sT
@Africa/El_Aaiun
-0:52:48|-|LMT|1934 Jan|-isdxk0
-1:00|-|%z|1976 Apr 14|3a22s0
0:00|Morocco|%z|2018 Oct 28 3:00|phadk0|3600
1:00|Morocco|%z|2026 Sep 20 2:00|tln1g0
0:00|-|%z
@Africa/Johannesburg
1:52:00|-|LMT|1892 Feb 8|-14nj6io
1:30|-|SAST|1903 Mar|-yvtdi0
2:00|SA|SAST
@Africa/Juba
2:06:28|-|LMT|1931|-kcrsis
2:00|Sudan|CA%sT|2000 Jan 15 12:00|fodfs0
3:00|-|EAT|2021 Feb 1 00:00|qnth00
2:00|-|CAT
@Africa/Khartoum
2:10:08|-|LMT|1931|-kcrsow
2:00|Sudan|CA%sT|2000 Jan 15 12:00|fodfs0
3:00|-|EAT|2017 Nov 1|oyph00
2:00|-|CAT
@Africa/Lagos
0:13:35|-|LMT|1905 Jul 1|-xnxnan
0:00|-|GMT|1908 Jul 1|-w3k000
0:13:35|-|LMT|1914 Jan 1|-t85smn
0:30|-|%z|1919 Sep 1|-q9qc20
1:00|-|WAT
@Africa/Maputo
2:10:18|-|LMT|1909|-vu3fd6
2:00|-|CAT
@Africa/Monrovia
-0:43:08|-|LMT|1882|-19xcbc4
-0:43:08|-|MMT|1919 Mar|-qj6zc4
-0:44:30|-|MMT|1972 Jan 7|11v0q6
0:00|-|GMT
@Africa/Nairobi
2:27:16|-|LMT|1908 May|-w6p5hg
2:30|-|%z|1928 Jun 30 24:00|-lnsey0
3:00|-|EAT|1930 Jan 4 24:00|-kvcdo0
2:30|-|%z|1936 Dec 31 24:00|-h80ka0
2:45|-|%z|1942 Jul 31 24:00|-eb6ib0
3:00|-|EAT
@Africa/Ndjamena
1:00:12|-|LMT|1912 Jan 1|-u9rk4c
1:00|-|WAT|1979 Oct 14|53sl80||3600
1:00|1:00|WAST|1980 Mar 8|5bavs0|3600
1:00|-|WAT
@Africa/Sao_Tome
0:26:56|-|LMT|1884|-18vsjww
-0:36:45|-|LMT|1912 Jan 1 00:00u|-u9rhc0
0:00|-|GMT|2018 Jan 1 01:00|p1uqs0
1:00|-|WAT|2019 Jan 1 02:00|pkmo40
0:00|-|GMT
@Africa/Tripoli
0:52:44|-|LMT|1920|-q3gfrw
1:00|Libya|CE%sT|1959|-5qotg0
2:00|-|EET|1982|69gig0
1:00|Libya|CE%sT|1990 May 4|am3h80
2:00|-|EET|1996 Sep 30|dyil40
1:00|Libya|CE%sT|1997 Oct 4|ehhx40|3600
2:00|-|EET|2012 Nov 10 2:00|md8w00
1:00|Libya|CE%sT|2013 Oct 25 2:00|mv76o0|3600
2:00|-|EET
@Africa/Tunis
0:40:44|-|LMT|1881 May 12|-1a9dr7w
0:09:21|-|PMT|1911 Mar 11|-uozn3l
1:00|Tunisia|CE%sT
@Africa/Windhoek
1:08:24|-|LMT|1892 Feb 8|-14nj4i0
1:30|-|%z|1903 Mar|-yvtdi0
2:00|-|SAST|1942 Sep 20 2:00|-e8lpc0||3600
2:00|1:00|SAST|1943 Mar 21 2:00|-dz8qs0|3600
2:00|-|SAST|1990 Mar 21|ajtx40
2:00|Namibia|%s
@America/Adak
12:13:22|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-11:46:38|-|LMT|1900 Aug 20 12:00|-1078oma
-11:00|-|NST|1942|-em21g0
-11:00|US|N%sT|1946|-ciwhg0
-11:00|-|NST|1967 Apr|-1fq440
-11:00|-|BST|1969|-ir2s0
-11:00|US|B%sT|1983 Oct 30 2:00|77ss00|3600
-10:00|US|AH%sT|1983 Nov 30|79e140
-10:00|US|H%sT
@America/Anchorage
14:00:24|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-9:59:36|-|LMT|1900 Aug 20 12:00|-1078tko
-10:00|-|AST|1942|-em2480
-10:00|US|A%sT|1967 Apr|-1fq6w0
-10:00|-|AHST|1969|-ir5k0
-10:00|US|AH%sT|1983 Oct 30 2:00|77sp80|3600
-9:00|US|Y%sT|1983 Nov 30|79dyc0
-9:00|US|AK%sT
@America/Araguaina
-3:12:48|-|LMT|1914|-t85j2o
-3:00|Brazil|%z|1990 Sep 17|at3n00
-3:00|-|%z|1995 Sep 14|devkc0
-3:00|Brazil|%z|2003 Sep 24|hlp700
-3:00|-|%z|2012 Oct 21|mc8300||3600
-3:00|Brazil|%z|2013 Sep|msff00
-3:00|-|%z
@America/Argentina/Buenos_Aires
-3:53:48|-|LMT|1894 Oct 31|-138aaic
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|Arg|%z
@America/Argentina/Catamarca
-4:23:08|-|LMT|1894 Oct 31|-138a95g
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1991 Mar 3|b1otk0|3600
-4:00|-|%z|1991 Oct 20|bdkr40||3600
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 Jun 1|hym0c0
-4:00|-|%z|2004 Jun 20|hzl9s0
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/Cordoba
-4:16:48|-|LMT|1894 Oct 31|-138a9g0
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1991 Mar 3|b1otk0|3600
-4:00|-|%z|1991 Oct 20|bdkr40||3600
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|Arg|%z
@America/Argentina/Jujuy
-4:21:12|-|LMT|1894 Oct 31|-138a98o
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1990 Mar 4|aiyqw0|3600
-4:00|-|%z|1990 Oct 28|av7n40||3600
-4:00|1:00|%z|1991 Mar 17|b2eto0|3600
-4:00|-|%z|1991 Oct 6|bcuts0||3600
-3:00|1:00|%z|1992|bhbs80|3600|3600
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/La_Rioja
-4:27:24|-|LMT|1894 Oct 31|-138a8yc
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1991 Mar 1|b1l480|3600
-4:00|-|%z|1991 May 7|b51cg0
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 Jun 1|hym0c0
-4:00|-|%z|2004 Jun 20|hzl9s0
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/Mendoza
-4:35:16|-|LMT|1894 Oct 31|-138a8l8
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1990 Mar 4|aiyqw0|3600
-4:00|-|%z|1990 Oct 15|aujkg0||3600
-4:00|1:00|%z|1991 Mar 1|b1l700|3600
-4:00|-|%z|1991 Oct 15|bdbhs0||3600
-4:00|1:00|%z|1992 Mar 1|bkez00|3600
-4:00|-|%z|1992 Oct 18|bwats0||3600
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 May 23|hy5cc0
-4:00|-|%z|2004 Sep 26|i4mr40
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/Rio_Gallegos
-4:36:52|-|LMT|1894 Oct 31|-138a8ik
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 Jun 1|hym0c0
-4:00|-|%z|2004 Jun 20|hzl9s0
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/Salta
-4:21:40|-|LMT|1894 Oct 31|-138a97w
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1991 Mar 3|b1otk0|3600
-4:00|-|%z|1991 Oct 20|bdkr40||3600
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/San_Juan
-4:34:04|-|LMT|1894 Oct 31|-138a8n8
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1991 Mar 1|b1l480|3600
-4:00|-|%z|1991 May 7|b51cg0
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 May 31|hyk5o0
-4:00|-|%z|2004 Jul 25|i1e340
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Argentina/San_Luis
-4:25:24|-|LMT|1894 Oct 31|-138a91o
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1990|afrxk0|3600|3600
-3:00|1:00|%z|1990 Mar 14|ajh9k0|3600
-4:00|-|%z|1990 Oct 15|aujkg0||3600
-4:00|1:00|%z|1991 Mar 1|b1l700|3600
-4:00|-|%z|1991 Jun 1|b6bn40
-3:00|-|%z|1999 Oct 3|fj0b00||3600
-4:00|1:00|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 May 31|hyk5o0
-4:00|-|%z|2004 Jul 25|i1e340
-3:00|Arg|%z|2008 Jan 21|juz1k0|3600|3600
-4:00|SanLuis|%z|2009 Oct 11|krc0g0
-3:00|-|%z
@America/Argentina/Tucuman
-4:20:52|-|LMT|1894 Oct 31|-138a998
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1991 Mar 3|b1otk0|3600
-4:00|-|%z|1991 Oct 20|bdkr40||3600
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 Jun 1|hym0c0
-4:00|-|%z|2004 Jun 13|hz8b40
-3:00|Arg|%z
@America/Argentina/Ushuaia
-4:33:12|-|LMT|1894 Oct 31|-138a8oo
-4:16:48|-|CMT|1920 May|-px7ys0
-4:00|-|%z|1930 Dec|-kecq80||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1999 Oct 3|fj0b00||3600
-4:00|Arg|%z|2000 Mar 3|fqtsc0|3600
-3:00|-|%z|2004 May 30|hyib00
-4:00|-|%z|2004 Jun 20|hzl9s0
-3:00|Arg|%z|2008 Oct 18|k8wz00
-3:00|-|%z
@America/Asuncion
-3:50:40|-|LMT|1890|-15r0ynk
-3:50:40|-|AMT|1931 Oct 10|-jy93zk
-4:00|-|%z|1972 Oct|1fnkg0
-3:00|-|%z|1974 Apr|27sgc0
-4:00|Para|%z|2024 Oct 15|sldn00|3600
-3:00|-|%z
@America/Bahia
-2:34:04|-|LMT|1914|-t85kv8
-3:00|Brazil|%z|2003 Sep 24|hlp700
-3:00|-|%z|2011 Oct 16|lt51o0||3600
-3:00|Brazil|%z|2012 Oct 21|mc8300
-3:00|-|%z
@America/Bahia_Banderas
-7:01:00|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1942 Apr 24|-eg9600
-7:00|-|MST|1970|jg0
-7:00|Mexico|M%sT|2010 Apr 4 2:00|l0ch00||3600
-6:00|Mexico|C%sT
@America/Barbados
-3:58:29|-|LMT|1911 Aug 28|-ug8iaj
-4:00|Barb|A%sT|1944|-dkiq80
-4:00|Barb|AST/-0330|1945|-d1oy80
-4:00|Barb|A%sT
@America/Belem
-3:13:56|-|LMT|1914|-t85j0s
-3:00|Brazil|%z|1988 Sep 12|9raj00
-3:00|-|%z
@America/Belize
-5:52:48|-|LMT|1912 Apr 1|-u52ic0
-6:00|Belize|%s
@America/Boa_Vista
-4:02:40|-|LMT|1914|-t85grk
-4:00|Brazil|%z|1988 Sep 12|9rals0
-4:00|-|%z|1999 Sep 30|fiuts0
-4:00|Brazil|%z|2000 Oct 15|g2gb00|3600
-4:00|-|%z
@America/Bogota
-4:56:16|-|LMT|1884 Mar 13|-18s2sy8
-4:56:16|-|BMT|1914 Nov 23|-srdoy8
-5:00|CO|%z
@America/Boise
-7:44:49|-|LMT|1883 Nov 18 20:00u|-18y0gg0
-8:00|US|P%sT|1923 May 13 2:00|-oc9iw0
-7:00|US|M%sT|1974|2363g0
-7:00|-|MST|1974 Feb 3 2:00|24vd00||3600
-7:00|US|M%sT
@America/Cambridge_Bay
0|-|-00|1920|-q3gdc0
-7:00|NT_YK|M%sT|1999 Oct 31 2:00|fkgjk0|3600
-6:00|Canada|C%sT|2000 Oct 29 2:00|g36jg0|3600
-5:00|-|EST|2000 Nov 5 0:00|g3jck0
-6:00|-|CST|2001 Apr 1 3:00|gb3vo0||3600
-7:00|Canada|M%sT
@America/Campo_Grande
-3:38:28|-|LMT|1914|-t85hvw
-4:00|Brazil|%z
@America/Cancun
-5:47:04|-|LMT|1922 Jan 1 6:00u|-p1u7c0
-6:00|-|CST|1981 Dec 26 2:00|696680
-5:00|-|EST|1983 Jan 4 0:00|6sej80
-6:00|Mexico|C%sT|1997 Oct 26 2:00|eincs0|3600
-5:00|Mexico|E%sT|1998 Aug 2 2:00|ex1so0|3600|3600
-6:00|Mexico|C%sT|2015 Feb 1 2:00|nj3280
-5:00|-|EST
@America/Caracas
-4:27:44|-|LMT|1890|-15r0wxs
-4:27:40|-|CMT|1912 Feb 12|-u7lcxw
-4:30|-|%z|1965 Jan 1 0:00|-2lx4u0
-4:00|-|%z|2007 Dec 9 3:00|jsrss0
-4:30|-|%z|2016 May 1 2:30|o6hks0
-4:00|-|%z
@America/Cayenne
-3:29:20|-|LMT|1911 Jul 1|-uj7yb4
-4:00|-|%z|1967 Oct|-16brk0
-3:00|-|%z
@America/Chicago
-5:50:36|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1920|-q3fwo0
-6:00|Chicago|C%sT|1936 Mar 1 2:00|-hnqf40
-5:00|-|EST|1936 Nov 15 2:00|-haev80
-6:00|Chicago|C%sT|1942|-em2fc0
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Chicago|C%sT|1967|-1kd600
-6:00|US|C%sT
@America/Chihuahua
-7:04:20|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1996|dkhnc0
-6:00|Mexico|C%sT|1998|em3co0
-6:00|-|CST|1998 Apr Sun>=1 3:00|eqxno0||3600
-7:00|Mexico|M%sT|2022 Oct 30 2:00|rkk3k0|3600
-6:00|-|CST
@America/Ciudad_Juarez
-7:05:56|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1996|dkhnc0
-6:00|Mexico|C%sT|1998|em3co0
-6:00|-|CST|1998 Apr Sun>=1 3:00|eqxno0||3600
-7:00|Mexico|M%sT|2010|kvk3g0
-7:00|US|M%sT|2022 Oct 30 2:00|rkk3k0|3600
-6:00|-|CST|2022 Nov 30 0:00|rm5co0
-7:00|US|M%sT
@America/Costa_Rica
-5:36:13|-|LMT|1890|-15r0trn
-5:36:13|-|SJMT|1921 Jan 15|-pjw8fn
-6:00|CR|C%sT
@America/Coyhaique
-4:48:16|-|LMT|1890|-15r0vzk
-4:42:45|-|SMT|1910 Jan 10|-vauawr
-5:00|-|%z|1916 Jul 1|-rx8i40
-4:42:45|-|SMT|1918 Sep 10|-qs16wr
-4:00|-|%z|1919 Jul 1|-qcwsw0
-4:42:45|-|SMT|1927 Sep 1|-m3etkr||3600
-5:00|Chile|%z|1932 Sep 1|-jhfgs0
-4:00|-|%z|1942 Jun 1|-eeay80
-5:00|-|%z|1942 Aug 1|-eb5ws0
-4:00|-|%z|1946 Aug 28 24:00|-c6kkw0||3600
-5:00|1:00|%z|1947 Mar 31 24:00|-bvifk0|3600
-5:00|-|%z|1947 May 21 23:00|-bsvzk0
-4:00|Chile|%z|2025 Mar 20|stej00|3600
-3:00|-|%z
@America/Cuiaba
-3:44:20|-|LMT|1914|-t85hm4
-4:00|Brazil|%z|2003 Sep 24|hlp9s0
-4:00|-|%z|2004 Oct 1|i4w0g0
-4:00|Brazil|%z
@America/Danmarkshavn
-1:14:40|-|LMT|1916 Jul 28|-rvusjk
-3:00|-|%z|1980 Apr 6 2:00|5ct4k0||3600
-3:00|EU|%z|1996|dkhf00
0:00|-|GMT
@America/Dawson
-9:17:40|-|LMT|1900 Aug 20|-1079suk
-9:00|NT_YK|Y%sT|1965|-2lwsc0
-9:00|Yukon|Y%sT|1973 Oct 28 0:00|1ztvo0
-8:00|-|PST|1980|57vkw0
-8:00|Canada|P%sT|2020 Nov 1|qj3vg0|3600
-7:00|-|MST
@America/Dawson_Creek
-8:00:56|-|LMT|1884|-18vrweg
-8:00|Canada|P%sT|1947|-c04sg0
-8:00|Vanc|P%sT|1972 Aug 30 2:00|1e0p00|3600
-7:00|-|MST
@America/Denver
-6:59:56|-|LMT|1883 Nov 18 19:00u|-18y0j80
-7:00|US|M%sT|1920|-q3ftw0
-7:00|Denver|M%sT|1942|-em2ck0
-7:00|US|M%sT|1946|-ciwsk0
-7:00|Denver|M%sT|1967|-1kd380
-7:00|US|M%sT
@America/Detroit
-5:32:11|-|LMT|1905|-xx8dyd
-6:00|-|CST|1915 May 15 2:00|-sih340
-5:00|-|EST|1942|-em2i40
-5:00|US|E%sT|1946|-ciwy40
-5:00|Detroit|E%sT|1967 Jun 14 0:01|-1bxjec||3600
-5:00|US|E%sT|1969|-irjg0
-5:00|-|EST|1973|1ke0k0
-5:00|US|E%sT|1975|2lxv80
-5:00|-|EST|1975 Apr 27 2:00|2rwu40||3600
-5:00|US|E%sT
@America/Edmonton
-7:33:52|-|LMT|1906 Sep|-x1yazk
-7:00|Edm|M%sT|1987|8veos0
-7:00|Canada|M%sT|2026 Jun 18|tgtco0|3600
-6:00|-|CST
@America/Eirunepe
-4:39:28|-|LMT|1914|-t85f28
-5:00|Brazil|%z|1988 Sep 12|9raok0
-5:00|-|%z|1993 Sep 28|ce1sk0
-5:00|Brazil|%z|1994 Sep 22|cwilw0
-5:00|-|%z|2008 Jun 24 0:00|k2yb80
-4:00|-|%z|2013 Nov 10|mw14g0
-5:00|-|%z
@America/El_Salvador
-5:56:48|-|LMT|1921|-pkm4tc
-6:00|Salv|C%sT
@America/Fort_Nelson
-8:10:47|-|LMT|1884|-18vrvy1
-8:00|Vanc|P%sT|1946|-ciwps0
-8:00|-|PST|1947|-c04sg0
-8:00|Vanc|P%sT|1987|8verk0
-8:00|Canada|P%sT|2015 Mar 8 2:00|nkw140
-7:00|-|MST
@America/Fortaleza
-2:34:00|-|LMT|1914|-t85kvc
-3:00|Brazil|%z|1990 Sep 17|at3n00
-3:00|-|%z|1999 Sep 30|fiur00
-3:00|Brazil|%z|2000 Oct 22|g2t6w0|3600
-3:00|-|%z|2001 Sep 13|gjkz00
-3:00|Brazil|%z|2002 Oct 1|h3a8c0
-3:00|-|%z
@America/Glace_Bay
-3:59:48|-|LMT|1902 Jun 15|-z94kwc
-4:00|Canada|A%sT|1953|-8vdu80
-4:00|Halifax|A%sT|1954|-8clww0
-4:00|-|AST|1972|11k5s0
-4:00|Halifax|A%sT|1974|235v40
-4:00|Canada|A%sT
@America/Goose_Bay
-4:01:40|-|LMT|1884|-18vs7h8
-3:30:52|-|NST|1918|-r4zy8k
-3:30:52|Canada|N%sT|1919|-qm80wk
-3:30:52|-|NST|1935 Mar 30|-i52u8k
-3:30|-|NST|1936|-hqtvm0
-3:30|StJohns|N%sT|1942 May 11|-efdvm0||3600
-3:30|Canada|N%sT|1946|-cix2a0
-3:30|StJohns|N%sT|1966 Mar 15 2:00|-1zdy20
-4:00|StJohns|A%sT|2011 Nov|ltyoc0|3600|3600
-4:00|Canada|A%sT
@America/Grand_Turk
-4:44:32|-|LMT|1890|-15r0w5s
-5:07:10|-|KMT|1912 Feb|-u85og2
-5:00|-|EST|1979|4p3f80
-5:00|US|E%sT|2015 Mar 8 2:00|nkvss0
-4:00|-|AST|2018 Mar 11 3:00|p5ezg0||3600
-5:00|US|E%sT
@America/Guatemala
-6:02:04|-|LMT|1918 Oct 5|-qqqskk
-6:00|Guat|C%sT
@America/Guayaquil
-5:19:20|-|LMT|1890|-15r0ujs
-5:14:00|-|QMT|1931|-kcr84o
-5:00|Ecuador|%z
@America/Guyana
-3:52:39|-|LMT|1911 Aug 1|-uhmik9
-4:00|-|%z|1915 Mar 1|-smca80
-3:45|-|%z|1975 Aug 1|2wud30
-3:00|-|%z|1992 Mar 29 1:00|bluwg0
-4:00|-|%z
@America/Halifax
-4:14:24|-|LMT|1902 Jun 15|-z94k80
-4:00|Halifax|A%sT|1918|-r4zww0
-4:00|Canada|A%sT|1919|-qm7zk0
-4:00|Halifax|A%sT|1942 Feb 9 2:00s|-ek27c0||3600
-4:00|Canada|A%sT|1946|-cix0w0
-4:00|Halifax|A%sT|1974|235v40
-4:00|Canada|A%sT
@America/Havana
-5:29:28|-|LMT|1890|-15r0u2w
-5:29:36|-|HMT|1925 Jul 19 12:00|-n7762o
-5:00|Cuba|C%sT
@America/Hermosillo
-7:23:52|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1942 Apr 24|-eg9600
-7:00|-|MST|1996|dkhq40
-7:00|Mexico|M%sT|1999|f4vcs0
-7:00|-|MST
@America/Indiana/Indianapolis
-5:44:38|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1920|-q3fwo0
-6:00|Indianapolis|C%sT|1942|-em2fc0
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Indianapolis|C%sT|1955 Apr 24 2:00|-7o0f40
-5:00|-|EST|1957 Sep 29 2:00|-6ea780
-6:00|-|CST|1958 Apr 27 2:00|-63h8g0
-5:00|-|EST|1969|-irjg0
-5:00|US|E%sT|1971|isb80
-5:00|-|EST|2006|isedw0
-5:00|US|E%sT
@America/Indiana/Knox
-5:46:30|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1947|-c04y00
-6:00|Starke|C%sT|1962 Apr 29 2:00|-407z40
-5:00|-|EST|1963 Oct 27 2:00|-384xw0
-6:00|US|C%sT|1991 Oct 27 2:00|bdxy40|3600
-5:00|-|EST|2006 Apr 2 2:00|ix3240||3600
-6:00|US|C%sT
@America/Indiana/Marengo
-5:45:23|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1951|-9wze00
-6:00|Marengo|C%sT|1961 Apr 30 2:00|-4iy1s0
-5:00|-|EST|1969|-irjg0
-5:00|US|E%sT|1974 Jan 6 2:00|23fcs0||3600
-6:00|1:00|CDT|1974 Oct 27 2:00|2ijss0|3600
-5:00|US|E%sT|1976|34psk0
-5:00|-|EST|2006|isedw0
-5:00|US|E%sT
@America/Indiana/Petersburg
-5:49:07|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1955|-7ttu00
-6:00|Pike|C%sT|1965 Apr 25 2:00|-2g1r40
-5:00|-|EST|1966 Oct 30 2:00|-1nlr80
-6:00|US|C%sT|1977 Oct 30 2:00|432zg0|3600
-5:00|-|EST|2006 Apr 2 2:00|ix3240||3600
-6:00|US|C%sT|2007 Nov 4 2:00|jqyzg0|3600
-5:00|US|E%sT
@America/Indiana/Tell_City
-5:47:03|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Perry|C%sT|1964 Apr 26 2:00|-2yrts0
-5:00|-|EST|1967 Oct 29 2:00|-14vok0
-6:00|US|C%sT|1969 Apr 27 2:00|-cshs0||3600
-5:00|US|E%sT|1971|isb80
-5:00|-|EST|2006 Apr 2 2:00|ix3240||3600
-6:00|US|C%sT
@America/Indiana/Vevay
-5:40:16|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1954 Apr 25 2:00|-86qhs0
-5:00|-|EST|1969|-irjg0
-5:00|US|E%sT|1973|1ke0k0
-5:00|-|EST|2006|isedw0
-5:00|US|E%sT
@America/Indiana/Vincennes
-5:50:07|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Vincennes|C%sT|1964 Apr 26 2:00|-2yrts0
-5:00|-|EST|1969|-irjg0
-5:00|US|E%sT|1971|isb80
-5:00|-|EST|2006 Apr 2 2:00|ix3240||3600
-6:00|US|C%sT|2007 Nov 4 2:00|jqyzg0|3600
-5:00|US|E%sT
@America/Indiana/Winamac
-5:46:25|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Pulaski|C%sT|1961 Apr 30 2:00|-4iy1s0
-5:00|-|EST|1969|-irjg0
-5:00|US|E%sT|1971|isb80
-5:00|-|EST|2006 Apr 2 2:00|ix3240||3600
-6:00|US|C%sT|2007 Mar 11 2:00|jeqbk0||3600
-5:00|US|E%sT
@America/Inuvik
0|-|-00|1953|-8ve5c0
-8:00|NT_YK|P%sT|1979 Apr lastSun 2:00|4v6bs0||3600
-7:00|NT_YK|M%sT|1980|57vi40
-7:00|Canada|M%sT|2026 Aug 21|tk3vc0|3600
-6:00|-|CST
@America/Iqaluit
0|-|-00|1942 Aug|-eb6ao0||3600
-5:00|NT_YK|E%sT|1999 Oct 31 2:00|fkge00|3600
-6:00|Canada|C%sT|2000 Oct 29 2:00|g36jg0|3600
-5:00|Canada|E%sT
@America/Jamaica
-5:07:10|-|LMT|1890|-15r0v42
-5:07:10|-|KMT|1912 Feb|-u85og2
-5:00|-|EST|1974|235xw0
-5:00|US|E%sT|1984|7b0wk0
-5:00|-|EST
@America/Juneau
15:02:19|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-8:57:41|-|LMT|1900 Aug 20 12:00|-1078wfv
-8:00|-|PST|1942|-em29s0
-8:00|US|P%sT|1946|-ciwps0
-8:00|-|PST|1969|-irb40
-8:00|US|P%sT|1980 Apr 27 2:00|5dweg0||3600
-9:00|US|Y%sT|1980 Oct 26 2:00|5n9fs0|3600
-8:00|US|P%sT|1983 Oct 30 2:00|77sjo0|3600
-9:00|US|Y%sT|1983 Nov 30|79dyc0
-9:00|US|AK%sT
@America/Kentucky/Louisville
-5:43:02|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1921|-pkm4o0
-6:00|Louisville|C%sT|1942|-em2fc0
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Louisville|C%sT|1961 Jul 23 2:00|-4emkk0|3600
-5:00|-|EST|1968|-11lbg0
-5:00|US|E%sT|1974 Jan 6 2:00|23fcs0||3600
-6:00|1:00|CDT|1974 Oct 27 2:00|2ijss0|3600
-5:00|US|E%sT
@America/Kentucky/Monticello
-5:39:24|-|LMT|1883 Nov 18 18:00u|-18y0m00
-6:00|US|C%sT|1946|-ciwvc0
-6:00|-|CST|1968|-11l8o0
-6:00|US|C%sT|2000 Oct 29 2:00|g36jg0|3600
-5:00|US|E%sT
@America/La_Paz
-4:32:36|-|LMT|1890|-15r0wpo
-4:32:36|-|CMT|1931 Oct 15|-jxzspo||3600
-4:32:36|1:00|BST|1932 Mar 21|-jpva5o|3600
-4:00|-|%z
@America/Lima
-5:08:12|-|LMT|1890|-15r0v2c
-5:08:36|-|LMT|1908 Jul 28|-w25lpo
-5:00|Peru|%z
@America/Los_Angeles
-7:52:58|-|LMT|1883 Nov 18 20:00u|-18y0gg0
-8:00|US|P%sT|1946|-ciwps0
-8:00|CA|P%sT|1967|-1kd0g0
-8:00|US|P%sT
@America/Maceio
-2:22:52|-|LMT|1914|-t85ldw
-3:00|Brazil|%z|1990 Sep 17|at3n00
-3:00|-|%z|1995 Oct 13|dgd9o0
-3:00|Brazil|%z|1996 Sep 4|dx6to0
-3:00|-|%z|1999 Sep 30|fiur00
-3:00|Brazil|%z|2000 Oct 22|g2t6w0|3600
-3:00|-|%z|2001 Sep 13|gjkz00
-3:00|Brazil|%z|2002 Oct 1|h3a8c0
-3:00|-|%z
@America/Managua
-5:45:08|-|LMT|1890|-15r0tcs
-5:45:12|-|MMT|1934 Jun 23|-ijh6oo
-6:00|-|CST|1973 May|1qkbc0
-5:00|-|EST|1975 Feb 16|2ob1w0
-6:00|Nic|C%sT|1992 Jan 1 4:00|bhceg0
-5:00|-|EST|1992 Sep 24|bv2gk0
-6:00|-|CST|1993|c05vc0
-5:00|-|EST|1997|e3bck0
-6:00|Nic|C%sT
@America/Manaus
-4:00:04|-|LMT|1914|-t85gvw
-4:00|Brazil|%z|1988 Sep 12|9rals0
-4:00|-|%z|1993 Sep 28|ce1ps0
-4:00|Brazil|%z|1994 Sep 22|cwij40
-4:00|-|%z
@America/Martinique
-4:04:20|-|LMT|1890|-15r0y0s
-4:04:20|-|FFMT|1911 May 1|-umcvcs
-4:00|-|AST|1980 Apr 6|5ct1s0||3600
-4:00|1:00|ADT|1980 Sep 28|5lt1o0|3600
-4:00|-|AST
@America/Matamoros
-6:30:00|-|LMT|1922 Jan 1 6:00u|-p1u7c0
-6:00|-|CST|1988|9e6jc0
-6:00|US|C%sT|1989|9x0bc0
-6:00|Mexico|C%sT|2010|kvk0o0
-6:00|US|C%sT
@America/Mazatlan
-7:05:40|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1942 Apr 24|-eg9600
-7:00|-|MST|1970|jg0
-7:00|Mexico|M%sT
@America/Menominee
-5:50:27|-|LMT|1885 Sep 18 12:00|-17zjvrx
-6:00|US|C%sT|1946|-ciwvc0
-6:00|Menominee|C%sT|1969 Apr 27 2:00|-cshs0
-5:00|-|EST|1973 Apr 29 2:00|1qgos0||3600
-6:00|US|C%sT
@America/Merida
-5:58:28|-|LMT|1922 Jan 1 6:00u|-p1u7c0
-6:00|-|CST|1981 Dec 26 2:00|696680
-5:00|-|EST|1982 Nov 2 2:00|6p60s0
-6:00|Mexico|C%sT
@America/Metlakatla
15:13:42|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-8:46:18|-|LMT|1900 Aug 20 12:00|-1078wyu
-8:00|-|PST|1942|-em29s0
-8:00|US|P%sT|1946|-ciwps0
-8:00|-|PST|1969|-irb40
-8:00|US|P%sT|1983 Oct 30 2:00|77sjo0|3600
-8:00|-|PST|2015 Nov 1 2:00|nx4rs0
-9:00|US|AK%sT|2018 Nov 4 2:00|phnyg0|3600
-8:00|-|PST|2019 Jan 20 2:00|plmjs0
-9:00|US|AK%sT
@America/Mexico_City
-6:36:36|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|Mexico|C%sT|2001 Sep 30 2:00|gkgrg0|3600
-6:00|-|CST|2002 Feb 20|grti00
-6:00|Mexico|C%sT
@America/Miquelon
-3:44:40|-|LMT|1911 Jun 15|-uk1k9k
-4:00|-|AST|1980 May|5e3cg0
-3:00|-|%z|1987|8vedo0
-3:00|Canada|%z
@America/Moncton
-4:19:08|-|LMT|1883 Dec 9|-18wys04
-5:00|-|EST|1902 Jun 15|-z94i40
-4:00|Canada|A%sT|1933|-jb5m80
-4:00|Moncton|A%sT|1942|-em2kw0
-4:00|Canada|A%sT|1946|-cix0w0
-4:00|Moncton|A%sT|1973|1kdxs0
-4:00|Canada|A%sT|1993|c05ps0
-4:00|Moncton|A%sT|2007|jb68g0
-4:00|Canada|A%sT
@America/Monterrey
-6:41:16|-|LMT|1922 Jan 1 6:00u|-p1u7c0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1988|9e6jc0
-6:00|US|C%sT|1989|9x0bc0
-6:00|Mexico|C%sT
@America/Montevideo
-3:44:51|-|LMT|1908 Jun 10|-w4mll9
-3:44:51|-|MMT|1920 May 1|-px8099
-4:00|-|%z|1923 Oct 1|-o50vk0||1800
-3:30|Uruguay|%z|1942 Dec 14|-e482c0|1800|1800
-3:00|Uruguay|%z|1960|-57wl00
-3:00|Uruguay|%z|1968|-11lh00
-3:00|Uruguay|%z|1970|8c0
-3:00|Uruguay|%z|1974|235sc0
-3:00|Uruguay|%z|1974 Mar 10|26nli0|5400|1800
-3:00|Uruguay|%z|1974 Dec 22|2lf700||3600
-3:00|Uruguay|%z
@America/New_York
-4:56:02|-|LMT|1883 Nov 18 17:00u|-18y0os0
-5:00|US|E%sT|1920|-q3fzg0
-5:00|NYC|E%sT|1942|-em2i40
-5:00|US|E%sT|1946|-ciwy40
-5:00|NYC|E%sT|1967|-1kd8s0
-5:00|US|E%sT
@America/Nome
12:58:22|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-11:01:38|-|LMT|1900 Aug 20 12:00|-1078qpa
-11:00|-|NST|1942|-em21g0
-11:00|US|N%sT|1946|-ciwhg0
-11:00|-|NST|1967 Apr|-1fq440
-11:00|-|BST|1969|-ir2s0
-11:00|US|B%sT|1983 Oct 30 2:00|77ss00|3600
-9:00|US|Y%sT|1983 Nov 30|79dyc0
-9:00|US|AK%sT
@America/Noronha
-2:09:40|-|LMT|1914|-t85lzw
-2:00|Brazil|%z|1990 Sep 17|at3k80
-2:00|-|%z|1999 Sep 30|fiuo80
-2:00|Brazil|%z|2000 Oct 15|g2g5g0|3600
-2:00|-|%z|2001 Sep 13|gjkw80
-2:00|Brazil|%z|2002 Oct 1|h3a5k0
-2:00|-|%z
@America/North_Dakota/Beulah
-6:47:07|-|LMT|1883 Nov 18 19:00u|-18y0j80
-7:00|US|M%sT|2010 Nov 7 2:00|lbi8w0|3600
-6:00|US|C%sT
@America/North_Dakota/Center
-6:45:12|-|LMT|1883 Nov 18 19:00u|-18y0j80
-7:00|US|M%sT|1992 Oct 25 2:00|bwo3k0|3600
-6:00|US|C%sT
@America/North_Dakota/New_Salem
-6:45:39|-|LMT|1883 Nov 18 19:00u|-18y0j80
-7:00|US|M%sT|2003 Oct 26 2:00|hncu80|3600
-6:00|US|C%sT
@America/Nuuk
-3:26:56|-|LMT|1916 Jul 28|-rvumf4
-3:00|-|%z|1980 Apr 6 2:00|5ct4k0||3600
-3:00|EU|%z|2023 Mar 26 1:00u|rs3s40
-2:00|-|%z|2023 Oct 29 1:00u|s39ms0
-2:00|EU|%z|2027 Oct 31 0:00|u6iw40|3600
-3:00|EU|%z
@America/Ojinaga
-6:57:40|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1927 Jun 10|-m7ock0
-6:00|-|CST|1930 Nov 15|-kf67c0
-7:00|Mexico|M%sT|1932 Apr 1|-jpan80
-6:00|-|CST|1996|dkhnc0
-6:00|Mexico|C%sT|1998|em3co0
-6:00|-|CST|1998 Apr Sun>=1 3:00|eqxno0||3600
-7:00|Mexico|M%sT|2010|kvk3g0
-7:00|US|M%sT|2022 Oct 30 2:00|rkk3k0|3600
-6:00|-|CST|2022 Nov 30 0:00|rm5co0
-6:00|US|C%sT
@America/Panama
-5:18:08|-|LMT|1890|-15r0uls
-5:19:36|-|CMT|1908 Apr 22|-w757vc
-5:00|-|EST
@America/Paramaribo
-3:40:40|-|LMT|1911|-usj4g8
-3:40:52|-|PMT|1935|-i9lsfw
-3:40:36|-|PMT|1945 Oct|-cnnf4c
-3:30|-|%z|1984 Oct|7p4720
-3:00|-|%z
@America/Phoenix
-7:28:18|-|LMT|1883 Nov 18 19:00u|-18y0j80
-7:00|US|M%sT|1944 Jan 1 0:01|-dkikmc|3600
-7:00|-|MST|1944 Apr 1 0:01|-dftz6c||3600
-7:00|US|M%sT|1944 Oct 1 0:01|-d6f5yc|3600
-7:00|-|MST|1967|-1kd380
-7:00|US|M%sT|1968 Mar 21|-xh0k0
-7:00|-|MST
@America/Port-au-Prince
-4:49:20|-|LMT|1890|-15r0vxs
-4:49|-|PPMT|1917 Jan 24 12:00|-rmk9ac
-5:00|Haiti|E%sT
@America/Porto_Velho
-4:15:36|-|LMT|1914|-t85g60
-4:00|Brazil|%z|1988 Sep 12|9rals0
-4:00|-|%z
@America/Puerto_Rico
-4:24:25|-|LMT|1899 Mar 28 12:00|-10xhp3b
-4:00|-|AST|1942 May 3|-efsnk0||3600
-4:00|US|A%sT|1946|-cix0w0
-4:00|-|AST
@America/Punta_Arenas
-4:43:40|-|LMT|1890|-15r0w78
-4:42:45|-|SMT|1910 Jan 10|-vauawr
-5:00|-|%z|1916 Jul 1|-rx8i40
-4:42:45|-|SMT|1918 Sep 10|-qs16wr
-4:00|-|%z|1919 Jul 1|-qcwsw0
-4:42:45|-|SMT|1927 Sep 1|-m3etkr||3600
-5:00|Chile|%z|1932 Sep 1|-jhfgs0
-4:00|-|%z|1942 Jun 1|-eeay80
-5:00|-|%z|1942 Aug 1|-eb5ws0
-4:00|-|%z|1946 Aug 28 24:00|-c6kkw0||3600
-5:00|1:00|%z|1947 Mar 31 24:00|-bvifk0|3600
-5:00|-|%z|1947 May 21 23:00|-bsvzk0
-4:00|Chile|%z|2016 Dec 4|ohn4c0|3600
-3:00|-|%z
@America/Rankin_Inlet
0|-|-00|1957|-6s8lc0
-6:00|NT_YK|C%sT|2000 Oct 29 2:00|g36jg0|3600
-5:00|-|EST|2001 Apr 1 3:00|gb3sw0||3600
-6:00|Canada|C%sT
@America/Recife
-2:19:36|-|LMT|1914|-t85ljc
-3:00|Brazil|%z|1990 Sep 17|at3n00
-3:00|-|%z|1999 Sep 30|fiur00
-3:00|Brazil|%z|2000 Oct 15|g2g880|3600
-3:00|-|%z|2001 Sep 13|gjkz00
-3:00|Brazil|%z|2002 Oct 1|h3a8c0
-3:00|-|%z
@America/Regina
-6:58:36|-|LMT|1905 Sep|-xkq9yc
-7:00|Regina|M%sT|1960 Apr lastSun 2:00|-5210c0
-6:00|-|CST
@America/Resolute
0|-|-00|1947 Aug 31|-bnp9c0
-6:00|NT_YK|C%sT|2000 Oct 29 2:00|g36jg0|3600
-5:00|-|EST|2001 Apr 1 3:00|gb3sw0||3600
-6:00|Canada|C%sT|2006 Oct 29 2:00|j7vy40|3600
-5:00|-|EST|2007 Mar 11 3:00|jeqbk0||3600
-6:00|Canada|C%sT
@America/Rio_Branco
-4:31:12|-|LMT|1914|-t85fg0
-5:00|Brazil|%z|1988 Sep 12|9raok0
-5:00|-|%z|2008 Jun 24 0:00|k2yb80
-4:00|-|%z|2013 Nov 10|mw14g0
-5:00|-|%z
@America/Santarem
-3:38:48|-|LMT|1914|-t85hvc
-4:00|Brazil|%z|1988 Sep 12|9rals0
-4:00|-|%z|2008 Jun 24 0:00|k2y8g0
-3:00|-|%z
@America/Santiago
-4:42:45|-|LMT|1890|-15r0w8r
-4:42:45|-|SMT|1910 Jan 10|-vauawr
-5:00|-|%z|1916 Jul 1|-rx8i40
-4:42:45|-|SMT|1918 Sep 10|-qs16wr
-4:00|-|%z|1919 Jul 1|-qcwsw0
-4:42:45|-|SMT|1927 Sep 1|-m3etkr||3600
-5:00|Chile|%z|1932 Sep 1|-jhfgs0
-4:00|-|%z|1942 Jun 1|-eeay80
-5:00|-|%z|1942 Aug 1|-eb5ws0
-4:00|-|%z|1946 Jul 14 24:00|-c8vww0||3600
-4:00|1:00|%z|1946 Aug 28 24:00|-c6kno0|3600|3600
-5:00|1:00|%z|1947 Mar 31 24:00|-bvifk0|3600
-5:00|-|%z|1947 May 21 23:00|-bsvzk0
-4:00|Chile|%z
@America/Santo_Domingo
-4:39:36|-|LMT|1890|-15r0we0
-4:40|-|SDMT|1933 Apr 1 12:00|-j6hz1c
-5:00|DR|%s|1974 Oct 27|2ijn80
-4:00|-|AST|2000 Oct 29 2:00|g36go0
-5:00|US|E%sT|2000 Dec 3 1:00|g4za00
-4:00|-|AST
@America/Sao_Paulo
-3:06:28|-|LMT|1914|-t85jd8
-3:00|Brazil|%z|1963 Oct 23 0:00|-38cno0||3600
-3:00|1:00|%z|1964|-34r3s0|3600|3600
-3:00|Brazil|%z
@America/Scoresbysund
-1:27:52|-|LMT|1916 Jul 28|-rvurxk
-2:00|-|%z|1980 Apr 6 2:00|5ct1s0||3600
-2:00|C-Eur|%z|1981 Mar 29|5v6080||3600
-1:00|EU|%z|2024 Mar 31|sb6tg0||3600
-2:00|EU|%z|2027 Oct 31 0:00|u6iw40|3600
-3:00|EU|%z
@America/Sitka
14:58:47|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-9:01:13|-|LMT|1900 Aug 20 12:00|-1078w9z
-8:00|-|PST|1942|-em29s0
-8:00|US|P%sT|1946|-ciwps0
-8:00|-|PST|1969|-irb40
-8:00|US|P%sT|1983 Oct 30 2:00|77sjo0|3600
-9:00|US|Y%sT|1983 Nov 30|79dyc0
-9:00|US|AK%sT
@America/St_Johns
-3:30:52|-|LMT|1884|-18vs8wk
-3:30:52|StJohns|N%sT|1918|-r4zy8k
-3:30:52|Canada|N%sT|1919|-qm80wk
-3:30:52|StJohns|N%sT|1935 Mar 30|-i52u8k
-3:30|StJohns|N%sT|1942 May 11|-efdvm0||3600
-3:30|Canada|N%sT|1946|-cix2a0
-3:30|StJohns|N%sT|2011 Nov|ltymy0|3600|3600
-3:30|Canada|N%sT
@America/Swift_Current
-7:11:20|-|LMT|1905 Sep|-xkq9d4
-7:00|Canada|M%sT|1946 Apr lastSun 2:00|-ccvz00||3600
-7:00|Regina|M%sT|1950|-afr8k0
-7:00|Swift|M%sT|1972 Apr lastSun 2:00|17qro0
-6:00|-|CST
@America/Tegucigalpa
-5:48:52|-|LMT|1921 Apr|-pfzh6k
-6:00|Hond|C%sT
@America/Thule
-4:35:08|-|LMT|1916 Jul 28|-rvuj9g
-4:00|Thule|A%sT
@America/Tijuana
-7:48:04|-|LMT|1922 Jan 1 7:00u|-p1u4k0
-7:00|-|MST|1924|-o0a9w0
-8:00|-|PST|1927 Jun 10|-m7o9s0
-7:00|-|MST|1930 Nov 15|-kf64k0
-8:00|-|PST|1931 Apr 1|-k84cg0||3600
-8:00|1:00|PDT|1931 Sep 30|-jyrdw0|3600
-8:00|-|PST|1942 Apr 24|-eg90g0||3600
-8:00|1:00|PWT|1945 Aug 14 23:00u|-cq2tg0|3600|3600
-8:00|1:00|PPT|1945 Nov 15|-clbtw0|3600
-8:00|-|PST|1948 Apr 5|-bcgxs0||3600
-8:00|1:00|PDT|1949 Jan 14|-axv380|3600
-8:00|-|PST|1950 May 1|-a9kxs0||3600
-8:00|1:00|PDT|1950 Sep 24|-a22n80|3600
-8:00|-|PST|1951 Apr 29 2:00|-9qwk80||3600
-8:00|1:00|PDT|1951 Sep 30 2:00|-9izgc0|3600
-8:00|-|PST|1952 Apr 27 2:00|-986hk0||3600
-8:00|1:00|PDT|1952 Sep 28 2:00|-909do0|3600
-8:00|CA|P%sT|1967|-1kd0g0
-8:00|US|P%sT|1996|dkhsw0
-8:00|Mexico|P%sT|2001|g6h4w0
-8:00|US|P%sT|2002 Feb 20|grtnk0
-8:00|Mexico|P%sT|2010|kvk680
-8:00|US|P%sT
@America/Toronto
-5:17:32|-|LMT|1895|-1353das
-5:00|Canada|E%sT|1919|-qm7ws0
-5:00|Toronto|E%sT|1942 Feb 9 2:00s|-ek24k0|3600|3600
-5:00|Canada|E%sT|1946|-ciwy40
-5:00|Toronto|E%sT|1974|235xw0
-5:00|Canada|E%sT
@America/Vancouver
-8:12:28|-|LMT|1884|-18vrvv8
-8:00|Vanc|P%sT|1987|8verk0
-8:00|Canada|P%sT|2026 Mar 9|tbme40|3600
-7:00|-|MST
@America/Whitehorse
-9:00:12|-|LMT|1900 Aug 20|-1079tno
-9:00|NT_YK|Y%sT|1965|-2lwsc0
-9:00|Yukon|Y%sT|1966 Feb 27 0:00|-207b00
-8:00|-|PST|1980|57vkw0
-8:00|Canada|P%sT|2020 Nov 1|qj3vg0|3600
-7:00|-|MST
@America/Winnipeg
-6:28:36|-|LMT|1887 Jul 16|-171bfcc
-6:00|Winn|C%sT|2006|isego0
-6:00|Canada|C%sT|2026 Oct 31|tnr9w0|3600
-5:00|-|EST
@America/Yakutat
14:41:05|-|LMT|1867 Oct 19 0:31:13u|-1hc7qjz
-9:18:55|-|LMT|1900 Aug 20 12:00|-1078vgh
-9:00|-|YST|1942|-em2700
-9:00|US|Y%sT|1946|-ciwn00
-9:00|-|YST|1969|-ir8c0
-9:00|US|Y%sT|1983 Nov 30|79dyc0
-9:00|US|AK%sT
@Antarctica/Casey
0|-|-00|1969|-irxc0
8:00|-|%z|2009 Oct 18 2:00|kro7c0
11:00|-|%z|2010 Mar 5 2:00|kyrj00
8:00|-|%z|2011 Oct 28 2:00|ltqko0
11:00|-|%z|2012 Feb 21 17:00u|lzr5w0
8:00|-|%z|2016 Oct 22|ofen40
11:00|-|%z|2018 Mar 11 4:00|p5dwk0
8:00|-|%z|2018 Oct 7 4:00|pg70w0
11:00|-|%z|2019 Mar 17 3:00|pogv40
8:00|-|%z|2019 Oct 4 3:00|pytbg0
11:00|-|%z|2020 Mar 8 3:00|q6tz40
8:00|-|%z|2020 Oct 4 0:01|qhmv5o
11:00|-|%z|2021 Mar 14 0:00|qpws40
8:00|-|%z|2021 Oct 3 0:01|r0cxto
11:00|-|%z|2022 Mar 13 0:00|r8mus0
8:00|-|%z|2022 Oct 2 0:01|rj30ho
11:00|-|%z|2023 Mar 9 3:00|rr7ls0
8:00|-|%z
@Antarctica/Davis
0|-|-00|1957 Jan 13|-6rmdc0
7:00|-|%z|1964 Nov|-2p2zg0
0|-|-00|1969 Feb|-h6io0
7:00|-|%z|2009 Oct 18 2:00|kroa40
5:00|-|%z|2010 Mar 10 20:00u|kz30w0
7:00|-|%z|2011 Oct 28 2:00|ltqng0
5:00|-|%z|2012 Feb 21 20:00u|lzre80
7:00|-|%z
@Antarctica/Macquarie
0|-|-00|1899 Nov|-10mb9c0
10:00|-|AEST|1916 Oct 1 2:00|-rsj4w0||3600
10:00|1:00|AEDT|1917 Feb|-rm7l80|3600|3600
10:00|Aus|AE%sT|1919 Apr 1 0:00s|-qhmeg0
0|-|-00|1948 Mar 25|-bd1xc0
10:00|Aus|AE%sT|1967|-1keeg0
10:00|AT|AE%sT|2010|kvipg0|3600|3600
10:00|1:00|AEDT|2011|leams0|3600|3600
10:00|AT|AE%sT
@Antarctica/Mawson
0|-|-00|1954 Feb 13|-8aelc0
6:00|-|%z|2009 Oct 18 2:00|krocw0
5:00|-|%z
@Antarctica/Palmer
0|-|-00|1965|-2lxhc0||3600
-4:00|Arg|%z|1969 Oct 5|-4ink0
-3:00|Arg|%z|1982 May|6fn4c0
-4:00|Chile|%z|2016 Dec 4|ohn4c0|3600
-3:00|-|%z
@Antarctica/Rothera
0|-|-00|1976 Dec 1|3lxs00
-3:00|-|%z
@Antarctica/Troll
0|-|-00|2005 Feb 12|ibruo0
0:00|Troll|%s
@Antarctica/Vostok
0|-|-00|1957 Dec 16|-6aaao0
7:00|-|%z|1994 Feb|cki780
0|-|-00|1994 Nov|cykao0
7:00|-|%z|2023 Dec 18 2:00|s5trg0
5:00|-|%z
@Asia/Almaty
5:07:48|-|LMT|1924 May 2|-nu1a90
5:00|-|%z|1930 Jun 21|-kmr9w0
6:00|RussiaAsia|%z|1991 Mar 31 2:00s|b347k0||3600
5:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8qc0
6:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6ey80|3600
6:00|-|%z|2024 Mar 1 0:00|s9mq00
5:00|-|%z
@Asia/Amman
2:23:44|-|LMT|1931|-kcrtbk
2:00|Jordan|EE%sT|2022 Oct 28 0:00s|rkfmg0|3600
3:00|-|%z
@Asia/Anadyr
11:49:56|-|LMT|1924 May 2|-nu1sv8
12:00|-|%z|1930 Jun 21|-kmrtc0
13:00|Russia|%z|1982 Apr 1 0:00s|6e2bw0||3600
12:00|Russia|%z|1991 Mar 31 2:00s|b33qw0||3600
11:00|Russia|%z|1992 Jan 19 2:00s|bi89o0
12:00|Russia|%z|2010 Mar 28 2:00s|kzy1k0||3600
11:00|Russia|%z|2011 Mar 27 2:00s|lio700
12:00|-|%z
@Asia/Aqtau
3:21:04|-|LMT|1924 May 2|-nu15b4
4:00|-|%z|1930 Jun 21|-kmr740
5:00|-|%z|1981 Oct 1|64pws0
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34ac0||3600
4:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8t40
5:00|RussiaAsia|%z|1994 Sep 25 2:00s|cwnjo0|3600
4:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6f3s0|3600
5:00|-|%z
@Asia/Aqtobe
3:48:40|-|LMT|1924 May 2|-nu16l4
4:00|-|%z|1930 Jun 21|-kmr740
5:00|-|%z|1981 Apr 1|5vb0s0||3600
5:00|1:00|%z|1981 Oct 1|64pu00|3600
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34ac0||3600
4:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8t40
5:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6f100|3600
5:00|-|%z
@Asia/Ashgabat
3:53:32|-|LMT|1924 May 2|-nu16t8
4:00|-|%z|1930 Jun 21|-kmr740
5:00|RussiaAsia|%z|1991 Mar 31 2:00|b34ac0||3600
4:00|RussiaAsia|%z|1992 Jan 19 2:00|bi8t40
5:00|-|%z
@Asia/Atyrau
3:27:44|-|LMT|1924 May 2|-nu15m8
3:00|-|%z|1930 Jun 21|-kmr4c0
5:00|-|%z|1981 Oct 1|64pws0
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34ac0||3600
4:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8t40
5:00|RussiaAsia|%z|1999 Mar 28 2:00s|f99uc0||3600
4:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6f3s0|3600
5:00|-|%z
@Asia/Baghdad
2:57:40|-|LMT|1890|-15r1hk4
2:57:36|-|BMT|1918|-r50g80
3:00|-|%z|1982 May|6fmno0||3600
3:00|Iraq|%z
@Asia/Baku
3:19:24|-|LMT|1924 May 2|-nu158c
3:00|-|%z|1957 Mar|-6p7kc0
4:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34d40||3600
3:00|RussiaAsia|%z|1992 Sep lastSun 2:00s|bv7jw0|3600
4:00|-|%z|1996|dkgvk0
4:00|EUAsia|%z|1997|e3ank0
4:00|Azer|%z
@Asia/Bangkok
6:42:04|-|LMT|1880|-1ayyla4
6:42:04|-|BMT|1920 Apr|-pysda4
7:00|-|%z
@Asia/Barnaul
5:35:00|-|LMT|1919 Dec 10|-q4ljic
6:00|-|%z|1930 Jun 21|-kmrco0
7:00|Russia|%z|1991 Mar 31 2:00s|b344s0||3600
6:00|Russia|%z|1992 Jan 19 2:00s|bi8nk0
7:00|Russia|%z|1995 May 28|d98v40|3600|3600
6:00|Russia|%z|2011 Mar 27 2:00s|liokw0
7:00|-|%z|2014 Oct 26 2:00s|ne0ks0
6:00|-|%z|2016 Mar 27 2:00s|o4nww0
7:00|-|%z
@Asia/Beirut
2:22:00|-|LMT|1880|-1ayy98o
2:00|Lebanon|EE%sT
@Asia/Bishkek
4:58:24|-|LMT|1924 May 2|-nu19tc
5:00|-|%z|1930 Jun 21|-kmr9w0
6:00|RussiaAsia|%z|1991 Mar 31 2:00s|b347k0||3600
5:00|RussiaAsia|%z|1991 Aug 31 2:00|bazjk0|3600
5:00|Kyrgyz|%z|2005 Aug 12|il2ko0|3600
6:00|-|%z
@Asia/Chita
7:33:52|-|LMT|1919 Dec 15|-q4cfog
8:00|-|%z|1930 Jun 21|-kmri80
9:00|Russia|%z|1991 Mar 31 2:00s|b33z80||3600
8:00|Russia|%z|1992 Jan 19 2:00s|bi8i00
9:00|Russia|%z|2011 Mar 27 2:00s|liock0
10:00|-|%z|2014 Oct 26 2:00s|ne0cg0
8:00|-|%z|2016 Mar 27 2:00|o4nrc0
9:00|-|%z
@Asia/Colombo
5:19:24|-|LMT|1880|-1ayyhgc
5:19:32|-|MMT|1906|-xehask
5:30|-|%z|1942 Jan 5|-elvwm0||1800
5:30|0:30|%z|1942 Sep|-e9lco0|1800|3600
5:30|1:00|%z|1945 Oct 16 2:00|-cmw9u0|3600
5:30|-|%z|1996 May 25 0:00|drxa20
6:30|-|%z|1996 Oct 26 0:30|dzufc0
6:00|-|%z|2006 Apr 15 0:30|ixq620
5:30|-|%z
@Asia/Damascus
2:25:12|-|LMT|1920|-q3gk20
2:00|Syria|EE%sT|2022 Oct 28 0:00|rkfjo0|3600
3:00|-|%z
@Asia/Dhaka
6:01:40|-|LMT|1890|-15r1q2s
5:53:20|-|HMT|1941 Oct|-eqtpow
6:30|-|%z|1942 May 15|-ef78q0
5:30|-|%z|1942 Sep|-e9lba0
6:30|-|%z|1951 Sep 30|-9j0ne0
6:00|-|%z|2009|kcr600
6:00|Dhaka|%z
@Asia/Dili
8:22:20|-|LMT|1911 Dec 31 16:00u|-u9s3k0
8:00|-|%z|1942 Feb 21 23:00|-ejfac0
9:00|-|%z|1976 May 3|3b0ho0
8:00|-|%z|2000 Sep 17 0:00|g0zls0
9:00|-|%z
@Asia/Dubai
3:41:12|-|LMT|1920|-q3gnko
4:00|-|%z
@Asia/Dushanbe
4:35:12|-|LMT|1924 May 2|-nu18qo
5:00|-|%z|1930 Jun 21|-kmr9w0
6:00|RussiaAsia|%z|1991 Mar 31 2:00s|b347k0||3600
5:00|1:00|%z|1991 Sep 9 2:00s|bbgac0|3600
5:00|-|%z
@Asia/Famagusta
2:15:48|-|LMT|1921 Nov 14|-p4bqac
2:00|Cyprus|EE%sT|1998 Sep|eykno0|3600|3600
2:00|EUAsia|EE%sT|2016 Sep 8|od5jo0|3600
3:00|-|%z|2017 Oct 29 1:00u|oyk840
2:00|EUAsia|EE%sT
@Asia/Gaza
2:17:52|-|LMT|1900 Oct|-1054x1s
2:00|Zion|EET/EEST|1948 May 15|-bafmw0
2:00|EgyptAsia|EE%sT|1967 Jun 5|-1ceto0|3600
2:00|Zion|I%sT|1996|dkh140
2:00|Jordan|EE%sT|1999|f4uns0
2:00|Palestine|EE%sT|2008 Aug 29 0:00|k6bx00|3600
2:00|-|EET|2008 Sep|k6hjs0
2:00|Palestine|EE%sT|2010|kvjeg0
2:00|-|EET|2010 Mar 27 0:01|kzwt5o||3600
2:00|Palestine|EE%sT|2011 Aug 1|lp7uc0|3600
2:00|-|EET|2012|lx3940
2:00|Palestine|EE%sT
@Asia/Hebron
2:20:23|-|LMT|1900 Oct|-1054x5z
2:00|Zion|EET/EEST|1948 May 15|-bafmw0
2:00|EgyptAsia|EE%sT|1967 Jun 5|-1ceto0|3600
2:00|Zion|I%sT|1996|dkh140
2:00|Jordan|EE%sT|1999|f4uns0
2:00|Palestine|EE%sT
@Asia/Ho_Chi_Minh
7:06:30|-|LMT|1906 Jul 1|-x5692u
7:06:30|-|PLMT|1911 May 1|-umdqeu
7:00|-|%z|1942 Dec 31 23:00|-e3bkw0
8:00|-|%z|1945 Mar 14 23:00|-cxyro0
9:00|-|%z|1945 Sep 1 24:00|-cp63o0
7:00|-|%z|1947 Apr 1|-bvja40
8:00|-|%z|1955 Jul 1 01:00|-7kjng0
7:00|-|%z|1959 Dec 31 23:00|-57xfk0
8:00|-|%z|1975 Jun 13|2uaps0
7:00|-|%z
@Asia/Hong_Kong
7:36:42|-|LMT|1904 Oct 29 17:00u|-y0i0s0
8:00|-|HKT|1941 Jun 15 3:00|-ewdn80||3600
8:00|1:00|HKST|1941 Oct 1 4:00|-eqtn80|3600|1800
8:00|0:30|HKWT|1941 Dec 25|-emgia0|1800
9:00|-|JST|1945 Nov 18 2:00|-cl7cs0
8:00|HK|HK%sT
@Asia/Hovd
6:06:36|-|LMT|1905 Aug|-xmcoz0
6:00|-|%z|1978|46anc0
7:00|Mongol|%z
@Asia/Irkutsk
6:57:05|-|LMT|1880|-1ayylz5
6:57:05|-|IMT|1920 Jan 25|-q28gn5
7:00|-|%z|1930 Jun 21|-kmrfg0
8:00|Russia|%z|1991 Mar 31 2:00s|b34200||3600
7:00|Russia|%z|1992 Jan 19 2:00s|bi8ks0
8:00|Russia|%z|2011 Mar 27 2:00s|liofc0
9:00|-|%z|2014 Oct 26 2:00s|ne0f80
8:00|-|%z
@Asia/Jakarta
7:07:12|-|LMT|1867 Aug 10|-1hftyg0
7:07:12|-|BMT|1923 Dec 31 16:40u|-o0bdpc
7:20|-|%z|1932 Nov|-jebgdc
7:30|-|%z|1942 Mar 23|-ehxgu0
9:00|-|%z|1945 Sep 23|-co37o0
7:30|-|%z|1948 May|-bb5zi0
8:00|-|%z|1950 May|-a9m680
7:30|-|%z|1964|-34ru60
7:00|-|WIB
@Asia/Jayapura
9:22:48|-|LMT|1932 Nov|-jebm20
9:00|-|%z|1944 Sep 1|-d7zvo0
9:30|-|%z|1964|-34rzq0
9:00|-|WIT
@Asia/Jerusalem
2:20:54|-|LMT|1880|-1ayy96u
2:20:40|-|JMT|1918|-r50eig
2:00|Zion|I%sT
@Asia/Kabul
4:36:48|-|LMT|1890|-15r1m5c
4:00|-|%z|1945|-d1pkg0
4:30|-|%z
@Asia/Kamchatka
10:34:36|-|LMT|1922 Nov 10|-olrupo
11:00|-|%z|1930 Jun 21|-kmrqk0
12:00|Russia|%z|1991 Mar 31 2:00s|b33qw0||3600
11:00|Russia|%z|1992 Jan 19 2:00s|bi89o0
12:00|Russia|%z|2010 Mar 28 2:00s|kzy1k0||3600
11:00|Russia|%z|2011 Mar 27 2:00s|lio700
12:00|-|%z
@Asia/Karachi
4:28:12|-|LMT|1907|-wvpb30
5:30|-|%z|1942 Sep|-e9lba0||3600
5:30|1:00|%z|1945 Oct 15|-cmya20|3600
5:30|-|%z|1951 Sep 30|-9j0km0
5:00|-|%z|1971 Mar 26|n33g0
5:00|Pakistan|PK%sT
@Asia/Kathmandu
5:41:16|-|LMT|1920|-q3gt4s
5:30|-|%z|1986|8clsq0
5:45|-|%z
@Asia/Khandyga
9:02:13|-|LMT|1919 Dec 15|-q4cjrp
8:00|-|%z|1930 Jun 21|-kmri80
9:00|Russia|%z|1991 Mar 31 2:00s|b33z80||3600
8:00|Russia|%z|1992 Jan 19 2:00s|bi8i00
9:00|Russia|%z|2004|hqrlo0
10:00|Russia|%z|2011 Mar 27 2:00s|lio9s0
11:00|-|%z|2011 Sep 13 0:00s|lreus0
10:00|-|%z|2014 Oct 26 2:00s|ne0cg0
9:00|-|%z
@Asia/Kolkata
5:53:28|-|LMT|1854 Jun 28|-1oaa314
5:53:20|-|HMT|1870|-1g6thow
5:21:10|-|MMT|1906 Jan 1|-xehava
5:30|-|IST|1941 Oct|-eqtom0||3600
5:30|1:00|%z|1942 May 15|-ef78q0|3600
5:30|-|IST|1942 Sep|-e9lba0||3600
5:30|1:00|%z|1945 Oct 15|-cmya20|3600
5:30|-|IST
@Asia/Krasnoyarsk
6:11:26|-|LMT|1920 Jan 6|-q37l72
6:00|-|%z|1930 Jun 21|-kmrco0
7:00|Russia|%z|1991 Mar 31 2:00s|b344s0||3600
6:00|Russia|%z|1992 Jan 19 2:00s|bi8nk0
7:00|Russia|%z|2011 Mar 27 2:00s|lioi40
8:00|-|%z|2014 Oct 26 2:00s|ne0i00
7:00|-|%z
@Asia/Kuching
7:21:20|-|LMT|1926 Mar|-mvof3k
7:30|-|%z|1933|-jb6i60
8:00|NBorneo|%z|1942 Feb 16|-ejqbk0
9:00|-|%z|1945 Sep 12|-conl00
8:00|-|%z
@Asia/Macau
7:34:10|-|LMT|1904 Oct 30|-y0i2cy
8:00|-|CST|1941 Dec 21 23:00|-emm3o0
9:00|Macau|%z|1945 Sep 30 24:00|-cnoec0
8:00|Macau|C%sT
@Asia/Magadan
10:03:12|-|LMT|1924 May 2|-nu1nxc
10:00|-|%z|1930 Jun 21|-kmrns0
11:00|Russia|%z|1991 Mar 31 2:00s|b33to0||3600
10:00|Russia|%z|1992 Jan 19 2:00s|bi8cg0
11:00|Russia|%z|2011 Mar 27 2:00s|lio700
12:00|-|%z|2014 Oct 26 2:00s|ne06w0
10:00|-|%z|2016 Apr 24 2:00s|o63gg0
11:00|-|%z
@Asia/Makassar
7:57:36|-|LMT|1920|-q3gzg0
7:57:36|-|MMT|1932 Nov|-jebi40
8:00|-|%z|1942 Feb 9|-ek3a80
9:00|-|%z|1945 Sep 23|-co37o0
8:00|-|WITA
@Asia/Manila
-15:56:08|-|LMT|1844 Dec 31|-1t8ix2g
8:03:52|-|LMT|1899 Sep 6 4:00u|-10p6nk0
8:00|Phil|P%sT|1942 Feb 11 24:00|-ejxt00|3600
9:00|-|JST|1945 Mar 4|-cyj500||3600
8:00|Phil|P%sT
@Asia/Nicosia
2:13:28|-|LMT|1921 Nov 14|-p4bq6g
2:00|Cyprus|EE%sT|1998 Sep|eykno0|3600|3600
2:00|EUAsia|EE%sT
@Asia/Novokuznetsk
5:48:48|-|LMT|1924 May 1|-nu36tc
6:00|-|%z|1930 Jun 21|-kmrco0
7:00|Russia|%z|1991 Mar 31 2:00s|b344s0||3600
6:00|Russia|%z|1992 Jan 19 2:00s|bi8nk0
7:00|Russia|%z|2010 Mar 28 2:00s|kzyfg0||3600
6:00|Russia|%z|2011 Mar 27 2:00s|liokw0
7:00|-|%z
@Asia/Novosibirsk
5:31:40|-|LMT|1919 Dec 14 6:00|-q4do0s
6:00|-|%z|1930 Jun 21|-kmrco0
7:00|Russia|%z|1991 Mar 31 2:00s|b344s0||3600
6:00|Russia|%z|1992 Jan 19 2:00s|bi8nk0
7:00|Russia|%z|1993 May 23|c7fr40|3600|3600
6:00|Russia|%z|2011 Mar 27 2:00s|liokw0
7:00|-|%z|2014 Oct 26 2:00s|ne0ks0
6:00|-|%z|2016 Jul 24 2:00s|oasa80
7:00|-|%z
@Asia/Omsk
4:53:30|-|LMT|1919 Nov 14|-q5xmx6
5:00|-|%z|1930 Jun 21|-kmr9w0
6:00|Russia|%z|1991 Mar 31 2:00s|b347k0||3600
5:00|Russia|%z|1992 Jan 19 2:00s|bi8qc0
6:00|Russia|%z|2011 Mar 27 2:00s|liokw0
7:00|-|%z|2014 Oct 26 2:00s|ne0ks0
6:00|-|%z
@Asia/Oral
3:25:24|-|LMT|1924 May 2|-nu15ic
3:00|-|%z|1930 Jun 21|-kmr4c0
5:00|-|%z|1981 Apr 1|5vb0s0||3600
5:00|1:00|%z|1981 Oct 1|64pu00|3600
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1989 Mar 26 2:00s|a1b6c0||3600
4:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8t40
5:00|RussiaAsia|%z|1992 Mar 29 2:00s|blud00||3600
4:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6f3s0|3600
5:00|-|%z
@Asia/Pontianak
7:17:20|-|LMT|1908 May|-w6piww
7:17:20|-|PMT|1932 Nov|-jebg8w
7:30|-|%z|1942 Jan 29|-eknm60
9:00|-|%z|1945 Sep 23|-co37o0
7:30|-|%z|1948 May|-bb5zi0
8:00|-|%z|1950 May|-a9m680
7:30|-|%z|1964|-34ru60
8:00|-|WITA|1988 Jan 1|9e5gg0
7:00|-|WIB
@Asia/Pyongyang
8:23:00|-|LMT|1908 Apr 1|-w895yc
8:30|-|KST|1912 Jan 1|-u9s4y0
9:00|-|JST|1945 Aug 24|-cpmro0
9:00|-|KST|2015 Aug 15 00:00|nt2v00
8:30|-|KST|2018 May 4 23:30|p87lo0
9:00|-|KST
@Asia/Qatar
3:26:08|-|LMT|1920|-q3gmvk
4:00|-|%z|1972 Jun|19d0w0
3:00|-|%z
@Asia/Qostanay
4:14:28|-|LMT|1924 May 2|-nu17s4
4:00|-|%z|1930 Jun 21|-kmr740
5:00|-|%z|1981 Apr 1|5vb0s0||3600
5:00|1:00|%z|1981 Oct 1|64pu00|3600
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34ac0||3600
4:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8t40
5:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6f100|3600
6:00|-|%z|2024 Mar 1 0:00|s9mq00
5:00|-|%z
@Asia/Qyzylorda
4:21:52|-|LMT|1924 May 2|-nu184g
4:00|-|%z|1930 Jun 21|-kmr740
5:00|-|%z|1981 Apr 1|5vb0s0||3600
5:00|1:00|%z|1981 Oct 1|64pu00|3600
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34ac0||3600
4:00|RussiaAsia|%z|1991 Sep 29 2:00s|bcheg0|3600
5:00|RussiaAsia|%z|1992 Jan 19 2:00s|bi8qc0
6:00|RussiaAsia|%z|1992 Mar 29 2:00s|blua80||3600
5:00|RussiaAsia|%z|2004 Oct 31 2:00s|i6f100|3600
6:00|-|%z|2018 Dec 21 0:00|pk1rc0
5:00|-|%z
@Asia/Riyadh
3:06:52|-|LMT|1947 Mar 14|-bwgbbg
3:00|-|%z
@Asia/Sakhalin
9:30:48|-|LMT|1905 Aug 23|-xl87rc
9:00|-|%z|1945 Aug 25|-cpkx00
11:00|Russia|%z|1991 Mar 31 2:00s|b33to0||3600
10:00|Russia|%z|1992 Jan 19 2:00s|bi8cg0
11:00|Russia|%z|1997 Mar lastSun 2:00s|e7t8c0||3600
10:00|Russia|%z|2011 Mar 27 2:00s|lio9s0
11:00|-|%z|2014 Oct 26 2:00s|ne09o0
10:00|-|%z|2016 Mar 27 2:00s|o4nls0
11:00|-|%z
@Asia/Samarkand
4:27:53|-|LMT|1924 May 2|-nu18eh
4:00|-|%z|1930 Jun 21|-kmr740
5:00|-|%z|1981 Apr 1|5vb0s0||3600
5:00|1:00|%z|1981 Oct 1|64pu00|3600
6:00|-|%z|1982 Apr 1|6e2vc0||3600
5:00|RussiaAsia|%z|1992|bhb8s0
5:00|-|%z
@Asia/Seoul
8:27:52|-|LMT|1908 Apr 1|-w8966g
8:30|-|KST|1912 Jan 1|-u9s4y0
9:00|-|JST|1945 Sep 8|-couzo0
9:00|ROK|K%sT|1954 Mar 21|-88kmc0
8:30|ROK|K%sT|1961 Aug 10|-4dqfm0
9:00|ROK|K%sT
@Asia/Shanghai
8:05:43|-|LMT|1901|-100eztj
8:00|Shang|C%sT|1949 May 28|-ar06c0|3600
8:00|PRC|C%sT
@Asia/Singapore
6:55:25|-|LMT|1901 Jan 1|-100ewkd
6:55:25|-|SMT|1905 Jun 1|-xphpwd
7:00|-|%z|1933 Jan 1|-jb6gs0||1200
7:00|0:20|%z|1936 Jan 1|-hquppc|1200
7:20|-|%z|1941 Sep 1|-esddpc
7:30|-|%z|1942 Feb 16|-ejqa60
9:00|-|%z|1945 Sep 12|-conl00
7:30|-|%z|1981 Dec 31 16:00u|69g1s0
8:00|-|%z
@Asia/Srednekolymsk
10:14:52|-|LMT|1924 May 2|-nu1ogs
10:00|-|%z|1930 Jun 21|-kmrns0
11:00|Russia|%z|1991 Mar 31 2:00s|b33to0||3600
10:00|Russia|%z|1992 Jan 19 2:00s|bi8cg0
11:00|Russia|%z|2011 Mar 27 2:00s|lio700
12:00|-|%z|2014 Oct 26 2:00s|ne06w0
11:00|-|%z
@Asia/Taipei
8:06:00|-|LMT|1896 Jan 1|-12mch60
8:00|-|CST|1937 Oct 1|-gtzfk0
9:00|-|JST|1945 Sep 21 1:00|-co6u80
8:00|Taiwan|C%sT
@Asia/Tashkent
4:37:11|-|LMT|1924 May 2|-nu18tz
5:00|-|%z|1930 Jun 21|-kmr9w0
6:00|RussiaAsia|%z|1991 Mar 31 2:00|b347k0||3600
5:00|RussiaAsia|%z|1992|bhb8s0
5:00|-|%z
@Asia/Tbilisi
2:59:11|-|LMT|1880|-1ayyayn
2:59:11|-|TBMT|1924 May 2|-nu14an
3:00|-|%z|1957 Mar|-6p7kc0
4:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34d40||3600
3:00|RussiaAsia|%z|1992|bhbec0
3:00|E-EurAsia|%z|1994 Sep lastSun|cwngw0|3600
4:00|E-EurAsia|%z|1996 Oct lastSun|dzwcs0|3600|3600
4:00|1:00|%z|1997 Mar lastSun|e7tjg0|3600|3600
4:00|E-EurAsia|%z|2004 Jun 27|hzxjg0|3600|3600
3:00|RussiaAsia|%z|2005 Mar lastSun 2:00|idzek0
4:00|-|%z
@Asia/Tehran
3:25:44|-|LMT|1916|-s6m6uw
3:25:44|-|TMT|1935 Jun 13|-i18hiw
3:30|Iran|%z|1977 Oct 20 24:00|42lfi0|3600
4:00|Iran|%z|1978 Nov 10 24:00|4mga80
3:30|Iran|%z
@Asia/Thimphu
5:58:36|-|LMT|1947 Aug 15|-bojclo
5:30|-|%z|1987 Oct|99fa20
6:00|-|%z
@Asia/Tokyo
9:18:59|-|LMT|1887 Dec 31 15:00u|-16snno0
9:00|Japan|J%sT
@Asia/Tomsk
5:39:51|-|LMT|1919 Dec 22|-q3zbqf
6:00|-|%z|1930 Jun 21|-kmrco0
7:00|Russia|%z|1991 Mar 31 2:00s|b344s0||3600
6:00|Russia|%z|1992 Jan 19 2:00s|bi8nk0
7:00|Russia|%z|2002 May 1 3:00|gvea40|3600|3600
6:00|Russia|%z|2011 Mar 27 2:00s|liokw0
7:00|-|%z|2014 Oct 26 2:00s|ne0ks0
6:00|-|%z|2016 May 29 2:00s|o7wkw0
7:00|-|%z
@Asia/Ulaanbaatar
7:07:32|-|LMT|1905 Aug|-xmcrsk
7:00|-|%z|1978|46akk0
8:00|Mongol|%z
@Asia/Urumqi
5:50:20|-|LMT|1928|-lx5pjw
6:00|-|%z
@Asia/Ust-Nera
9:32:54|-|LMT|1919 Dec 15|-q4cl6u
8:00|-|%z|1930 Jun 21|-kmri80
9:00|Russia|%z|1981 Apr 1|5vapo0||3600
11:00|Russia|%z|1991 Mar 31 2:00s|b33to0||3600
10:00|Russia|%z|1992 Jan 19 2:00s|bi8cg0
11:00|Russia|%z|2011 Mar 27 2:00s|lio700
12:00|-|%z|2011 Sep 13 0:00s|lres00
11:00|-|%z|2014 Oct 26 2:00s|ne09o0
10:00|-|%z
@Asia/Vladivostok
8:47:31|-|LMT|1922 Nov 15|-oligf7
9:00|-|%z|1930 Jun 21|-kmrl00
10:00|Russia|%z|1991 Mar 31 2:00s|b33wg0||3600
9:00|Russia|%z|1992 Jan 19 2:00s|bi8f80
10:00|Russia|%z|2011 Mar 27 2:00s|lio9s0
11:00|-|%z|2014 Oct 26 2:00s|ne09o0
10:00|-|%z
@Asia/Yakutsk
8:38:58|-|LMT|1919 Dec 15|-q4cioy
8:00|-|%z|1930 Jun 21|-kmri80
9:00|Russia|%z|1991 Mar 31 2:00s|b33z80||3600
8:00|Russia|%z|1992 Jan 19 2:00s|bi8i00
9:00|Russia|%z|2011 Mar 27 2:00s|liock0
10:00|-|%z|2014 Oct 26 2:00s|ne0cg0
9:00|-|%z
@Asia/Yangon
6:24:47|-|LMT|1880|-1ayykhb
6:24:47|-|RMT|1920|-q3gv5b
6:30|-|%z|1942 May|-efx620
9:00|-|%z|1945 May 3|-cvg100
6:30|-|%z
@Asia/Yekaterinburg
4:02:33|-|LMT|1916 Jul 3|-rx5hw9
3:45:05|-|PMT|1919 Jul 15 4:00|-qc75z5
4:00|-|%z|1930 Jun 21|-kmr740
5:00|Russia|%z|1991 Mar 31 2:00s|b34ac0||3600
4:00|Russia|%z|1992 Jan 19 2:00s|bi8t40
5:00|Russia|%z|2011 Mar 27 2:00s|liono0
6:00|-|%z|2014 Oct 26 2:00s|ne0nk0
5:00|-|%z
@Asia/Yerevan
2:58:00|-|LMT|1924 May 2|-nu148o
3:00|-|%z|1957 Mar|-6p7kc0
4:00|RussiaAsia|%z|1991 Mar 31 2:00s|b34d40||3600
3:00|RussiaAsia|%z|1995 Sep 24 2:00s|dfdrw0|3600
4:00|-|%z|1997|e3ank0
4:00|RussiaAsia|%z|2011|leb680
4:00|Armenia|%z
@Atlantic/Azores
-1:42:40|-|LMT|1884|-18vsdww
-1:54:32|-|HMT|1912 Jan 1 2:00u|-u9rbs0
-2:00|Port|%z|1966 Oct 2 2:00s|-1p1u80|3600
-1:00|-|%z|1982 Mar 28 0:00s|6dw040||3600
-1:00|Port|%z|1986|8cmas0
-1:00|EU|%z|1992 Dec 27 1:00s|bzwaw0
0:00|EU|WE%sT|1993 Jun 17 1:00u|c8qqs0|3600|3600
-1:00|EU|%z
@Atlantic/Bermuda
-4:19:18|-|LMT|1890|-15r0xbu
-4:19:18|Bermuda|BMT/BST|1930 Jan 1 2:00|-kvj2fu
-4:00|Bermuda|A%sT|1974 Apr 28 2:00|296oo0||3600
-4:00|Canada|A%sT|1976|34pps0
-4:00|US|A%sT
@Atlantic/Canary
-1:01:36|-|LMT|1922 Mar|-oytbtc
-1:00|-|%z|1946 Sep 30 1:00|-c4xh40
0:00|-|WET|1980 Apr 6 0:00s|5csqo0||3600
0:00|1:00|WEST|1980 Sep 28 1:00u|5lsw40|3600
0:00|EU|WE%sT
@Atlantic/Cape_Verde
-1:34:04|-|LMT|1912 Jan 01 2:00u|-u9rbs0
-2:00|-|%z|1942 Sep|-e9kqg0||3600
-2:00|1:00|%z|1945 Oct 15|-cmxp80|3600
-2:00|-|%z|1975 Nov 25 2:00|32t740
-1:00|-|%z
@Atlantic/Faroe
-0:27:04|-|LMT|1908 Jan 11|-wcehew
0:00|-|WET|1981|5qoqo0
0:00|EU|WE%sT
@Atlantic/Madeira
-1:07:36|-|LMT|1884|-18vsfjc
-1:07:36|-|FMT|1912 Jan 1 1:00u|-u9rek0
-1:00|Port|%z|1966 Oct 2 2:00s|-1p1x00|3600
0:00|-|WET|1982 Apr 4|6e8w00||3600
0:00|Port|WE%sT|1986 Jul 31|8ngvw0|3600|3600
0:00|EU|WE%sT
@Atlantic/South_Georgia
-2:26:08|-|LMT|1890|-15r12kg
-2:00|-|%z
@Atlantic/Stanley
-3:51:24|-|LMT|1890|-15r0ymc
-3:51:24|-|SMT|1912 Mar 12|-u63pac
-4:00|Falk|%z|1983 May|6yf4g0
-3:00|Falk|%z|1985 Sep 15|872gc0||3600
-4:00|Falk|%z|2010 Sep 5 2:00|l89fc0
-3:00|-|%z
@Australia/Adelaide
9:14:20|-|LMT|1895 Feb|-133j2zw
9:00|-|ACST|1899 May|-10vsp00
9:30|Aus|AC%sT|1971|ir6y0
9:30|AS|AC%sT
@Australia/Brisbane
10:12:08|-|LMT|1895|-1354kc8
10:00|Aus|AE%sT|1971|ir5k0
10:00|AQ|AE%sT
@Australia/Broken_Hill
9:25:48|-|LMT|1895 Feb|-133j3j0
10:00|-|AEST|1896 Aug 23|-12a9fs0
9:00|-|ACST|1899 May|-10vsp00
9:30|Aus|AC%sT|1971|ir6y0
9:30|AN|AC%sT|2000|fnlxi0|3600|3600
9:30|AS|AC%sT
@Australia/Darwin
8:43:20|-|LMT|1895 Feb|-133j1k8
9:00|-|ACST|1899 May|-10vsp00
9:30|Aus|AC%sT
@Australia/Eucla
8:35:28|-|LMT|1895 Dec|-12nxx74
8:45|Aus|%z|1943 Jul|-du0gb0
8:45|AW|%z
@Australia/Hobart
9:49:16|-|LMT|1895 Sep|-12smja4
10:00|AT|AE%sT|1919 Oct 24|-q70x40
10:00|Aus|AE%sT|1967|-1keeg0
10:00|AT|AE%sT
@Australia/Lindeman
9:55:56|-|LMT|1895|-1354jl8
10:00|Aus|AE%sT|1971|ir5k0
10:00|AQ|AE%sT|1992 Jul|bqnw80
10:00|Holiday|AE%sT
@Australia/Lord_Howe
10:36:20|-|LMT|1895 Feb|-133j6sk
10:00|-|AEST|1981 Mar|5tp880
10:30|LH|%z|1985 Jul|834o60
10:30|LH|%z
@Australia/Melbourne
9:39:52|-|LMT|1895 Feb|-133j46g
10:00|Aus|AE%sT|1971|ir5k0
10:00|AV|AE%sT
@Australia/Perth
7:43:24|-|LMT|1895 Dec|-12nxusc
8:00|Aus|AW%sT|1943 Jul|-du0e80
8:00|AW|AW%sT
@Australia/Sydney
10:04:52|-|LMT|1895 Feb|-133j5c4
10:00|Aus|AE%sT|1971|ir5k0
10:00|AN|AE%sT
@Europe/Andorra
0:06:04|-|LMT|1901|-100edm4
0:00|-|WET|1946 Sep 30|-c4xmo0
1:00|-|CET|1985 Mar 31 2:00|7yf6s0||3600
1:00|EU|CE%sT
@Europe/Astrakhan
3:12:12|-|LMT|1924 May|-nu2zkc
3:00|-|%z|1930 Jun 21|-kmr4c0
4:00|Russia|%z|1989 Mar 26 2:00s|a1b940||3600
3:00|Russia|%z|1991 Mar 31 2:00s|b34fw0
4:00|-|%z|1992 Mar 29 2:00s|blufs0||3600
3:00|Russia|%z|2011 Mar 27 2:00s|liot80
4:00|-|%z|2014 Oct 26 2:00s|ne0t40
3:00|-|%z|2016 Mar 27 2:00s|o4o580
4:00|-|%z
@Europe/Athens
1:34:52|-|LMT|1895 Sep 14|-12rxtq4
1:34:52|-|AMT|1916 Jul 28 0:01|-rvv0cg
2:00|Greece|EE%sT|1941 Apr 30|-eyqoc0|3600|3600
1:00|Greece|CE%sT|1944 Apr 4|-dfp1g0
2:00|Greece|EE%sT|1981|5qol40
2:00|EU|EE%sT
@Europe/Belgrade
1:22:00|-|LMT|1884|-18vsmgo
1:00|-|CET|1941 Apr 18 23:00|-ezayw0||3600
1:00|C-Eur|CE%sT|1945|-d1pc40
1:00|-|CET|1945 May 8 2:00s|-cv5zw0||3600
1:00|1:00|CEST|1945 Sep 16 2:00s|-cofek0|3600
1:00|-|CET|1982 Nov 27|6qfp80
1:00|EU|CE%sT
@Europe/Berlin
0:53:28|-|LMT|1893 Apr|-1421154
1:00|C-Eur|CE%sT|1945 May 24 2:00|-cucg00|3600|7200
1:00|SovietZone|CE%sT|1946|-cixes0
1:00|Germany|CE%sT|1980|57uvw0
1:00|EU|CE%sT
@Europe/Brussels
0:17:30|-|LMT|1880|-1ayy3h6
0:17:30|-|BMT|1892 May 1 00:17:30|-14j9c00
0:00|-|WET|1914 Nov 8|-ss5uo0
1:00|-|CET|1916 May 1 0:00|-s0dxg0||3600
1:00|C-Eur|CE%sT|1918 Nov 11 11:00u|-qotw40
0:00|Belgium|WE%sT|1940 May 20 2:00s|-fgh6g0|3600|3600
1:00|C-Eur|CE%sT|1944 Sep 3|-d7vmw0|3600|3600
1:00|Belgium|CE%sT|1977|3nj3w0
1:00|EU|CE%sT
@Europe/Bucharest
1:44:24|-|LMT|1891 Oct|-14u7wu0
1:44:24|-|BMT|1931 Jul 24|-k29zi0
2:00|Romania|EE%sT|1981 Mar 29 2:00s|5v5uo0||3600
2:00|C-Eur|EE%sT|1991|ayjjs0
2:00|Romania|EE%sT|1994|cix6g0
2:00|E-Eur|EE%sT|1997|e3at40
2:00|EU|EE%sT
@Europe/Budapest
1:16:20|-|LMT|1890 Nov 1|-15bee78
1:00|C-Eur|CE%sT|1918|-r50as0
1:00|Hungary|CE%sT|1941 Apr 7 23:00|-ezvc80||3600
1:00|C-Eur|CE%sT|1945|-d1pc40
1:00|Hungary|CE%sT|1984|7b0fw0
1:00|EU|CE%sT
@Europe/Chisinau
1:55:20|-|LMT|1880|-1ayy808
1:55|-|CMT|1918 Feb 15|-r2p1bo
1:44:24|-|BMT|1931 Jul 24|-k29zi0
2:00|Romania|EE%sT|1940 Aug 15|-fc0dk0||3600
2:00|1:00|EEST|1941 Jul 17|-euq8c0|3600|3600
1:00|C-Eur|CE%sT|1944 Aug 24|-d8e5k0|3600
3:00|Russia|MSK/MSD|1990 May 6 2:00|am73s0|3600|3600
2:00|Russia|EE%sT|1992|bhbh40
2:00|E-Eur|EE%sT|1997|e3at40
2:00|Moldova|EE%sT|2022|r502g0
2:00|EU|EE%sT
@Europe/Dublin
-0:25:21|-|LMT|1880 Aug 2|-1anxqtr
-0:25:21|-|DMT|1916 May 21 2:00s|-rzcmlr||3600
-0:25:21|1:00|IST|1916 Oct 1 2:00s|-rsibxr|3600
0:00|GB-Eire|%s|1921 Dec 6|-p36tc0
0:00|GB-Eire|GMT/IST|1925 Sep Sun>=16 2:00s|-n3zp40|3600
0:00|-|GMT|1926|-myp400
0:00|GB-Eire|GMT/IST|1940 Feb 25 2:00s|-fkul40||3600
0:00|1:00|IST|1946 Oct 6 2:00s|-c4md40|3600
0:00|-|GMT|1947 Mar 16 2:00s|-bwc7s0||3600
0:00|1:00|IST|1947 Nov 2 2:00s|-bkgfs0|3600
0:00|-|GMT|1948 Apr 18 2:00s|-bbtbs0||3600
0:00|GB-Eire|GMT/IST|1968 Oct 27|-m6840|3600
1:00|Eire|IST/GMT
@Europe/Gibraltar
-0:21:24|-|LMT|1880 Aug 2|-1anxr0c
0:00|GB-Eire|%s|1957 Apr 14 2:00|-6mxp40
1:00|-|CET|1982|69gl80
1:00|EU|CE%sT
@Europe/Helsinki
1:39:49|-|LMT|1878 May 31|-1bss9yd
1:39:49|-|HMT|1921 May|-peghyd
2:00|Finland|EE%sT|1983|6s8fs0
2:00|EU|EE%sT
@Europe/Istanbul
1:55:52|-|LMT|1880|-1ayy814
1:56:56|-|IMT|1910 Oct|-ux9xew
2:00|Turkey|EE%sT|1978 Jun 29|4fid00|3600
3:00|Turkey|%z|1984 Nov 1 2:00|7qp980
2:00|Turkey|EE%sT|2007|jb5rs0
2:00|EU|EE%sT|2011 Mar 27 1:00u|lioys0
2:00|-|EET|2011 Mar 28 1:00u|liqtg0||3600
2:00|EU|EE%sT|2014 Mar 30 1:00u|n385g0
2:00|-|EET|2014 Mar 31 1:00u|n3a040||3600
2:00|EU|EE%sT|2015 Oct 25 1:00u|nwr440|3600|3600
2:00|1:00|EEST|2015 Nov 8 1:00u|nxh1g0|3600
2:00|EU|EE%sT|2016 Sep 7|od3p00|3600
3:00|-|%z
@Europe/Kaliningrad
1:22:00|-|LMT|1893 Apr|-14212go
1:00|C-Eur|CE%sT|1945 Apr 10|-cwm2w0|3600
2:00|Poland|EE%sT|1946 Apr 7|-cdzpk0
3:00|Russia|MSK/MSD|1989 Mar 26 2:00s|a1bbw0||3600
2:00|Russia|EE%sT|2011 Mar 27 2:00s|liow00
3:00|-|%z|2014 Oct 26 2:00s|ne0vw0
2:00|-|EET
@Europe/Kirov
3:18:48|-|LMT|1919 Jul 1 0:00u|-qcx400
3:00|-|%z|1930 Jun 21|-kmr4c0
4:00|Russia|%z|1989 Mar 26 2:00s|a1b940||3600
3:00|Russia|MSK/MSD|1991 Mar 31 2:00s|b34fw0
4:00|-|%z|1992 Mar 29 2:00s|blufs0||3600
3:00|Russia|MSK/MSD|2011 Mar 27 2:00s|liot80
4:00|-|MSK|2014 Oct 26 2:00s|ne0t40
3:00|-|MSK
@Europe/Kyiv
2:02:04|-|LMT|1880|-1ayy8bg
2:02:04|-|KMT|1924 May 2|-nu11ng
2:00|-|EET|1930 Jun 21|-kmr1k0
3:00|-|MSK|1941 Sep 20|-erdv00||3600
1:00|C-Eur|CE%sT|1943 Nov 6|-dnetg0
3:00|Russia|MSK/MSD|1990 Jul 1 2:00|ap2t40|3600|3600
2:00|1:00|EEST|1991 Sep 29 3:00|bchk00|3600
2:00|C-Eur|EE%sT|1996 May 13|drb900|3600|3600
2:00|EU|EE%sT
@Europe/Lisbon
-0:36:45|-|LMT|1884|-18vsgyr
-0:36:45|-|LMT|1912 Jan 1 0:00u|-u9rhc0
0:00|Port|WE%sT|1966 Oct 2 2:00s|-1p1zs0|3600
1:00|-|CET|1976 Sep 26 1:00|3ijk00
0:00|Port|WE%sT|1986|8cm800
0:00|EU|WE%sT|1992 Sep 27 1:00u|bv7pg0|3600
1:00|EU|CE%sT|1996 Mar 31 1:00u|dp3xg0||3600
0:00|EU|WE%sT
@Europe/London
-0:01:15|-|LMT|1847 Dec 1|-1rprx9x
0:00|GB-Eire|%s|1968 Oct 27|-m6840|3600
1:00|-|BST|1971 Oct 31 2:00u|yd6w0
0:00|GB-Eire|%s|1996|dkh6o0
0:00|EU|GMT/BST
@Europe/Madrid
-0:14:44|-|LMT|1901 Jan 1 0:00u|-100edc0
0:00|Spain|WE%sT|1940 Mar 16 23:00|-fjrxg0
1:00|Spain|CE%sT|1979|4p2yk0
1:00|EU|CE%sT
@Europe/Malta
0:58:04|-|LMT|1893 Nov 2|-13qyw0s
1:00|Italy|CE%sT|1973 Mar 31|1oyd80||3600
1:00|Malta|CE%sT|1981|5qonw0
1:00|EU|CE%sT
@Europe/Minsk
1:50:16|-|LMT|1880|-1ayy7rs
1:50|-|MMT|1924 May 2|-nu113c
2:00|-|EET|1930 Jun 21|-kmr1k0
3:00|-|MSK|1941 Jun 28|-evpf00||3600
1:00|C-Eur|CE%sT|1944 Jul 3|-db2g80|3600
3:00|Russia|MSK/MSD|1990|afrjo0
3:00|-|MSK|1991 Mar 31 2:00s|b34fw0||3600
2:00|Russia|EE%sT|2011 Mar 27 2:00s|liow00
3:00|-|%z
@Europe/Moscow
2:30:17|-|LMT|1880|-1ayy9mh
2:30:17|-|MMT|1916 Jul 3|-rx5dmh
2:31:19|Russia|%s|1919 Jul 1 0:00u|-qcx400|7200|3600
3:00|Russia|%s|1921 Oct|-p6lcg0|3600
3:00|Russia|MSK/MSD|1922 Oct|-ontcc0
2:00|-|EET|1930 Jun 21|-kmr1k0
3:00|Russia|MSK/MSD|1991 Mar 31 2:00s|b34fw0||3600
2:00|Russia|EE%sT|1992 Jan 19 2:00s|bi8yo0
3:00|Russia|MSK/MSD|2011 Mar 27 2:00s|liot80
4:00|-|MSK|2014 Oct 26 2:00s|ne0t40
3:00|-|MSK
@Europe/Paris
0:09:21|-|LMT|1891 Mar 16|-154gb3l
0:09:21|-|PMT|1911 Mar 11|-uozn3l
0:00|France|WE%sT|1940 Jun 14 23:00|-ff5c80|3600|3600
1:00|C-Eur|CE%sT|1944 Aug 25|-d8caw0|3600|7200
0:00|France|WE%sT|1945 Sep 16 3:00|-cofek0|7200
1:00|France|CE%sT|1977|3nj3w0
1:00|EU|CE%sT
@Europe/Prague
0:57:44|-|LMT|1850|-1qmkw08
0:57:44|-|PMT|1891 Oct|-14u7uo8
1:00|C-Eur|CE%sT|1945 May 9|-cv4dk0|3600|3600
1:00|Czech|CE%sT|1946 Dec 1 3:00|-c1qns0||-3600
1:00|-1:00|GMT|1947 Feb 23 2:00|-bxf3s0|-3600
1:00|Czech|CE%sT|1979|4p2yk0
1:00|EU|CE%sT
@Europe/Riga
1:36:34|-|LMT|1880|-1ayy74y
1:36:34|-|RMT|1918 Apr 15 2:00|-qznlky||3600
1:36:34|1:00|LST|1918 Sep 16 3:00|-qrqewy|3600
1:36:34|-|RMT|1919 Apr 1 2:00|-qhllky||3600
1:36:34|1:00|LST|1919 May 22 3:00|-qez5ky|3600
1:36:34|-|RMT|1926 May 11|-ms0hsy
2:00|-|EET|1940 Aug 5|-fciw80
3:00|-|MSK|1941 Jul|-evjv00||3600
1:00|C-Eur|CE%sT|1944 Oct 13|-d5thg0
3:00|Russia|MSK/MSD|1989 Mar lastSun 2:00s|a1bbw0||3600
2:00|1:00|EEST|1989 Sep lastSun 2:00s|aaog00|3600
2:00|Latvia|EE%sT|1997 Jan 21|e4bug0
2:00|EU|EE%sT|2000 Feb 29|fqnug0
2:00|-|EET|2001 Jan 2|g6i7s0
2:00|EU|EE%sT
@Europe/Rome
0:49:56|-|LMT|1866 Dec 12|-1hs7rn8
0:49:56|-|RMT|1893 Oct 31 23:00u|-13r0qs0
1:00|Italy|CE%sT|1943 Sep 10|-dqcg80|3600|3600
1:00|C-Eur|CE%sT|1944 Jun 4|-dck5k0|3600|3600
1:00|Italy|CE%sT|1980|57uvw0
1:00|EU|CE%sT
@Europe/Samara
3:20:20|-|LMT|1919 Jul 1 0:00u|-qcx400
3:00|-|%z|1930 Jun 21|-kmr4c0
4:00|-|%z|1935 Jan 27|-i8a8g0
4:00|Russia|%z|1989 Mar 26 2:00s|a1b940||3600
3:00|Russia|%z|1991 Mar 31 2:00s|b34fw0||3600
2:00|Russia|%z|1991 Sep 29 2:00s|bchk00|3600
3:00|-|%z|1991 Oct 20 3:00|bdkg00
4:00|Russia|%z|2010 Mar 28 2:00s|kzyns0||3600
3:00|Russia|%z|2011 Mar 27 2:00s|liot80
4:00|-|%z
@Europe/Saratov
3:04:18|-|LMT|1919 Jul 1 0:00u|-qcx400
3:00|-|%z|1930 Jun 21|-kmr4c0
4:00|Russia|%z|1988 Mar 27 2:00s|9il6g0||3600
3:00|Russia|%z|1991 Mar 31 2:00s|b34fw0
4:00|-|%z|1992 Mar 29 2:00s|blufs0||3600
3:00|Russia|%z|2011 Mar 27 2:00s|liot80
4:00|-|%z|2014 Oct 26 2:00s|ne0t40
3:00|-|%z|2016 Dec 4 2:00s|ohmt80
4:00|-|%z
@Europe/Simferopol
2:16:24|-|LMT|1880|-1ayy8zc
2:16|-|SMT|1924 May 2|-nu12ao
2:00|-|EET|1930 Jun 21|-kmr1k0
3:00|-|MSK|1941 Nov|-ep8300||3600
1:00|C-Eur|CE%sT|1944 Apr 13|-df8g80|3600
3:00|Russia|MSK/MSD|1990|afrjo0
3:00|-|MSK|1990 Jul 1 2:00|ap2vw0
2:00|-|EET|1992 Mar 20|bldrs0
2:00|C-Eur|EE%sT|1994 May|cp3bo0|3600|3600
3:00|C-Eur|MSK/MSD|1996 Mar 31 0:00s|dp3mc0||3600
3:00|1:00|MSD|1996 Oct 27 3:00s|dzwqo0|3600
3:00|-|MSK|1997 Mar lastSun 1:00u|e7u040||3600
2:00|EU|EE%sT|2014 Mar 30 2:00|n382o0
4:00|-|MSK|2014 Oct 26 2:00s|ne0t40
3:00|-|MSK
@Europe/Sofia
1:33:16|-|LMT|1880|-1ayy6zg
1:56:56|-|IMT|1894 Nov 30|-136r6qw
2:00|-|EET|1942 Nov 2 3:00|-e6dzw0
1:00|C-Eur|CE%sT|1945|-d1pc40
1:00|-|CET|1945 Apr 2 3:00|-cx0l40
2:00|-|EET|1979 Mar 31 23:00|4tph00||3600
2:00|Bulg|EE%sT|1982 Sep 26 3:00|6n8yo0|3600
2:00|C-Eur|EE%sT|1991|ayjjs0
2:00|E-Eur|EE%sT|1997|e3at40
2:00|EU|EE%sT
@Europe/Tallinn
1:39:00|-|LMT|1880|-1ayy790
1:39:00|-|TMT|1918 Feb|-r3exx0
1:00|C-Eur|CE%sT|1919 Jul|-qcx6s0
1:39:00|-|TMT|1921 May|-peghx0
2:00|-|EET|1940 Aug 6|-fch1k0
3:00|-|MSK|1941 Sep 15|-ern4c0||3600
1:00|C-Eur|CE%sT|1944 Sep 22|-d6wg80|3600
3:00|Russia|MSK/MSD|1989 Mar 26 2:00s|a1bbw0||3600
2:00|1:00|EEST|1989 Sep 24 2:00s|aaog00|3600
2:00|C-Eur|EE%sT|1998 Sep 22|eznjo0|3600|3600
2:00|EU|EE%sT|1999 Oct 31 4:00|fkg040|3600
2:00|-|EET|2002 Feb 21|gruqg0
2:00|EU|EE%sT
@Europe/Tirane
1:19:20|-|LMT|1914|-t85vo8
1:00|-|CET|1940 Jun 16|-ff3es0||3600
1:00|Albania|CE%sT|1984 Jul|7kdeg0|3600|3600
1:00|EU|CE%sT
@Europe/Ulyanovsk
3:13:36|-|LMT|1919 Jul 1 0:00u|-qcx400
3:00|-|%z|1930 Jun 21|-kmr4c0
4:00|Russia|%z|1989 Mar 26 2:00s|a1b940||3600
3:00|Russia|%z|1991 Mar 31 2:00s|b34fw0||3600
2:00|Russia|%z|1992 Jan 19 2:00s|bi8yo0
3:00|Russia|%z|2011 Mar 27 2:00s|liot80
4:00|-|%z|2014 Oct 26 2:00s|ne0t40
3:00|-|%z|2016 Mar 27 2:00s|o4o580
4:00|-|%z
@Europe/Vienna
1:05:21|-|LMT|1893 Apr|-14211ox
1:00|C-Eur|CE%sT|1920|-q3gg40
1:00|Austria|CE%sT|1940 Apr 1 2:00s|-fizzw0||3600
1:00|C-Eur|CE%sT|1945 Apr 2 2:00s|-cx0nw0||3600
1:00|1:00|CEST|1945 Apr 12 2:00s|-cwi580|3600
1:00|-|CET|1946|-cixes0
1:00|Austria|CE%sT|1981|5qonw0
1:00|EU|CE%sT
@Europe/Vilnius
1:41:16|-|LMT|1880|-1ayy7cs
1:24:00|-|WMT|1917|-rns980
1:35:36|-|KMT|1919 Oct 10|-q7q73c
1:00|-|CET|1920 Jul 12|-ptj1g0
2:00|-|EET|1920 Oct 9|-poyaw0
1:00|-|CET|1940 Aug 3|-fcmis0
3:00|-|MSK|1941 Jun 24|-evwto0||3600
1:00|C-Eur|CE%sT|1944 Aug|-d9kqw0|3600
3:00|Russia|MSK/MSD|1989 Mar 26 2:00s|a1bbw0||3600
2:00|Russia|EE%sT|1991 Sep 29 2:00s|bchk00|3600
2:00|C-Eur|EE%sT|1998|em2qg0
2:00|-|EET|1998 Mar 29 1:00u|eqk2s0||3600
1:00|EU|CE%sT|1999 Oct 31 1:00u|fkg040|3600
2:00|-|EET|2003 Jan 1|h807s0
2:00|EU|EE%sT
@Europe/Volgograd
2:57:40|-|LMT|1920 Jan 3|-q3cw84
3:00|-|%z|1930 Jun 21|-kmr4c0
4:00|-|%z|1961 Nov 11|-48xv40
4:00|Russia|%z|1988 Mar 27 2:00s|9il6g0||3600
3:00|Russia|MSK/MSD|1991 Mar 31 2:00s|b34fw0
4:00|-|%z|1992 Mar 29 2:00s|blufs0||3600
3:00|Russia|MSK/MSD|2011 Mar 27 2:00s|liot80
4:00|-|MSK|2014 Oct 26 2:00s|ne0t40
3:00|-|MSK|2018 Oct 28 2:00s|pha580
4:00|-|%z|2020 Dec 27 2:00s|qlyvs0
3:00|-|MSK
@Europe/Warsaw
1:24:00|-|LMT|1880|-1ayy6k0
1:24:00|-|WMT|1915 Aug 5|-se9yk0
1:00|C-Eur|CE%sT|1918 Sep 16 3:00|-qrqd80|3600
2:00|Poland|EE%sT|1922 Jun|-ou36w0
1:00|Poland|CE%sT|1940 Jun 23 2:00|-feqak0||3600
1:00|C-Eur|CE%sT|1944 Oct|-d6fs80|3600|3600
1:00|Poland|CE%sT|1977|3nj3w0
1:00|W-Eur|CE%sT|1988|9e5zw0
1:00|EU|CE%sT
@Europe/Zurich
0:34:08|-|LMT|1853 Jul 16|-1os49kw
0:29:46|-|BMT|1894 Jun|-13g441m
1:00|Swiss|CE%sT|1981|5qonw0
1:00|EU|CE%sT
@Indian/Chagos
4:49:40|-|LMT|1907|-wvpc2s
5:00|-|%z|1996|dkgss0
6:00|-|%z
@Indian/Maldives
4:54:00|-|LMT|1880|-1ayyga0
4:54:00|-|MMT|1960|-57x6y0
5:00|-|%z
@Indian/Mauritius
3:50:00|-|LMT|1907|-wvp9bc
4:00|Mauritius|%z
@Pacific/Apia
12:33:04|-|LMT|1892 Jul 5|-14fxxj4
-11:26:56|-|LMT|1911|-usiiv4
-11:30|-|%z|1950|-afqw20
-11:00|WS|%z|2011 Dec 29 24:00|lx0h40|3600|3600
13:00|WS|%z
@Pacific/Auckland
11:39:04|-|LMT|1868 Nov 2|-1gsoz14
11:30|NZ|NZ%sT|1946 Jan 1|-ciy9c0|1800
12:00|NZ|NZ%sT
@Pacific/Bougainville
10:22:16|-|LMT|1880|-1ayyvh4
9:48:32|-|PMMT|1895|-1354j8w
10:00|-|%z|1942 Jul|-ecsh40
9:00|-|%z|1945 Aug 21|-cpsbo0
10:00|-|%z|2014 Dec 28 2:00|nh90g0
11:00|-|%z
@Pacific/Chatham
12:13:48|-|LMT|1868 Nov 2|-1gsp0n0
12:15|-|%z|1946 Jan 1|-ciya10
12:45|Chatham|%z
@Pacific/Easter
-7:17:28|-|LMT|1890|-15r0p2w
-7:17:28|-|EMT|1932 Sep|-jhfaew
-7:00|Chile|%z|1982 Mar 14 3:00u|6d68c0|3600
-6:00|Chile|%z
@Pacific/Efate
11:13:16|-|LMT|1912 Jan 13|-u964i4
11:00|Vanuatu|%z
@Pacific/Fakaofo
-11:24:56|-|LMT|1901|-100dhmg
-11:00|-|%z|2011 Dec 30|lx0jw0
13:00|-|%z
@Pacific/Fiji
11:55:44|-|LMT|1915 Oct 26|-sa2x4w
12:00|Fiji|%z
@Pacific/Galapagos
-5:58:24|-|LMT|1931|-kcr62o
-5:00|-|%z|1986|8cmlw0
-6:00|Ecuador|%z
@Pacific/Gambier
-8:59:48|-|LMT|1912 Oct 1|-tvndoc
-9:00|-|%z
@Pacific/Guadalcanal
10:39:48|-|LMT|1912 Oct 1|-tvowac
11:00|-|%z
@Pacific/Guam
-14:21:00|-|LMT|1844 Dec 31|-1t8j1h0
9:39:00|-|LMT|1901|-100f450
10:00|-|GST|1941 Dec 10|-en8eg0
9:00|-|%z|1944 Jul 31|-d9n500
10:00|Guam|G%sT|2000 Dec 23|g5z2w0
10:00|-|ChST
@Pacific/Honolulu
-10:31:26|-|LMT|1896 Jan 13 12:00|-12lnw3m
-10:30|-|HST|1933 Apr 30 2:00|-j50la0||3600
-10:30|1:00|HDT|1933 May 21 12:00|-j3x0a0|3600
-10:30|US|H%sT|1947 Jun 8 2:00|-brzum0
-10:00|-|HST
@Pacific/Kanton
0|-|-00|1937 Aug 31|-gvk800
-12:00|-|%z|1979 Oct|535io0
-11:00|-|%z|1994 Dec 31|d1o980
13:00|-|%z
@Pacific/Kiritimati
-10:29:20|-|LMT|1901|-100dk74
-10:40|-|%z|1979 Oct|535eyo
-10:00|-|%z|1994 Dec 31|d1o6g0
14:00|-|%z
@Pacific/Kosrae
-13:08:04|-|LMT|1844 Dec 31|-1t8j4uk
10:51:56|-|LMT|1901|-100f7ik
11:00|-|%z|1914 Oct|-su52k0
9:00|-|%z|1919 Feb 1|-qknl00
11:00|-|%z|1937|-h817w0
10:00|-|%z|1941 Apr 1|-f08x40
9:00|-|%z|1945 Aug|-cqtd00
11:00|-|%z|1969 Oct|-4r7w0
12:00|-|%z|1999|f4tw00
11:00|-|%z
@Pacific/Kwajalein
11:09:20|-|LMT|1901|-100f8bk
11:00|-|%z|1937|-h817w0
10:00|-|%z|1941 Apr 1|-f08x40
9:00|-|%z|1944 Feb 6|-dip2c0
11:00|-|%z|1969 Oct|-4r7w0
-12:00|-|%z|1993 Aug 20 24:00|cc3yo0
12:00|-|%z
@Pacific/Marquesas
-9:18:00|-|LMT|1912 Oct 1|-tvncu0
-9:30|-|%z
@Pacific/Nauru
11:07:40|-|LMT|1921 Jan 15|-pjxiws
11:30|-|%z|1942 Aug 29|-e9rby0
9:00|-|%z|1945 Sep 8|-couzo0
11:30|-|%z|1979 Feb 10 2:00|4r4dm0
12:00|-|%z
@Pacific/Niue
-11:19:40|-|LMT|1952 Oct 16|-8zbv78
-11:20|-|%z|1964 Jul|-2vdcio
-11:00|-|%z
@Pacific/Norfolk
11:11:52|-|LMT|1901|-100f8fs
11:12|-|%z|1951|-9x0ps0
11:30|-|%z|1974 Oct 27 02:00s|2iiiy0||3600
11:30|1:00|%z|1975 Mar 2 02:00s|2ozuy0|3600
11:30|-|%z|2015 Oct 4 02:00s|nvney0
11:00|-|%z|2019 Jul|ptwxg0
11:00|AN|%z
@Pacific/Noumea
11:05:48|-|LMT|1912 Jan 13|-u9645o
11:00|NC|%z
@Pacific/Pago_Pago
12:37:12|-|LMT|1892 Jul 5|-14fxxq0
-11:22:48|-|LMT|1911|-usij20
-11:00|-|SST
@Pacific/Palau
-15:02:04|-|LMT|1844 Dec 31|-1t8izkk
8:57:56|-|LMT|1901|-100f28k
9:00|-|%z
@Pacific/Pitcairn
-8:40:20|-|LMT|1901|-100dp8s
-8:30|-|%z|1998 Apr 27 0:00|es2cy0
-8:00|-|%z
@Pacific/Port_Moresby
9:48:40|-|LMT|1880|-1ayytx4
9:48:32|-|PMMT|1895|-1354j8w
10:00|-|%z
@Pacific/Rarotonga
13:20:56|-|LMT|1899 Dec 26|-10jifqw
-10:39:04|-|LMT|1952 Oct 16|-8zbx2w
-10:30|-|%z|1978 Nov 12|4mj960||1800
-10:00|Cook|%z
@Pacific/Tahiti
-9:58:16|-|LMT|1912 Oct 1|-tvnayw
-10:00|-|%z
@Pacific/Tarawa
11:32:04|-|LMT|1901|-100f9dg
12:00|-|%z
@Pacific/Tongatapu
12:19:12|-|LMT|1945 Sep 10|-corjk0
12:20|-|%z|1961|-4p3zlc
13:00|-|%z|1999|f4tt80
13:00|Tonga|%z`;

  /* Ces lieux ont la même heure qu'un autre depuis 1970 : la table les renvoie à sa zone. */
  const RENVOIS = `Africa/Accra=Africa/Abidjan
Africa/Addis_Ababa=Africa/Nairobi
Africa/Asmara=Africa/Nairobi
Africa/Bamako=Africa/Abidjan
Africa/Bangui=Africa/Lagos
Africa/Banjul=Africa/Abidjan
Africa/Blantyre=Africa/Maputo
Africa/Brazzaville=Africa/Lagos
Africa/Bujumbura=Africa/Maputo
Africa/Conakry=Africa/Abidjan
Africa/Dakar=Africa/Abidjan
Africa/Dar_es_Salaam=Africa/Nairobi
Africa/Djibouti=Africa/Nairobi
Africa/Douala=Africa/Lagos
Africa/Freetown=Africa/Abidjan
Africa/Gaborone=Africa/Maputo
Africa/Harare=Africa/Maputo
Africa/Kampala=Africa/Nairobi
Africa/Kigali=Africa/Maputo
Africa/Kinshasa=Africa/Lagos
Africa/Libreville=Africa/Lagos
Africa/Lome=Africa/Abidjan
Africa/Luanda=Africa/Lagos
Africa/Lubumbashi=Africa/Maputo
Africa/Lusaka=Africa/Maputo
Africa/Malabo=Africa/Lagos
Africa/Maseru=Africa/Johannesburg
Africa/Mbabane=Africa/Johannesburg
Africa/Mogadishu=Africa/Nairobi
Africa/Niamey=Africa/Lagos
Africa/Nouakchott=Africa/Abidjan
Africa/Ouagadougou=Africa/Abidjan
Africa/Porto-Novo=Africa/Lagos
America/Anguilla=America/Puerto_Rico
America/Antigua=America/Puerto_Rico
America/Aruba=America/Puerto_Rico
America/Atikokan=America/Panama
America/Blanc-Sablon=America/Puerto_Rico
America/Cayman=America/Panama
America/Creston=America/Phoenix
America/Curacao=America/Puerto_Rico
America/Dominica=America/Puerto_Rico
America/Grenada=America/Puerto_Rico
America/Guadeloupe=America/Puerto_Rico
America/Kralendijk=America/Puerto_Rico
America/Lower_Princes=America/Puerto_Rico
America/Marigot=America/Puerto_Rico
America/Montserrat=America/Puerto_Rico
America/Nassau=America/Toronto
America/Port_of_Spain=America/Puerto_Rico
America/St_Barthelemy=America/Puerto_Rico
America/St_Kitts=America/Puerto_Rico
America/St_Lucia=America/Puerto_Rico
America/St_Thomas=America/Puerto_Rico
America/St_Vincent=America/Puerto_Rico
America/Tortola=America/Puerto_Rico
Antarctica/DumontDUrville=Pacific/Port_Moresby
Antarctica/McMurdo=Pacific/Auckland
Antarctica/Syowa=Asia/Riyadh
Arctic/Longyearbyen=Europe/Berlin
Asia/Aden=Asia/Riyadh
Asia/Bahrain=Asia/Qatar
Asia/Brunei=Asia/Kuching
Asia/Kuala_Lumpur=Asia/Singapore
Asia/Kuwait=Asia/Riyadh
Asia/Muscat=Asia/Dubai
Asia/Phnom_Penh=Asia/Bangkok
Asia/Vientiane=Asia/Bangkok
Atlantic/Reykjavik=Africa/Abidjan
Atlantic/St_Helena=Africa/Abidjan
Europe/Amsterdam=Europe/Brussels
Europe/Bratislava=Europe/Prague
Europe/Busingen=Europe/Zurich
Europe/Copenhagen=Europe/Berlin
Europe/Guernsey=Europe/London
Europe/Isle_of_Man=Europe/London
Europe/Jersey=Europe/London
Europe/Ljubljana=Europe/Belgrade
Europe/Luxembourg=Europe/Brussels
Europe/Mariehamn=Europe/Helsinki
Europe/Monaco=Europe/Paris
Europe/Oslo=Europe/Berlin
Europe/Podgorica=Europe/Belgrade
Europe/San_Marino=Europe/Rome
Europe/Sarajevo=Europe/Belgrade
Europe/Skopje=Europe/Belgrade
Europe/Stockholm=Europe/Berlin
Europe/Vaduz=Europe/Zurich
Europe/Vatican=Europe/Rome
Europe/Zagreb=Europe/Belgrade
Indian/Antananarivo=Africa/Nairobi
Indian/Christmas=Asia/Bangkok
Indian/Cocos=Asia/Yangon
Indian/Comoro=Africa/Nairobi
Indian/Kerguelen=Indian/Maldives
Indian/Mahe=Asia/Dubai
Indian/Mayotte=Africa/Nairobi
Indian/Reunion=Asia/Dubai
Pacific/Chuuk=Pacific/Port_Moresby
Pacific/Funafuti=Pacific/Tarawa
Pacific/Majuro=Pacific/Tarawa
Pacific/Midway=Pacific/Pago_Pago
Pacific/Pohnpei=Pacific/Guadalcanal
Pacific/Saipan=Pacific/Guam
Pacific/Wake=Pacific/Tarawa
Pacific/Wallis=Pacific/Tarawa`;

  const signe = texte => (texte.startsWith('-') ? -1 : 1);
  /* « -11:26:56 » en secondes. */
  const enSecondes = texte => signe(texte) * texte.replace('-', '').split(':').reduce((total, v, i) => total + v * [3600, 60, 1][i], 0);

  /* Une zone est { nom, lignes }. Une ligne garde ses quatre colonnes dans « cases ». « fin » est
     l'instant où elle s'arrête, « avant » et « apres » les décalages complets de part et d'autre. */
  const ZONES = TABLE.split('@').slice(1).map(bloc => {
    const [nom, ...brutes] = bloc.trim().split('\n');
    const champs = brutes.map(l => l.split('|'));
    return { nom, lignes: champs.map(([decalage, regle, format, jusque = '', fin, eteAvant = 0, eteApres = 0], i) => ({
      cases: [decalage, regle, format, jusque],
      fin: parseInt(fin, 36), // NaN pour la dernière ligne, qui n'a pas de fin
      avant: enSecondes(decalage) + +eteAvant,
      apres: i + 1 < champs.length ? enSecondes(champs[i + 1][0]) + +eteApres : NaN,
    })) };
  });
  const parNom = new Map(ZONES.map(z => [z.nom, z]));
  /* Tous les noms de lieux, chacun avec sa zone. */
  const LIEUX = new Map([
    ...ZONES.map(z => [z.nom, z]),
    ...RENVOIS.split('\n').map(l => l.split('=')).map(([lieu, zone]) => [lieu, parNom.get(zone)]),
  ]);
  return { ZONES, LIEUX };
})();

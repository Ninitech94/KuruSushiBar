# Kurū Sushi Bar — sajt

Statičan sajt (HTML/CSS/JS), bez build koraka. Za Netlify: publish directory je root repoa.

Lokalno: `npx serve .` ili `python -m http.server` (fontovi se ne učitavaju preko `file://`).

## Struktura

- `index.html`: sav sadržaj (jelovnik, ekipa, kontakt). Na dnu je SVG sprite sa logom i licima ekipe.
- `css/style.css`: boje i pisma iz vizuelnog identiteta (#FBF0DF, #A90002, #241F20, Inter + Times New Roman).
- `js/main.js`: izbor jezika, dan u hero rečenici, oči koje prate kursor, „gde se mota“ za ekipu, galerija, meni na telefonu.
- `js/i18n.js`: svi prevodi (EN, SR, RU).
- `img/`: ilustracija gospode (vektorizovana), OG slika, logo. `img/galerija/`: fotke za galeriju, svaka u dve veličine (`-800.jpg` za mrežu, `-1600.jpg` za uvećanje), bez EXIF podataka.
- `fonts/`: self-hosted Inter i Tinos (zamena za Times na Androidu), latinica i ćirilica.

## Šta još treba

- [x] Domen: kuru.rs (Loopia), hosting na Netlify-u

## Nova fotka u galeriji

1. Napravi `ime-800.jpg` (širina 800 px) i `ime-1600.jpg` (duža strana 1600 px) i stavi ih u `img/galerija/`.
2. U `index.html` kopiraj jedan `<li class="tile tile--photo">` i promeni putanje i ključ `g.ime`.
3. U `js/i18n.js` dodaj `"g.ime"` sa opisom fotke na sva tri jezika (to je alt tekst).

## Jezici

Podrazumevani je engleski i on je napisan direktno u `index.html`. Srpski i ruski su u `js/i18n.js`.
Element sa `data-i18n="ključ"` dobija tekst iz rečnika, `data-i18n-html` HTML, a `data-i18n-attr="alt:ključ"` atribut.
Izbor se pamti u pregledaču, a link `?lang=sr` ili `?lang=ru` otvara sajt direktno na tom jeziku.
Kad menjaš tekst, promeni ga i u `index.html` (engleski) i u `js/i18n.js` (sva tri jezika).

## Radno vreme

`js/main.js` → `HOURS`, `js/i18n.js` → `contact.hoursval`, i JSON-LD u `<head>` u `index.html`.

## Jelovnik i ekipa

Opisi jela su u `js/i18n.js` pod ključem `d.<id-jela>`. Svako jelo u `index.html` ima `data-crew="losos avokado …"`. Iz toga sekcija Ekipa računa gde se ko „mota“.
Kad dodaš jelo, dodaj i `data-crew` sa sastojcima koji imaju lice: pirinac, nori, losos, tuna, susam, tobiko,
ikura, wasabi, mango, jegulja, skamp, hobotnica, lignja, djumbir, hamachi, tamago, avokado, krastavac, daikon, sitake, asparagus.

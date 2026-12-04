# Grafokartonka – statički sajt

Pregled sajta, napisan kao predložak za razvoj (WordPress tema ili statički hosting).

## Struktura
- `index.html` – landing stranica
- `kontakt.html` – kontakt stranica sa formom
- `css/style.css` – svi stilovi; tokeni (6 boja, tipografija, razmaci) su na vrhu fajla
- `js/main.js` – sve animacije i interakcije, bez biblioteka
- `img/` – optimizovane slike

## Boje
grafit #1F1E1C · krem #F7F3EC · pesak #E8DCC8 · kraft #8A5E30 · signal #C4501C · belo #FFFFFF
Prigušen tekst: grafit 72% / krem 72%. Linije na tamnom: krem 14%.

## Font
Plus Jakarta Sans (Google Fonts), debljine 400, 600, 700 i 800.

## Slike
Sve slike su WebP (ukupno oko 270 KB). Hero slika se učitava unapred (preload), ostale tek kad se do njih skroluje (lazy).

## Prelom
Ispod 900px je mobilni raspored.

## Animacije
- **Naslov u heru:** pojavljuje se reč po reč.
- **Fotografija u heru:** ken-burns i paralaksa pri skrolu.
- **Pečat u heru:** rotira se (24s).
- **Traka sa rečima:** pokretna (40s), zaustavlja se kad se pređe mišem.
- **Pojavljivanje pri skrolu:** atribut `data-reveal`, sa varijantama `left`, `scale` i `clip`.
- **Brojač:** atribut `data-count`.
- **Talasi kartona:** iscrtavaju se (stroke-dashoffset).
- **Linija u „Kako poručiti”:** puni se dok se skroluje.
- **Sticky header:** sakriva se pri skrolu nadole.
- **Ostalo:**
  - traka napretka skrola na vrhu
  - magnetni CTA i sjaj na hover
  - glatki akordeoni (Štampa: uvek je jedan otvoren)
  - slider tima sa prevlačenjem i strelicama
  - natpis u footeru koji se pojavljuje slovo po slovo
- **Smanjeno kretanje:** sve je isključeno uz `prefers-reduced-motion`.

## TODO za developera
- Kontakt forma: povezati slanje u `js/main.js` (komentar `TODO`), na primer preko Contact Form 7 ili REST-a.
- Fotografije proizvoda: kartice u sekciji Proizvodi trenutno imaju placeholder (`.card .ph`). Zameniti ih sa `<img>`.
- Sa klijentom proveriti tekst za hromo karton i FAQ 9 (isporuka). Oba mesta su označena uglastim zagradama.
- Logo: tražiti SVG verziju, jer je trenutni PNG visok samo 41px.
- Tim: fotografije su 200×200 i prikazuju se na 64px. Za veće prikaze trebaju veće fotografije.

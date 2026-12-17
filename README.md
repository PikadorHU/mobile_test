# mobile_test

Kis böngészős játékok telefonra, egyetlen HTML-fájlként, külső függőség nélkül.

## Garázsból cég (`manager.html`)

Körökre osztott cégépítő játék. Kampány pályákkal: egy budapesti garázsból indulsz (3 év), majd egy nagyobb budapesti cégben versenytárssal (4 év), aztán befektetői pénzzel Berlinben (5 év) építed a lehető legértékesebb szoftvercéget. Havonta beosztod a csapatot ügyfélprojektekre, saját termékre, értékesítésre, karbantartásra vagy szabadságra. Közben figyeled a pénzt, a stresszt és a kódkáoszt. Telefonon egy oszlopban, tableten két vagy három oszlopban jelenik meg. A pontszámod a cégértékből a te részed.

- **Indítás:** nyisd meg a `manager.html` fájlt egy böngészőben (telefonon is). Nem kell hozzá szerver vagy internet.
- **Mentés:** automatikus, a böngésző helyi tárolójába. A kezdőképernyőn „Folytatás”.
- **Tervezési dokumentum:** [DESIGN.md](DESIGN.md). Benne van, mi volt a baj az előző változattal, a tervezési elvek, a rendszerek képletei és a balanszmérések.

### Balansz-szimulátor

A játék motorja DOM nélkül is fut, így robotok több száz futást lejátszhatnak:

```
node tools/balance-sim.mjs manager.html 300                 # minden stratégia
node tools/balance-sim.mjs manager.html 300 agency product  # csak ezek
GOALS=1 EV=1 node tools/balance-sim.mjs manager.html 100    # célok időzítése, események
```

## Mielőtt kijön (`mielott.html`)

Új koncepció: öt barát egy budapesti pincében egy évig készít egy játékot. Havonta eldöntöd, ki épít, csiszol, hajt, vállal bérmunkát, vagy kap egy szabad hónapot, amikor történik vele valami. Az életükből emlékek lesznek, az emlékekből a játék lelke. Nincs pontszám: a végén kritikák, játékoslevelek, egy epilógus emberenként és egy fénykép arról, ki maradt.

- **Indítás:** nyisd meg a `mielott.html` fájlt egy böngészőben.
- **Tervezési dokumentum:** [MIELOTT.md](MIELOTT.md).
- **Fejlesztés:** a forrás a `mielott.src.html`. Utána `node tools/build-mielott.mjs` (a portrékat a `manager.html`-ből másolja), balansz: `node tools/mielott-sim.mjs 300`.

## Egyéb fájlok

- `game.html`: ASCII amőba
- `index.html`: tesztoldal

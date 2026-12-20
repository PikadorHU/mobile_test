# mobile_test

Kis böngészős játékok telefonra, egyetlen HTML-fájlként, külső függőség nélkül.

## Garázsból cég (`manager.html`)

Körökre osztott cégépítő játék. Hétpályás kampány: a budapesti garázstól (3 év) a Felnövésen, Berlinen, a Szilícium-völgyön, Szingapúron és a Világcégen át a Butikstúdióig, mindegyik saját céllal és csillaghatárokkal (részletek: DESIGN.md, 4.10). Havonta beosztod a csapatot ügyfélprojektekre, saját termékre, értékesítésre, karbantartásra vagy szabadságra. Közben figyeled a pénzt, a stresszt és a kódkáoszt. Telefonon egy oszlopban, tableten két vagy három oszlopban jelenik meg. A pontszámod a cégértékből a te részed.

- **Végtelen mód:** mindig egy garázsból, egyedül, véletlen várossal és kevés kezdőtőkével indulsz. Legfeljebb 3 év, a vége lejárat, felvásárlás vagy csőd. Utána értékelés és trófeák jönnek (ezeket a trófeafalon nézheted meg), majd a következő pálya. Szimulátor: `LV=endless` (egy városra: `CITY=sv`).
- **Indítás:** nyisd meg a `manager.html` fájlt egy böngészőben (telefonon is). Nem kell hozzá szerver vagy internet.
- **Mentés:** automatikus, a böngésző helyi tárolójába. A kezdőképernyőn „Folytatás”.
- **Tervezési dokumentum:** [DESIGN.md](DESIGN.md). Benne van, mi volt a baj az előző változattal, a tervezési elvek, a rendszerek képletei és a balanszmérések.

### Balansz-szimulátor

A játék motorja DOM nélkül is fut, így robotok több száz futást lejátszhatnak:

```
node tools/balance-sim.mjs manager.html 300                 # minden stratégia
node tools/balance-sim.mjs manager.html 300 agency product  # csak ezek
GOALS=1 EV=1 node tools/balance-sim.mjs manager.html 100    # célok időzítése, események
LV=grow node tools/balance-sim.mjs manager.html 200 vc        # egy pálya (kulcs: garage, grow, berlin, sv, asia, global, boutique), csillagarányokkal
```

## Egyéb fájlok

- `game.html`: ASCII amőba
- `index.html`: tesztoldal

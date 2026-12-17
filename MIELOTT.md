# Mielőtt kijön – tervezési dokumentum

Egy év, egy pince, öt ember. Öt barát egy budapesti pincében egy évig készít egy játékot, a **Lámpást**, egy világítótorony-őrről, aki minden éjjel meggyújtja a fényt valakinek, akit nem ismer. A játékos a stúdió vezetője: ő tartja össze a csapatot.

Fájl: `mielott.html` (egy fájl, telepítés és hálózat nélkül, telefonra tervezve). A forrás a `mielott.src.html`; a portrékat a `tools/build-mielott.mjs` másolja be a `manager.html`-ből.

## A kérdés, amit a játék feltesz

> Mennyit ér neked a siker, és kinek a kárára?

A „Garázsból cég” arra kérdez rá, hogyan lesz a legértékesebb a cég. Ez a játék a kérdés másik oldaláról szól. Ugyanaz a menedzserváz (beosztás, pénz, kockázat), de a mérce nem egy szám, hanem az, **ki marad a fényképen**, és **mit visz magával a játék** abból, ami velük történt.

## Tervezési pillérek

1. **Kicsi és véges.** 5 ember, 12 hónap, egy játék. Egy futás 15–20 perc. Nincs felvétel, nincs bővítés: akit elveszítesz, azt nem pótolja senki.
2. **Az élet nem költség, hanem nyersanyag.** A szabad hónapban („Élet”) nem termel az illető, de történik vele valami. Ebből lesz az emlék, és az emlékből lesz a játék lelke. Ez a fő mechanikai csavar: a csapat jólléte nem szorzó, hanem tartalom.
3. **Olvasható döntések, nem olvasható érzések.** Minden választásnál látszik a következmény (szikra, pénz, tartalom, emlék). Azt viszont, hogy az emlék mit jelent, a játékos a végén, a játékosok leveleiből tudja meg.
4. **Nincs pontszám.** A végén egy kritikusi szám, a játékosok szeretete, a bevétel, egy epilógus emberenként, és egy fénykép. A fényképen ott vannak, akik maradtak, és üres hely, ahol a többiek álltak volna.
5. **Szerzői, nem procedurális.** A történetek kézzel írottak, hónaphoz és emberhez kötöttek. A véletlen csak a számok kis szórásában van, nem a jelentésben.

## A hurok

**Havonta:** mindenkinek egy feladat.

| Feladat | Hatás | Szikra |
|---|---|---|
| 🔨 Építés | tartalom (a torony emeletei) | −7 |
| ✨ Csiszolás | csiszoltság, legfeljebb a kész tartalomig | −6 |
| 🔥 Hajtás | 1,8-szoros építés | −20 |
| 💼 Bérmunka | 900 000 Ft × szakértelem | −8 |
| 🌿 Élet | nincs munka, a személyes szál halad, emlék születik | +26 |

Teljesítmény = 4,6 × szakértelem × (0,55 + 0,45 × szikra/100). A fáradt ember kevesebbet ad, de nem nullát: a kiégés nem lassú romlás, hanem szakadék. **0 szikránál az ember elmegy**, búcsújelenettel, és a többiek szikrája −12.

Szakértelem: Zsófi (grafika) jól csiszol, Dani (kód) a legjobb csiszoló, Marci (zene) és Lili (írás) építés közben lelket is ad, Kristóf (producer) a bérmunkában a legerősebb.

**Hónap végén:** esti jelenet a pincében, két mondat a csapattól (a szikrájuk szerint), könyvelés, aztán a személyes jelenetek és a hónaphoz kötött események.

**A torony:** minden 20 tartalom egy kész emelet, és benne egy szoba. Egy szobába egy emlék fér. A beszőtt emlék lelket ad (+8…17), és a gazdája szikráját +10-zel növeli, mert látja magát a játékban. Öt szoba van, de egy futásban 15–20 emlék keletkezhet, ezért **választani kell, kinek az élete kerüljön a játékba.**

## A zene

Marci főtémája WebAudióval, eljárással szól: 66 BPM, 8 ütem, Am–F–C–G–Am–F–G–Am. Alapból csak egy halk pad és egy pengetett dallam. **Minden beszőtt emlék egy réteget ad hozzá, a gazdája szerint:**

| Kié az emlék | Réteg |
|---|---|
| Zsófi | hullámok (szűrt zaj, lassan hullámzó hangerővel) |
| Dani | szívverés minden ütem elején |
| Marci | gitár: nyolcados akkordbontás |
| Lili | harangok: ritka ellenszólam |
| Kristóf | basszus |

Ha egy embertől több emlék is bekerül, az ő rétege hangosabb lesz. Két emlék a zenét is megváltoztatja. A **Repedt fedlap** után a gitár recseg, a **Félbehagyott dal** után pedig a dallam nem zár le az utolsó ütemben, hacsak a **Befejezett dal** is be nem került. A torony alatt mindig látszik, miből áll éppen a főtéma. Megjelenéskor a hangzás kifényesedik.

Effektek: halk koppanás a feladatválasztásnál, harang a hónap végén, új emléknél és beszövéskor, három lefelé tartó hang a búcsúnál. A 🔊 gombbal kikapcsolható, a beállítás megmarad. Háttérbe tett lapon a hang szünetel.

## Személyes szálak

Mindenkinek három szabad hónapos jelenete és egy hónaphoz kötött válsága van. Minden jelenetben két választás, mindkettő emléket ad, csak mást.

| Ki | Szál | Válság |
|---|---|---|
| Zsófi, grafikus | a nagymamája, a padláson talált tengerészlevelek, a rétes | 6. hó: a nagymama kórházba kerül |
| Dani, programozó | apa lesz: ultrahang, kiságy, a név | 8. hó: korábban jön a baba |
| Marci, zene | a régi zenekar, az apja gitárja, az első szólókoncert | 4. hó: a zenekar turnéra hívja |
| Lili, író | a bátyja Londonban, aki nem ír | 9. hó: újraírná az egész történetet |
| Kristóf, producer | a táblázat utolsó sora, az anyja kérdése, a pincebuli | 7. hó: egy bank elcsábítaná |

A válságokban a „jó” döntés mindig drága: hónapokra elengedni valakit, kidobni kész tartalmat, lemondani a pénzről. A „hatékony” döntés pedig a szikrába kerül, és egy szomorúbb emléket hagy maga után.

## A stúdió eseményei

Beázás (2.), pályázat (3.), kiadói ajánlat bolttal és bevételmegosztással (5.), közösségi gyűjtés, aminek az eredménye a lelken és a tartalmon múlik (6.), fesztivál (9.), egy streamer, aki a csiszoltságot próbálja ki élőben (10.), és az utolsó hónap kérdése: mindenki hajt, kiadjátok úgy, ahogy van, vagy halasztotok (11.).

## Pénz

Indulás 5,5 M Ft, havi kiadás fejenként 300 000 Ft bér és 150 000 Ft bérleti díj, nagyjából 3 hónapra elég. Ha két egymást követő hónap végén mínuszban van a kassza, a pince bezár, és a játék **úgy jelenik meg, ahogy van**. Nincs „game over” képernyő: a történet akkor is véget ér.

## A megjelenés

- **Kritikusok** = 30 + 0,33 × tartalom + 0,3 × csiszoltság + 0,05 × lélek, −8, ha a csiszoltság a tartalom 45%-a alatt van.
- **Játékosok:** a lélek, plusz a csapat átlagos szikrájának nyolcada („a csapat kedve átjön”). Hűvösek / kedvelik / szeretik / imádják.
- **Levelek:** minden beszőtt emlékhez tartozik egy játékoslevél. Ez a játék érzelmi kifizetése: itt derül ki, hogy a hajnali négyes pálya alatt valaki a babáját altatta.
- **Bevétel:** a kritikából és a lélekből; a kiadó elviszi a részét. Ha a maradék és a bevétel együtt legalább 25 M Ft, a pince marad.
- **Epilógus:** emberenként három változat. Elment; jól van (legalább két szálat megélt, és maradt szikrája); fáradt.
- **A fénykép:** akik maradtak, a pince lépcsőjén.

## Balansz

`node tools/mielott-sim.mjs 300` három robotstratégiát játszat végig:

| Stratégia | Bezár | Marad | Kritika | Lélek | Szoba |
|---|---|---|---|---|---|
| Gondos: forgatja a szabad hónapokat, figyel a pénzre | 0% | 5/5 | ~84 | ~76 | 4 |
| Hajcsár: hajtás és bérmunka, soha nincs élet | 100% | 0/5 | ~55 | ~17 | 1 |
| Ember: sok szabad hónap, kevés munka | 0% | 5/5 | ~75 | ~63 | 3 |

A hajcsár stratégia azért bukik el, mert a csapat a 6–7. hónap körül egyszerre ég ki és megy el. A sok szabad hónap biztonságos, de a torony nem épül fel, így nincs hova tenni az emlékeket. A jó játék a kettő ritmusa.

## Mit vettem át, és mit nem

- **Átvettem** a „Garázsból cég” rajzolt portréit, az olvasható kockázat elvét (minden választáson címkék), a DOM nélküli motort és a robotos balanszmérést.
- **Kihagytam** mindent, ami csak szorzót adott: irodafejlesztéseket, hírnevet, kódkáoszt, hiteleket, felvételt. Ami maradt, azt mind a képernyőn látni: a pincét, a tornyot, az arcokat.

## Továbbfejlesztési ötletek

- Egy második év a túlélő stúdióval, ahol a régi epilógusok új szálakat nyitnak.
- A beszőtt szobák belső képei (Zsófi rajzai) a torony nézetben.

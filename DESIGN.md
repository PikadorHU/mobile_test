# Garázsból cég 2.0 – tervezési dokumentum

Körökre osztott cégépítő játék telefonra. Egy garázsból indulsz, és 36 hónap alatt kell felépítened a lehető legértékesebb szoftvercéget. A játék egyetlen fájl (`manager.html`): telepítés és hálózat nélkül fut, az állás a böngészőben mentődik.

Ez a dokumentum leírja:
- mi nem működött az első változatban;
- milyen elvek mentén terveztem újra a játékmenetet;
- hogyan épülnek fel a rendszerek;
- hogyan mértem a balanszot.

---

## 1. Kiindulópont: mi volt a baj az 1.0-val

Az eredeti játékot egy fej nélküli robottal mértem: a játék kódja DOM nélkül futott, stratégiánként 400 véletlenmaggal.

| Stratégia | Győzelem | Csőd | Döntés nélküli körök |
|---|---|---|---|
| Naiv | 1% | 2% | 57% |
| Alap | 6% | 2% | 42% |
| „Spam”: minden héten ingyenes refaktor + pihenés + túlóra | **84%** | – | – |

Diagnózis:

1. **Domináns stratégia.** A refaktor és a pihenés minden héten ingyen elérhető volt, ezért a legjobb játék az volt, ha mindig ugyanazt nyomod. Ahol van egy mindig helyes válasz, ott nincs döntés.
2. **Nincs tét.** A csőd gyakorlatilag nem fordult elő (2%), így a pénz nem volt valódi korlát.
3. **Túl hosszú, túl üres.** 156 heti kör, futásonként 110–154 kattintás. A körök 42–57%-ában nem volt mit eldönteni.
4. **Láthatatlan következmények.** A játékos nem látta előre, mit okoz egy döntése. A kódban volt egy hatástalan sor is (`power = power`).
5. **Egyetlen, passzív győzelmi feltétel.** „1,1 millió € készpénz 12 hétig”: ez felhalmozásra ösztönöz, nem építkezésre.

## 2. Tervezési pillérek

1. **Minden kör egy valódi döntés.** Havi körök, 36 hónap (3 év). Egy futás 10–20 perc, és nincs „továbbnyomkodós” kör.
2. **Olvasható kockázat.** Minden fontos szám előre látszik:
   - a projektek várható elkészülte a határidőhöz képest;
   - a stressz a hónap végén;
   - a felmondási esély;
   - az éles hiba esélye;
   - a várható egyenleg és a kifutás.

   A meglepetés az eseménykártyákból jön, nem a rejtett szabályokból.
3. **Két üzleti modell feszültsége.** Az ügyfélmunka biztos, azonnali pénz. A saját termék lassú és bizonytalan, de a havi visszatérő bevétele sokszorosát éri a cégértékben. A legjobb játék a kettő ügyes keverése.
4. **Emberek, nem erőforrások.** Tulajdonságok, stressz, fejlődés, béremelési igény, felmondás. A csapat beosztása a fő döntés.
5. **Rövid, újrajátszható futások.**
   - Változatos események és ajánlatok.
   - Feloldható alapítók.
   - Kitüntetések.
   - Napi kihívás (mindenkinek ugyanaz a véletlenmag).
   - Pontszám: a cégértékből a te részed.

## 3. A játékhurok

**Havi hurok (perc):**
1. Beosztod az embereket (ügyfélprojekt, saját termék, értékesítés, karbantartás, szabadság, befektetői tárgyalás).
2. Elfogadsz vagy elengedsz ajánlatokat; felveszel, elbocsátasz; költözöl; állítod a marketinget.
3. Lezárod a hónapot.
4. Havi jelentés: bevételek és kiadások soronként, leszállított munkák, szintlépések, teljesített célok.
5. Néha egy döntéskártya: a választások hatása előre látszik, a kockázatosaknál az esély is.

**Középtávú hurok (negyedév):**
- 16 mérföldkő jutalmakkal. A következő mindig a képernyő tetején áll, így a cél egyben útmutató is.
- 5 lépcsős irodalétra.
- A hírnév nagyobb munkákat nyit meg.
- Az első leszállított projekt oldja fel a saját terméket.

**Hosszú hurok (futás):**
- 36 hónap után a pontszám = cégérték × részesedés.
- Közben jöhet felvásárlási ajánlat (exit).
- A rang, a kitüntetések és a legjobb eredmény megmarad.
- Új alapítók nyílnak meg.

## 4. Rendszerek

### 4.1 Munka és csapat

- **Munkapont/hó** = tudás (1–5★) × 4 × tulajdonság × stresszszorzó × kódkáosz-szorzó × (hajtásban 1,3).
  - Stresszszorzó: 60% fölött 0,85, 80% fölött 0,65.
  - Kódkáosz-szorzó: 1 − kódkáosz/200, legalább 0,5.
- **Brooks-törvény:** projekten fejenként −8% hatékonyság, terméken −5%, legfeljebb −40%. Nem éri meg mindenkit egy feladatra tenni.
- **Bér** = (600 + 500 × tudás) €/hó × tulajdonság. A felvételi díj fél havi bér, a végkielégítés egy havi bér, és elbocsátáskor a többiek stressze +5.
- **Fejlődés:** dolgozva 10 tapasztalat/hó, ami mentor mellett másfélszeres, juniornál kétszeres. A szintlépéshez 20 + 20 × tudás kell. Szintlépés után béremelést kérnek: ez esemény.

| Tulajdonság | Hatás |
|---|---|
| Precíz | 10%-kal lassabb, kódkáosz ×0,4 |
| Gyors kezű | +25% tempó, kódkáosz ×2 |
| Zseni | +40% tempó, stressz ×1,5, bér ×1,3 |
| Csapatjátékos | a társak stressze −3/hó |
| Mentor | a társak másfélszer gyorsabban fejlődnek |
| Értékesítő | értékesítés ×2,2, kód ×0,8 |
| Lelkes junior | kétszeres tanulás, bér ×0,8 |
| Rendíthetetlen | feleannyi stressz |

**Tempó és besegítés:**
- Mindenkinek beállítható a tempója: **lazább** tempóban 60% teljesítmény, de projekten csak +3 stressz (+7 helyett), és kevesebb tapasztalat.
- **Besegít, ahol kell** (a korábbi „nincs feladata” helyett): 35% teljesítménnyel oda megy, ahol a legnagyobb a lemaradás (csúszó projekt, különben a termék, különben karbantartás), közben a stressze −8. A szabadság gyorsabban pihentet, de nem termel.
- A projekt- és termékkártyák személyenként mutatják, ki mennyi pontot tesz hozzá.

**Stressz havonta:**

| Tevékenység | Változás |
|---|---|
| Szabadság | −40 |
| Nincs feladata | −12 |
| Projekt vagy termék | +7 |
| Értékesítés | +5 |
| Karbantartás | +3 |
| Befektetői tárgyalás | +8 |

Módosítók:
- Hajtás +10.
- Csúszó projekt +4.
- Az iroda nyugalma −0…−3.
- Hibrid munka −1.
- Mínuszos kassza +8.

Következmények:
- 70% fölött 8%, 85% fölött 30% havi felmondási esély. Hűséges embernél ez a fele.
- Az alapító 100%-nál kiég, és egy hónapig kényszerpihenőn van.
- A „kötelező szabadság” kapcsolóval a 70% fölöttiek automatikusan pihennek. Ez kényelmi funkció a nagy csapathoz, nem csalás: a kieső munka valódi ár.

### 4.2 Kódkáosz

- Minden fejlesztési munkapont 0,12 kódkáoszt termel. Ezt a tulajdonság és a hajtás (×1,6) szorozza.
- A karbantartás csökkenti; előbb az üzemeltetési szerződések igényét szolgálja ki.
- **Éles hiba esélye** = (kódkáosz/100)² × 0,8, havonta.
  - 30-as kódkáosznál 7%, 50-nél 20%, 70-nél 39%.
  - Ára: javítási költség, −3 hírnév, élő terméknél −5% felhasználó.
- A kódkáosz a termék lemorzsolódását is növeli: +kódkáosz/800 havonta. 40-es kódkáosz +5% lemorzsolódást jelent.
- A kódkáosz lassít is (kódkáosz-szorzó), tehát önmagát gerjeszti.

### 4.3 Ügyfélmunka

| Szint | Munkák | Munkapont | Határidő | Díj/pont |
|---|---|---|---|---|
| Kis munka | Bemutatkozó oldal, céges weboldal | 6–20 | 2 hó | 300 € |
| 1★ | Webshop, foglalási rendszer | 26–40 | 3 hó | 320 € |
| 2★ | Mobilapp, ügyfélportál | 48–70 | 4 hó | 340 € |
| 3★ | Banki integráció, logisztikai rendszer | 85–120 | 5 hó | 390 € |
| 4★ | Vállalatirányítási rendszer | 150–190 | 6 hó | 430 € |

A táblázat csak példákat mutat. Összesen 100 féle munka van (`JOB_TIERS`), szintenként 14–22, a komolyaktól a nonszenszekig (kutyaugatás-fordító, időgép-időpontfoglaló). Mindegyiknek van egy egymondatos leírása, ez az ajánlaton dőlt betűvel látszik. A szint adja a határidőt és a pontdíjat, a pontszám-tartomány munkánként változik.

Ajánlatok:
- **Havi ajánlatszám** ≈ 0,8 + hírnév/40 + értékesítés/5 + marketing.
- **Elérhető szint** = hírnévcsillagok, +1, ha az értékesítés legalább 4.
- Egy ajánlat két hónapig él, a tábla legfeljebb 6 ajánlatot mutat.

Projektek:
- **Előleg:** a díj 30%-a azonnal. A többi leszállításkor jár.
- **Csúszás:** havonta −2 hírnév és 15% kötbér a hátralévő díjból. Három késett hónap után az ügyfél felbontja a szerződést (−8 hírnév).
- **Minőség:** az átlagos tudás emeli; a kódkáosz, a hajtás és a késés rontja. Ha a csapat többet tudna, mint ami még hátravan (kihasználtság u = maradék / havi teljesítmény), és u 50% alá esik, laza a hónap: t = u / 0,5, stresszváltozás = alap × t + (−4) × (1 − t). 50% felett a szokásos stressz jár. Pl. 5 pont maradt, 17-et tudnának (u ≈ 29%): kb. +2,5 stressz +7 helyett; ha szinte nincs dolguk: −4. Ugyanez érvényes az MVP-re. A határidő előtti befejezés hónaponként +0,05 minőséget ad, legfeljebb két hónapig (+0,1). Ez dönti el a hírnévjutalmat és az üzemeltetési ajánlat esélyét.

Címkék (az ajánlatok felén):

| Címke | Hatás |
|---|---|
| Sürgős | −1 hó határidő, +50% díj |
| Kockázatos | +40% díj, 30% eséllyel nem fizetik ki a végszámlát |
| Visszatérő | jó munkáért nagyobb megbízással jönnek vissza |
| Referencia | dupla hírnév, −15% díj |
| Igényes | +20% díj, a minőség dupla súllyal számít |
| Rugalmas | +1 hó határidő, −5% díj |
| Csak hölgyek (ritka, a címkék ~4%-a) | +15% díj. Férfi kolléga csak női ruhában dolgozhat rajta: −20% tempó, +4 stressz/hó. Mindenkinek van neme (`sex`), az alapítónak is. |

**Nemek:** minden ember `sex` mezőt kap ('f'/'m'). Felvett embernél ez a keresztnévből jön (`FEMALE` lista), az alapítónál a kezdőképernyőn választott arcból: a 0–71. portré női, a 72–143. férfi. Arcválasztás nélkül a véletlen portréból adódik. A portré mindig a nemhez illik, a régi mentéseknél a nem betöltéskor pótlódik.

**Fázisos projektek:**
- A 100 pontos vagy nagyobb munkák fázisosak (a 3★-osak egy része és minden 4★-os): *Tervezés 🎨 (25%) → Fejlesztés (55%) → Tesztelés (20%)*.
- A tervezési fázis grafikust kér. Ha nincs grafikus a projekten, csak 70%-os tempóban halad (a besegítők munkája is).
- **Párhuzamos munkacsomagok:** a fejlesztési fázis annyi csomagra bomlik (*Backend, Felület, Integráció*, legfeljebb 3), ahány legalább 30 pontos rész kijön belőle. 2-nél kevesebb csomagnál nincs szétbontás: 109 pont alatt egyben marad, 165 ponttól 3 csomag. A munka egyenlően oszlik el.
  - Mindenki egy csomagon dolgozik. A kártyán rögzíthető, különben az „auto” a legnagyobb lemaradásúra teszi.
  - Az egyeztetési veszteség (Brooks, csapatvezető) csomagonként számít, tehát a szétterített csapat hatékonyabb.
  - Akinek kész a csomagja, a hónap hátralévő részében 50%-kal segít a többinek. Ha minden csomag kész, a maradék teljes értékkel a tesztelésre megy.
  - A fázis akkor zárul, ha minden csomag kész.
  - Mérés: 1 fő ugyanannyi idő alatt végez, mint eddig. 2–3 fővel egy 100 pontos 3★-os munka kb. 10%-kal gyorsabb, az ügynökségi bot medián pontszáma változatlan (978k).
- **Zászlóshajó-tender:** évente egyszer (a 6., 18., 30. … hónapban) érkezik, ha a hírnév legalább 2★, és nincs már ilyen ajánlat vagy futó projekt. Két hónapig él.
  - Mérete 240–320 pont, a határidő 8 hónap, 480 €/pont. Fázisos és 3 csomagos.
  - Jó leszállításért +12, kiválóért +18 extra hírnév jár a szokásoson felül.
  - Ha az ügyfél a csúszás miatt felbontja: a díj 15%-a kötbér, és további −12 hírnév.
  - Mérés (150 futás): az ügynökségi bot futásonként átlagosan 0,6-ot vállal el és 0,34-et szállít le, bukás nincs. A pontszámok változatlanok. A szimulátor kiírja a „zászlóshajó elvállalt/kész/bukott” számokat.
- **Külsős grafikus:** a projektkártyán bérelhető a tervezési fázisra. Havidíja egy 3★-os grafikus bérének másfélszerese (Budapesten 3 150 €/hó). Teljes tempót ad, de design-bónuszt nem: az csak a saját grafikussal jár. A tervezés végén magától lejár, és közben bármikor lemondható.
- Minden lezárt, nem utolsó fázis után 20% részszámla jár (30% előleg + 20% + 20% + 30% végszámla). Ettől jobb a pénzfolyam, és a grafikus felvétele a nagy munkáknál valódi döntés lesz.
- Balansz (150 futás): a grafikust nem vevő ügynökségi bot medián pontszáma változatlan (971k), a bukott projektek átlaga 0,3-ról 0,7-re nőtt.

**Üzemeltetési szerződés:**
- Jó minőségű leszállítás után az ügyfél havidíjas üzemeltetést ajánlhat. A díj a projekt méretével nő, a szerződés 12 hónapos.
- Havi karbantartási munkapontot igényel. Ha nem jut rá ember, az ügyfél felmondhat.
- Lejáratkor 60% eséllyel meghosszabbítják, 10%-kal drágábban, ha végig ki volt szolgálva.

Az ügynökségi modell így is felépíthet visszatérő bevételt.

### 4.4 Saját termék

Az első leszállított projekt után indítható, 3 000 €-ért. Három ötlet közül választhatsz egyet.

| Ötlet | MVP | Ár/fő/hó | Piac | Hirdetési költség/fő | Lemorzsolódás | Szájhagyomány |
|---|---|---|---|---|---|---|
| Időpontfoglaló | 45 | 19 € | 1 200 | 160 € | 3,0% | 0,8 |
| Számlázó | 65 | 15 € | 3 000 | 120 € | 2,5% | 0,9 |
| Projektkezelő | 90 | 39 € | 1 500 | 380 € | 2,2% | 1,0 |
| Menzaapp | 70 | 4 € | 30 000 | 14 € | 8,0% | 1,6 |
| Edzésnapló | 55 | 6 € | 18 000 | 24 € | 6,5% | 1,3 |
| AI ügyfélszolgálat | 120 | 149 € | 450 | 1 300 € | 3,0% | 0,7 |

**Élesítés:**
- A kezdő minőség a fejlesztők átlagos tudásától és a kódkáosztól függ.
- A **piaci illeszkedés** rejtett, és csak élesítéskor derül ki: 0,3–1,6 (gyenge, közepes, erős, kiváló). Ez a játék fő „pókerlapja”.
  - A béta-teszt esemény javít rajta, a jó minőség is.
  - Rossz illeszkedésnél **pivot** jön szóba: 2 000 €, új ötlet, a kód 35%-a megmarad.

**Növekedés havonta:**
- *fizetett* = marketingkeret / hirdetési költség × hatékonyság × illeszkedés × minőség;
- *organikus* = piac × 0,003 × szájhagyomány × illeszkedés × minőség × hírnév;
- *szájhagyomány* = felhasználók × 0,025 × szájhagyomány × illeszkedés × minőség;
- az új felhasználókat a telítettség (1 − felhasználók/piac) csökkenti;
- *lemorzsolódás* = alap × (1,4 − minőség/100) × (1,3 − 0,3 × illeszkedés) + kódkáosz/800.

**Bevétel:** MRR × 0,9 (fizetési díjak után).

**Minőségkopás:** havonta 1,5 + MRR/4000. A fejlesztés hozama a minőséggel csökken, így nagyjából 8 000–10 000 € MRR-enként kell egy 3★-os fejlesztő a szinten tartáshoz. Ez megakadályozza, hogy egy termék magától nőjön a végtelenségig. A skálázás csapatot igényel.

**Terjeszkedés:**
- Feltétel: Iroda, 8 000 € MRR, 50 000 €.
- Háromszoros piac, de −10 minőség.

### 4.4b A termék költségei

- **Indulás típusonként** (a pálya bérszorzójával): üzleti szoftver 3 000 € (fejlesztői eszközök), mobilapp 6 000 € (tesztkészülékek, fejlesztői fiókok), játék 9 000 € (motorlicenc, grafikai csomagok).
- **Üzemeltetés:** élő terméknél a felhasználók terhelést jelentenek: üzleti szoftveren 1, mobilappon 0,15, játékon 0,08 egység fejenként. 400 egység = 1 csomag. Felhőben az első csomag 100 €, a többi 300 €/hó (bérleti szorzóval).
- **Saját szerver:** 12 000 €, 4 csomagot vált ki, havi 100 € áram, legfeljebb 6 darab.
- **Saját adatközpont:** 200 000 €, Iroda kell hozzá. Havi 1 500 € fejében korlátlan kapacitás, 20%-kal ritkább éles hiba, +3 hírnév. A szervereket kiváltja.
- Szimuláció: a terméken alapuló stratégiák pontszáma 0–7%-kal romlik. A berlini „product” robot csődaránya 24%-ról 27%-ra nő.

### 4.5 Marketing

| Szint | Költség/hó | Hírnév/hó | Plusz ajánlat/hó | Hirdetési hatékonyság |
|---|---|---|---|---|
| Nincs | 0 | 0 | 0 | – |
| Kicsi | 1 000 € | +0,6 | +0,2 | 100% |
| Közepes | 3 000 € | +1,2 | +0,4 | 90% |
| Nagy | 8 000 € | +2,0 | +0,7 | 75% |
| Óriási | 20 000 € | +3,0 | +1,0 | 60% |

- A hírnév magas szinten egyre lassabban nő.
- A csökkenő hatékonyság miatt a maximális költés nem automatikusan jó döntés.

### 4.6 Iroda

| Iroda | Hely | Bérleti díj | Költözés | Nyugalom | Feltétel |
|---|---|---|---|---|---|
| Garázs | 2 | 300 € | – | 0 | – |
| Coworking | 4 | 1 200 € | 2 000 € | −1 stressz | – |
| Kis iroda | 7 | 2 800 € | 6 000 € | −1 | 25 hírnév vagy 2 000 € MRR |
| Iroda | 11 | 5 500 € | 15 000 € | −2 | 45 hírnév vagy 8 000 € MRR |
| Székház | 16 | 11 000 € | 40 000 € | −3 | 65 hírnév vagy 25 000 € MRR |

- A feltétel kétféle úton teljesíthető: az ügynökség hírnévvel, a termékcég bevétellel lép feljebb.
- Költözéskor mindenki stressze −15, a hírnév +2.
- Nagy irodában jobb jelöltek jönnek.

### 4.6b Irodafejlesztések

Pénznyelő a felhalmozott készpénzre: egyszeri beruházások és havi juttatások kis, állandó bónusszal (Cég fül → Irodafejlesztések). Az árak a pálya bérleti szorzójával skálázódnak, költözéskor megmaradnak.

| Fejlesztés | Ár | Fenntartás | Hatás | Feltétel |
|---|---|---|---|---|
| Kávégép | 800 € | – | −1 stressz/hó | – |
| Gyorsabb internet | 1 500 € | 150 €/hó | +3% teljesítmény | – |
| Erősebb gépek, két monitor | 6 000 € | – | +4% teljesítmény | csak gépcsere nélküli pályán |
| Ergonomikus székek | 5 000 € | – | −1 stressz/hó | Coworking |
| Konyha | 8 000 € | – | −1 stressz/hó | Kis iroda |
| Gyümölcs és péksütemény | – | 40 €/fő/hó | −1 stressz/hó | Konyha (lemondható) |
| Build- és tesztszerver | 15 000 € | 400 €/hó | +3% teljesítmény, −15% kódkáosz | Kis iroda |
| Biztonsági rendszer | 25 000 € | 600 €/hó | −25% éleshiba-esély, nincs hackertámadás | Kis iroda |
| Képzési keret | – | 150 €/fő/hó | +25% tapasztalat | Coworking (lemondható) |
| Pihenőszoba | 20 000 € | – | −1 stressz/hó, szabadság −45 | Iroda |

Szimuláció (200 futás): a fejlesztéseket vásárló robot medián pontszáma 10–18%-kal jobb, kevesebb a felmondás, a csődarány nem változik.

### 4.6c Pályánként feloldódó lehetőségek

Minden pálya hoz egy-két új lehetőséget. A későbbi pályákon a korábbiak is megmaradnak, a 6. pályán (és a jövőbeli végtelen módban, `S.endless`) minden elérhető. Az ár a pálya bérszorzójával skálázódik.

| Pálya | Lehetőség | Ár | Hatás |
|---|---|---|---|
| 1. | Hitel előtörlesztése | a hátralévő részletek 95%-a | nincs több havi részlet |
| 2. | Csapatépítő út | 1 500 €/fő, évente egyszer | mindenki stressze −30, 50% eséllyel valaki hűséges lesz |
| 2. | Fejvadász | 10 000 €, négyhavonta | három új jelölt +2 szinttel, ritka tulajdonságok is |
| 3. | Külső tesztcsapat | 9 000 €/hó | +1 termékminőség havonta, −20% kódkáosz, −30% éleshiba-esély |
| 4. | Kiszervezett ügyfélszolgálat | 6 000 € + 0,1 €/felhasználó havonta | −20% lemorzsolódás |
| 5. | Cégfelvásárlás (az emberek a normál jelöltek erejével jönnek, hűségesek, és összeszokott csapatként együtt +10% teljesítmény, −2 stressz) | felhasználónkénti árbevétel × 12 × max(2, ARR-szorzó) × 1,1, plusz 4 000 € csillagonként | felhasználók a termékhez (a piac 2–7%-a), a 2–4 fős csapatukból válogathatsz (akit nem veszel át, 2 hónapig díj nélkül felvehető jelölt marad), +2 hírnév; félévente két új célpont |

Szimuláció (150 futás, vc): a legtöbb pályán ±10%-on belül marad a pontszám. Szingapúrban a 3 csillag aránya 19%-ról 33%-ra nő: a drága szolgáltatások ott sokat érnek.

### 4.7 Pénzügyek

- **Csőd:** ha két egymást követő hónap végén mínuszban vagy. Az első mínuszos hónap figyelmeztetés, és jöhet egy uzsorás gyorskölcsön-ajánlat (15 000 €, 4 × 4 500 €).
- **Bankhitel:**
  - Kisvállalkozói hitel: 20 000 €, 12 × 1 850 €, legalább 10 hírnév kell.
  - Fejlesztési hitel: 80 000 €, 12 × 7 400 €, legalább 40 hírnév kell.
- **Angyalbefektető** (esemény): 40 000 € 15%-ért. Alkudozással 50% eséllyel 10%-ért.
- **Seed kör:** élő termék és legalább 2 500 € MRR kell hozzá.
  - Pre-money érték = cégérték × 1,3, legalább 400 000 €.
  - 30%-nyi pénzt fektetnek be, ami nagyjából 23% részesedés.
- **A sorozat:** 15 000 € MRR és Iroda kell hozzá.
  - Pre-money érték = cégérték × 1,6, legalább 3 millió €.
  - Nagyjából 26% részesedés.
- **A tárgyalás** egy hónapra leköti az alapítót.
  - Esély: alap + hírnév + növekedés + tulajdonság, mínusz a stressz. Előre látszik.
  - Kudarc után két hónapot várni kell az újabb próbálkozással.
  - A sikeres tárgyalás után jön az ajánlat, amit alá lehet írni, meg lehet alkudni, vagy el lehet utasítani.
- **Felvásárlási ajánlat:** a 12. hónaptól, legalább 600 000 € cégértéknél, a cégérték 1,3–1,8-szorosáért. Ha elfogadod, a futás azonnal véget ér.

### 4.8 Cégérték és pontszám

Cégérték = készpénz + termék + ügyfélkör + csapat − hátralévő hitel, ahol:
- **Termék** = MRR × 12 × szorzó, a szorzó = (2 + minőség/30) × (1,5 − 10 × lemorzsolódás), 0,5 és 1,3 közé szorítva. MVP-ként a készültség × 15 000 €.
- **Ügyfélkör** = az utolsó 6 hónap projektbevétele × 1,5 + hírnév × 1 000 € + üzemeltetési díjak × 24.
- **Csapat** = alkalmazottanként tudás × 3 000 €.

**Pontszám** = cégérték × a te részesedésed. Exitnél a vételár × részesedés, csődnél 0.

**Rangok:**
| Pontszám | Rang |
|---|---|
| – | Hobbiprojekt |
| 25 000 € | Kisvállalkozó |
| 100 000 € | Helyi sikersztori |
| 300 000 € | Feltörekvő cégvezető |
| 1 millió € | Milliomos alapító |
| 3 millió € | Tech-sztár |
| 10 millió € | Unikornis-vadász |

**Alapítók:**
- **A kódoló:** 3★, 8 000 €.
- **Az üzletember:** 2★, háromszoros értékesítő, jobb befektetői esély. Egy befejezett futás után nyílik meg.
- **A visszatérő:** 30 000 € és jó hírnév, de csak 90% részesedés. 500 000 € pontszám után nyílik meg.

**Kitüntetések (9):**
- Túlélő
- Milliomos
- Unikornis-vadász
- Bootstrap: 500 000 € befektető nélkül
- Exit
- Családias légkör: 6 felvétel, felmondás nélkül
- Tiszta kód
- SaaS-király: 50 000 € MRR
- Főnixmadár: visszakapaszkodás a mínuszból

### 4.9 Események

- 29 helyzethez kötött kártya, a 2. hónaptól havonta 65% eséllyel. Átlagosan 20–25 döntés futásonként.
- Minden kártyának van feltétele (például csak élő termék mellett), várakozási ideje, és egy részük futásonként csak egyszer jön.
- **Minden választás hatása előre látszik** színes címkéken: zöld a jó, piros a rossz. A kockázatos választásoknál mindkét kimenet és az esélye is.
- Van késleltetett hatás is: például a pályázat eredménye három hónap múlva derül ki.
- Példák:
  - Elcsábítanák a legjobb emberedet: béremelés, részesedés vagy elengedés.
  - Bővülne a projekt menet közben.
  - Éjféli leállás.
  - Versenytárs jelenik meg.
  - Tech-blog interjú: induló felhasználók.
  - Béta-tesztelők: jobb illeszkedési esély.
  - Adóellenőrzés.
  - Felvásárlási ajánlat.

### 4.9b Adatvédelmi hatóság (Szingapúr)

- **Megfelelés** 0–100, kezdetben 50. Havonta −3 (új szabályok), 30 feletti kódkáosznál további −1/−2/−3.
- **Javítja:** dolgozó biztonsági szakértő +4, biztonsági rendszer +2, külső tesztcsapat +1, saját adatközpont +1, karbantartó +2, jogi átvilágítás +20 (8 000 € a bérszorzóval, havonta egyszer).
- **Ellenőrzés** a 12. hónapban, utána 8 havonta, egy hónappal előtte szól a játék. Az első csak figyelmeztetés.
  - 60 felett: +3 hírnév.
  - 40–59: 12 000 € bírság, −3 hírnév.
  - 40 alatt: 35 000 € bírság, −8 hírnév, és 3 hónapig 60%-kal kevesebb új felhasználó.
  - Utána +10 megfelelés, mert rendet raknak.
- Szimuláció (200 futás, vc): a csőd 21%-ról 27%-ra nő, a 3 csillag aránya 33%-ról 28%-ra csökken.

### 4.10 Kampány: pályák és helyszínek

A játék pályákra bontott kampány, a Theme Hospitalhoz hasonlóan. Minden pálya új helyszín és más szabályok; egyik sem hosszabb 36 hónapnál. A pénz nem jön át a pályák között, így minden pálya tiszta lappal indul.

- **Csillagok.** 1★ jár, ha túléled a pályát. 2★ és 3★ a részesedésed alapján jár. 1★ megnyitja a következő pályát.
- **3★ jutalom.** A következő pályára egy hűséges, 3★-os régi kolléga is veled tart.
- **Helyszín-szorzók.** Egy pálya ezeket állíthatja: bérek, bérleti díj, ügyfélmunka díja, piacméret, termékár, végkielégítés (hónapokban), a hajtás stressze.
- **Létszámkorlát.** A 2. pályától legfeljebb 12 fő lehet a csapatban. A nagyobb cég több döntést jelent, nem több pakolást.
- **Munkabónusz.** A 2. pályától, ha egy munka kiváló minőségű és határidőre kész, 40% eséllyel extrát ad. Ez lehet jutalom, ajánlás, jobb jelöltek, újrahasznosítható kód (−25% munka a következő megbízásnál) vagy sajtó.

| Pálya | Hossz | Indulás | Ami más | 2★ / 3★ |
|---|---|---|---|---|
| 1. Budapest – Garázsból cég | 3 év | alapító, 8 000 € | az eredeti játék, változatlanul | 300 e / 1,8 M € |
| 2. Budapest – Felnövés | 3 év | 4 fő, coworking, 35 000 €, élő számlázó termék | versenytárs a 4. hónaptól | 1,2 M / 2,9 M € |
| 3. Berlin – Berlini startup | 2,5 év (30 hó) | 3 fő, kis iroda, 150 000 € befektetői pénz (80% a tiéd) | bérek ×1,6, díjak ×1,5, piac ×1,5, 3 havi végkielégítés, a hajtás stressze ×1,4; **1. mérföldkő:** 10 000 € MRR a 18. hónapig, különben a befektető kiszáll és a pálya elbukik; **2. mérföldkő:** 25 000 € MRR a 26. hónapig, siker esetén +120 000 €, kudarc esetén −15% részesedés; adatvédelmi ellenőrzés | 2 M / 6 M € (a 3★-hoz a végén nem lehet hitel, és a Kódkáosz 20 alatt kell legyen) |
| 4. Szilícium-völgy – Hype-gép | 32 hónap | 2 fő, coworking, 120 000 € magvető pénz (80% a tiéd); nincs angyal-, seed- és A kör | a saját termékről és a trendekről szól: bérek ×2,2, bérleti díj ×2,5, díjak csak ×1,2 (ügyfélmunkával túlélni lehet, nyerni nem), piac ×2,5; a hype szorzó 1,6-ról 0,6-ra csökken 24 hónap alatt, és a termék cégérték-szorzója is ezzel szorzódik; **erős trendek** 10 havonta: a trendi típus +40% piac és +40% növekedés, a divatból épp kiment típus 6 hónapig −20% piac; dupla elcsábítás; MegaCorp Labs versenytárs; **mérföldkövek:** 8 000 € MRR a 8. hónapig (+300 000 €), 30 000 € MRR a 18. hónapig (+900 000 €), 60 000 € MRR a 28. hónapig; az első elmaradásnál hídkör (a részlet fele −20% részesedésért), kockázati hitel (18 hónap alatt 115%) vagy egyedül tovább, **a második elmaradás bukás**; **zuhanó bevétel:** a 10. hónaptól ha az MRR 3 hónapig a termék csúcsának 70%-a alatt van (új termék után 3 hónap türelmi idő), bukás; **hirdetésfáradás:** Nagy +15%, Óriási +25% havonta (legfeljebb 80%), kisebb kerettel havi 25%-ot pihen | 3,5 M / 8 M € |
| 5. Szingapúr – Mentőakció | 3 év | átvett cég: 8 kiégett ember, 60 Kódkáosz, 30 hónapos gépek, futó hitel, 3 elégedetlen üzemeltetési ügyfél, gyenge Menzaapp | bérek ×0,9, díjak ×1,3, piac ×1,8, termékár ×0,8; válság a 20. hónaptól 5 hónapig | 2,5 M / 8 M € |
| 6. Nemzetközi – Világcég | 3 év | 6 ember (a legjobbak továbbálltak), 100 000 €, 55% részesedés, öregedő HR-szoftver (900 felhasználó), erős Globex versenytárs | bérek ×1,8, díjak ×1,7, piac ×2; az öregedő termék gyorsabban veszít felhasználót és piacot; válság a 14. hónaptól 8 hónapig; tőzsde a 30. hónaptól, csak a válság után, 200 000 € MRR, 70 hírnév, 15 fős csapat | 2,5 M / 6,5 M € |
| 7. Budapest – Butikstúdió | 3 év | 3 fő, kis iroda, 30 000 €, 35 hírnév | **legfeljebb 6 fő**; díjak ×1,2; **pályacél:** legalább egy zászlóshajó-projekt leszállítása a 36. hónap végéig, különben a pálya elbukik; zászlóshajó-tender a 6., 14. és 22. hónapban, hírnévtől függetlenül (amíg nincs meg a cél); felvásárlási ajánlat csak a zászlóshajó után | 1 M / 4 M € |

2026 decemberében a szimulátor botjai okosabbak lettek (a zászlóshajó-célt priorizálják, és pénzszűkében nem tesznek mindenkit a termékre). Ezért újrahangoltam: a Garázs, a Felnövés, a Világcég és a Butik határait. Berlin és Szilícium-völgy ügynökségi stratégiával szándékosan teljesíthetetlen (MRR-, ill. befektetői mérföldkő-cél).

A 2. pályától a csillaghatárokat a szimulációk alapján úgy hangoltam, hogy a 3★-ot a legjobb bot-stratégia is csak kb. 10–25%-ban érje el.

**Extrák a 2. pályától** (`extras`):
- **Új embertípusok.**
  - Grafikus: 0,7× kódolás. A projektje +0,1 minőséget kap, a termék minősége 1,3× gyorsabban nő. Arculatváltáshoz kell.
  - Csapatvezető: amíg dolgozik, mindenki +5% teljesítményt ad, és 2-vel kevesebb stresszt kap havonta.
- **Terméktípusok** (üzleti szoftver, mobilapp, játék) és három új ötlet: mobiljáték („sláger vagy bukás”: illeszkedés 0,3–1,7), nyelvtanuló app, HR-szoftver.
- **További ötletek** (a 2. pályától): logikai játék és stratégiai játék (mindkettő „sláger vagy bukás”), oktatójáték, meditációs app. **A 4. pályától új típus: AI-eszköz** (kódsegéd, képgenerátor – „sláger vagy bukás” –, meeting-jegyzetelő): 8 000 € indulás (GPU-idő, modell-licencek), felhasználónként kétszer annyi szerverterhelés, mint egy üzleti szoftveré. **Szintén a 4. pályától: Nonszensz startup** típus (10 abszurd ötlet, 20 saját név): olcsó indulás (4 000 €), kevés munka, óriási szájhagyomány, de magas lemorzsolódás, és mind „sláger vagy bukás”. A trend mindig csak a pályán elérhető típusok között vált.
- **Trendek.** Egy típus mindig „menő”: ×1,25 piac és ×1,3 organikus növekedés. A trend `trendEvery` havonta fordul, és a következő trend előre ki van sorsolva.
- **Piackutatás.** Kiderül belőle a mostani és a következő trend, és az ötletek várható illeszkedése, mert ez előre ki van sorsolva. Élő termék esetén félévente +0,05 illeszkedést ad.
- **Arculatváltás.** Grafikus kell hozzá, évente egyszer lehet. Hatása: +12 minőség, +0,12 illeszkedés, +5% felhasználó, +2 hírnév.
- **Gépek.** Öregszenek. 24 hónaptól −7%, 36 hónaptól −15% teljesítményt okoznak, és jöhet a „Bedöglött egy gép” esemény. A gépcsere fejenként 1 500 €, a bérleti díj szorzójával.

**Késői extrák (5–6. pálya, `late`, `lifecycle`, `crisis`, `ipo`):**
- **Új embertípusok.**
  - Termékmenedzser: a terméken +15% növekedés és −10% lemorzsolódás.
  - Biztonsági szakértő: feleannyi éles hiba, nincs hackertámadás, karbantartásban +30%.
- **Életciklus.** `lifecycle` hónap után a termék piaca havonta 2,5%-kal szűkül, legfeljebb 65%-kal. A megújítás (2.0) fejlesztési munka a terméken, a termék MVP-igényének 70%-a. Közben a minőség kopik. Ha kész, újraindul az életkor, és a termék +15 minőséget és +0,1 illeszkedést kap.
- **Termékeladás** (a 2. pályától): az éves bevétel × cégérték-szorzó (a Szilícium-völgyben × hype) × 0,4, egy összegben – nem pénzforrás, hanem helycsere. Utána új termék indítható, vagy a következő termék lép a helyére.
- **Terméknevek:** élesítéskor a termék saját, szándékosan béna-vicces nevet kap típusonként (pl. Táblázatkirály, Zsebmanó, Krumpli Királyság, Okoska.ai), amit a havi jelentés kiemelt „Megjelent!” doboza mutat először. Arculatváltáskor új nevet kap.
- **Következő termék** (a 3. pályától): élő termék mellett egy második terméket is fejleszthetsz (ugyanannyi indulási költség, külön „Következő termék” feladat). Egyszerre csak egy élő termék van: a következő a régi eladásakor lép a helyére, kész állapotban a következő hónapban élesedik. Azonos típusnál a régi felhasználók 25%-a átjön, típusváltásnál nem. Le is állítható.
- **Válság.** 0,6× ajánlat, 0,8× piac, 0,7× organikus növekedés, +1% lemorzsolódás. Ilyenkor nincs befektetői kör és nincs IPO. Egy hónappal előre jelez.
- **IPO** (6. pálya): a 30. hónaptól, csak a válság után, legalább 200 000 € MRR, 70 hírnév és 15 fős csapat mellett. A cégérték 1,4-szerese a pontszám, és a pálya véget ér.
- **Minőségkopás.** A 2. pályától a minőségkopás 80 000 € MRR-nél megáll (21,5/hó), különben egy nagy termék kezelhetetlen lenne.

**Versenytárs.** Ereje 0–100. Az ajánlatok száma a `str/250` arányában csökken, a termék organikus növekedése a `str/300` arányában. Gyakrabban jön az „Elcsábítanák” esemény. Saját eseményei vannak: árháború és ügyfél-elcsábítás. Havonta erősödik. Gyengíti a kiváló leszállított munka, a 70 feletti termékminőség és a jó hírnév.

**Balansz** (`balance-sim`, `LV=<pálya kulcsa>`, pl. `LV=grow`; a Felnövés sorai 2026 decemberi, 200 futásos mérés):

| Pálya | Stratégia | Csőd | Medián részesedés |
|---|---|---|---|
| Felnövés | ügynökség | 0% | ~1,4 M (3★: 1%) |
| Felnövés | termék | 0% | ~1,6 M (3★: 1%) |
| Felnövés | VC | 0% | ~2,3 M (3★: 23%) |
| Berlin | termék | ~25% | ~2,8 M |
| Berlin | VC | ~7% | ~3,2 M |

A Berlin pálya szándékosan kemény.

**Csillagarányok a legjobb bot-stratégiával** (2026. december, 150 futás pályánként, a játék saját csillagszámításával; a Berlin 3★-feltételei is számítanak):

| Pálya | 3★ határ | Legjobb stratégia | 3★ arány |
|---|---|---|---|
| Garázs | 1,8 M | vc+r | ~45% (bevezető pálya, a 10–25%-os cél rá nem vonatkozik) |
| Felnövés | 2,9 M | vc | ~23% |
| Berlin | 6 M | vc+r | ~24% |
| Szilícium-völgy | 8 M | vc / vc+r | ~9% |
| Szingapúr | 8 M | serial | ~23% |
| Világcég | 6,5 M | serial | ~21% (a tőzsdei kilépések miatt nagy a szórás; a többi stratégia ~1%) |
| Butik | 4 M | product+b | ~26% |

A korábbi mérések egy részénél az `LV` sorszám volt, így a szimulátor csendben a Garázst mérte. Most ismeretlen kulcsra hibát ad, és a csillagot a játék saját eredményéből veszi.

### 4.11 Végtelen mód és trófeafal

Független, egymás után jövő pályák; semmi sem jön át egyikből a másikba, csak a trófeák és a statisztika (`meta.inf`).

- **Kezdés:** mindig garázs, egyedül (csak az alapító), 36 hónap. Kezdőtőke: 3 000–12 000 € véletlenszerűen, a város bérszorzójával. Helyszín: Budapest, Debrecen, Bécs, Berlin, Szilícium-völgy vagy Szingapúr (`ENDLESS_CITIES`), mindegyik a saját bér-, bérleti-, ügyfél- és piaci szorzójával. 50% eséllyel versenytárs érkezik a 8–20. hónap között. A sorsolt pályát `S.lvx` tárolja, a `LV(S)` ezt adja vissza, így a motor többi része változatlan. `S.endless` miatt minden lehetőség (FEATS) elérhető.
- **Három vége:** lejár a 3 év (`end`), eladod a céget egy felvásárlónak (`exit`), vagy csőd (`bankrupt`).
- **Csillagok:** a garázs határai (2★ 300 e €, 3★ 1,8 M €) szorozva a város `k` tényezőjével, ami a városban szokásos eredmény a budapestihez képest (szimulátorral mérve: Debrecen 1,1, Bécs 1,1, Berlin 1,3, SV 0,75, Szingapúr 1,35). A legkisebb kezdőtőkénél a határ 15%-kal kisebb.
  Mérés (`LV=endless node tools/balance-sim.mjs manager.html 200 product vc`): product: csőd 10%, 0/1/2/3★ = 10/2/56/33%; vc: csőd 9%, 9/0/41/51%. Egy városra szűkítve: `CITY=sv`.
- **Trófeák** (`TROPHIES`, 21 db, bronz/ezüst/arany): eredmény (Aranygarázs, Túlélő, Felvásárolva, Villámexit, Tanulópénz…), kihívás (Magányos farkas, A semmiből, Hibátlan, Patyolat kód…) és a felület által számolt több futásos trófeák (Sorozat: 3 csőd nélküli pálya, Világjáró: mind a hat városban 2★, Veterán: 10 pálya). Ugyanaz a trófea többször is megszerezhető, a falon számláló mutatja. A ritkák (Egyszarvú, Villámexit, Magányos farkas) a botoknál 1% alatt vannak: ezek a vadászni valók.
- **Trófeafal:** a kezdőképernyőről és a pálya végéről érhető el. A meg nem szerzett trófeák szürkén látszanak, alatta a városonkénti legjobb csillag és az utolsó pályák.

## 5. Balansz

A motor DOM nélküli, és a teljes állapot sima JSON, véletlenmagos véletlenszámokkal. Így robotok több ezer futást játszhatnak le másodpercek alatt. Eszköz: `tools/balance-sim.mjs`.

```
node tools/balance-sim.mjs manager.html 300            # minden stratégia, 300 futás
GOALS=1 EV=1 node tools/balance-sim.mjs manager.html 300 product
```

A robotstratégiák:
- **passzív:** csak kis munkákat vállal;
- **ügynökség:** csak ügyfélmunka, stabil szerepkörökkel;
- **termék:** vegyes, a csapat kb. fele a terméken;
- **befektetői:** termék + befektetői körök + terjeszkedés;
- **vakmerő:** mindent elvállal, mindenkit felvesz, folyamatosan hajt.

**Eredmények (300 futás stratégiánként, a végleges változaton):**

| Stratégia | Csőd | Exit | Pontszám p10 / p50 / p90 | Csúcs-MRR | Csapat | Részesedés |
|---|---|---|---|---|---|---|
| Passzív | 1% | 0% | 37e / 62e / 106e € | – | 1,8 | 100% |
| Ügynökség | 0% | 18% | 442e / 843e / 1,34M € | – | 10,7 | 99% |
| Termék (vegyes) | 4% | 25% | 665e / 1,41M / 2,44M € | 27e € | 8,3 | 89% |
| Befektetői | 5% | 25% | 645e / 1,68M / 2,65M € | 47e € | 13,0 | 58% |
| Vakmerő | 100% (átl. 12. hó) | – | 0 | – | – | – |

Mit mutatnak a számok:
- **Nincs domináns stratégia.** Az ügynökség biztonságos, de alacsonyabb a plafonja. A termék magasabb várható értéket ad nagyobb szórással. A befektetői út a legmagasabb mediánt hozza, de a részesedés közel felét elviszi.
- **A tét valódi.** A meggondolatlan terjeszkedés biztos csőd, a passzivitás pedig túlélés, de jelentéktelen eredmény. A döntések hatása két nagyságrend.
- **Belső optimum.** A termékre tett csapatarányt 0 és 1 között végigpásztázva a legjobb a 0,5 körüli keverék. Afölött a csőd aránya meredeken nő: 0,8-nál 22%, 1,0-nál 26%.
- **Tempó** (vegyes stratégia, a célok átlagos hónapja):

  | Cél | Hónap |
  |---|---|
  | Első megbízás | 1. |
  | Első leszállítás | 2. |
  | Termék indul | 3. |
  | Élesítés | 7. |
  | 3 000 € MRR | 10. |
  | Kis iroda | 21. |
  | 1 millió € cégérték, 20 000 € MRR | 26. |

  A robotok óvatosak, egy figyelmes játékos gyorsabb.
- A legutolsó célt (10 millió € cégérték) egyik robot sem érte el. Ez szándékosan a mesteri játék jutalma.

## 6. Felület és játékérzet

- **Telefonra tervezve:**
  - egykezes használat, fix „Hónap lezárása” gomb a hüvelykujj alatt;
  - három fül: Munka, Csapat, Cég;
  - minden érintési felület legalább 44 px;
  - a biztonsági sávokra (notch, gesztussáv) figyel.
- **Irodajelenet a fejlécben:**
  - Eljárással rajzolt SVG, ami az irodával együtt változik: garázs → coworking → kis iroda → iroda → székház városképpel.
  - Minden ember látszik a gépénél. A monitor színe mutatja a feladatát: zöld az ügyfélmunka, türkiz a termék, sárga a karbantartás, kék az értékesítés.
  - A pihenők a kanapén ülnek.
- **Állapotsor:** pénz és havi változás vagy kifutás, hírnév csillagokban, kódkáosz és hibaesély, cégérték és részesedés. A változó értékek felvillannak.
- **Előrejelzés mindenhol:**
  - projektsáv a várható havi haladással;
  - „Kész: 25. hónap végére (határidő: 25.)”;
  - stressz „53→52%”;
  - a beosztásválasztó minden lehetőségnél kiírja a hatást („+11 pont/hó”, „kódkáosz −18/hó”, „+0,6 ajánlat/hó”, „stressz −40”);
  - az ajánlatokon jelzés, hogy belefér-e a szabad kapacitásba;
  - az alsó sávban a várható egyenleg és a legfontosabb figyelmeztetés.
- **Havi jelentés:**
  - fejléc a futás állásával (hónap / összes, haladássáv);
  - kiemelt eredménydoboz: felpörgő eredményszám, nyitó → záró egyenleg, az utolsó 12 hónap egyenleggörbéje (zöld, ha nő, piros, ha csökken);
  - négy mutatócsempe az előző hónaphoz mért változással: egyenleg, MRR, cégérték, hírnév;
  - pénzmozgás: be/ki arányt mutató sáv, alatta lenyitható tételsor nagyság szerint, arányos minisávokkal;
  - minden 12. hónapban „Az év dolgozója” kártya: a kollégák megszavaznak egy kollégát (a barátaikra nagyobb eséllyel), arckép, szavazatszám, valós vagy abszurd indoklás és jutalom. Hatás: +15 hűség, kevesebb stressz, a pénzes jutalmak (pl. pénzjutalom, wellness, konferencia) kiadásként jelennek meg; a győztes „🏆 Az év dolgozója” címet kap;
  - „Átadva” blokk: minden leszállított projekt saját kártyán (típus, ügyfél, befolyt összeg vagy „elúszott”, minőség, korán/késve/határidőre, hírnév, díj, a csapat arcképei, alatta a hozzá tartozó jutalmak és ajánlatok);
  - események csoportosítva: Kiemelt (célok, sikerek, szintlépések), Figyelem (bajok), Hírek;
  - alul ragadós „Tovább” gomb.
- **Visszajelzés:**
  - rövid WebAudio-hangok és rezgés (kikapcsolható);
  - felugró értesítések;
  - a célok azonnal teljesülnek, nem csak a hónap végén.
- **Bevezetés:**
  - rövid nyitókártya;
  - a következő cél mindig fent;
  - helyzethez kötött, egyszer megjelenő tippek (első ajánlat, csúszás, stressz, kódkáosz, termék, gyenge illeszkedés).
- **Mentés és újrajátszás:**
  - automatikus mentés minden lépés után, „Folytatás” a kezdőképernyőn;
  - legjobb eredmény, kitüntetések, feloldott alapítók;
  - napi kihívás dátum alapú véletlenmaggal.
- **Hozzáférhetőség:**
  - látható fókusz, és újrarajzolás után a fókusz visszakerül;
  - a csökkentett mozgás beállítás tiszteletben tartása;
  - ARIA-címkék;
  - 16 px-es űrlapmezők (iOS-en nem nagyít rá).
- **Offline:** rendszerbetűk, nincs külső függőség.

### 6.x Tabletes nézet

Az elrendezés a képernyő szélességétől függ:

| Szélesség | Elrendezés |
|---|---|
| 760 px alatt | Telefonos nézet, ahogy eddig. |
| 760 px-től (álló tablet) | Két oszlop. Bal oldalt mindig a Munka látszik, jobb oldalt a Csapat vagy a Cég, egy kétgombos fülsorral váltható. |
| 1180 px-től (fekvő tablet, asztali gép) | Három oszlop: Munka, Csapat és Cég egyszerre. Nincs fülsor. |

A tabletes nézet részletei:
- **Fejléc:** bal oldalt az irodajelenet. Jobb oldalt a mutatók és az aktuális cél vagy figyelmeztetés (befektetői elvárás, válság).
- **Oszlopok:** mindegyik külön görgethető, és újrarajzoláskor megtartja a görgetési helyét.
- **Alsó sáv:** a hónap lezárása gomb jobbra igazítva, mellette a várható egyenleg.
- **Ablakok:** a modális ablakok középre igazított párbeszédablakok. A beosztási tábla sávjai 2–3 oszlopban, a pályák és alapítók rácsban jelennek meg.

## 7. Továbbfejlesztési irányok

- Nehézségi szintek: kezdőtőke, eseménygyakoriság, piaci illeszkedés szórása.
- Valódi termékportfólió (több egyszerre élő termék) a késői játékra.
- Szezonalitás és makrogazdasági ciklusok (befektetői tél, boom).
- Megosztható eredménykártya a futás végén.

## 8. Fájlok

| Fájl | Tartalom |
|---|---|
| `manager.html` | A teljes játék: motor (`<script id="engine">`) és felület egy fájlban |
| `tools/balance-sim.mjs` | Balansz-szimulátor: robotstratégiák, statisztika |
| `DESIGN.md` | Ez a dokumentum |

## Személyes csapat

A dolgozók nem csak statok:
- **Háttér:** 66 hobbi 10 kategóriában (vicces és nonszensz is) és 40 érdekesség. Csak felvétel után látszik; a kávészüneti hírekben egyesével derül ki újabb érdekesség. Azonos hobbi-kategóriájúak együtt dolgozva +5% teljesítmény, −1 stressz.
- **Hűség-sáv (0–100%):** alacsony stressznél lassan nő, 70% fölötti stressznél csökken; a döntések (béremelés, szülői szabadság, saját ötlet) is mozgatják. 100%-nál 💚 hűséges (feleannyi felmondási esély), 60% alá esve elveszíti. A sáv már előtte is csökkenti a felmondás esélyét.
- **Jutalmazás (béremelés és bónusz):** az ember lapján (ⓘ) látszik a bére és a piaci bér aránya. Előnézet chipekkel, jóváhagyás után toast, „Hatás” sor (hűség és stressz előtte→utána) és naplóbejegyzés.
  - **Béremelés** (+5%, +10%, piaci bérre; 6 havonta egyszer): tartósan nő a bérköltség. A hűség annál jobban nő, minél többet zárkózik fel a piaci bérhez (4 + felzárkózás×120, legfeljebb +30). Nagy felzárkózásnál 3 hónapig ⚡ motivált (+15% teljesítmény). A hasonló szintű (±1★), régóta emelés nélküli, rosszabbul fizetett kollégák és az ellenségei irigykednek: −4 hűség.
  - **Bónusz** (½ vagy 1 havi bér, egyszeri): +8/+12 hűség, −12/−18 stressz, az 1 havi motivál (3 hónap, +15%). Friss siker (leszállított projekt vagy élesítés az előző hónapban) után dupla hatás, egy éven belüli ismétlésnél fele. A hűségnövekedés ¾-e havi −3-mal lecseng.
  - A piaci bér 85%-a alatt havonta −2 hűség, amíg nem kap emelést, és a nem hűséges ember jobban fizető állást kereshet: havi felmondási esély legfeljebb 3%, minél kisebb a bére és a hűsége, annál nagyobb. A felmondási esély kijelzése ezt is tartalmazza.
  - **Felmondani készül (kártya):** a bér miatti felmondás nem azonnali, hanem kártyán jön elő: piaci bérre emelés (megtartási esély), ellenajánlat +10% (az esély 55%-a) vagy elengedés.
  - **Megtartási esély:** 95%-ról indul, és csökkenti az 50% fölötti stressz (pontonként −1,2%), az ellenségek (−12% fejenként) és a kirekesztettség (−25%). A 60% fölötti hűség +5%-ot ad. Korlát 20–95%. A kártya leírja, mi rontja az esélyt. Az „Elcsábítanák” kártya emelése és részesedése is ilyen esély szerint működik.
  - **Felmondott (kártya):** a kiégés vagy kirekesztettség miatti felmondás külön kártyán jelenik meg (tudomásul veszem / búcsúztató −300 €, csapat stressze −4). Több kártya egy hónapban sorban jön (eseménysor).
- **Irodai szappanopera (kapcsolati háló):** minden párnak van rokonszenve (−100…100) és rejtett kémiája. Aki együtt dolgozik, annál a kémia szerint sodródik a viszony (kis csoportban gyorsabban, stresszesen és büdös kolléga mellett rosszabb irányba). Állapotok:
  - 🤝 **Barátok** (≥45): együtt +5% teljesítmény, −1 stressz.
  - ⚡ **Nem bírják egymást** (≤−35): együtt −10%, +3 stressz.
  - 😡 **Ki nem állhatják** (≤−65): az egyiküknek együtt vagy felére esik a teljesítménye, vagy +6 stressz havonta.
  - ❤️ **Szerelmesek:** egyedülálló, kedvelő párok összejöhetnek. Együtt −3 stressz, de −15% tempó. Ha grafikus van a párban: +0,08 projektminőség, ×1,25 termékminőség-növekedés.
  - 💔 **Szakítás:** havi 6%+ eséllyel (stresszel, idővel nő). Mindkettő +10 stressz, 3–5 hónapig úgy viselkednek, mint akik ki nem állhatják egymást, utána semlegesek, néha barátok, később újra összejöhetnek.
- **Szokások, szagok:** havonta 14% eséllyel valaki halat hoz, büdös a lába, parfümben fürdik, hagymadiétázik… 1–3 hónapig a mellette dolgozók −10% tempó, +2 stressz.
- **Pletykák:** a fordulatok (összejövés, szakítás) 1–3 hónappal előre készülnek, és többnyire pletykaként előre kiszivárognak. Mellettük légből kapott pletykák is terjednek; ha az élet utoléri őket, „beigazolódott” jelzést kapnak.
- **Szóbeszéd:** kb. 600 semleges, abszurd pletyka (eladják a céget, beöltözött kutya, apáca volt, céges buli, a főnök, a befektetők, az ügyfelek (valódi ügyfélnévvel), a versenytárs (csak ha már megjelent), a gyakornokok, az iroda (garázsos és irodás változat külön), AI-félelmek, összeesküvés-elméletek…), havonta 50% eséllyel egy, hatás nélkül (a befektetősök csak akkor, ha már van befektető); 550 bejegyzésen belül nem ismétlődik.
- **Beilleszkedés:** a kollégákkal mért átlagos rokonszenv. −25 alatt kiközösítik: +4 stressz havonta, egyre nagyobb felmondási esély (max. 25%), „Aláírásgyűjtés” esemény az elküldéséért.
- **Új események:** Aláírásgyűjtés, Panasz érkezett (szag/szokás), Irodai románc, Féltékenység.
- **Felület:** külön „Iroda” fül (háromoszlopos tableten a Csapat oszlop alján): körbe rendezett háló színes szálakkal, kijelöléssel, kapcsolatlista, beilleszkedés-rangsor, pletykafal. A dolgozói kártyán a kollégákkal való viszony lenyitható („👥 Viszonya a kollégákkal”), alapból csukva. A beosztásban az avatar jobb felső sarkában ❤️/💔/😡/⚡/🤢 jelzi, ha valaki épp a párjával, exével, ellenségével vagy egy büdös kollégával dolgozik. Ha valaki elmegy, a barátai +5, a párja +15 stresszt kap.
- **Mérföldkövek:** 🎖️ Veterán (12 hó), 🏛️ Törzstag (24 hó), 📦 Szállító (8 projekt), 🧙 Guru (5★), és eseményekből becenév (Tűzoltó, Ötletgyár).
- **Személyes események:** babát vár (3 hó szülői szabadság), esküvő, saját ötlet, hős a hétvégén, súrlódás.
- **Döntéskártya:** minden emberes döntésnél látszik az érintett arca, bére (és ha alacsony, a piaci bér), stressze, hűsége, ideje a cégnél, barátai.
- **Búcsú:** felmondáskor és elbocsátáskor összegzés arról, mit hagy maga után.

## Bejövő projektek: kapcsolati háló, piaci hangulat, gigaprojektek

- **Kapcsolati háló (0–100):** havonta 20%-ot kopik; az értékesítés (×3), a marketing és a hírnév (/10) tölti. 60 felett +1★ a legnagyobb ajánlható munkán, és erősebben húz a nagyobb munkák felé.
- **Piaci hangulat (havi dobás):** uborkaszezon (nincs ajánlat), aprómunkák (csak kis, 15%-kal olcsóbb munka), átlagos, pörgés (+1 ajánlat, +1★). Az esélyeket a háló tolja: 10-es hálónál ~14% uborkaszezon / ~20% aprómunka / ~7% pörgés, 70-esnél 5% / 7% / 27%. Az esélyek a Munka fülön előre látszanak.
- **Gigaprojekt:** a 8. hónaptól, 2★ hírnévvel és 45 feletti hálóval havi 1–12% eséllyel. 260–400 pont, 7–9 hónap, ~150–220 ezer €, csak 20% előleg. Feltételhez kötött (adatközpont, biztonsági rendszer, build-szerver, saját szerverek, csapatlétszám); amíg hiányzik valami, nem vállalható. 2 hónapig él. Leszállítva +22 hírnév alapból, felbontva −20.
- A balanszszimulátorban az eredmények a korábbi szóráson belül maradtak; a botok gigaprojektet szinte sosem teljesítenek, mert nem építik ki a feltételeket. Ez szándékos.

export const STORAGE_KEY = "do-anketa-draft-v2";

export const APP_TITLE = "Vadovaujančių asmenų anketa";
export const APP_SUBTITLE = "Vadovaujančių asmenų civilinės atsakomybės draudimo anketa";

export const INTRO =
  "Laba diena,\nesu Tomas Rastenis iš draudimo brokerio Drautoda. Rengiame Jūsų įmonės vadovaujančių asmenų civilinės atsakomybės draudimo (D&O) užklausą, todėl prašome užpildyti šią anketą pagal BUNDA formą. Užtruksite apie 10 minučių.";

export const INTRO_ARKU =
  "Laba diena,\nesu Tomas Rastenis iš draudimo brokerio Drautoda. Rengiame Jūsų kredito unijos vadovaujančių asmenų civilinės atsakomybės draudimo (D&O) užklausą, todėl prašome užpildyti šią anketą pagal BUNDA formą. Dalį duomenų jau įrašėme iš viešų šaltinių – prašome juos patikrinti, o kitus klausimus užpildyti. Užtruksite apie 10 minučių.";

export const PART1_NOTE =
  "Užpildykite draudėjo duomenis. Privalomi laukai pažymėti „*“.";

export const PART1_NOTE_ARKU =
  "Šiuos duomenis paėmėme iš viešų šaltinių (Lietuvos bankas, Registrų centras / rekvizitai.lt, 2025 m. finansinės ataskaitos). Peržiūrėkite – jei viskas teisinga, nieko keisti nereikia; jei kas nors netikslu, pataisykite tiesiai laukelyje.";

export type ClientPreset = "arku" | null;

export const PART7_NOTE =
  "Į šiuos klausimus atsakykite pasitarę su asmeniu, kuris turi daugiausia informacijos šioje srityje. Atsakymai turi apimti visas norimas apdrausti įmones, įskaitant dabartinius ir buvusius direktorius, vadovus, valdybos narius, stebėtojų tarybos narius ir kitus įgaliotus vadovaujančius asmenis. Klaidinančios ar netikslios informacijos pateikimas gali būti pagrindas pripažinti draudimo sutartį negaliojančia arba atsisakyti mokėti draudimo išmoką.";

export const DECLARATION =
  "Aš pareiškiu, kad visi šiame prašyme pateikiami teiginiai ir detalės atitinka tikrovę ir jokios aplinkybės ar faktai nebuvo iškraipyti ar nuslėpti. Aš sutinku, kad šis prašymas kartu su bet kokia kita pateikta informacija bus draudimo sutarties pagrindas. Aš įsipareigoju informuoti Draudiką apie bet kokius materialinius pasikeitimus pateiktuose faktuose, įvykusius prieš sudarant draudimo sutartį.";

export type FieldKind = "text" | "textarea" | "number" | "date" | "yesno" | "choice" | "checkbox";

export type Part1Field = {
  id: string;
  label: string;
  kind: "text" | "textarea" | "number" | "date" | "result";
  defaultValue: string;
  defaultKind?: "pelnas" | "nuostolis";
  arkuValue: string;
  arkuKind?: "pelnas" | "nuostolis";
  placeholder: string;
  helper?: string;
  arkuHelper?: string;
  wordField: string;
  min?: number;
};

export const PART1_FIELDS: Part1Field[] = [
  {
    id: "1.1",
    label: "Draudėjo pavadinimas ir įmonės kodas",
    kind: "text",
    defaultValue: "",
    arkuValue: "Kooperatinė bendrovė ARKU kredito unija (įm. k. 112043658)",
    placeholder: "Pvz., UAB Pavyzdys (įm. k. 123456789)",
    wordField: "Draudėjas / Pavadinimas",
  },
  {
    id: "1.2",
    label: "Adresas",
    kind: "text",
    defaultValue: "",
    arkuValue: "Jonavos g. 30, Kaunas",
    placeholder: "Gatvė, miestas",
    wordField: "Draudėjas / Adresas",
  },
  {
    id: "1.3",
    label: "Interneto svetainė",
    kind: "text",
    defaultValue: "",
    arkuValue: "www.arku.lt",
    placeholder: "www.imone.lt",
    wordField: "Draudėjas / El. paštas / www",
  },
  {
    id: "1.4",
    label: "Teisinė forma",
    kind: "text",
    defaultValue: "",
    arkuValue: "kooperatinė bendrovė",
    placeholder: "Pvz., uždaroji akcinė bendrovė",
    wordField: "Informacija apie Draudėją / Teisinė forma",
  },
  {
    id: "1.5",
    label: "Darbuotojų skaičius 2025-12-31",
    kind: "number",
    defaultValue: "",
    arkuValue: "10",
    placeholder: "Pvz., 10",
    wordField: "Informacija apie Draudėją / Darbuotojų skaičius",
    min: 0,
  },
  {
    id: "1.6",
    label: "Įregistravimo data",
    kind: "date",
    defaultValue: "",
    arkuValue: "1997-03-08",
    placeholder: "",
    arkuHelper: "Kredito unija įregistruota daugiau nei prieš dvejus metus.",
    wordField:
      "Informacija apie Draudėją / „Įmonė įregistruota daugiau nei prieš du metus“",
  },
  {
    id: "1.7",
    label: "Veiklos sritis",
    kind: "text",
    defaultValue: "",
    arkuValue: "kredito unija (kredito įstaiga)",
    placeholder: "Pagrindinė veiklos sritis",
    wordField: "Įmonės veikla / Veiklos sritis",
  },
  {
    id: "1.8",
    label: "Pagrindinės veiklos, iš kurių gaunama daugiau kaip 10 % pajamų",
    kind: "textarea",
    defaultValue: "",
    arkuValue: "indėlių priėmimas ir skolinimas nariams",
    placeholder: "Veiklos, iš kurių gaunama daugiau kaip 10 % pajamų",
    wordField: "Įmonės veikla / Įmonės pagrindinės veiklos…",
  },
  {
    id: "1.9",
    label: "Pajamos (apyvarta) 2025 m., tūkst. Eur",
    kind: "number",
    defaultValue: "",
    arkuValue: "829",
    placeholder: "Pvz., 829",
    arkuHelper: "Palūkanų pajamos 647 tūkst. Eur + komisinių pajamos 182 tūkst. Eur.",
    wordField: "Finansiniai duomenys / Pardavimo pajamos / apyvarta",
  },
  {
    id: "1.10",
    label: "Turtas iš viso 2025-12-31, tūkst. Eur",
    kind: "number",
    defaultValue: "",
    arkuValue: "11778",
    placeholder: "Pvz., 11778",
    wordField: "Finansiniai duomenys / Turtas (iš viso)",
  },
  {
    id: "1.11",
    label: "2025 m. grynasis rezultatas, tūkst. Eur",
    kind: "result",
    defaultValue: "",
    arkuValue: "146",
    arkuKind: "nuostolis",
    placeholder: "Pvz., 146",
    helper: "Nurodykite sumą ir ar tai pelnas, ar nuostolis.",
    wordField: "Finansiniai duomenys / Grynasis pelnas / nuostoliai (+ langelis „nuostolis ar pelnas?“)",
  },
  {
    id: "1.12",
    label: "Įsipareigojimai iš viso 2025-12-31, tūkst. Eur",
    kind: "number",
    defaultValue: "",
    arkuValue: "11183",
    placeholder: "Pvz., 11183",
    wordField: "Finansiniai duomenys / Įsipareigojimai (iš viso)",
  },
];

export type Question = {
  id: string;
  section: string;
  sectionTitle: string;
  label: string;
  kind: FieldKind;
  required: boolean;
  wordField: string;
  options?: string[];
  helper?: string;
  showIf?: { id: string; equals?: string; oneOf?: string[] };
  minExclusive?: number;
  email?: boolean;
};

export const QUESTIONS: Question[] = [
  {
    id: "2.1",
    section: "2",
    sectionTitle: "2 dalis. Draudėjas ir informacija apie Draudėją",
    label: "Nurodykite kredito unijos el. pašto adresą, kurį galima įrašyti anketoje.",
    kind: "text",
    required: false,
    email: true,
    wordField: "Draudėjas / El. paštas / www (pridedama prie svetainės)",
  },
  {
    id: "2.2",
    section: "2",
    sectionTitle: "2 dalis. Draudėjas ir informacija apie Draudėją",
    label:
      "Ar bent vienas kredito unijos narys (tiesiogiai ar netiesiogiai) valdo daugiau kaip 25 % pajų? (Originale: „akcininkas… įmonės akcijų“.)",
    kind: "yesno",
    required: true,
    wordField: "Informacija apie Draudėją / „Ar bent vienas akcininkas… daugiau kaip 25 %…“",
  },
  {
    id: "2.3",
    section: "2",
    sectionTitle: "2 dalis. Draudėjas ir informacija apie Draudėją",
    label:
      "Nurodykite pagrindinius kredito unijos narius (pajininkus) ir jų pajų dalį procentais. Jei nė vienas neišsiskiria, įrašykite „nėra“. (Originale: „Pagrindiniai įmonės akcininkai“.)",
    kind: "textarea",
    required: false,
    wordField: "Informacija apie Draudėją / Pagrindiniai įmonės akcininkai (iki 4 eilučių: vardas + %)",
  },
  {
    id: "3.1",
    section: "3",
    sectionTitle: "3 dalis. Draudžiamos įmonės",
    label: "Kurioms įmonėms reikalinga draudimo apsauga?",
    kind: "choice",
    required: true,
    options: [
      "Tik pagrindinė įmonė",
      "Pagrindinė įmonė ir dukterinės įmonės",
      "Pagrindinė įmonė ir susijusios įmonės pagal sąrašą",
    ],
    wordField: "Draudžiamos įmonės / Draudžiamos įmonės (3 langeliai)",
  },
  {
    id: "3.2",
    section: "3",
    sectionTitle: "3 dalis. Draudžiamos įmonės",
    label:
      "Nurodykite dukterines ar susijusias įmones, kurioms reikalinga apsauga, ir kredito unijos valdomą dalį procentais. (Originale: „Nurodykite visas dukterines įmones, kur Draudėjas turi daugiau kaip 50 % tos įmonės akcijų…“)",
    kind: "textarea",
    required: true,
    showIf: {
      id: "3.1",
      oneOf: ["Pagrindinė įmonė ir dukterinės įmonės", "Pagrindinė įmonė ir susijusios įmonės pagal sąrašą"],
    },
    wordField: "Draudžiamos įmonės / dukterinių įmonių sąrašas (iki 4 eilučių + %)",
  },
  {
    id: "4.1",
    section: "4",
    sectionTitle: "4 dalis. Įmonės veikla",
    label:
      "Ar, be 1.8 klausime nurodytų veiklų, kredito unija vykdo kitų veiklų, iš kurių gaunama daugiau kaip 10 % pajamų?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės veikla / „Ar be aukščiau nurodytų veiklų…“",
  },
  {
    id: "5.1",
    section: "5",
    sectionTitle: "5 dalis. Įmonės ekonominė būklė",
    label: "Ar kredito unija pajėgi laiku padengti visus savo finansinius įsipareigojimus?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės ekonominė būklė / „Įmonė pajėgi padengti…“",
  },
  {
    id: "5.2",
    section: "5",
    sectionTitle: "5 dalis. Įmonės ekonominė būklė",
    label:
      "Ar kredito unija šiuo metu nedalyvauja teisminiame procese ar ginče, kuriame ieškinio suma viršija 10 % įstatinio kapitalo (skirtumo tarp turto ir įsipareigojimų)? Atsakymas „Taip“ reiškia, kad tokiame procese ar ginče nedalyvauja.",
    kind: "yesno",
    required: true,
    wordField:
      "Įmonės ekonominė būklė / „…šiuo metu nedalyvauja teisminiame procese / ginče…“ (formuluotė neigiama, perkeliama kaip yra)",
  },
  {
    id: "5.3",
    section: "5",
    sectionTitle: "5 dalis. Įmonės ekonominė būklė",
    label: "Ar kredito unijos finansinės ataskaitos privalo būti periodiškai audituojamos?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės ekonominė būklė / „…privaloma tvarka turi būti periodiškai audituojamos“",
  },
  {
    id: "5.4",
    section: "5",
    sectionTitle: "5 dalis. Įmonės ekonominė būklė",
    label:
      "Ar per paskutinius 2 finansinių ataskaitų auditus auditoriai pateikė neigiamą nuomonę arba atsisakė pateikti nuomonę?",
    kind: "yesno",
    required: true,
    showIf: { id: "5.3", equals: "Taip" },
    wordField: "Įmonės ekonominė būklė / „Ar per paskutinius 2 finansinius įmonės auditus…“",
  },
  {
    id: "6.1",
    section: "6",
    sectionTitle: "6 dalis. Įmonės struktūriniai pasikeitimai",
    label:
      "Ar per ateinančius 12 mėnesių numatoma keisti kredito unijos nuosavybės struktūrą, įskaitant pajų (akcijų) pardavimą ar išpirkimą?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės struktūriniai pasikeitimai / 1 eilutė",
  },
  {
    id: "6.2",
    section: "6",
    sectionTitle: "6 dalis. Įmonės struktūriniai pasikeitimai",
    label: "Ar tokie nuosavybės struktūros pasikeitimai buvo atlikti per paskutinius 12 mėnesių?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės struktūriniai pasikeitimai / 2 eilutė",
  },
  {
    id: "6.3",
    section: "6",
    sectionTitle: "6 dalis. Įmonės struktūriniai pasikeitimai",
    label:
      "Ar per ateinančius 12 mėnesių numatoma arba tikimasi įsigyti kitą įmonę, valdančią daugiau kaip 10 % kredito unijos turto, arba su tokia įmone susijungti?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės struktūriniai pasikeitimai / 3 eilutė",
  },
  {
    id: "6.4",
    section: "6",
    sectionTitle: "6 dalis. Įmonės struktūriniai pasikeitimai",
    label: "Ar toks įsigijimas ar susijungimas įvyko per paskutinius 12 mėnesių?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės struktūriniai pasikeitimai / 4 eilutė",
  },
  {
    id: "6.5",
    section: "6",
    sectionTitle: "6 dalis. Įmonės struktūriniai pasikeitimai",
    label: "Ar per ateinančius 12 mėnesių kredito unija planuoja platinti vertybinius popierius (pajus, akcijas)?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės struktūriniai pasikeitimai / 5 eilutė (pirma pora)",
  },
  {
    id: "6.6",
    section: "6",
    sectionTitle: "6 dalis. Įmonės struktūriniai pasikeitimai",
    label: "Ar vertybiniai popieriai (pajai, akcijos) buvo platinami per paskutinius 12 mėnesių?",
    kind: "yesno",
    required: true,
    wordField: "Įmonės struktūriniai pasikeitimai / 5 eilutė (antra pora)",
  },
  {
    id: "7.1",
    section: "7",
    sectionTitle: "7 dalis. Žalos ir aplinkybės",
    label:
      "Ar kada nors kredito unijos direktoriams, vadovams ar kitiems vadovaujantiems asmenims buvo pateikta reikalavimų, ar dėl jų veiklos buvo pradėta tyrimų, ar kredito unija dalyvavo ginčuose ar teisminiuose procesuose, kurie galėtų patekti į šios draudimo rūšies apsaugą?",
    kind: "yesno",
    required: true,
    wordField: "Žalos ir aplinkybės / 1 klausimas",
  },
  {
    id: "7.2",
    section: "7",
    sectionTitle: "7 dalis. Žalos ir aplinkybės",
    label: "Ar yra žinomų aplinkybių, dėl kurių galėtų būti pareikštas reikalavimas pagal šią draudimo rūšį?",
    kind: "yesno",
    required: true,
    wordField: "Žalos ir aplinkybės / 2 klausimas",
  },
  {
    id: "8.1",
    section: "8",
    sectionTitle: "8 dalis. Dabartinė draudimo apsauga",
    label: "Ar kredito unija šiuo metu turi vadovaujančių asmenų civilinės atsakomybės draudimą?",
    kind: "yesno",
    required: true,
    wordField: "Dabartinė draudimo apsauga / 1 eilutė",
  },
  {
    id: "8.2",
    section: "8",
    sectionTitle: "8 dalis. Dabartinė draudimo apsauga",
    label: "Kokia dabartinio poliso draudimo suma, Eur?",
    kind: "number",
    required: true,
    minExclusive: 0,
    showIf: { id: "8.1", equals: "Taip" },
    wordField: "Dabartinė draudimo apsauga / Dabartinio poliso draudimo suma",
  },
  {
    id: "8.3",
    section: "8",
    sectionTitle: "8 dalis. Dabartinė draudimo apsauga",
    label: "Nuo kada kredito unija nepertraukiamai draudžiasi šiuo draudimu?",
    kind: "date",
    required: false,
    showIf: { id: "8.1", equals: "Taip" },
    wordField: "Dabartinė draudimo apsauga / Data, nuo kada…",
  },
  {
    id: "9.1",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Kokios draudimo sumos pageidaujate?",
    kind: "choice",
    required: true,
    options: ["500 000 €", "1 000 000 €", "3 000 000 €", "5 000 000 €", "10 000 000 €", "Kita"],
    wordField: "Reikalinga draudimo apsauga / Draudimo suma (6 langeliai)",
  },
  {
    id: "9.1a",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Įrašykite pageidaujamą draudimo sumą, Eur.",
    kind: "number",
    required: true,
    minExclusive: 0,
    showIf: { id: "9.1", equals: "Kita" },
    wordField: "Reikalinga draudimo apsauga / „kita ___ €“",
  },
  {
    id: "9.2",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga apdrausto asmens civilinės atsakomybės apsauga?",
    kind: "yesno",
    required: true,
    wordField: "Reikalinga draudimo apsauga / Apdrausto asmens civilinė atsakomybė",
  },
  {
    id: "9.3",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga apsauga kredito unijos išlaidoms dėl apdraustam asmeniui pateiktų pretenzijų?",
    kind: "yesno",
    required: false,
    wordField: "Reikalinga draudimo apsauga / Įmonės išlaidos dėl…",
  },
  {
    id: "9.4",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga kredito unijos apsauga nuo atsakomybės, kylančios iš darbo santykių?",
    kind: "yesno",
    required: false,
    wordField: "Reikalinga draudimo apsauga / …iš darbo santykių kylančios atsakomybės",
  },
  {
    id: "9.5",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga kredito unijos apsauga (tik gynybos išlaidos)?",
    kind: "yesno",
    required: false,
    wordField: "Reikalinga draudimo apsauga / Įmonės draudimo apsauga (tik gynybos išlaidos)",
  },
  {
    id: "9.6",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga apsauga pagal JAV jurisdikciją?",
    kind: "yesno",
    required: false,
    wordField: "Reikalinga draudimo apsauga / Apsauga pagal JAV jurisdikciją",
  },
  {
    id: "9.7",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga apsauga nuo pagrindinio nario (akcininko) pretenzijų?",
    kind: "yesno",
    required: false,
    wordField: "Reikalinga draudimo apsauga / Pagrindinio akcininko pretenzijos",
  },
  {
    id: "9.8",
    section: "9",
    sectionTitle: "9 dalis. Reikalinga draudimo apsauga",
    label: "Ar reikalinga apsauga dėl dokumentų netekimo?",
    kind: "yesno",
    required: false,
    wordField: "Reikalinga draudimo apsauga / Dokumentų netekimas",
  },
  {
    id: "10.1",
    section: "10",
    sectionTitle: "10 dalis. Jungtinių Amerikos Valstijų jurisdikcija",
    label: "Ar kredito unija JAV turi filialų, dukterinių įmonių ar dirbančių darbuotojų?",
    kind: "yesno",
    required: true,
    wordField: "JAV jurisdikcija / 1 eilutė",
  },
  {
    id: "10.2",
    section: "10",
    sectionTitle: "10 dalis. Jungtinių Amerikos Valstijų jurisdikcija",
    label: "Ar kredito unijos akcijomis (pajais) prekiaujama JAV vertybinių popierių biržoje?",
    kind: "yesno",
    required: true,
    wordField: "JAV jurisdikcija / 2 eilutė",
  },
  {
    id: "10.3",
    section: "10",
    sectionTitle: "10 dalis. Jungtinių Amerikos Valstijų jurisdikcija",
    label: "Ar kredito unija JAV turi lėšų, nekilnojamojo turto ar kitokio turto?",
    kind: "yesno",
    required: true,
    wordField: "JAV jurisdikcija / 3 eilutė",
  },
  {
    id: "10.4",
    section: "10",
    sectionTitle: "10 dalis. Jungtinių Amerikos Valstijų jurisdikcija",
    label: "Ar per paskutinius finansinius metus kredito unijos pajamos iš JAV sudarė daugiau kaip 30 % visų pajamų?",
    kind: "yesno",
    required: true,
    wordField: "JAV jurisdikcija / 4 eilutė",
  },
  {
    id: "10.5",
    section: "10",
    sectionTitle: "10 dalis. Jungtinių Amerikos Valstijų jurisdikcija",
    label:
      "Ar bent vienas kredito unijos narys (tiesiogiai arba per kontroliuojamas įmones) valdo daugiau kaip 25 % JAV registruotos įmonės akcijų arba yra JAV pilietis?",
    kind: "yesno",
    required: true,
    wordField: "JAV jurisdikcija / 5 eilutė",
  },
  {
    id: "11.1",
    section: "11",
    sectionTitle: "11 dalis. Pildančiojo duomenys ir patvirtinimas",
    label: "Jūsų vardas",
    kind: "text",
    required: true,
    wordField: "3 psl. / Vardas, Pavardė",
  },
  {
    id: "11.2",
    section: "11",
    sectionTitle: "11 dalis. Pildančiojo duomenys ir patvirtinimas",
    label: "Jūsų pavardė",
    kind: "text",
    required: true,
    wordField: "3 psl. / Vardas, Pavardė",
  },
  {
    id: "11.3",
    section: "11",
    sectionTitle: "11 dalis. Pildančiojo duomenys ir patvirtinimas",
    label: "Jūsų pareigos",
    kind: "text",
    required: true,
    wordField: "Nėra atskiro lauko – siūloma įrašyti šalia vardo ir pavardės",
  },
  {
    id: "11.4",
    section: "11",
    sectionTitle: "11 dalis. Pildančiojo duomenys ir patvirtinimas",
    label: DECLARATION,
    kind: "checkbox",
    required: true,
    wordField: "Pareiškimai (tekstas lieka Word dokumente; parašas ir data – Word dokumente vėliau)",
  },
];

export const SECTIONS = [
  { id: "1", title: "1. Draudėjo duomenys" },
  { id: "2", title: "2 dalis. Draudėjas" },
  { id: "3", title: "3 dalis. Draudžiamos įmonės" },
  { id: "4", title: "4 dalis. Įmonės veikla" },
  { id: "5", title: "5 dalis. Ekonominė būklė" },
  { id: "6", title: "6 dalis. Struktūriniai pasikeitimai" },
  { id: "7", title: "7 dalis. Žalos ir aplinkybės" },
  { id: "8", title: "8 dalis. Dabartinė apsauga" },
  { id: "9", title: "9 dalis. Reikalinga apsauga" },
  { id: "10", title: "10 dalis. JAV jurisdikcija" },
  { id: "11", title: "11 dalis. Patvirtinimas" },
];

export type FormState = {
  klientas: ClientPreset;
  part1: Record<string, string>;
  part1ResultKind: "pelnas" | "nuostolis" | "";
  answers: Record<string, string>;
  confirmed: boolean;
};

export function clientPresetFromQuery(value: string | null | undefined): ClientPreset {
  return value?.trim().toLowerCase() === "arku" ? "arku" : null;
}

export function draftStorageKey(klientas: ClientPreset): string {
  return `${STORAGE_KEY}:${klientas ?? "universal"}`;
}

export function baselineValue(field: Part1Field, klientas: ClientPreset): string {
  return klientas === "arku" ? field.arkuValue : field.defaultValue;
}

export function baselineKind(field: Part1Field, klientas: ClientPreset): "pelnas" | "nuostolis" | "" {
  if (field.kind !== "result") return "";
  return klientas === "arku" ? (field.arkuKind ?? "") : (field.defaultKind ?? "");
}

export function emptyFormState(klientas: ClientPreset = null): FormState {
  const part1: Record<string, string> = {};
  for (const field of PART1_FIELDS) {
    part1[field.id] = baselineValue(field, klientas);
  }
  return {
    klientas,
    part1,
    part1ResultKind: klientas === "arku" ? "nuostolis" : "",
    answers: {},
    confirmed: false,
  };
}

export function isVisible(question: Question, answers: Record<string, string>): boolean {
  if (!question.showIf) return true;
  const value = answers[question.showIf.id] ?? "";
  if (question.showIf.equals) return value === question.showIf.equals;
  if (question.showIf.oneOf) return question.showIf.oneOf.includes(value);
  return true;
}

export function part1Changed(state: FormState, field: Part1Field): boolean {
  if (state.klientas !== "arku") return false;
  const current = (state.part1[field.id] ?? "").trim();
  if (field.kind === "result") {
    return current !== baselineValue(field, state.klientas) || state.part1ResultKind !== baselineKind(field, state.klientas);
  }
  return current !== baselineValue(field, state.klientas);
}

export function formatPart1Value(state: FormState, field: Part1Field): string {
  const value = (state.part1[field.id] ?? "").trim();
  if (field.kind === "result") {
    const kind = state.part1ResultKind === "pelnas" ? "pelnas" : "nuostolis";
    return `${value} tūkst. Eur ${kind}`;
  }
  return value;
}

export function originalPart1Value(field: Part1Field, klientas: ClientPreset): string {
  const value = baselineValue(field, klientas);
  if (field.kind === "result") {
    return `${value} tūkst. Eur ${baselineKind(field, klientas)}`.trim();
  }
  return value;
}

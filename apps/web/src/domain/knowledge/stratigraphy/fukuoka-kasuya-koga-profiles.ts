import type { SacredSiteStratigraphyProfile } from "../source-evaluation";

/**
 * 福岡市東区・博多区・糟屋郡・古賀市の地域社寺 祭祀史7項目プロファイル群（第2波監査 / Issue #79）
 * - 自治体文化財DB・『福岡県神社誌』・『筑前国続風土記』/『拾遺』・神社公式に基づき、
 *   後世社伝（重みC）と一次確認年代（重みA/B）を厳格に分離して格納する。
 */
export const FUKUOKA_KASUYA_KOGA_STRATIGRAPHY_PROFILES: readonly SacredSiteStratigraphyProfile[] = [
  {
    id: "stratigraphy-shika-katsuma-okitsumiya",
    primarySpotIds: ["spot-okitsumiya"],
    primarySpotNames: ["勝馬 沖津宮（沖津島）"],
    targetSpotIds: ["spot-okitsumiya"],
    targetRegion: "福岡市東区",
    spotNames: ["勝馬 沖津宮（沖津島）", "勝馬沖津宮", "沖津島"],
    title: "志賀島 勝馬 沖津宮（沖津島）海中陸繋島嶼と阿曇氏元宮伝承の層構造",
    summary:
      "志賀島最北端・勝馬浜の沖合に浮かぶ陸繋岩礁小島（沖津島）に鎮座する志賀海神社境外摂社（表津綿津見神）。満潮時は海中の石鳥居が潮に浸かり干潮時のみ陸路で渡れる海中島嶼景観を保持し、志賀海神社社伝では勝馬の表津宮・仲津宮・沖津宮三社が元社であったと伝えられる。",
    currentDeities: "表津綿津見神（志賀海神社境外摂社）",
    claimedOrigin: {
      statement:
        "志賀海神社公式社伝では、古く志賀島北部の勝馬浜に表津宮・仲津宮・沖津宮の三社が祀られていたのを現在地へ遷座集約したと伝え、勝馬を阿曇氏ゆかりの元社伝承地とする（重みC分離）。",
      sourceTitle: "志賀海神社公式由緒・福岡市教育委員会案内板（2000年）",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世〜現代社伝・教育委員会解説",
        targetEra: "阿曇氏元社伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "志賀海神社公式および福岡市教育委員会設置案内板（2000年3月）において、勝馬浜沖の陸繋小島（沖津島）上に鎮座する志賀海神社境外摂社「沖津宮」として明記される。島嶼単体での古代文献初見年や発掘遺構は未確認のため、海中岩礁島嶼の自然祭祀地形を中核として評価し、本宮側の古代国家格を複写しない。",
      sourceTitle: "志賀海神社公式・福岡市教育委員会案内板（2000年）",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "志賀海神社摂社記録・2000年福岡市教育委員会解説",
        targetEra: "自然島嶼地形（海中石鳥居・陸繋島）〜現行摂社",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区勝馬1789の海中に立つ石鳥居と岩礁小島（沖津島）上の石祠が現存し、干潮時に徒歩参拝可能な志賀海神社摂社として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近世〜現在（志賀海神社境外摂社）",
        description:
          "志賀島北端の勝馬海岸に中津宮・沖津宮として祀られ、潮汐によって陸と海を行き来する島嶼聖域として継承されている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "満潮時に孤立し干潮時に砂州で繋がる玄界灘の陸繋岩礁小島（沖津島）および海中の石鳥居。独立した先史・古代発掘報告は未確認であり、海中島嶼地形（L1）を固有の根拠とする。",
      features: [
        "満潮時海没・干潮時陸繋の岩礁小島（沖津島）",
        "海中の石鳥居と島上石祠",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["勝馬地区氏子", "志賀海神社（阿曇氏海神信仰圏）"],
      routeAndPoliticalContext:
        "玄界灘の航路に突き出す志賀島北端の海浜聖域。宗像大社沖ノ島（沖津宮）とは別系統の志賀島側摂社である。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-mitoma-watatsumi",
    primarySpotIds: ["spot-mitoma-watatsumi"],
    primarySpotNames: ["三苫・綿津見神社"],
    targetSpotIds: ["spot-mitoma-watatsumi"],
    targetRegion: "福岡市東区",
    spotNames: ["三苫・綿津見神社", "三苫綿津見神社"],
    title: "三苫・綿津見神社 平安後期〜南北朝市指定仏像群・八大龍王社と近代村社の層構造",
    summary:
      "福岡市東区三苫の海岸丘陵上に鎮座する海神神社（旧称「八大龍王社」・『福岡県神社誌 [A00-0075]』村社）。境内の大日堂・虚空蔵堂には廃仏毀釈を免れた福岡市指定有形文化財「綿津見神社仏像群」（木造5躯：うち4躯は平安時代後期、伝薬師如来坐像は南北朝時代）が現存し、近世地誌類や明治5年（1872年）村社列格・明治44年指定へと連なる顕著な神仏習合聖域。",
    currentDeities: "綿津見神（志賀三神・豊玉姫命）／境内大日堂・虚空蔵堂（不動明王・吉祥天・如来形・伝虚空蔵菩薩・伝薬師如来）",
    claimedOrigin: {
      statement:
        "香椎宮旧記や『福岡県神社誌』所収口碑では、三韓渡航時の暴風雨に際し三枚の苫を海に投じて海神に祈願し、漂着地に社を建てたことが「三苫」地名の起源と伝える（重みC分離）。",
      sourceTitle: "『福岡県神社誌 [A00-0075]』所収口碑・境内由緒碑",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世口碑・近代社伝",
        targetEra: "三苫地名由来伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡市教育委員会『福岡市の文化財（市指定有形文化財・綿津見神社仏像群）』によれば、境内の大日堂・虚空蔵堂に安置される5躯の仏像（檜一木造の不動明王立像・吉祥天立像、樟一木造の如来形立像・伝虚空蔵菩薩立像＝11世紀頃、伝薬師如来坐像＝南北朝時代）は玄界灘沿岸の中世宗教文化を物語る実物資料である。また『福岡県神社誌 [A00-0075]』には明治5年（1872年）11月3日村社列格・明治44年（1911年）4月1日神饌幣帛料供進指定と記録される。",
      sourceTitle: "福岡市教育委員会『福岡市の文化財（綿津見神社仏像群）』・『福岡県神社誌 [A00-0075]』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "11世紀〜南北朝期仏像実物・近世地誌・明治5年（1872年）村社",
        targetEra: "中世神仏習合（仏像群・八大龍王社）〜近世・近代村社",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区三苫6丁目21-19の海岸丘陵上に本殿・拝殿・大日堂・虚空蔵堂および「八大竜王額遺跡」石額・石灯籠が現存し、仏像群5躯が市指定有形文化財として保存されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "11世紀後半〜南北朝時代（14世紀）",
        description:
          "玄界灘沿岸の密教・神仏習合圏の中で不動明王・吉祥天・如来形・伝虚空蔵菩薩・伝薬師如来の仏像群5躯が造像・安置され、八大龍王信仰と結び付いた海神習合空間が形成された。",
        certaintyTier: "A",
      },
      {
        era: "江戸時代〜明治44年（1911年）",
        description:
          "近世地誌に境内の大日堂・虚空蔵堂が記録され、明治5年（1872年）11月3日に村社へ列格、明治44年4月1日に神饌幣帛料供進指定を受けた後も仏堂・仏像群を廃仏毀釈から守り現存させている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "西に志賀島、北に相ノ島を望む玄界灘の海岸丘陵上。周辺海浜には埋蔵文化財が分布するが、神社境内自体の直接考古連続性は未証明のため分離し、市指定中世仏像群・八大龍王社習合と近世・近代村社記録を確実な層とする。",
      features: [
        "福岡市指定有形文化財「綿津見神社仏像群」（5躯・大日堂・虚空蔵堂）",
        "旧称「八大龍王社」石額遺跡および海岸丘陵の玄界灘眺望",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["三苫村氏子", "玄界灘沿岸海神・密教信仰圏"],
      routeAndPoliticalContext:
        "博多湾口外海・玄界灘に面した海神祭祀と密教仏堂が明治以降も分離されず共存した希有な神仏習合社。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-hatta-tenma-kifune",
    primarySpotIds: ["spot-hatta-tenma-kifune"],
    primarySpotNames: ["八田天満貴船神社"],
    targetSpotIds: ["spot-hatta-tenma-kifune"],
    targetRegion: "福岡市東区",
    spotNames: ["八田天満貴船神社"],
    title: "八田天満貴船神社 無格社天神社記録と水神・天神合祀の層構造",
    summary:
      "福岡市東区青葉（旧糟屋郡多々良村大字八田字天神山）に鎮座する神社。『福岡県神社誌 [A00-1876]』に無格社「天神社（祭神：菅原神・罔象女神）」として登載され、水神（高龗大神・罔象女神）・天神・八神を併せ祀る地域鎮守。",
    currentDeities: "高龗大神・菅原神・罔象女神（相殿：八神・事代主神ほか）",
    claimedOrigin: {
      statement:
        "平成16年（2004年）謹記の境内縁起碑は、八神奉斎による「八田」地名由来および菅原道真が小松を挿した「枝挿しの松」伝承を記すが、古代社記は紛失不詳としており伝承枠（重みC）に分離する。",
      sourceTitle: "八田天満貴船神社縁起碑（2004年）",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "平成16年（2004年）境内縁起碑",
        targetEra: "古代伝承・道真松伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-1876]』に糟屋郡多々良村大字八田字天神山の無格社「天神社（祭神：菅原神・罔象女神）」として記録される。境内縁起碑によれば御神木「枝挿しの松」は昭和初期に枯死し、現代に合祀社殿として維持されている。",
      sourceTitle: "『福岡県神社誌 [A00-1876]』・境内縁起碑",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』・平成16年（2004年）縁起碑",
        targetEra: "近代〜現代（無格社天神社・水神合祀）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区青葉1丁目33-27に三座形式の社殿・鳥居・縁起碑が現存し、多々良・八田地域の農耕水神・天神信仰を継承している。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近代〜平成16年（2004年）",
        description:
          "『福岡県神社誌』に旧八田村の無格社天神社として登載され、昭和初期の旧神木枯死や宅地化を経ながら高龗大神・菅原神・罔象女神・八神を合祀する地域社として整備された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "多々良川流域の旧八田字天神山の社地。中世以前の考古・文献根拠は未確認であり、近代『福岡県神社誌』以降の合祀再編層を確実な基盤とする。",
      features: [
        "『福岡県神社誌 [A00-1876]』旧多々良村八田「天神社」記録",
        "水神（高龗・罔象女）・天神・八神の合祀構成",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["旧八田村氏子"],
      routeAndPoliticalContext:
        "多々良川流域の農耕灌漑水神と天神信仰が近代以降に統合維持された地域鎮守。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-shitahara-otoshi",
    primarySpotIds: ["spot-shita-hara-otoshigami"],
    primarySpotNames: ["下原大歳神社（大歳宮）"],
    targetSpotIds: ["spot-shita-hara-otoshigami"],
    targetRegion: "福岡市東区",
    spotNames: ["下原大歳神社（大歳宮）", "大歳宮", "下原大歳神社"],
    title: "下原大歳神社（大歳宮）『福岡県神社誌』無格社記録と農耕年神祭祀の層構造",
    summary:
      "福岡市東区下原（旧糟屋郡香椎村大字下原字八尻）に鎮座する農耕年神の神社。『福岡県神社誌 [A00-1870]』に無格社「大年神社（祭神：大年神・御年神・若年神）」として記載され、由緒・創建年代は不詳。",
    currentDeities: "大年神・御年神・若年神",
    claimedOrigin: {
      statement:
        "社頭由緒・『福岡県神社誌』ともに創建年代・縁起は不詳であり、農耕五穀豊穣の年神（大歳神）を祀る在地集落の産土祠として継承されている。",
      sourceTitle: "『福岡県神社誌 [A00-1870]』",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "創建年代不詳",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-1870]』に糟屋郡香椎村大字下原字八尻の無格社「大年神社（祭神：大年神・御年神・若年神）」として登載される。中世以前の一次史料は未確認であり、近代公的神社台帳と現行石祠・社殿を確実な根拠とする。",
      sourceTitle: "『福岡県神社誌 [A00-1870]』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "近代〜現代（無格社・集落農耕祠）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区下原2丁目22-46に鳥居・社殿・石祠が現存し、宗教法人「大歳神社」として地域で維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近代〜現代",
        description:
          "『福岡県神社誌 [A00-1870]』に旧香椎村下原の無格社大年神社として記録され、現代まで農耕年神の地域社として護持されている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "香椎・下原地区の旧農耕集落縁辺に立つ年神祠。先史・古代遺構は確認されておらず、近現代の在地祭祀層として位置づける。",
      features: [
        "『福岡県神社誌 [A00-1870]』旧香椎村下原「大年神社」登載",
        "大年神・御年神・若年神の農耕年神祭祀と石祠",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["下原地区氏子"],
      routeAndPoliticalContext:
        "立花山麓・香椎東部の農耕集落における歳神・豊穣祈願の基層小社。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-shitahara-washio-daigongen",
    primarySpotIds: ["spot-washio-daigongen"],
    primarySpotNames: ["鷲尾大権現"],
    targetSpotIds: ["spot-washio-daigongen"],
    targetRegion: "福岡市東区",
    spotNames: ["鷲尾大権現"],
    title: "下原 鷲尾大権現 滝・観音堂・裏山霊場を備える民間神仏習合霊場の層構造",
    summary:
      "福岡市東区下原273に鎮座する民間神仏習合・修験系霊場（福岡市西区愛宕の鷲尾愛宕神社とは別社）。近代公的神社台帳に未掲載で創建年代・祭神の公的記録は不詳だが、鳥居の奥に滝行場（鷲尾大権現滝）・観音堂・裏山霊場が一体に残る神仏習合空間。",
    currentDeities: "鷲尾大権現・観音菩薩（公的神社台帳未掲載・由緒不詳）",
    claimedOrigin: {
      statement:
        "公的神社台帳・自治体史料に創建由緒の記録がなく、在地の滝・権現・観音信仰が結び付いた民間修験霊場として伝えられる。",
      sourceTitle: "現地空間観察・公的神社台帳未掲載確認",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "現地確認（創建年代不詳）",
        targetEra: "創建年代不詳（神仏習合・修験系）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "公的な創建年代記録および公的神社台帳への登載は確認されていない。現地に鳥居・「鷲尾大権現」扁額・滝・観音堂・裏山霊場が複合して現存しており、年代の過大比定を避けて神仏習合霊場（L4系譜）として誠実に位置づける。",
      sourceTitle: "現地遺構確認（鳥居・滝・観音堂・裏山霊場）",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "現行霊場遺構（創建年代不詳）",
        targetEra: "神仏習合・修験霊場（年代未詳）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区下原大字273の山麓谷間に鳥居・鷲尾大権現滝・観音堂・裏山霊場が現存し、地域信仰の場として維持されている。",
      certaintyTier: "B",
    },
    reorganizationHistory: [
      {
        era: "年代不詳〜現代",
        description:
          "近代の公的神社台帳制度の枠外に置かれた結果、鳥居・権現号・観音堂・滝行場が分離されずに民間神仏習合霊場として現代まで残存している。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "立花山系西麓の谷筋に湧く滝（鷲尾大権現滝）と裏山霊場・観音堂。先史・古代の考古根拠は未確認であり、神仏習合・修験系の民間霊場として把握する。",
      features: [
        "鳥居・権現号と観音堂が共存する民間神仏習合構成",
        "鷲尾大権現滝および裏山霊場",
      ],
      certaintyTier: "B",
    },
    clanAndRouteContext: {
      clans: ["下原山麓の在地信徒・修験講"],
      routeAndPoliticalContext:
        "官製神社制度の網から外れた山麓谷間に残る、博多湾東岸の民間権現・観音習合霊場。",
      certaintyTier: "B",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-morooka-hachimangu",
    primarySpotIds: ["spot-morooka-hachimangu"],
    primarySpotNames: ["諸岡八幡宮"],
    targetSpotIds: ["spot-morooka-hachimangu"],
    targetRegion: "福岡市博多区",
    spotNames: ["諸岡八幡宮"],
    title: "諸岡八幡宮 明治5年村社列格と昭和期忠魂社建立の層構造",
    summary:
      "福岡市博多区諸岡（旧筑紫郡那珂村大字諸岡）に鎮座する村社八幡宮。『福岡県神社誌 [A00-0061]』に祭神（応神天皇・神功皇后・玉依姫命）と明治5年（1872年）11月3日村社列格が記される一方、由緒は不詳とされ、昭和28年（1953年）に境内へ忠魂社が建立された。隣接する板付遺跡の弥生層とは物理・史料上厳格に分離される。",
    currentDeities: "応神天皇・神功皇后・玉依姫命（境内社：忠魂社）",
    claimedOrigin: {
      statement:
        "『福岡県神社誌 [A00-0061]』に「由緒不詳」と明記されており、近傍の板付遺跡（弥生集落）との祭祀連続性を示す史料・考古根拠は確認されない。",
      sourceTitle: "『福岡県神社誌 [A00-0061]』",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "創建年代不詳（由緒不詳）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-0061]』に筑紫郡那珂村大字諸岡の村社「八幡宮」（祭神：応神天皇・神功皇后・玉依姫命、由緒不詳、明治5年11月3日村社に定めらる）として記録される。また境内碑により昭和28年（1953年）に忠魂社が建立されたことが確認できる。",
      sourceTitle: "『福岡県神社誌 [A00-0061]』・境内石碑",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "明治5年（1872年）村社列格・昭和28年（1953年）忠魂社建立",
        targetEra: "近代〜現代（村社八幡宮・戦後忠魂社）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市博多区諸岡に本殿・拝殿および昭和28年建立の忠魂社が現存し、諸岡地区の産土社として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "明治5年（1872年）11月3日",
        description:
          "旧那珂村大字諸岡の産土社として村社へ列格された（『福岡県神社誌 [A00-0061]』）。",
        certaintyTier: "A",
      },
      {
        era: "昭和28年（1953年）",
        description:
          "境内に戦没者を慰霊する忠魂社が建立され、戦後地域の慰霊・産土拠点として再編された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "博多区南部の那珂・諸岡台地上の境内。近隣に板付遺跡が存在するが、諸岡八幡宮単体での先史・古代・中世史料は未確認であり、近代村社・戦後忠魂社層（L5）として独立評価する。",
      features: [
        "明治5年（1872年）村社列格記録（『福岡県神社誌 [A00-0061]』）",
        "昭和28年（1953年）建立の境内忠魂社",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["諸岡地区氏子"],
      routeAndPoliticalContext:
        "那珂・板付台地南縁の旧農村集落・諸岡の産土八幡社。隣接遺跡と混同せず単体史料で把握する基準点。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kanenokuma-homan-gu",
    primarySpotIds: ["spot-kanenokuma-homan-gu"],
    primarySpotNames: ["金隈宝満宮"],
    targetSpotIds: ["spot-kanenokuma-homan-gu"],
    targetRegion: "福岡市博多区",
    spotNames: ["金隈宝満宮"],
    title: "金隈宝満宮 元禄期鏡石記録・明治村社と大正3年合祀の層構造",
    summary:
      "福岡市博多区金隈（旧筑紫郡席田村大字金隈）に鎮座する村社宝満宮。『福岡県神社誌 [A00-0130]』に由緒不詳ながら明治5年（1872年）11月3日村社列格・大正3年（1914年）7月6日熊野・菅原・老松3社合祀・昭和14年幣帛料供進指定が明記され、元禄14年（1701年）の「鏡石」記録や宮角力・虫追い祭を伝える。",
    currentDeities: "玉依姫命ほか（大正3年合祀：熊野社・菅原社・老松社）",
    claimedOrigin: {
      statement:
        "『福岡県神社誌 [A00-0130]』に「由緒不詳」と記され、境内の「鏡石」に関する元禄14年（1701年）の地域記録が伝えられる（重みC分離）。",
      sourceTitle: "『福岡県神社誌 [A00-0130]』・金隈地域伝承",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "元禄14年（1701年）記録・昭和期『福岡県神社誌』",
        targetEra: "近世伝承（鏡石）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-0130]』に筑紫郡席田村大字金隈の村社「宝満宮」（明治5年11月3日村社、大正3年7月6日に字隈下の熊野神社・菅原神社・老松神社を合祀、昭和14年神饌幣帛料供進指定）として登載され、9月24日臨時祭宮角力や8月1日虫追い祭の民俗行事が記録される。",
      sourceTitle: "『福岡県神社誌 [A00-0130]』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "元禄14年（1701年）記録・明治5年（1872年）〜昭和14年（1939年）",
        targetEra: "江戸時代中期〜近代村社合祀",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市博多区金隈に社殿および鏡石が現存し、旧席田村金隈の産土社として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸時代中期（元禄14年・1701年）",
        description:
          "金隈の社地および「鏡石」に関する近世記録が確認される。",
        certaintyTier: "B",
      },
      {
        era: "明治5年（1872年）〜昭和14年（1939年）",
        description:
          "明治5年11月3日に村社列格、大正3年（1914年）7月6日に字隈下の熊野・菅原・老松の3社を合祀し、昭和14年に神饌幣帛料供進指定を受けた。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "月隈・金隈丘陵縁辺の鎮守境内。近傍に金隈遺跡（弥生甕棺墓地）があるが、神社境内自体の弥生連続性は未証明であり、近世鏡石伝承（L1重みC参考）と近代村社・大正3年合祀（L5）を独立評価する。",
      features: [
        "明治5年村社列格・大正3年（1914年）3社合祀記録（『福岡県神社誌 [A00-0130]』）",
        "元禄14年（1701年）記録の鏡石および宮角力・虫追い祭",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["旧席田村金隈氏子"],
      routeAndPoliticalContext:
        "博多東部丘陵・旧席田村において明治〜大正期の神社整理・合祀を経て形成された地域宝満社。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-ekoin-torodo",
    primarySpotIds: ["spot-ekoin-torodo"],
    primarySpotNames: ["恵光院燈籠堂"],
    targetSpotIds: ["spot-ekoin-torodo"],
    targetRegion: "福岡市東区",
    spotNames: ["恵光院燈籠堂", "恵光院"],
    title: "恵光院燈籠堂 鎌倉期市指定仏像・黒田忠之開基と明治神仏分離移築の層構造",
    summary:
      "福岡市東区馬出（旧筥崎宮社坊・座主坊の末寺）に所在する真言宗寺院および燈籠堂。寛永年間（1624〜1644年）に福岡藩2代藩主・黒田忠之が開基し、明治初年の廃仏毀釈に際し法院賢秀が筥崎宮・社坊の仏教遺品（鎌倉時代作・福岡市指定文化財「木造釈迦如来坐像」等）と天正15年（1587年）千利休茶会ゆかりの燈籠堂を移築保護した。",
    currentDeities: "釈迦如来坐像（鎌倉時代・市指定）・普賢菩薩・文殊菩薩・十一面観音（真言宗・旧筥崎宮社坊末寺）",
    claimedOrigin: {
      statement:
        "燈籠堂は承元2年（1208年）に筥崎宮境内に建立されたと伝えられ、天正15年（1587年）に豊臣秀吉・千利休が茶会を催した由緒を持つ。",
      sourceTitle: "福岡市教育委員会『福岡市の文化財（恵光院）』・寺伝",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世寺伝・市文化財解説",
        targetEra: "鎌倉期建立・天正15年（1587年）茶会伝承",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡市教育委員会『福岡市の文化財』によれば、恵光院は寛永年間（1624〜1644年）に福岡藩2代藩主・黒田忠之を開基とする筥崎宮社坊・座主坊の末寺であり、明治初年の神仏分離・廃仏毀釈の際に法院賢秀が筥崎宮関連の仏教遺品（鎌倉時代作の福岡市指定有形文化財「木造釈迦如来坐像」・江戸期普賢文殊菩薩像）および燈籠堂を当地へ移築保護した。",
      sourceTitle: "福岡市教育委員会『福岡市の文化財（恵光院・木造釈迦如来坐像）』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "鎌倉時代仏像実物・寛永年間（1624〜1644年）開基・明治初年移築",
        targetEra: "中世筥崎宮神仏習合遺品〜近世福岡藩開基・明治神仏分離移築",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区馬出に恵光院本堂・燈籠堂および市指定文化財「木造釈迦如来坐像」が現存し、筥崎宮旧社坊の仏教文化を現代に伝えている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "鎌倉時代〜寛永年間（1624〜1644年）",
        description:
          "筥崎宮神仏習合圏の仏像（鎌倉期釈迦如来坐像）や燈籠堂が伝世され、寛永年間に黒田忠之を開基として座主坊末寺の恵光院が開かれた。",
        certaintyTier: "A",
      },
      {
        era: "明治初年（神仏分離・廃仏毀釈）",
        description:
          "法院賢秀が筥崎宮および社坊から仏像・燈籠堂を恵光院へ移設・保護し、神仏分離による散逸を防いだ。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "旧筥崎宮南西の馬出地区に所在する寺院境内。鎌倉時代木造仏像（L4神仏習合遺品）と寛永期開基・明治神仏分離移築（L5）の二層が明瞭に確認できる。",
      features: [
        "福岡市指定有形文化財「木造釈迦如来坐像」（鎌倉時代）",
        "寛永年間黒田忠之開基および明治初年移築の燈籠堂",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["筥崎宮座主坊（法院賢秀）", "福岡藩黒田家"],
      routeAndPoliticalContext:
        "筥崎宮から明治に分離された仏教側（社坊・燈籠堂・鎌倉仏像）の受け皿となり、中世〜近世習合文化を保存した拠点寺院。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-soei-ji-najima",
    primarySpotIds: ["spot-soei-ji-najima-benzaiten"],
    primarySpotNames: ["宗栄寺（名島弁財天）"],
    targetSpotIds: ["spot-soei-ji-najima-benzaiten"],
    targetRegion: "福岡市東区",
    spotNames: ["宗栄寺（名島弁財天）", "宗栄寺", "名島弁財天"],
    title: "宗栄寺（名島弁財天）南北朝期板碑・寛永追善開基と明治7年弁財天還御の層構造",
    summary:
      "福岡市東区名島（名島城麓）に所在する天台宗寺院（旧名島弁才天宮別当・神宮寺末寺）。境内に貞和7年（1351年）・応永年間銘の福岡市指定文化財「梵字板碑」を伝え、寛永15年（1638年）に島原・天草一揆戦死の福岡藩将・岡田半左衛門利良父子の追善として建立、明治7年（1874年）に住民運動によって弁才天像が還御された。",
    currentDeities: "名島弁財天（弁才天）・天台宗本尊（旧名島弁才天宮別当）",
    claimedOrigin: {
      statement:
        "名島城・名島神社周辺に古くから海上守護の弁才天信仰が根付いていたと伝えられ、宗栄寺はその別当寺として名島弁才天宮を奉仕した。",
      sourceTitle: "福岡市教育委員会文化財解説・名島地域史",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世寺伝・地域史",
        targetEra: "中世〜近世弁才天信仰",
      },
    },
    oldestAttestedRecord: {
      statement:
        "福岡市指定文化財「梵字板碑」に貞和7年（1351年・南北朝時代）および応永年間（1394〜1428年）の紀年銘が確認される。寺院自体は寛永15年（1638年）に島原・天草一揆で戦死した福岡藩将・岡田半左衛門利良父子の追善として名島城麓に建立され、明治初年の神仏分離後に明治7年（1874年）の住民運動を経て名島弁才天が還御された。",
      sourceTitle: "福岡市指定文化財（梵字板碑）記録・名島地域史",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "貞和7年（1351年）板碑・寛永15年（1638年）建立・明治7年（1874年）還御",
        targetEra: "南北朝・室町期石造物〜近世福岡藩開基・明治神仏分離還御",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡市東区名島に天台宗宗栄寺（名島弁財天）本堂および市指定文化財の梵字板碑群が現存し、名島神社と対をなす神仏分離の記憶を留めている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "南北朝〜室町時代（1351年〜15世紀）",
        description:
          "貞和7年（1351年）・応永年間銘の梵字板碑が造立され、名島半島周辺の中世仏教供養圏が成立していた。",
        certaintyTier: "A",
      },
      {
        era: "寛永15年（1638年）〜明治7年（1874年）",
        description:
          "福岡藩将・岡田半左衛門父子の追善寺院として名島城麓に建立され名島弁才天宮の別当を務めたのち、明治神仏分離を経て明治7年に住民の請願により弁才天が宗栄寺へ還御された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "博多湾に突き出す名島城址南麓の寺院区画。中世板碑（1351年・L4）と近世福岡藩追善建立・明治7年弁財天還御（L5）の二層が明瞭に確認できる。",
      features: [
        "福岡市指定文化財「梵字板碑」（貞和7年・1351年、応永年間銘）",
        "寛永15年（1638年）福岡藩岡田父子追善建立・明治7年弁才天還御",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["福岡藩岡田家", "名島地区住民・天台宗別当"],
      routeAndPoliticalContext:
        "名島城・名島神社と一体であった近世弁才天信仰が、明治7年の地域住民運動によって仏教側へ継承された事例。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-oyamada-saigu",
    primarySpotIds: ["spot-oyamada-saigu"],
    primarySpotNames: ["小山田斎宮"],
    targetSpotIds: ["spot-oyamada-saigu"],
    targetRegion: "古賀市",
    spotNames: ["小山田斎宮"],
    title: "古賀・小山田斎宮 県指定天然記念物社叢・近世検地帳と斎宮伝承の層構造",
    summary:
      "福岡県古賀市小山田（旧糟屋郡小野村大字小山田字大裏）に鎮座する村社（『福岡県神社誌 [A00-0090]』「斎宮」）。『日本書紀』小山田邑斎宮の有力比定地の一つとして伝えられ、天正年間移転伝承・筑前国裏糟屋郡小山田村御検地帳・青柳種麿撰縁起・明治5年（1872年）村社列格および福岡県指定天然記念物「小山田斎宮の社叢」を伝える。",
    currentDeities: "事代主大神・健布都大神・天照大御神・住吉大神・息長足姫尊",
    claimedOrigin: {
      statement:
        "『日本書紀』神功皇后紀（仲哀天皇9年春3月条）に記される小山田邑斎宮の故地とする社伝（青柳種麿撰縁起・海妻甘蔵撰縁起）。なお久山町山田の山田邑斎宮と比定地を競合しており、古典記事との直接同一性は伝承枠（重みC）で管理する。",
      sourceTitle: "『福岡県神社誌 [A00-0090]』所収縁起（青柳種麿撰）",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "江戸時代後期国学者撰縁起・昭和期『福岡県神社誌』",
        targetEra: "『日本書紀』小山田邑斎宮比定伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-0090]』に糟屋郡小野村大字小山田字大裏の村社「斎宮」として登載され、天正年中（1573〜1592年）現在地移転伝承、筑前国裏糟屋郡小山田村御検地帳・青柳種麿撰縁起の所蔵、明治5年（1872年）11月3日村社列格、明治40年1月8日神饌幣帛料供進指定、明治44年9月鳴滝神社合併が記録される。またスダジイ・イチイガシ優占林が福岡県指定天然記念物「小山田斎宮の社叢」に指定されている。",
      sourceTitle: "『福岡県神社誌 [A00-0090]』・福岡県文化財データベース（小山田斎宮の社叢）",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "近世検地帳・青柳種麿撰縁起・明治5年（1872年）村社・県天然記念物",
        targetEra: "近世（検地帳・国学縁起）〜近代村社・現代文化財保護",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "古賀市小山田346に社殿と福岡県指定天然記念物「小山田斎宮の社叢」（イチイガシ・スダジイ常緑広葉樹林）が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "近世（天正年中移転伝〜江戸期）",
        description:
          "旧聖母屋敷・古宮山の口から現在地大裏山麓へ移転したと伝えられ、小山田村御検地帳や国学者青柳種麿による縁起撰述を通じて斎宮比定地として整備された。",
        certaintyTier: "B",
      },
      {
        era: "明治5年（1872年）〜明治44年（1911年）",
        description:
          "明治5年11月3日に村社列格、明治40年1月8日に神饌幣帛料供進指定を受け、明治44年9月に字山の口の鳴滝神社を合併した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "福岡県指定天然記念物「小山田斎宮の社叢」（スダジイ・イチイガシ群集の平地常緑広葉樹林）。古墳・弥生の発掘遺構は境内単体では未確認であり、皇石宮（筵内）とは独立した近世〜近代村社および斎宮比定地として評価する。",
      features: [
        "福岡県指定天然記念物「小山田斎宮の社叢」（スダジイ・イチイガシ）",
        "『福岡県神社誌 [A00-0090]』小山田村御検地帳・青柳種麿撰縁起・明治5年村社記録",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["小山田地区氏子", "筑前国学（青柳種麿）"],
      routeAndPoliticalContext:
        "香椎・筵内・久山を結ぶ裏糟屋山麓の斎宮伝承地の一つ。皇石宮の衛星ではなく古賀市小山田の独立村社として位置づける。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-koga-jinja",
    primarySpotIds: ["spot-koga-jinja"],
    primarySpotNames: ["古賀神社"],
    targetSpotIds: ["spot-koga-jinja"],
    targetRegion: "古賀市",
    spotNames: ["古賀神社"],
    title: "古賀神社 旧浦口・皇石など4社合祀（昭和27年）と近世石造物の層構造",
    summary:
      "福岡県古賀市中央（旧古賀村）の総鎮守。慶長8年（1603年）遷座伝・明治14年（1881年）村社列格の旧浦口神社（『福岡県神社誌 [A00-0454]』）と、天明9年（1789年）手水鉢を伝える旧皇石神社ほか貴布禰・日若の計4社を昭和27年（1952年）2月17日に合祀改称して成立した。",
    currentDeities: "浦口・皇石・貴布禰・日若の旧4社合祀神",
    claimedOrigin: {
      statement:
        "合祀前の旧浦口神社は永禄年間の兵火を経て慶長8年（1603年）に遷座したと伝えられる（『福岡県神社誌 [A00-0454]』）。",
      sourceTitle: "『福岡県神社誌 [A00-0454]』",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌』",
        targetEra: "戦国末〜慶長8年（1603年）遷座伝",
      },
    },
    oldestAttestedRecord: {
      statement:
        "境内に天明9年（1789年）銘の手水鉢（旧皇石神社伝来）が現存し、『福岡県神社誌 [A00-0454]』に旧浦口神社の明治14年（1881年）1月17日村社列格が記される。昭和27年（1952年）2月17日に旧古賀村の浦口神社・皇石神社・貴布禰神社・日若神社の4社を合祀して「古賀神社」と改称した。",
      sourceTitle: "『福岡県神社誌 [A00-0454]』・古賀神社境内由緒・天明9年手水鉢銘",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "天明9年（1789年）銘・明治14年（1881年）村社・昭和27年（1952年）合祀",
        targetEra: "江戸時代後期〜戦後4社合祀再編",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "古賀市中心部に昭和27年合祀後の社殿および天明9年銘手水鉢が現存し、古賀地区の地域鎮守として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "天明9年（1789年）〜明治14年（1881年）",
        description:
          "旧皇石神社に天明9年銘手水鉢が奉納され、旧浦口神社が明治14年1月17日に村社へ列格された。",
        certaintyTier: "A",
      },
      {
        era: "昭和27年（1952年）2月17日",
        description:
          "旧古賀村の4社（浦口・皇石・貴布禰・日若）が合祀され、現社名「古賀神社」として再編成された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "古賀市街地平地の合祀社地。中世以前の考古・一次史料は未確認であり、近世石造物（1789年）および近代村社・昭和27年合祀再編（L5）を確実な根拠とする。",
      features: [
        "昭和27年（1952年）旧4社合祀による再編履歴",
        "天明9年（1789年）銘の手水鉢（旧皇石神社伝来）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["旧古賀村氏子（4社統合）"],
      routeAndPoliticalContext:
        "戦後の町村整備に伴い旧4集落の鎮守を統合した、近現代の地域神社再編の典型事例。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-aitaka-jinja",
    primarySpotIds: ["spot-aitaka-jinja"],
    primarySpotNames: ["愛鷹神社"],
    targetSpotIds: ["spot-aitaka-jinja"],
    targetRegion: "古賀市",
    spotNames: ["愛鷹神社"],
    title: "古賀・谷山 愛鷹神社 鎌倉〜室町期再建・大目配山遷座記と鮭遡上信仰の層構造",
    summary:
      "福岡県古賀市谷山（旧糟屋郡小野村大字谷山字河内）に鎮座する神社（『福岡県神社誌 [A00-1733]』無格社）。社記に正和2年（1313年）社殿再建記および永享3年（1431年）2月15日の大目配山（標高263m山頂跡地に礎石・瓦片残存）からの遷座が記され、旧暦10月祭日の谷山川鮭遡上伝承・11月宮座を伝える。平成18年（2006年）社殿再建。",
    currentDeities: "彦火々出見尊・豊玉姫命・鵜草葺不合尊",
    claimedOrigin: {
      statement:
        "境内由緒は天徳2年（958年）の大目配山創建・応和2年（962年）・永保元年（1081年）再建および山幸彦（彦火々出見尊）の鷹狩り社号由来を伝えるが、10〜11世紀記事は後代社記のため伝承枠（重みC）に分離する。",
      sourceTitle: "『福岡県神社誌 [A00-1733]』・境内由緒碑",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "社記・平成18年（2006年）由緒碑",
        targetEra: "10〜11世紀創建・再建伝承（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-1733]』に「正和2年（1313年・鎌倉時代後期）の社殿再建記あり、永享3年（1431年・室町時代）辛亥2月15日大目配山より移転」と記録され、標高263mの大目配山山頂跡地に礎石・瓦片が残存する。また社前の谷山川に祭日鮭魚が遡上する海神伝承と神楽・宮座（11月21日）が伝えられ、昭和33年改修・平成18年（2006年）社殿再建が行われた。",
      sourceTitle: "『福岡県神社誌 [A00-1733]』・平成18年（2006年）再建記念由緒碑",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "正和2年（1313年）・永享3年（1431年）社記・昭和期『福岡県神社誌』・平成18年再建",
        targetEra: "鎌倉後期〜室町期山麓遷座・近現代再建",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "古賀市谷山341に平成18年（2006年）新築再建の社殿および古石灯籠が現存し、同境内に旧山神社（現・大山祇神社）を併設する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "鎌倉後期〜室町時代（1313年・1431年）",
        description:
          "正和2年（1313年）の社殿再建記を伝え、永享3年（1431年）2月15日に標高263mの大目配山山頂から現在地の谷山川畔へ遷座した（『福岡県神社誌 [A00-1733]』）。",
        certaintyTier: "A",
      },
      {
        era: "昭和33年（1958年）〜平成18年（2006年）",
        description:
          "昭和33年大改築・昭和51年銅板葺替を経て、平成18年11月に氏子寄進により拝殿・渡殿を新築再建した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "玄界灘を遠望する標高263m大目配山（山頂に旧社殿礎石・瓦片残存）から谷山川畔へ下りた山海接続の社地。中世再建・遷座記録（L4）と近現代再建・民俗儀礼（L5）の二層で確認される。",
      features: [
        "正和2年（1313年）再建記・永享3年（1431年）大目配山遷座記録（『福岡県神社誌 [A00-1733]』）",
        "谷山川の鮭遡上伝承・履物奉賽習俗・宮座",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["谷山地区氏子（35戸）"],
      routeAndPoliticalContext:
        "大目配山の航路目標（帆を下ろす禁忌）と谷山川鮭遡上信仰が結び付いた、裏糟屋山麓の海山接続聖域。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-taniyama-oyamatsumi",
    primarySpotIds: ["spot-oyamatsumi-jinja-taniyama"],
    primarySpotNames: ["大山祇神社（谷山山の神）"],
    targetSpotIds: ["spot-oyamatsumi-jinja-taniyama"],
    targetRegion: "古賀市",
    spotNames: ["大山祇神社（谷山山の神）", "谷山山の神"],
    title: "谷山 大山祇神社（山の神）大正12年遷座と平成15年新築改称の層構造",
    summary:
      "古賀市谷山の愛鷹神社境内に鎮座する山の神の神社（『福岡県神社誌 [A00-1733]』愛鷹神社境内社「山神社・大山祇神」）。もと谷山村旧字地（340番地）に「山の神」として祀られていたが、大正12年（1923年）8月4日に現在地へ遷座し、昭和55年修理を経て平成15年（2003年）12月の社殿新築を機に「大山祇神社」と改称した。",
    currentDeities: "大山祇神（旧称：山の神／山神社）",
    claimedOrigin: {
      statement:
        "春に山から里へ下りて農耕を見守り、秋に山へ帰る在地の「山の神」信仰に由来するが、平成15年由緒碑自体が「創立年代は不詳」と明記している。",
      sourceTitle: "大山祇神社御由緒碑（平成15年12月14日）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "平成15年（2003年）境内由緒碑",
        targetEra: "創立年代不詳（在地山の神信仰）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-1733]』の愛鷹神社境内神社欄に「山神社（大山祇神）」として記録され、平成15年（2003年）12月14日由緒碑により大正12年（1923年）8月4日に谷山村旧字地（340番地）から現在地へ遷座、昭和55年（1980年）修理増設、平成15年12月新築改称の経緯が確認できる。",
      sourceTitle: "『福岡県神社誌 [A00-1733]』・平成15年（2003年）由緒碑",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "大正12年（1923年）遷座・昭和期『福岡県神社誌』・平成15年（2003年）改称",
        targetEra: "近代〜現代（山の神遷座・改称）",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "古賀市谷山341（愛鷹神社境内）に平成15年新築の社殿および「旧山之神跡標碑」が現存し、谷山地区の農耕・山神祭祀を受け継いでいる。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "大正12年（1923年）8月4日",
        description:
          "谷山村旧字地（340番地）に鎮座していた「山の神」を現在地（愛鷹神社境内）へ遷座した。",
        certaintyTier: "A",
      },
      {
        era: "昭和55年（1980年）〜平成15年（2003年）12月",
        description:
          "昭和55年の修理増設を経て、平成15年12月の神殿・拝殿新築を機に社号を「山の神」から「大山祇神社」へ改称した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "谷山山麓の農耕・山林境界を司る山の神の遷座社。中世以前の史料はなく、大正12年遷座と平成15年新築改称（L5）および民俗農耕祭祀を確実な層とする。",
      features: [
        "大正12年（1923年）旧社地（谷山340番地）からの遷座履歴（『福岡県神社誌』山神社）",
        "平成15年（2003年）新築改称および春迎え・秋送りの山の神民俗",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["谷山地区氏子"],
      routeAndPoliticalContext:
        "無名の農耕「山の神」が大正期の遷座と平成期の社殿再建を経て大山祇神社へと名称定着した、民俗信仰の近代〜現代変容事例。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-kiyose-jinja",
    primarySpotIds: ["spot-kiyose-jinja"],
    primarySpotNames: ["木寄神社"],
    targetSpotIds: ["spot-kiyose-jinja"],
    targetRegion: "糟屋郡久山町",
    spotNames: ["木寄神社"],
    title: "久山・木寄神社 江戸中期建立・大正12年合祀復帰と木寄供日の層構造",
    summary:
      "福岡県糟屋郡久山町に鎮座する集落鎮守。久山町案内板等によれば江戸時代中期に社殿が建立され、明治2年（1869年）頃まで白山神社末社であったが、大正12年（1923年）に若八幡宮へ合祀されたのち昭和初期に復帰。旧暦11月4日の「木寄供日（どじょう汁）」の民俗行事を継承する。",
    currentDeities: "事代主命ほか（旧白山神社末社）",
    claimedOrigin: {
      statement:
        "江戸時代中期以前の詳細な創建由緒は不詳であり、地域では旧暦11月4日の「木寄供日（どじょう汁）」に象徴される農村鎮守として語り継がれる。",
      sourceTitle: "久山町現地案内板",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "現代案内板・地域伝承",
        targetEra: "江戸時代中期以前不詳",
      },
    },
    oldestAttestedRecord: {
      statement:
        "久山町現地案内板等の地域記録により、江戸時代中期の社殿建立、明治2年（1869年）頃までの白山神社末社帰属、大正12年（1923年）の若八幡宮への合祀および昭和初期の旧地復帰が確認される。",
      sourceTitle: "久山町現地案内板・地域神社記録",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "江戸時代中期〜昭和初期復帰記録",
        targetEra: "江戸時代中期〜近代合祀・復帰",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糟屋郡久山町に社殿が維持され、旧暦11月4日の木寄供日（どじょう汁）など地域独自の民俗祭祀を伝えている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸時代中期〜明治2年（1869年）頃",
        description:
          "江戸時代中期に社殿が建立され、明治初年頃まで白山神社の末社として奉仕された。",
        certaintyTier: "B",
      },
      {
        era: "大正12年（1923年）〜昭和初期",
        description:
          "近代の神社整理により大正12年に若八幡宮へ合祀されたが、地域住民の信仰により昭和初期に現在地へ復帰した。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "久山盆地内の農村鎮守境内。中世以前の一次史料は未確認であり、江戸中期建立・大正合祀・昭和復帰の近世〜近代層（L5）と供日民俗を根拠とする。",
      features: [
        "大正12年（1923年）若八幡宮合祀と昭和初期復帰の地域史",
        "旧暦11月4日「木寄供日（どじょう汁）」の民俗行事",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["木寄地区氏子"],
      routeAndPoliticalContext:
        "近代の神社合祀政策に抗して昭和初期に旧地へ復帰させた、久山地域農村の強い共同体鎮守意識を示す社。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "reorganized",
  },
  {
    id: "stratigraphy-tsubakuro-goryo",
    primarySpotIds: ["spot-tsubakuro-goryo"],
    primarySpotNames: ["津波黒御霊神社"],
    targetSpotIds: ["spot-tsubakuro-goryo"],
    targetRegion: "糟屋郡篠栗町",
    spotNames: ["津波黒御霊神社"],
    title: "篠栗・津波黒御霊神社 寛永元年創立・近世改築と明治5年村社の層構造",
    summary:
      "福岡県糟屋郡篠栗町津波黒（旧糟屋郡勢門村大字津波黒字野ヶ尾）の上ノ山丘陵に鎮座する村社御霊神社。『福岡県神社誌 上巻』に寛永元年（1624年）創立、寛政5年（1793年）・文化10年（1813年）改築、明治5年（1872年）11月3日村社列格が明記され（地域伝承では宝永元年・1704年大隈からの勧請とも）、八柱の御霊神を祀る。",
    currentDeities: "崇道天皇・橘逸勢・伊予親王・文屋宮田丸・藤原大夫人・藤原広嗣・吉備大臣・火雷天神",
    claimedOrigin: {
      statement:
        "江戸前期の寛永元年（1624年）に津波黒集落の鎮守として創立されたと伝え、別伝では宝永元年（1704年）に大隈から勧請したとも語られる。",
      sourceTitle: "『福岡県神社誌 上巻』（村社 御霊神社）・地域伝承",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "昭和期『福岡県神社誌 上巻』",
        targetEra: "寛永元年（1624年）／宝永元年（1704年）創立伝",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 上巻』に糟屋郡勢門村大字津波黒字野ヶ尾の村社「御霊神社」として登載され、寛永元年（1624年）創立、寛政5年（1793年）改築、文化10年（1813年）改築、明治5年（1872年）11月3日村社列格が明記される。境内には明治34年（1901年）10月建之の石鳥居が現存する。",
      sourceTitle: "『福岡県神社誌 上巻』・明治34年石鳥居銘",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "寛永元年（1624年）〜文化10年（1813年）・明治5年（1872年）村社",
        targetEra: "江戸時代前期〜近代村社",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糟屋郡篠栗町大字津波黒516の丘陵上に神殿・幣殿・拝殿および明治34年（1901年）銘の「御霊宮」石鳥居が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸時代（1624年・1793年・1813年）",
        description:
          "寛永元年（1624年）に創立され、寛政5年（1793年）・文化10年（1813年）の2度にわたり社殿改築が行われた（『福岡県神社誌 上巻』）。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）〜明治34年（1901年）",
        description:
          "明治5年11月3日に村社へ列格され、明治34年10月に「御霊宮」扁額の石鳥居が奉納された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "多々良川北岸・津波黒集落の上ノ山丘陵社地。中世以前の史料はなく、寛永元年（1624年）創立から近世改築・明治村社へ至る近世〜近代層（L5）として確実に位置づける。",
      features: [
        "寛永元年（1624年）創立・寛政5年・文化10年改築記録（『福岡県神社誌 上巻』）",
        "明治5年（1872年）村社列格・明治34年「御霊宮」石鳥居",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["津波黒地区氏子（53戸）"],
      routeAndPoliticalContext:
        "多々良川流域の近世農村に展開した御霊祭祀社。寛永元年（1624年）創立から近世改築・明治村社へ至る基準点となる。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-wada-hachimangu",
    primarySpotIds: ["spot-wada-hachimangu"],
    primarySpotNames: ["和田八幡宮（刻線の石）"],
    targetSpotIds: ["spot-wada-hachimangu"],
    targetRegion: "糟屋郡篠栗町",
    spotNames: ["和田八幡宮（刻線の石）", "和田八幡宮"],
    title: "篠栗・和田八幡宮 阿弥陀堂習合景観・寛延3年黒田継高造営棟札と明治村社の層構造",
    summary:
      "福岡県糟屋郡篠栗町和田（旧糟屋郡勢門村大字和田字和住）に鎮座する村社八幡宮（『福岡県神社誌 [A00-0102]』）。天正14年（1586年）島津勢高鳥居城攻めの兵火・洪水流失を経て現在地へ移転したと伝え、慶安・貞享・元禄の寄附神器と寛延3年（1750年）3月棟札（6代福岡藩主黒田継高造営）、明治5年（1872年）村社列格を確認。境内に阿弥陀堂・薬師堂・鐘堂および年代未詳の「刻線の石」を存置する。",
    currentDeities: "応神天皇・神功皇后・武内宿禰（境内：阿弥陀堂・薬師堂・鐘堂・庚申尊天）",
    claimedOrigin: {
      statement:
        "境内由緒記は天平17年（745年）の草創伝承を記すが、『福岡県神社誌 [A00-0102]』は由緒不詳とし、天正14年（1586年）8月30日の薩摩勢高鳥居城攻めによる兵火延焼を古老口碑として伝えるほか、境内に年代未詳の「刻線の石」が残る（重みC分離）。",
      sourceTitle: "和田八幡宮御由緒記・『福岡県神社誌 [A00-0102]』所収口碑",
      sourceCategory: "C",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近代由緒記・昭和期『福岡県神社誌』",
        targetEra: "天平17年（745年）草創伝承・天正14年（1586年）兵火口碑（重みC分離）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "『福岡県神社誌 [A00-0102]』に糟屋郡勢門村大字和田字和住の村社「八幡宮」として登載され、慶安年間（1648年）・貞享5年（1688年）・元禄年中の寄附神器、寛延3年（1750年）3月造替棟札（福岡藩6代藩主・黒田継高造営）、寛政年間再建、明治5年（1872年）11月3日村社列格、昭和3年（1928年）10月16日神饌幣帛料供進指定が明記される。境内には阿弥陀堂・薬師堂・鐘堂が存置され神仏習合景観を伝える。",
      sourceTitle: "『福岡県神社誌 [A00-0102]』・寛延3年棟札記録",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "慶安〜元禄神器・寛延3年（1750年）棟札・明治5年（1872年）村社",
        targetEra: "神仏習合（阿弥陀堂・薬師堂・鐘堂）および江戸中期黒田藩造営〜近代村社",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糟屋郡篠栗町和田674に本殿・拝殿とともに阿弥陀堂・薬師堂・鐘堂・注連掛石・「刻線の石」が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "江戸時代前期〜中期（1648年〜1750年）",
        description:
          "慶安・貞享・元禄年中の寄附神器が伝世され、寛延3年（1750年）3月に福岡藩6代藩主黒田継高による社殿造営棟札が確認される。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）〜昭和3年（1928年）",
        description:
          "明治5年11月3日に村社列格、昭和3年10月16日に神饌幣帛料供進指定を受けたが、境内の阿弥陀堂・薬師堂・鐘堂は失われず習合空間を保っている。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "境内に線刻のある「刻線の石」が置かれるが考古学的年代は未詳のため先史層（L1）の重みC参考枠へ厳格に分離し、阿弥陀堂・薬師堂等の神仏習合層（L4）と寛延3年黒田継高造営棟札・明治5年村社層（L5）を確実な実層とする。",
      features: [
        "阿弥陀堂・薬師堂・鐘堂を存置する神仏習合境内",
        "慶安〜元禄神器・寛延3年（1750年）黒田継高造営棟札・明治5年村社（『福岡県神社誌 [A00-0102]』）",
        "年代未詳の「刻線の石」（L1重みC参考分離）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["和田地区氏子（94戸）", "福岡藩黒田家"],
      routeAndPoliticalContext:
        "篠栗・高鳥居城麓において近世福岡藩主の武運長久祈祷所となりつつ、阿弥陀堂・薬師堂の習合景観を温存した村社八幡宮。",
      certaintyTier: "A",
    },
    historicalNature: "C_LATER_RECONSTITUTION",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-okuma-goryo",
    primarySpotIds: ["spot-okuma-goryo"],
    primarySpotNames: ["大隈御霊神社"],
    targetSpotIds: ["spot-okuma-goryo"],
    targetRegion: "糟屋郡粕屋町",
    spotNames: ["大隈御霊神社"],
    title: "粕屋・大隈御霊神社 南北朝期（建武3年・康永4年）寄進状と明治村社の層構造",
    summary:
      "福岡県糟屋郡粕屋町大隈（旧糟屋郡大川村大字大隈字丸山）に鎮座する村社御霊神社（『福岡県神社誌 [A00-0100]』）。境内由緒記に建武3年（1336年）12月7日および康永4年（1345年）5月15日付の天満宮・御霊社宛寄進状（大隈村田地45町地頭職・一色氏）を伝え、明治5年（1872年）11月3日村社列格・昭和2年（1927年）幣帛料供進指定・夏越祭・宮座へと連なる中世〜近代の重層御霊社。",
    currentDeities: "早良親王・伊予親王・吉備大臣・文屋宮田丸・橘逸勢・藤太夫人・藤原広嗣・火雷神（八所御霊）",
    claimedOrigin: {
      statement:
        "京都八所御霊を勧請して祀り、南北朝期には太宰府天満宮一坊・一色氏の崇敬を受けた御霊社として伝承される。",
      sourceTitle: "大隈御霊神社由緒記・『福岡県神社誌 [A00-0100]』",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "中世寄進状写・昭和期『福岡県神社誌』",
        targetEra: "南北朝期（14世紀）御霊社",
      },
    },
    oldestAttestedRecord: {
      statement:
        "境内由緒記に、建武3年（1336年）12月7日および康永4年（1345年）5月15日付で「筑前国糟屋郡大隈村田地四拾伍町地頭職」を天満宮・御霊社へ寄進した南北朝期文書（一色少輔太郎入道・正二位源朝臣）が引用される。また『福岡県神社誌 [A00-0100]』に明治5年（1872年）11月3日村社列格、昭和2年（1927年）5月14日神饌幣帛料供進指定、7月夏越祭（神楽・角力）および10月宮座が記録される。",
      sourceTitle: "建武3年・康永4年寄進状引用（境内由緒記）・『福岡県神社誌 [A00-0100]』",
      sourceCategory: "A",
      certaintyTier: "A",
      chronology: {
        compilationEra: "建武3年（1336年）・康永4年（1345年）寄進状・明治5年（1872年）村社",
        targetEra: "南北朝時代（14世紀）〜近代村社・夏越祭宮座",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "糟屋郡粕屋町大隈1144（字丸山）に本殿・幣殿・拝殿・御神池・臥牛が現存し、旧大川村大隈の村社として維持されている。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "南北朝時代（1336年・1345年）",
        description:
          "建武3年（1336年）・康永4年（1345年）の寄進状により、筑前国糟屋郡大隈村田地45町地頭職が天満宮・御霊社へ寄進された記録が残る。",
        certaintyTier: "A",
      },
      {
        era: "明治5年（1872年）〜昭和2年（1927年）",
        description:
          "明治5年11月3日に村社列格、昭和2年5月14日に神饌幣帛料供進指定を受け、隣村からも参詣者が集まる夏越祭（神楽・角力）と宮座が維持された。",
        certaintyTier: "A",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement:
        "粕屋町大隈の微高地（字丸山）社地。南北朝期の天満宮・御霊社寄進記録（L4）と明治村社・昭和指定・夏越祭宮座（L5）の二層が確認される。",
      features: [
        "建武3年（1336年）・康永4年（1345年）大隈村田地45町寄進状記録",
        "明治5年村社列格・昭和2年指定・夏越祭神楽・宮座（『福岡県神社誌 [A00-0100]』）",
      ],
      certaintyTier: "A",
    },
    clanAndRouteContext: {
      clans: ["大隈地区氏子（170戸）", "一色氏・太宰府天満宮一坊"],
      routeAndPoliticalContext:
        "南北朝内乱期の筑前糟屋郡において九州探題系一色氏と天満宮・御霊社が結節した中世在地信仰拠点。",
      certaintyTier: "A",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
  {
    id: "stratigraphy-kuroo-jinja-hisayama",
    primarySpotNames: ["黒男神社（久山町山田）"],
    primarySpotIds: ["spot-kuroo-jinja-hisayama"],
    targetSpotIds: ["spot-kuroo-jinja-hisayama"],
    targetRegion: "糟屋郡久山町",
    spotNames: ["黒男神社（久山町山田）", "黒男神社"],
    title: "久山山田・黒男神社 文政再建・地域氏神と武内宿禰／阿部氏由緒伝承の層構造",
    summary:
      "福岡県糟屋郡久山町大字山田1283に鎮座する無格社（祭神：武内宿禰）。神功皇后の小山田村斎宮設営と武内宿禰カタ山駐屯・阿部氏系譜の由緒伝承は重みC（claimedOrigin）へ分離し、古典の小山田邑記事との直接関係は未確定として留保する。文政8年（1825年）本殿再建と年3回の例祭・咳を治す民間信仰に基づき、時代層L5（近世〜近代）、祈り層P2・P5として評価する。",
    currentDeities: "武内宿禰",
    claimedOrigin: {
      statement:
        "神功皇后の小山田村斎宮設営時に武内宿禰がカタ山（かため山→片山の地名由来譚）に駐屯し、武淳川別命の滞在・阿部氏系譜と結びついて黒男神として祀られたとする地域社伝由緒（重みC；古典の小山田邑記事との直接関係は未確定として留保する）。",
      sourceTitle: "久山町教育委員会案内板・「黒男神社由縁の概略」（重みC伝承整理）",
      sourceCategory: "C",
      certaintyTier: "C",
      chronology: {
        compilationEra: "近世以降の地域社伝",
        targetEra: "古代伝承比定未確定（一次裏付け未確認）",
      },
    },
    oldestAttestedRecord: {
      statement:
        "久山町教育委員会案内板・「黒男神社由縁の概略」および『福岡県神社誌』に、旧社殿焼失後の文政8年（1825年）本殿再建、近代の無格社、年3回の例祭（2月29日・6月29日・9月29日）と地域の氏神・咳を治す民間信仰が記録される。",
      sourceTitle: "久山町教育委員会案内板・『福岡県神社誌』",
      sourceCategory: "B",
      certaintyTier: "B",
      chronology: {
        compilationEra: "近世後期〜昭和期『福岡県神社誌』",
        targetEra: "文政8年（1825年）〜近代",
      },
    },
    oldestCurrentSiteRecord: {
      statement:
        "福岡県糟屋郡久山町大字山田1283に文政8年（1825年）再建系譜の本殿および久山町教育委員会案内板が現存する。",
      certaintyTier: "A",
    },
    reorganizationHistory: [
      {
        era: "文政8年（1825年）〜近代",
        description:
          "旧社殿焼失後に文政8年（1825年）本殿を再建。近代は無格社として山田地区氏子共同体によって維持され、年3回の例祭と咳平癒の民間信仰が継承された。",
        certaintyTier: "B",
      },
    ],
    archaeologyAndNaturalTarget: {
      statement: "カタ山（片山）丘陵麓に鎮座する地域社地。古代駐屯や阿部氏系譜の考古学的裏付けは未確認。",
      features: ["文政8年（1825年）再建系譜の本殿", "年3回例祭（2/29・6/29・9/29）と咳平癒の民間信仰"],
      certaintyTier: "B",
    },
    clanAndRouteContext: {
      clans: ["久山町山田地区氏子（阿部氏系譜伝承を保持）"],
      routeAndPoliticalContext:
        "山田邑斎宮伝承地・審神者神社・伊野天照皇大神宮と並ぶ久山山田祭祀圏の関連社であり、王権伝承を地域氏族の由緒へと接続した構造を示す。",
      certaintyTier: "B",
    },
    historicalNature: "B_BEDROCK_CANDIDATE",
    formationModel: "accumulated",
  },
];

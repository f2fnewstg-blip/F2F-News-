/** Shared first-run content for seed + bootstrap. Keep articles production-ready (no demo copy). */

export const F2F_YOUTUBE_CHANNEL_ID = "UCXujTnKYyfZV1JA3Burj2FQ";
export const F2F_YOUTUBE_CHANNEL_URL = `https://www.youtube.com/channel/${F2F_YOUTUBE_CHANNEL_ID}`;
export const F2F_PROMO_VIDEO_ID = "E7Bi-a4lMFs";

export const DEFAULT_SITE_SETTINGS = {
  websitename: "F2F News Channel",
  tagline: "FACTS 2 FACE",
  logo: "/images/f2f-logo.png",
  favicon: "/favicon.ico",
  contactemail: "f2fnewes9885@gmail.com",
  contactphone: "+91 90305 40026",
  contactphonealt: "+91 97054 40026",
  contactphonealtlabel: "Gaddala Thirupathi Rao",
  facebookurl: "",
  instagramurl: "",
  twitterurl: "",
  youtubeurl: F2F_YOUTUBE_CHANNEL_URL,
  youtubchannelurl: F2F_YOUTUBE_CHANNEL_URL,
  footertext:
    "F2F News Channel brings factual Telugu news coverage for readers across Telangana, Andhra Pradesh and beyond.",
  aboutcontent:
    "F2F News Channel is a Telugu digital news platform dedicated to clear, timely and factual reporting. We cover Telangana, Andhra Pradesh, national and international developments with a focus on accuracy, public interest and responsible journalism.\n\nOur newsroom combines leadership experience with ground reporting, camera operations and digital publishing to keep audiences informed every day.",
  missioncontent:
    "To deliver clear, timely and factual Telugu news that helps readers understand the issues that shape their communities.",
  visioncontent:
    "To be a trusted digital news destination for Telugu audiences across Telangana, Andhra Pradesh and beyond.",
  valuescontent: "Accuracy, fairness, clarity and public interest guide every story we publish.",
  commitmentcontent:
    "We are committed to responsible journalism, careful verification and respectful coverage of the people and places we report on.",
  seodefaulttitle: "F2F News Channel | Telugu News",
  seodefaultdescription:
    "F2F News Channel - Latest Telugu news from Telangana, Andhra Pradesh, national and international desk.",
  newsletterenabled: true,
  livetvenabled: true,
  livetvtitle: "F2F Live TV",
  /** Channel URL — LivePlayer resolves this to YouTube’s live_stream embed. */
  livetvyoutubeurl: F2F_YOUTUBE_CHANNEL_URL,
} as const;

export type StarterArticle = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categorySlug: string;
  tags: string[];
  isfeatured: boolean;
  isbreaking: boolean;
  istrending: boolean;
};

export const STARTER_ARTICLES: StarterArticle[] = [
  {
    title: "తెలంగాణలో కీలక అభివృద్ధి పథకాల అమలుపై అధికారుల సమీక్ష",
    slug: "telangana-development-schemes-review",
    excerpt:
      "రాష్ట్రంలో నడుస్తున్న అభివృద్ధి, సంక్షేమ పథకాల పురోగతిని అధికారులు సమీక్షించారు. లబ్ధిదారులకు సకాలంలో సేవలు అందేలా చర్యలు సూచించారు.",
    content: `
<p>తెలంగాణ రాష్ట్రంలో కీలక అభివృద్ధి, సంక్షేమ పథకాల అమలు పరిస్థితిపై అధికారులు వివరణాత్మక సమీక్ష నిర్వహించారు. జిల్లాల వారీగా పనుల పురోగతి, నిధుల వినియోగం, లబ్ధిదారుల జాబితా నవీకరణలపై చర్చ జరిగింది.</p>
<p>సమీక్షలో గ్రామీణ రోడ్లు, తాగునీటి పథకాలు, వ్యవసాయ మార్కెటింగ్ సౌకర్యాలు, పట్టణ మౌలిక వసతులపై ప్రత్యేక దృష్టి పెట్టారు. ఆలస్యమవుతున్న పనులను గడువులోగా పూర్తి చేసేలా సంబంధిత శాఖలకు సూచనలు ఇచ్చారు.</p>
<p>పౌరులకు సేవలు అందించే కేంద్రాల్లో వేచి ఉండే సమయం తగ్గించడం, ఆన్‌లైన్ దరఖాస్తు ప్రక్రియను సులభతరం చేయడం, ఫిర్యాదుల పరిష్కారంపై కూడా చర్చ జరిగింది. జిల్లా స్థాయి అధికారులు వారం వారం పురోగతి నివేదికలు సమర్పించాలని నిర్ణయించారు.</p>
<p>F2F News Channel ఈ అభివృద్ధి కార్యక్రమాల అమలుపై నిరంతరం నివేదికలు అందిస్తుంది. తాజా నవీకరణల కోసం మా వెబ్‌సైట్, యూట్యూబ్ ఛానల్‌ను అనుసరించండి.</p>
`.trim(),
    categorySlug: "telangana",
    tags: ["తెలంగాణ", "అభివృద్ధి", "సంక్షేమం"],
    isfeatured: true,
    isbreaking: true,
    istrending: true,
  },
  {
    title: "రాజకీయ పరిణామాలు: పార్టీల్లో కీలక చర్చలు కొనసాగుతున్నాయి",
    slug: "political-developments-key-meetings",
    excerpt:
      "రాష్ట్ర రాజకీయాల్లో పార్టీ నాయకత్వ స్థాయి సమావేశాలు కొనసాగుతున్నాయి. వ్యూహాలు, సంస్థాగత వ్యవహారాలపై చర్చ జరుగుతోంది.",
    content: `
<p>తెలుగు రాష్ట్రాల రాజకీయ రంగంలో పార్టీ నాయకత్వ స్థాయి సమావేశాలు కొనసాగుతున్నాయి. సంస్థాగత వ్యవహారాలు, ప్రజా సమస్యలపై వైఖరి, రాబోయే కార్యక్రమాలపై చర్చలు జరుగుతున్నాయి.</p>
<p>నాయకులు మాధ్యమాలతో మాట్లాడుతూ ప్రజల సమస్యలపై దృష్టి పెట్టాలని, పార్టీ కార్యకర్తలతో సమన్వయం పెంచాలని అన్నారు. స్థానిక స్థాయి సమస్యలు, ఉపాధి, వ్యవసాయం, విద్యా సౌకర్యాలపై కూడా చర్చ జరిగింది.</p>
<p>అధికారిక ప్రకటనలు వచ్చిన వెంటనే F2F News Channel వివరాలు అందిస్తుంది. రాజకీయ పరిణామాలను నిష్పక్షపాతంగా, వాస్తవాల ఆధారంగా నివేదించడమే మా లక్ష్యం.</p>
`.trim(),
    categorySlug: "politics",
    tags: ["రాజకీయాలు", "పార్టీలు", "సమావేశాలు"],
    isfeatured: true,
    isbreaking: false,
    istrending: true,
  },
  {
    title: "తెలుగు సినిమా: కొత్త ప్రాజెక్టులు, ప్రమోషన్లతో ఉత్సాహం",
    slug: "cinema-update-new-projects",
    excerpt:
      "తెలుగు సినీ పరిశ్రమలో కొత్త ప్రాజెక్టుల ప్రకటనలు, టీజర్లు, ప్రమోషన్ కార్యక్రమాలతో ఉత్సాహం కనిపిస్తోంది.",
    content: `
<p>తెలుగు సినిమా రంగంలో కొత్త ప్రాజెక్టుల ప్రకటనలు, షూటింగ్ అప్‌డేట్లు, ప్రమోషన్ కార్యక్రమాలతో ఉత్సాహం నెలకొంది. నిర్మాతలు, దర్శకులు రాబోయే విడుదలలపై ఆసక్తికర వివరాలు పంచుకుంటున్నారు.</p>
<p>థియేటర్ల్లో ప్రేక్షకుల స్పందన, ఓటీటీ వేదికలపై విడుదల వ్యూహాలు, సాంకేతిక విభాగాల్లో కొత్త ప్రయోగాలు కూడా చర్చనీయాంశంగా మారాయి. యువ తారలు, సాంకేతిక నిపుణులకు అవకాశాలు పెరుగుతున్నాయని పరిశ్రమ వర్గాలు చెబుతున్నాయి.</p>
<p>సినిమా వార్తలు, ట్రైలర్ విశ్లేషణలు, ఇంటర్వ్యూల కోసం F2F News Channel సినిమా విభాగాన్ని చూడండి.</p>
`.trim(),
    categorySlug: "cinema",
    tags: ["సినిమా", "తెలుగు సినిమా", "ఎంటర్‌టైన్‌మెంట్"],
    isfeatured: false,
    isbreaking: false,
    istrending: true,
  },
  {
    title: "ఆంధ్రప్రదేశ్‌లో వ్యవసాయం, నీటిపారుదల పనులపై దృష్టి",
    slug: "andhra-pradesh-agriculture-irrigation-focus",
    excerpt:
      "రైతులకు మద్దతు, నీటిపారుదల పథకాలు, మార్కెటింగ్ సౌకర్యాల మెరుగుదలపై ఆంధ్రప్రదేశ్‌లో చర్చలు కొనసాగుతున్నాయి.",
    content: `
<p>ఆంధ్రప్రదేశ్‌లో వ్యవసాయ రంగం, నీటిపారుదల పథకాల అమలుపై అధికారులు, రైతు ప్రతినిధులతో చర్చలు కొనసాగుతున్నాయి. పంటల దిగుబడి, మద్దతు ధరలు, నీటి నిర్వహణపై అంశాలు ప్రధానంగా చర్చకు వచ్చాయి.</p>
<p>కాలువల నిర్వహణ, చెక్‌డ్యామ్‌లు, సూక్ష్మ నీటిపారుదల పద్ధతుల విస్తరణపై సూచనలు వచ్చాయి. రైతు ఉత్పత్తిదారుల సంఘాల ద్వారా మార్కెటింగ్‌ను బలోపేతం చేయాలని కూడా అభిప్రాయాలు వ్యక్తమయ్యాయి.</p>
<p>వాతావరణ మార్పులు, సీజనల్ పంటల ప్రణాళికలపై సలహాలు రైతులకు అందేలా వ్యవసాయ శాఖ క్షేత్రస్థాయి కార్యక్రమాలు చేపట్టాలని సూచించారు.</p>
`.trim(),
    categorySlug: "andhra-pradesh",
    tags: ["ఆంధ్రప్రదేశ్", "వ్యవసాయం", "నీటిపారుదల"],
    isfeatured: true,
    isbreaking: false,
    istrending: false,
  },
  {
    title: "జాతీయ స్థాయిలో విధాన చర్చలు, పౌర సేవలపై దృష్టి",
    slug: "national-policy-discussions-citizen-services",
    excerpt:
      "దేశవ్యాప్తంగా విధాన చర్చలు, పౌర సేవల డిజిటలైజేషన్, మౌలిక వసతుల అభివృద్ధిపై నవీకరణలు వస్తున్నాయి.",
    content: `
<p>జాతీయ స్థాయిలో విధాన చర్చలు, పౌర సేవల మెరుగుదల, మౌలిక వసతుల అభివృద్ధిపై అంశాలు చర్చనీయాంశంగా మారాయి. డిజిటల్ సేవల విస్తరణ, పారదర్శకత, సులభమైన దరఖాస్తు వ్యవస్థలపై ప్రాధాన్యం ఇస్తున్నారు.</p>
<p>రవాణా, విద్యుత్, ఆరోగ్యం, విద్యా రంగాల్లో కేంద్ర-రాష్ట్ర సమన్వయం కీలకమని అధికార వర్గాలు చెబుతున్నాయి. పౌరులు సేవలను సమయానుకూలంగా పొందేలా స్థానిక స్థాయి అమలు మెరుగుపరచాలని సూచనలు వచ్చాయి.</p>
<p>జాతీయ వార్తల సారాంశాన్ని F2F News Channel తెలుగులో స్పష్టంగా అందిస్తుంది.</p>
`.trim(),
    categorySlug: "national",
    tags: ["జాతీయం", "విధానాలు", "పౌర సేవలు"],
    isfeatured: false,
    isbreaking: true,
    istrending: false,
  },
  {
    title: "క్రీడా రంగం: యువ క్రీడాకారులకు ప్రోత్సాహం పెరుగుతోంది",
    slug: "sports-youth-athletes-support",
    excerpt:
      "రాష్ట్ర, జాతీయ స్థాయి పోటీలకు సిద్ధమవుతున్న యువ క్రీడాకారులకు శిక్షణ, మౌలిక సదుపాయాలపై దృష్టి పెరుగుతోంది.",
    content: `
<p>క్రీడా రంగంలో యువ క్రీడాకారులకు శిక్షణ, పోటీ అవకాశాలు, మౌలిక సదుపాయాల మెరుగుదలపై చర్చలు జరుగుతున్నాయి. స్థానిక టోర్నమెంట్లు, పాఠశాల, కళాశాల స్థాయి పోటీలు ఉత్సాహాన్ని పెంచుతున్నాయి.</p>
<p>క్రికెట్, అథ్లెటిక్స్, కబడ్డీ, బ్యాడ్మింటన్ వంటి క్రీడల్లో ప్రతిభ చూపుతున్న విద్యార్థులకు కోచింగ్ సదుపాయాలు విస్తరిస్తున్నాయి. తల్లిదండ్రులు, కోచ్‌లు క్రమశిక్షణ, ఆరోగ్య నిర్వహణపై ప్రాధాన్యం ఇవ్వాలని సూచిస్తున్నారు.</p>
<p>క్రీడా వార్తలు, మ్యాచ్ అప్‌డేట్ల కోసం F2F News Channel స్పోర్ట్స్ విభాగాన్ని చూడండి.</p>
`.trim(),
    categorySlug: "sports",
    tags: ["క్రీడలు", "యువత", "టోర్నమెంట్"],
    isfeatured: false,
    isbreaking: false,
    istrending: false,
  },
  {
    title: "వ్యాపారం: చిన్న, మధ్య తరహా వ్యాపారాలకు డిజిటల్ అవకాశాలు",
    slug: "business-sme-digital-opportunities",
    excerpt:
      "ఎస్‌ఎంఈలు ఆన్‌లైన్ విక్రయాలు, డిజిటల్ చెల్లింపులు, బ్యాంకింగ్ సేవల ద్వారా వ్యాపారాన్ని విస్తరిస్తున్నాయి.",
    content: `
<p>చిన్న, మధ్య తరహా వ్యాపారాలు డిజిటల్ ప్లాట్‌ఫామ్‌లు, యూపీఐ చెల్లింపులు, ఆన్‌లైన్ మార్కెటింగ్ ద్వారా కొత్త వినియోగదారులను చేరుకుంటున్నాయి. హైదరాబాద్, విజయవాడ వంటి నగరాల్లో ఈ మార్పు స్పష్టంగా కనిపిస్తోంది.</p>
<p>వ్యాపారులు అకౌంటింగ్ సాఫ్ట్‌వేర్, ఇన్వెంటరీ నిర్వహణ, కస్టమర్ సపోర్ట్‌పై దృష్టి పెట్టాలని నిపుణులు సూచిస్తున్నారు. రుణ సౌకర్యాలు, నైపుణ్య శిక్షణ కార్యక్రమాలు కూడా సహాయపడతాయని వ్యాపార సంఘాలు అంటున్నాయి.</p>
<p>మార్కెట్ ధోరణులు, వ్యాపార వార్తల కోసం F2F News Channel బిజినెస్ డెస్క్‌ను అనుసరించండి.</p>
`.trim(),
    categorySlug: "business",
    tags: ["వ్యాపారం", "ఎస్‌ఎంఈ", "డిజిటల్"],
    isfeatured: false,
    isbreaking: false,
    istrending: false,
  },
  {
    title: "ఆరోగ్యం: సీజనల్ జబ్బుల నుంచి రక్షణకు జాగ్రత్తలు",
    slug: "health-seasonal-illness-precautions",
    excerpt:
      "మారుతున్న వాతావరణంతో సీజనల్ జబ్బులు పెరిగే అవకాశం ఉంది. శుభ్రత, టీకాలు, సకాల చికిత్సపై వైద్యుల సలహా.",
    content: `
<p>వాతావరణ మార్పులతో జలుబు, దగ్గు, జ్వరం వంటి సీజనల్ అనారోగ్యాలు పెరిగే అవకాశం ఉందని వైద్యులు హెచ్చరిస్తున్నారు. చేతులు కడుక్కోవడం, తాగునీటి శుభ్రత, సమతుల్య ఆహారం పాటించాలని సూచిస్తున్నారు.</p>
<p>పిల్లలు, వృద్ధులు అధిక జాగ్రత్తతో ఉండాలి. లక్షణాలు కొనసాగితే స్వీయ మందులు వాడకుండా వైద్య సలహా తీసుకోవాలి. ప్రాథమిక ఆరోగ్య కేంద్రాలు, ప్రభుత్వ ఆసుపత్రుల్లో సేవలు అందుబాటులో ఉన్నాయి.</p>
<p>ఆరోగ్య అవగాహన కథనాలను F2F News Channel హెల్త్ విభాగంలో చదవండి.</p>
`.trim(),
    categorySlug: "health",
    tags: ["ఆరోగ్యం", "జాగ్రత్తలు", "సీజనల్"],
    isfeatured: false,
    isbreaking: false,
    istrending: false,
  },
  {
    title: "విద్య: పరీక్షల సీజన్‌లో విద్యార్థులకు మార్గదర్శకాలు",
    slug: "education-exam-season-guidance",
    excerpt:
      "బోర్డు, ప్రవేశ పరీక్షల సీజన్‌లో సమయ నిర్వహణ, ఆరోగ్యం, మానసిక ఒత్తిడి నిర్వహణపై ఉపాధ్యాయుల సలహాలు.",
    content: `
<p>పరీక్షల సీజన్‌లో విద్యార్థులు సమయ నిర్వహణ, రివిజన్ ప్రణాళిక, తగిన విశ్రాంతికి ప్రాధాన్యం ఇవ్వాలని ఉపాధ్యాయులు సూచిస్తున్నారు. రాత్రంతా చదవడం కంటే క్రమం తప్పకుండా చదవడం మెరుగైన ఫలితాలిస్తుందని అంటున్నారు.</p>
<p>తల్లిదండ్రులు పిల్లలపై అనవసర ఒత్తిడి పెట్టకుండా ప్రోత్సాహం ఇవ్వాలి. పాఠశాలలు కౌన్సెలింగ్ సెషన్లు, డౌట్ క్లియరింగ్ తరగతులు నిర్వహించడం ఉపయోగకరం.</p>
<p>విద్యా వార్తలు, ప్రవేశాలు, ఫలితాల అప్‌డేట్ల కోసం F2F News Channel ఎడ్యుకేషన్ డెస్క్‌ను చూడండి.</p>
`.trim(),
    categorySlug: "education",
    tags: ["విద్య", "పరీక్షలు", "విద్యార్థులు"],
    isfeatured: false,
    isbreaking: false,
    istrending: false,
  },
  {
    title: "ట్రాఫిక్ భద్రత: నగరాల్లో జాగ్రత్తలు పాటించాలని పోలీసుల పిలుపు",
    slug: "crime-traffic-safety-police-advisory",
    excerpt:
      "హైదరాబాద్ సహా ప్రధాన నగరాల్లో హెల్మెట్, సీట్‌బెల్ట్, వేగ నియంత్రణపై పోలీసులు ప్రత్యేక దృష్టి పెట్టారు.",
    content: `
<p>నగర రోడ్లపై ట్రాఫిక్ భద్రత పాటించాలని పోలీసులు ప్రజలకు పిలుపునిచ్చారు. హెల్మెట్, సీట్‌బెల్ట్ వాడకం, మొబైల్‌తో మాట్లాడుతూ వాహనం నడపకపోవడం, వేగ నియంత్రణపై ప్రత్యేక దృష్టి పెట్టారు.</p>
<p>పాదచారులు జీబ్రా క్రాసింగ్‌ల వద్ద జాగ్రత్తగా దాటాలని, రాత్రి సమయంలో రిఫ్లెక్టివ్ దుస్తులు/లైట్లు ఉపయోగించాలని సూచించారు. ఉల్లంఘనలపై చర్యలు కఠినంగా ఉంటాయని అధికారులు స్పష్టం చేశారు.</p>
<p>ప్రజా భద్రతా వార్తలను F2F News Channel క్రైమ్/సిటీ డెస్క్ నిరంతరం నివేదిస్తుంది.</p>
`.trim(),
    categorySlug: "crime",
    tags: ["ట్రాఫిక్", "భద్రత", "పోలీసులు"],
    isfeatured: false,
    isbreaking: false,
    istrending: false,
  },
];

export const STARTER_PROMO_VIDEO = {
  title: "F2F News Channel - Promo Special",
  slug: "f2f-news-promo-special",
  description: "Watch the latest promo special from F2F News Channel.",
  youtubeid: F2F_PROMO_VIDEO_ID,
  categorySlug: "telangana",
  publishedat: new Date("2026-11-25T07:09:07+00:00"),
} as const;

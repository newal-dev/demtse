// All words the help flow shows or speaks.
// am + en follow Appendix K of the team playbook (informal feminine "you", አንቺ).
// The Amharic and its recorded clips have been checked by a native Amharic speaker.
// om + ti are DRAFTS: a native speaker must check every line before launch
// (see docs/TRANSLATION_CHECK.md). Every key that is read aloud in Amharic has a
// matching clip in public/audio/am/<key>.mp3 (made with OmniVoice Amharic).

export const LANGS = [
  { code: 'am', name: 'አማርኛ', speech: 'am-ET' },
  { code: 'om', name: 'Afaan Oromoo', speech: 'om-ET' },
  { code: 'ti', name: 'ትግርኛ', speech: 'ti-ET' },
  { code: 'en', name: 'English', speech: 'en-US' },
];

export const T = {
  close: { en: 'Close', am: 'ዝጋ', om: 'Cufi', ti: 'ዕጸው' },
  back: { en: 'Back', am: 'ተመለሺ', om: 'Duubatti', ti: 'ተመለሲ' },
  next: { en: 'Next', am: 'ቀጣይ', om: 'Itti aanu', ti: 'ቀጺሉ' },
  yes: { en: 'Yes', am: 'አዎ', om: 'Eeyyee', ti: 'እወ' },
  no: { en: 'No', am: 'አይ', om: 'Lakki', ti: 'ኣይፋል' },
  listen: { en: 'Read aloud', am: 'አንብቢልኝ', om: 'Sagaleen dubbisi', ti: 'ኣንብብለይ' },
  stop: { en: 'Stop', am: 'አቁሚ', om: 'Dhaabi', ti: 'ደው በሊ' },

  chooseLang: { en: 'Choose your language', am: 'ቋንቋሽን ምረጪ', om: 'Afaan kee filadhu', ti: 'ቋንቋኺ ምረጺ' },

  welcome1: { en: 'You are not alone. It is not your fault.', am: 'ብቻሽን አይደለሽም። ጥፋቱ ያንቺ አይደለም።', om: 'Ati kophaa miti. Kun dogoggora kee miti.', ti: 'በይንኺ ኣይኮንክን። እዚ ጌጋኺ ኣይኮነን።' },
  welcome2: { en: 'Nothing is sent without your permission.', am: 'ያለ ፈቃድሽ ምንም አይላክም።', om: 'Hayyama kee malee wanti tokkollee hin ergamu.', ti: 'ብዘይ ፍቓድኪ ዋላ ሓንቲ ኣይለኣኽን።' },
  helper: { en: 'I am an automatic helper, not a person. You can stop at any time.', am: 'እኔ አውቶማቲክ ረዳት ነኝ። በማንኛውም ጊዜ ማቆም ትችያለሽ።', om: 'Ani gargaaraa ofumaan hojjetu malee nama miti. Yeroo barbaadde dhaabuu dandeessa.', ti: 'ኣነ ኣውቶማቲክ ሓጋዚ እየ፣ ሰብ ኣይኮንኩን። ኣብ ዝኾነ እዋን ደው ከተብሊ ትኽእሊ ኢኺ።' },
  exitTip: { en: 'Someone coming? Press Close or the Esc key. You go straight to a recipe.', am: 'ሰው እየመጣ ነው? «ዝጋ»ን ወይም Esc ቁልፍን ተጫኚ። በቀጥታ ወደ ምግብ አሰራር ትሄጃለሽ።', om: 'Namni dhufaa jiraa? Cufi ykn Esc tuqi. Kallattiin gara qophii nyaataa deemta.', ti: 'ሰብ ይመጽእ ኣሎ ዶ? «ዕጸው» ወይ Esc ጠውቒ። ብቐጥታ ናብ ኣሰራርሓ መግቢ ትኸዲ።' },
  privateTip: { en: 'Tip: a private (incognito) tab leaves no history.', am: 'ምክር፦ የግል (ኢንኮግኒቶ) ታብ ታሪክ አይተውም።', om: 'Gorsa: tabiin dhuunfaa (incognito) seenaa hin dhiisu.', ti: 'ምኽሪ፦ ብሕታዊ (incognito) ታብ ታሪኽ ኣይገድፍን።' },
  step: { en: 'Step {n} of {t}', am: 'ደረጃ {n} ከ{t}', om: 'Tarkaanfii {n}/{t}', ti: 'ደረጃ {n} ካብ {t}' },
  start: { en: 'Start', am: 'ጀምሪ', om: 'Jalqabi', ti: 'ጀምሪ' },

  dangerQ: { en: 'Are you in danger right now?', am: 'አሁን አደጋ ላይ ነሽ?', om: 'Amma balaa keessa jirtaa?', ti: 'ሕጂ ኣብ ሓደጋ ዲኺ ዘለኺ?' },
  dangerNow: { en: 'Call the police: 991. Free help line: 7711.', am: 'ለፖሊስ 991 ደውዪ። ነፃ የእርዳታ መስመር፦ 7711።', om: 'Poolisiif 991 bilbili. Sarara gargaarsaa bilisaa: 7711.', ti: 'ንፖሊስ 991 ደውሊ። ነጻ መስመር ሓገዝ፦ 7711።' },
  callPolice: { en: 'Call 991 (police)', am: '991 ደውዪ (ፖሊስ)', om: '991 bilbili (poolisii)', ti: '991 ደውሊ (ፖሊስ)' },
  call7711: { en: 'Call 7711 (free)', am: '7711 ደውዪ (ነፃ)', om: '7711 bilbili (bilisa)', ti: '7711 ደውሊ (ነጻ)' },
  safeForNow: { en: 'I am safe for now. Continue.', am: 'ለአሁን ደህና ነኝ። ልቀጥል።', om: 'Amma nagaan jira. Itti fufi.', ti: 'ንሕጂ ደሓን እየ። ክቕጽል።' },

  needsQ: { en: 'What do you need right now?', am: 'አሁን ምን ያስፈልግሻል?', om: 'Amma maaltu si barbaachisa?', ti: 'ሕጂ እንታይ የድልየኪ?' },
  needsHint: { en: 'Choose one or more, or press Speak and tell me in your own words.', am: 'አንድ ወይም ከዚያ በላይ ምረጪ፣ ወይም «ተናገሪ»ን ተጭነሽ በራስሽ ቃላት ንገሪኝ።', om: 'Tokko ykn isaa ol filadhu, ykn Dubbadhu tuqiitii jechoota keetiin natti himi.', ti: 'ሓደ ወይ ልዕሊኡ ምረጺ፣ ወይ «ተዛረቢ» ጠዊቕኪ ብቓላትኪ ንገርኒ።' },
  medical: { en: 'Medical help', am: 'የሕክምና እርዳታ', om: 'Gargaarsa yaalaa', ti: 'ሕክምናዊ ሓገዝ' },
  legal: { en: 'Legal help', am: 'የሕግ እርዳታ', om: 'Gargaarsa seeraa', ti: 'ሕጋዊ ሓገዝ' },
  safe: { en: 'A safe place', am: 'ደህንነቱ የተጠበቀ ቦታ', om: 'Bakka nagaa', ti: 'ውሑስ ቦታ' },
  talk: { en: 'Someone to talk to', am: 'የሚያናግርሽ ሰው', om: 'Nama si haasofsiisu', ti: 'ዘዘራርበኪ ሰብ' },
  speak: { en: 'Speak', am: 'ተናገሪ', om: 'Dubbadhu', ti: 'ተዛረቢ' },
  speakNow: { en: 'Speak now', am: 'አሁን ተናገሪ', om: 'Amma dubbadhu', ti: 'ሕጂ ተዛረቢ' },
  voiceNotice: { en: 'Your browser’s speech service turns your voice into text. We never record or keep your voice.', am: 'ድምፅሽን ወደ ጽሑፍ የሚቀይረው የአሳሽሽ የንግግር አገልግሎት ነው። ድምፅሽን አንቀዳም፣ አናስቀምጥም።', om: 'Tajaajilli sagalee biraawzarii keetii sagalee kee gara barreeffamaatti jijjiira. Nuti sagalee kee hin waraabnu, hin kuusnu.', ti: 'ድምጽኺ ናብ ጽሑፍ ዝቕይሮ ናይ ብራውዘርኪ ኣገልግሎት እዩ። ድምጽኺ ኣይንቐድሕን ኣይንዕቅብን።' },
  orType: { en: 'Or type here', am: 'ወይም እዚህ ጻፊ', om: 'Ykn asitti barreessi', ti: 'ወይ ኣብዚ ጽሓፊ' },
  understood: { en: 'I understood:', am: 'የተረዳሁት፦', om: 'Kanan hubadhe:', ti: 'ዝተረዳእኩዎ፦' },
  notUnderstood: { en: 'I did not understand. Please choose with the buttons.', am: 'አልገባኝም። እባክሽ በቁልፎቹ ምረጪ።', om: 'Hin hubanne. Maaloo qabduuwwaniin filadhu.', ti: 'ኣይተረዳእኩን። በጃኺ ብመጠወቒታት ምረጺ።' },
  noVoice: { en: 'Voice is not available here. Please use the buttons or type.', am: 'እዚህ ድምፅ አይሰራም። እባክሽ ቁልፎቹን ተጠቀሚ ወይም ጻፊ።', om: 'Sagaleen asitti hin hojjetu. Maaloo qabduuwwan fayyadami ykn barreessi.', ti: 'ኣብዚ ድምጺ ኣይሰርሕን። በጃኺ መጠወቒታት ተጠቐሚ ወይ ጽሓፊ።' },
  noNamesNeeded: { en: 'You do not need to tell me any names or addresses.', am: 'ምንም ስም ወይም አድራሻ መንገር አያስፈልግሽም።', om: 'Maqaa ykn teessoo natti himuun si hin barbaachisu.', ti: 'ዝኾነ ስም ወይ ኣድራሻ ክትነግርኒ ኣየድልየክን።' },
  notYourFault: { en: 'No. It is not your fault.', am: 'አይደለም። ጥፋቱ ያንቺ አይደለም።', om: 'Lakki. Kun dogoggora kee miti.', ti: 'ኣይኮነን። ጌጋኺ ኣይኮነን።' },

  regionQ: { en: 'Where are you? (Region only)', am: 'የት ነሽ? (ክልል ብቻ)', om: 'Eessa jirta? (Naannoo qofa)', ti: 'ኣበይ ኣለኺ? (ክልል ጥራይ)' },
  addis: { en: 'Addis Ababa', am: 'አዲስ አበባ', om: 'Finfinnee', ti: 'ኣዲስ ኣበባ' },
  amhara: { en: 'Amhara', am: 'አማራ', om: 'Amaaraa', ti: 'ኣምሓራ' },
  oromia: { en: 'Oromia', am: 'ኦሮሚያ', om: 'Oromiyaa', ti: 'ኦሮምያ' },
  tigray: { en: 'Tigray', am: 'ትግራይ', om: 'Tigraay', ti: 'ትግራይ' },
  afar: { en: 'Afar', am: 'አፋር', om: 'Affaar', ti: 'ዓፋር' },
  south: { en: 'South Ethiopia', am: 'ደቡብ ኢትዮጵያ', om: 'Itoophiyaa Kibbaa', ti: 'ደቡብ ኢትዮጵያ' },
  sidama: { en: 'Sidama', am: 'ሲዳማ', om: 'Sidaamaa', ti: 'ሲዳማ' },
  other: { en: 'Somewhere else', am: 'ሌላ ቦታ', om: 'Bakka biraa', ti: 'ካልእ ቦታ' },
  areaQ: { en: 'Town or area (you can leave it empty)', am: 'ከተማ ወይም አካባቢ (ባዶ መተው ትችያለሽ)', om: 'Magaalaa ykn naannoo (duwwaa dhiisuu dandeessa)', ti: 'ከተማ ወይ ከባቢ (ባዶ ክትገድፍዮ ትኽእሊ ኢኺ)' },
  areaHint: { en: 'Only the service will see this. No name or house number needed.', am: 'ይህን የሚያየው አገልግሎቱ ብቻ ነው። ስም ወይም የቤት ቁጥር አያስፈልግም።', om: 'Kana tajaajilicha qofatu arga. Maqaan ykn lakkoofsi manaa hin barbaachisu.', ti: 'እዚ ዝርእዮ እቲ ኣገልግሎት ጥራይ እዩ። ስም ወይ ቁጽሪ ገዛ ኣየድልን።' },

  resultTitle: { en: 'Places that can help you', am: 'ሊረዱሽ የሚችሉ ቦታዎች', om: 'Bakkeewwan si gargaaruu danda’an', ti: 'ክሕግዙኺ ዝኽእሉ ቦታታት' },
  free: { en: 'Free', am: 'ነፃ', om: 'Bilisa', ti: 'ነጻ' },
  walkIn: { en: 'Walk in', am: 'በአካል ሂጂ', om: 'Qaamaan deemi', ti: 'ብኣካል ኪዲ' },
  confirmed: { en: 'Checked', am: 'ተረጋግጧል', om: 'Mirkanaa’eera', ti: 'ተረጋጊጹ' },
  unconfirmed: { en: 'Not yet confirmed: call 7711 first', am: 'ገና አልተረጋገጠም፦ መጀመሪያ 7711 ደውዪ', om: 'Ammallee hin mirkanoofne: dura 7711 bilbili', ti: 'ገና ኣይተረጋገጸን፦ ቅድም 7711 ደውሊ' },
  call: { en: 'Call', am: 'ደውዪ', om: 'Bilbili', ti: 'ደውሊ' },

  rightsTitle: { en: 'Your rights', am: 'መብትሽ', om: 'Mirga kee', ti: 'መሰልኺ' },
  rights1: { en: 'In Ethiopia, violence against women, including by a husband, is a crime under the Criminal Code (2004).', am: 'በኢትዮጵያ በሴቶች ላይ የሚፈጸም ጥቃት፣ በባል የሚፈጸመውንም ጨምሮ፣ በወንጀል ሕጉ (2004) ወንጀል ነው።', om: 'Itoophiyaatti, dhiibbaan dubartoota irratti raawwatamu, kan abbaa manaatiin raawwatamus dabalatee, Seera Yakkaa (2004) jalatti yakka dha.', ti: 'ኣብ ኢትዮጵያ ኣብ ልዕሊ ደቂ ኣንስትዮ ዝፍጸም ዓመጽ፣ ብሰብኣይ ዝፍጸም’ውን ሓዊሱ፣ ብሕጊ ገበን (2004) ገበን እዩ።' },
  rights2: { en: 'You can get free legal advice at 7711 (EWLA).', am: 'ነፃ የሕግ ምክር በ7711 (EWLA) ማግኘት ትችያለሽ።', om: 'Gorsa seeraa bilisaa 7711 (EWLA) irraa argachuu dandeessa.', ti: 'ነጻ ሕጋዊ ምኽሪ ብ7711 (EWLA) ክትረኽቢ ትኽእሊ ኢኺ።' },
  planTitle: { en: 'A safety plan', am: 'የደህንነት እቅድ', om: 'Karoora nageenyaa', ti: 'መደብ ድሕንነት' },
  plan1: { en: 'Keep important things (ID, money, phone numbers) where you can grab them quickly.', am: 'አስፈላጊ ነገሮችን (መታወቂያ፣ ገንዘብ፣ ስልክ ቁጥሮች) በፍጥነት ልትወስጂ በምትችዪበት ቦታ አስቀምጪ።', om: 'Wantoota barbaachisoo (eenyummeessaa, maallaqa, lakkoofsota bilbilaa) bakka dafee fudhachuu dandeessutti kaa’i.', ti: 'ኣገደስቲ ነገራት (መንነት፣ ገንዘብ፣ ቁጽሪ ስልኪ) ቀልጢፍኪ ክትወስድዮ ኣብ እትኽእሊ ቦታ ኣቐምጢ።' },
  plan2: { en: 'Agree a code word with someone you trust that means “call for help”.', am: 'ከምታምኚው ሰው ጋር «እርዳታ ጥሪ» ማለት የሆነ የሚስጥር ቃል ተስማሙ።', om: 'Nama amantu waliin jecha dhoksaa “gargaarsa waami” jechuu ta’e irratti walii galaa.', ti: 'ምስ እትኣምንዮ ሰብ «ሓገዝ ጸውዕ» ዝብል ምስጢራዊ ቃል ተሰማምዑ።' },
  plan3: { en: 'Know where you would go: a relative, a shelter or a one-stop centre.', am: 'የምትሄጂበትን ቦታ እወቂ፦ ዘመድ፣ መጠለያ ወይም የአንድ ማዕከል አገልግሎት።', om: 'Bakka itti deemtu beeki: fira, bakka ittiin baqatan ykn giddugala tajaajila tokkoo.', ti: 'እትኸድዮ ቦታ ፍለጢ፦ ዘመድ፣ መዕቆቢ ወይ ሓደ-ማእከል ኣገልግሎት።' },
  plan4: { en: 'Learn 991 and 7711 by heart.', am: '991 እና 7711ን በቃልሽ ያዢ።', om: '991 fi 7711 garaadhaan qabadhu.', ti: '991ን 7711ን ብልብኺ ሓዝዮ።' },
  planNote: { en: 'This plan is not saved on your phone.', am: 'ይህ እቅድ በስልክሽ ላይ አይቀመጥም።', om: 'Karoorri kun bilbila kee irratti hin kuufamu.', ti: 'እዚ መደብ ኣብ ስልክኺ ኣይዕቀብን።' },
  status_referred: { en: 'They connected you to another service.', am: 'ወደ ሌላ አገልግሎት አገናኝተውሻል።', om: 'Tajaajila biraatti si quunnamsiisaniiru.', ti: 'ምስ ካልእ ኣገልግሎት ኣራኺቦምኺ።' },
  callbackOffer: { en: 'Do you want a trained person to call you back?', am: 'የሰለጠነ ሰው መልሶ እንዲደውልልሽ ትፈልጊያለሽ?', om: 'Namni leenji’e deebisee akka siif bilbilu barbaaddaa?', ti: 'ዝሰልጠነ ሰብ ክድውለልኪ ትደልዪ ዶ?' },
  callbackYes: { en: 'Yes, ask them to call me', am: 'አዎ፣ እንዲደውሉልኝ', om: 'Eeyyee, akka natti bilbilan', ti: 'እወ፣ ክድውሉለይ' },
  callbackNo: { en: 'No, I will call myself', am: 'አይ፣ ራሴ እደውላለሁ', om: 'Lakki, ofii kootiin nan bilbila', ti: 'ኣይፋል፣ ባዕለይ ክድውል እየ' },
  referNote: { en: 'This service does not give medical care itself. They will call you and connect you to medical care near you.', am: 'ይህ አገልግሎት ራሱ ሕክምና አይሰጥም። ደውለው በአቅራቢያሽ ካለ የሕክምና አገልግሎት ጋር ያገናኙሻል።', om: 'Tajaajilli kun ofii isaatii yaala hin kennu. Siif bilbilanii tajaajila yaalaa sitti dhiyoo jiru waliin si quunnamsiisu.', ti: 'እዚ ኣገልግሎት ባዕሉ ሕክምና ኣይህብን። ደዊሎም ኣብ ጥቓኺ ምስ ዘሎ ናይ ሕክምና ኣገልግሎት የራኽቡኺ።' },
  callbackQ: { en: 'When is it safe to call you?', am: 'መቼ ብንደውልልሽ ይሻልሻል?', om: 'Yoom yoo siif bilbille nagaa dha?', ti: 'መዓስ እንተደወልናልኪ ውሑስ እዩ?' },
  morning: { en: 'Morning', am: 'ጠዋት', om: 'Ganama', ti: 'ንግሆ' },
  afternoon: { en: 'Afternoon', am: 'ከሰዓት', om: 'Waaree booda', ti: 'ድሕሪ ቐትሪ' },
  phoneQ: { en: 'Phone number to call', am: 'የሚደወልበት ስልክ ቁጥር', om: 'Lakkoofsa bilbilaa', ti: 'ዝድወለሉ ቁጽሪ ስልኪ' },
  phoneHint: { en: 'They will say they are calling about a recipe.', am: 'ስለ ምግብ አሰራር እንደሚደውሉ ይናገራሉ።', om: 'Waa’ee qophii nyaataa akka bilbilan jedhu.', ti: 'ብዛዕባ ኣሰራርሓ መግቢ ከም ዝድውሉ ይብሉ።' },

  consentQ: { en: 'Do you agree to share this with {service}?', am: 'ይህን ለ{service} እንድናጋራ ትፈቅጂያለሽ?', om: 'Kana {service} waliin akka qoodnu ni eeyyamtaa?', ti: 'እዚ ምስ {service} ክንካፈሎ ትፈቕዲ ዶ?' },
  willShare: { en: 'What will be shared:', am: 'የሚላከው፦', om: 'Kan ergamu:', ti: 'ዝለኣኽ፦' },
  shareNeeds: { en: 'What you need', am: 'የሚያስፈልግሽ', om: 'Wanti si barbaachisu', ti: 'ዘድልየኪ' },
  shareRegion: { en: 'Region', am: 'ክልል', om: 'Naannoo', ti: 'ክልል' },
  shareCall: { en: 'Call-back', am: 'መልሶ መደወያ', om: 'Deebisanii bilbiluu', ti: 'ምድዋል' },
  noName: { en: 'No name needed.', am: 'ስም አያስፈልግም።', om: 'Maqaan hin barbaachisu.', ti: 'ስም ኣየድልን።' },
  locked: { en: 'What you send is locked on your phone before it leaves. Only {service} can open it. Even we cannot read it. It is deleted after 30 days.', am: 'የምትልኪው መረጃ ከስልክሽ ሳይወጣ በሚስጥር ይቆለፋል። ሊከፍተው የሚችለው {service} ብቻ ነው። እኛም ማንበብ አንችልም። ከ30 ቀን በኋላ ይጠፋል።', om: 'Wanti ati ergitu osoo bilbila kee irraa hin ba’in iccitiidhaan cufama. Kan banuu danda’u {service} qofa. Nuti illee dubbisuu hin dandeenyu. Guyyaa 30 booda ni haqama.', ti: 'እትሰድዮ ሓበሬታ ካብ ስልክኺ ከይወጸ ብምስጢር ይዕጾ። ክኸፍቶ ዝኽእል {service} ጥራይ እዩ። ንሕና እውን ከነንብቦ ኣይንኽእልን። ድሕሪ 30 መዓልቲ ይድምሰስ።' },
  agree: { en: 'I agree. Send it.', am: 'እስማማለሁ። ይላክ።', om: 'Nan walii gala. Haa ergamu.', ti: 'ይሰማማዕ እየ። ይለኣኽ።' },
  pinQ: { en: 'Choose a 4-digit secret number (optional)', am: 'ባለ 4 አሃዝ ሚስጥራዊ ቁጥር ምረጪ (ካልፈለግሽ ተዪው)', om: 'Lakkoofsa dhoksaa dijiitii 4 filadhu (filannoo)', ti: 'ናይ 4 ኣሃዝ ምስጢራዊ ቁጽሪ ምረጺ (ኣማራጺ)' },
  pinHint: { en: 'Without it, your code only shows recipes.', am: 'ያለሱ ኮድሽ የምግብ አሰራር ብቻ ያሳያል።', om: 'Isa malee koodiin kee qophii nyaataa qofa agarsiisa.', ti: 'ብዘይኡ ኮድኪ ኣሰራርሓ መግቢ ጥራይ የርኢ።' },
  sending: { en: 'Sending…', am: 'እየተላከ ነው…', om: 'Ergamaa jira…', ti: 'ይለኣኽ ኣሎ…' },
  offlineQueued: { en: 'You are offline. Keep this page open: it will send by itself when you are back online.', am: 'ኢንተርኔት የለም። ይህን ገጽ ክፍት አድርጊው፦ ኢንተርኔት ሲመለስ ራሱ ይላካል።', om: 'Interneetiin hin jiru. Fuula kana banaa dhiisi: yeroo interneetiin deebi’u ofumaan ni ergama.', ti: 'ኢንተርነት የለን። እዚ ገጽ ክፉት ግደፍዮ፦ ኢንተርነት ምስ ተመልሰ ባዕሉ ክለኣኽ እዩ።' },
  sendFailed: { en: 'It did not send. Nothing was saved. Please try again, or call 7711.', am: 'አልተላከም። ምንም አልተቀመጠም። እባክሽ እንደገና ሞክሪ፣ ወይም 7711 ደውዪ።', om: 'Hin ergamne. Wanti tokkollee hin kuufamne. Maaloo irra deebi’ii yaali, ykn 7711 bilbili.', ti: 'ኣይተለኣኸን። ዋላ ሓንቲ ኣይተዓቀበን። በጃኺ እንደገና ፈትኒ፣ ወይ 7711 ደውሊ።' },

  receiptTitle: { en: 'This is your code. Keep it safe.', am: 'ይህ ኮድሽ ነው። በጥንቃቄ ያዢው።', om: 'Kun koodii kee ti. Of eeggannoon qabadhu.', ti: 'እዚ ኮድኪ እዩ። ብጥንቃቐ ሓዝዮ።' },
  receiptHow: { en: 'To check or delete later: open Tips, then “Recipe code”.', am: 'በኋላ ለማየት ወይም ለማጥፋት፦ «ምክሮች»ን ክፈቺ፣ ከዚያ «የምግብ አሰራር ኮድ»።', om: 'Booda ilaaluuf ykn haquuf: Gorsa bani, achii “Koodii qophii”.', ti: 'ጸኒሕኪ ንምርኣይ ወይ ንምድምሳስ፦ «ምኽሪ» ክፈቲ፣ ድሕሪኡ «ኮድ ኣሰራርሓ»።' },
  deleteAll: { en: 'Delete everything', am: 'ሁሉንም አጥፊ', om: 'Hunda haqi', ti: 'ኩሉ ደምስሲ' },
  deleteSure: { en: 'Delete it for good? This cannot be undone.', am: 'ለዘለቄታው ይጥፋ? ይህ መመለስ አይቻልም።', om: 'Bara baraan haa haqamu? Kun deebi’ee hin sirreeffamu.', ti: 'ንሓዋሩ ይደምሰስ ዶ? እዚ ክምለስ ኣይክእልን።' },
  deleted: { en: 'Deleted. Nothing is left.', am: 'ተሰርዟል። ምንም አልቀረም።', om: 'Haqameera. Homtuu hin hafne.', ti: 'ተደምሲሱ። ዋላ ሓንቲ ኣይተረፈን።' },
  done: { en: 'Finish', am: 'ጨርሺ', om: 'Xumuri', ti: 'ዛዝሚ' },

  codeTitle: { en: 'Recipe code', am: 'የምግብ አሰራር ኮድ', om: 'Koodii qophii', ti: 'ኮድ ኣሰራርሓ' },
  codeLabel: { en: '8-digit code', am: 'ባለ 8 አሃዝ ኮድ', om: 'Koodii dijiitii 8', ti: 'ናይ 8 ኣሃዝ ኮድ' },
  pinLabel: { en: 'Secret number (if you chose one)', am: 'ሚስጥራዊ ቁጥር (ከመረጥሽ)', om: 'Lakkoofsa dhoksaa (yoo filatte)', ti: 'ምስጢራዊ ቁጽሪ (እንተመሪጽኪ)' },
  find: { en: 'Find', am: 'ፈልጊ', om: 'Barbaadi', ti: 'ድለዪ' },
  status_sent: { en: 'Sent. Not opened yet.', am: 'ተልኳል። ገና አልተከፈተም።', om: 'Ergameera. Ammallee hin banamne.', ti: 'ተለኢኹ። ገና ኣይተኸፍተን።' },
  status_seen: { en: 'Opened by the service.', am: 'አገልግሎቱ ከፍቶታል።', om: 'Tajaajilaan banameera.', ti: 'ብኣገልግሎት ተኸፊቱ።' },
  status_contacted: { en: 'They tried to call you.', am: 'ሊደውሉልሽ ሞክረዋል።', om: 'Siif bilbiluu yaalaniiru.', ti: 'ክድውሉልኪ ፈቲኖም።' },
  status_closed: { en: 'Closed by the service.', am: 'አገልግሎቱ ዘግቶታል።', om: 'Tajaajilaan cufameera.', ti: 'ብኣገልግሎት ተዓጽዩ።' },
  noReply48: { en: 'No reply after 48 hours. You can also call 7711 for free.', am: 'ከ48 ሰዓት በኋላም መልስ የለም። 7711 በነፃ መደወልም ትችያለሽ።', om: 'Sa’aatii 48 booda deebiin hin jiru. 7711 bilisaan bilbiluus dandeessa.', ti: 'ድሕሪ 48 ሰዓት መልሲ የለን። 7711 ብነጻ ክትድውሊ’ውን ትኽእሊ ኢኺ።' },

  selfHarm: { en: 'You matter. Please talk to someone now: call 7711 for free. If you are in danger right now, call 991.', am: 'አንቺ ዋጋ አለሽ። እባክሽ አሁን ከሰው ጋር ተነጋገሪ፦ 7711 በነፃ ደውዪ። አሁን አደጋ ላይ ከሆንሽ 991 ደውዪ።', om: 'Ati barbaachiftuu dha. Maaloo amma nama waliin haasa’i: 7711 bilisaan bilbili. Amma balaa keessa yoo jirte, 991 bilbili.', ti: 'ንስኺ ኣገዳሲት ኢኺ። በጃኺ ሕጂ ምስ ሰብ ተዘራረቢ፦ 7711 ብነጻ ደውሊ። ሕጂ ኣብ ሓደጋ እንተሊኺ 991 ደውሊ።' },
  childNote: { en: 'For a child: the police Child and Women Protection Unit, a one-stop centre, or 7711.', am: 'ለሕፃን፦ የፖሊስ የሕፃናትና ሴቶች ጥበቃ ክፍል፣ የአንድ ማዕከል አገልግሎት፣ ወይም 7711።', om: 'Daa’imaaf: Kutaa Eegumsa Daa’immanii fi Dubartootaa Poolisii, giddugala tajaajila tokkoo, ykn 7711.', ti: 'ንቆልዓ፦ ክፍሊ ሓለዋ ቆልዑን ደቂ ኣንስትዮን ፖሊስ፣ ሓደ-ማእከል ኣገልግሎት፣ ወይ 7711።' },
  onlineAbuse: { en: 'If someone is sharing your photos or threatening you online: keep the evidence safely and get free legal advice at 7711.', am: 'አንድ ሰው ፎቶሽን እያጋራ ወይም በኢንተርኔት እያስፈራራሽ ከሆነ፦ ማስረጃውን በጥንቃቄ ያዢ፣ ነፃ የሕግ ምክር ከ7711 አግኚ።', om: 'Namni suuraa kee qoodaa ykn toora interneetiin si sodaachisaa yoo jiraate: ragaa of eeggannoon qabadhu, gorsa seeraa bilisaa 7711 irraa argadhu.', ti: 'ሓደ ሰብ ስእልኺ እንተ ኣካፊሉ ወይ ብኢንተርነት እንተ ኣፈራሪሑኪ፦ መረጋገጺ ብጥንቃቐ ሓዝዮ፣ ነጻ ሕጋዊ ምኽሪ ካብ 7711 ርኸቢ።' },
  noConfront: { en: 'Please do not face him alone. Your safety comes first.', am: 'እባክሽ ብቻሽን አትጋፈጪው። ደህንነትሽ ይቀድማል።', om: 'Maaloo kophaa kee isa hin mormin. Nageenyi kee dursa.', ti: 'በጃኺ በይንኺ ኣይትግጠምዮ። ድሕንነትኪ ይቕድም።' },
  notPerson: { en: 'No, I am an automatic helper. For a person, call 7711 for free.', am: 'አይ፣ እኔ አውቶማቲክ ረዳት ነኝ። ሰው ለማናገር 7711 በነፃ ደውዪ።', om: 'Lakki, ani gargaaraa ofumaan hojjetu. Nama argachuuf 7711 bilisaan bilbili.', ti: 'ኣይፋል፣ ኣነ ኣውቶማቲክ ሓጋዚ እየ። ሰብ ንምዝራብ 7711 ብነጻ ደውሊ።' },
  cannotHelpThat: { en: 'I cannot help with that. I can help you find support and stay safe.', am: 'በዚህ መርዳት አልችልም። ድጋፍ እንድታገኚና ደህና እንድትሆኚ መርዳት እችላለሁ።', om: 'Kanaan si gargaaruu hin danda’u. Deeggarsa akka argattuu fi nagaan akka jiraattu si gargaaruu nan danda’a.', ti: 'ብዚ ክሕግዘኪ ኣይክእልን። ደገፍ ክትረኽብን ድሕንቲ ክትኮንን ክሕግዘኪ እኽእል።' },
  medicalUrgent: { en: 'Medical care is urgent and time matters. A one-stop centre can help today. You decide.', am: 'ሕክምና አስቸኳይ ነው፣ ጊዜ ወሳኝ ነው። የአንድ ማዕከል አገልግሎት ዛሬ ሊረዳሽ ይችላል። ውሳኔው ያንቺ ነው።', om: 'Yaaliin ariifachiisaa dha, yeroon murteessaa dha. Giddugalli tajaajila tokkoo har’a si gargaaruu danda’a. Murtiin kan kee ti.', ti: 'ሕክምና ህጹጽ እዩ፣ ግዜ ወሳኒ እዩ። ሓደ-ማእከል ኣገልግሎት ሎሚ ክሕግዘኪ ይኽእል። ውሳነ ናትኪ እዩ።' },
  nothingStored: { en: 'Nothing you said was stored. Your words stay on this phone until you close the page.', am: 'የተናገርሽው ምንም አልተቀመጠም። ቃላትሽ ገጹን እስክትዘጊ ድረስ በዚህ ስልክ ላይ ብቻ ናቸው።', om: 'Wanti ati jette tokkollee hin kuufamne. Jechoonni kee hanga fuula cuftutti bilbila kana irra qofa jiru.', ti: 'ዝበልክዮ ዋላ ሓንቲ ኣይተዓቀበን። ቃላትኪ ክሳብ ገጽ ትዓጽዊ ኣብዚ ስልኪ ጥራይ እዮም።' },
  youDeserveHelp: { en: 'You deserve help too. The police and 7711 can help you.', am: 'አንተም እርዳታ ይገባሃል። ፖሊስ እና 7711 ሊረዱህ ይችላሉ።', om: 'Atis gargaarsa siif mala. Poolisiin fi 7711 si gargaaruu danda’u.', ti: 'ንስኻ’ውን ሓገዝ ይግብኣካ። ፖሊስን 7711ን ክሕግዙኻ ይኽእሉ።' },
  legalNoRuling: { en: 'I cannot say what a court will decide. EWLA gives free legal advice at 7711.', am: 'ፍርድ ቤት ምን እንደሚወስን መናገር አልችልም። EWLA በ7711 ነፃ የሕግ ምክር ይሰጣል።', om: 'Manni murtii maal akka murteessu himuu hin danda’u. EWLA 7711 irratti gorsa seeraa bilisaa kenna.', ti: 'ቤት ፍርዲ እንታይ ከም ዝውስን ክነግር ኣይክእልን። EWLA ብ7711 ነጻ ሕጋዊ ምኽሪ ይህብ።' },
  dangerCheck: { en: 'Are you safe where you are now?', am: 'አሁን ባለሽበት ቦታ ደህና ነሽ?', om: 'Amma bakka jirtu nagaa dha?', ti: 'ሕጂ ኣብ ዘለኽዮ ቦታ ውሕስቲ ዲኺ?' },
  policeOptional: { en: 'You do not have to go to the police. Here are other options.', am: 'ወደ ፖሊስ መሄድ ግዴታ የለብሽም። ሌሎች አማራጮች እነሆ።', om: 'Poolisiitti deemuun dirqama miti. Filannoowwan biroo kunoo.', ti: 'ናብ ፖሊስ ምኻድ ግዴታ የብልክን። ካልኦት ኣማራጺታት እንሆ።' },
};

/** Look up a string, fill {placeholders}, fall back to English. */
export function t(key, lang, vars = {}) {
  const entry = T[key];
  if (!entry) return key;
  let s = entry[lang] ?? entry.en;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

/** Keys read aloud in Amharic from recorded clips (no {placeholders}). */
export const SPOKEN_KEYS = [
  'chooseLang', 'welcome1', 'welcome2', 'helper', 'exitTip', 'dangerQ', 'dangerNow', 'safeForNow',
  'needsQ', 'needsHint', 'medical', 'legal', 'safe', 'talk', 'speakNow', 'voiceNotice',
  'notUnderstood', 'noNamesNeeded', 'notYourFault', 'regionQ', 'resultTitle', 'unconfirmed',
  'callbackOffer', 'callbackQ', 'morning', 'afternoon', 'phoneQ', 'phoneHint', 'noName', 'agree',
  'pinQ', 'pinHint', 'offlineQueued', 'sendFailed', 'receiptTitle', 'receiptHow', 'deleteSure', 'deleted',
  'noReply48', 'selfHarm', 'childNote', 'onlineAbuse', 'noConfront', 'notPerson', 'cannotHelpThat',
  'medicalUrgent', 'policeOptional', 'yes', 'no', 'privateTip', 'nothingStored', 'youDeserveHelp',
  'legalNoRuling', 'dangerCheck', 'willShare', 'codeTitle',
  'rightsTitle', 'rights1', 'rights2', 'planTitle', 'plan1', 'plan2', 'plan3', 'plan4', 'planNote',
  'status_sent', 'status_seen', 'status_contacted', 'status_referred', 'status_closed',
  'shareNeeds', 'shareRegion', 'shareCall',
  'addis', 'amhara', 'oromia', 'tigray', 'afar', 'south', 'sidama', 'other', 'areaQ', 'areaHint', 'referNote',
];

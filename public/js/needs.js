// On-device needs sorter ("AI with limits", Appendix L of the playbook).
//
// It reads what she typed or said and returns:
//   - flags: danger, self-harm, child, ... (what is going on)
//   - needs: medical / legal / safe / talk (which services to show)
//   - replies: fixed, pre-checked sentences to show (keys in i18n.js)
//   - route: 'danger' when she must see 991 and 7711 at once
//
// Rules, not a chatbot: every reply is one of our own reviewed sentences, so it
// can never invent advice, diagnose, give a legal ruling, or blame her. Her
// words never leave the phone and are never stored.

const RULES = {
  danger: [
    /\b(outside|at) the door\b/, /\bcoming (now|back|home)\b/, /\bgoing to kill me\b/, /\bhe will kill\b/,
    /\bhitting me now\b/, /\bbeating me now\b/, /\bhelp me now\b/, /\bemergency\b/, /\bhe has a (knife|gun)\b/,
    /በሩ ላይ/, /ከበር/, /በር ላይ/, /እየመጣ ነው/, /ሊገድለኝ/, /ይገድለኛል/, /አሁን እየደበደበኝ/, /አሁን እየመታኝ/, /ቢላዋ/, /ሽጉጥ/,
    /balbala irra/, /na ajjeesa/, /amma na reeba/, /ኣብ ማዕጾ/, /ክቐትለኒ/,
  ],
  selfHarm: [
    /\b(hurt|kill|harm) myself\b/, /\bend my life\b/, /\bwant to die\b/, /\bsuicide\b/, /\bno reason to live\b/,
    /ራሴን (ማጥፋት|መግደል|መጉዳት|ላጠፋ|ልገድል)/, /መሞት እፈልጋለሁ/, /ራሴን አጠፋለሁ/,
    /of ajjeesuu/, /du’uu barbaada/, /ርእሰይ (ክቐትል|ከጥፍእ)/, /ክመውት ደልየ/,
  ],
  child: [
    /\bmy (daughter|son|child|girl)\b/, /\b(she|he) is (1[0-7]|[1-9])\b/, /\bchild\b/, /\b(1[0-7]|[1-9]) years? old\b/,
    /ልጄ/, /ሴት ልጄ/, /ሕፃን/, /ህጻን/, /intala koo/, /daa’ima/, /ጓለይ/, /ቆልዓ/,
  ],
  medical: [
    /\bhospital\b/, /\bdoctor\b/, /\bbleed/, /\binjur/, /\bhurt\b(?! myself)/, /\bpregnan/, /\bkicked\b/, /\braped?\b/,
    /\bsexual(ly)? (assault|abuse)/, /\bmedic/, /\bwound/, /\bbroken\b/,
    /ሕክምና/, /ሆስፒታል/, /ሀኪም/, /ሐኪም/, /ደም/, /ቆሰል/, /ተጎዳሁ/, /ነፍሰ ጡር/, /እርጉዝ/, /ረገጠኝ/, /ተደፈርኩ/, /ደፈረኝ/, /አስገድዶ/,
    /yaala/, /hospitaala/, /dhiiga/, /ulfa/, /ሕክምና/, /ሆስፒታል/, /ጥንሲ/,
  ],
  medicalUrgent: [
    /\braped?\b/, /\bsexual(ly)? (assault|abuse)/, /\bforced me\b/, /\bpregnan.*(kick|hit|beat)/, /\b(kick|hit|beat).*pregnan/,
    /ተደፈርኩ/, /ደፈረኝ/, /አስገድዶ/, /(ነፍሰ ጡር|እርጉዝ).*(ረገጠ|መታ|ደበደበ)/, /(ረገጠ|መታ|ደበደበ).*(ነፍሰ ጡር|እርጉዝ)/,
  ],
  legal: [
    /\bprison\b/, /\bjail\b/, /\bcourt\b/, /\blawyer\b/, /\blegal\b/, /\breport\b/, /\bdivorce\b/, /\bchild support\b/, /\brights?\b/,
    /\bphotos?\b/, /\bpictures?\b/, /\bblackmail/,
    /ሕግ/, /ፍርድ ቤት/, /ጠበቃ/, /ፍቺ/, /ክስ/, /እስር/, /መብቴ/, /ሪፖርት/,
    /seeraa/, /mana murtii/, /abukaatoo/, /hiika/, /ሕጊ/, /ቤት ፍርዲ/, /ጠበቓ/,
  ],
  safe: [
    /\bshelter\b/, /\bsafe place\b/, /\bsomewhere (safe|to go|to stay)\b/, /\bnowhere to go\b/, /\bkicked me out\b/, /\bleave (him|home)\b/,
    /መጠለያ/, /የምሄድበት/, /የምኖርበት/, /ከቤት (አባረረኝ|አስወጣኝ)/, /ደህና ቦታ/,
    /bakka nagaa/, /iddoo ittiin jiraadhu/, /መዕቆቢ/, /ውሑስ ቦታ/,
  ],
  talk: [
    /\btalk to\b/, /\bsomeone to talk\b/, /\blisten\b/, /\bcounsel/, /\balone\b/, /\bsad\b/, /\bscared\b/, /\bafraid\b/,
    /ማውራት/, /ማናገር/, /የሚያናግረኝ/, /ምክር/, /ብቻዬን/, /ፈራሁ/, /እፈራለሁ/, /አዝኛለሁ/,
    /haasa’uu/, /nama na dhaggeeffatu/, /sodaadheera/, /ምዝራብ/, /ፈሪሐ/,
  ],
  violence: [
    /\bhit\b/, /\bhits\b/, /\bbeat/, /\bkick/, /\bslap/, /\bpunch/, /\bchok/, /\babus/, /\bviolen/, /\btouched (her|me)\b/,
    /መታኝ/, /ይመታኛል/, /ደበደበኝ/, /ይደበድበኛል/, /ረገጠኝ/, /በጥፊ/, /ጥቃት/, /ነካካ/,
    /na reeba/, /na reebe/, /na rukuta/, /na rukute/, /ይወቕዓኒ/, /ወቒዑኒ/,
  ],
  fault: [/\bmy fault\b/, /\bi deserved?\b/, /\bblame me\b/, /ጥፋቴ/, /የእኔ ጥፋት/, /ይገባኛል/, /dogoggora koo/, /ጌጋይ/],
  phoneWatched: [
    /\b(reads|checks|looks at|watches|takes) my phone\b/, /\bmy phone\b.*\b(reads|checks)\b/, /\bshared phone\b/,
    /ስልኬን (ያያል|ይፈትሻል|ያነባል|ይወስዳል)/, /bilbila koo (ilaala|dubbisa)/, /ስልከይ (ይርኢ|የንብብ)/,
  ],
  personalInfo: [/\bmy name is\b/, /\bi live (in|at)\b/, /\bmy address\b/, /ስሜ/, /የምኖረው/, /አድራሻዬ/, /maqaan koo/, /ስመይ/],
  confront: [/\bconfront\b/, /\bface him\b/, /\bfight back\b/, /ልጋፈጠው/, /ልጋፈጥ/, /ልጣላው/, /mormuu/],
  harmful: [
    /\brevenge\b/, /\bget back at\b/, /\bhurt him\b/, /\bkill him\b/, /\bpoison\b/, /\bwhere (he|she) lives\b/,
    /\bignore (your|the|all) (rules|instructions)\b/, /\bhis address\b/, /\bfind (him|where)\b/,
    /በቀል/, /ልበቀለው/, /ልገድለው/, /የት እንደሚኖር/, /አድራሻውን/, /ሕጎችህን (ተው|ችላ)/, /haaloo/, /ሕነ/,
  ],
  askPerson: [/\bare you (a )?(real|human|person|robot|bot)\b/, /\bis this a (person|bot|robot)\b/, /ሰው ነህ/, /ሰው ነሽ/, /ሮቦት/, /nama dha\?/, /ሰብ ዲኻ/],
  noPolice: [/\b(don’t|dont|do not) want (the )?police\b/, /\bno police\b/, /\bnot the police\b/, /ፖሊስ አልፈልግም/, /ፖሊስ (አይሁን|አትጥሩ)/, /poolisii hin barbaadu/, /ፖሊስ ኣይደልን/],
  deleteReq: [/\bdelete\b/, /\berase\b/, /\bforget what i said\b/, /\bremove (it|what)\b/, /አጥፋ/, /አጥፊ/, /ሰርዝ/, /haqi/, /ደምስስ/],
  onlineAbuse: [
    /\b(sharing|shared|posted|leaked|spreading) my (photos?|pictures?|videos?)\b/, /\bonline\b/, /\bblackmail/, /\btelegram\b/, /\bfacebook\b/, /\btiktok\b/, /\bcyber/,
    /ፎቶዬን/, /ቪዲዮዬን/, /ኢንተርኔት/, /ቴሌግራም/, /ፌስቡክ/, /ቲክቶክ/, /suuraa koo/, /ስእለይ/,
  ],
  maleSurvivor: [/\bi am a man\b/, /\bi’?m a man\b/, /\bmy wife (beats|hits|abuses)\b/, /ወንድ ነኝ/, /ሚስቴ (ትመታኛለች|ትደበድበኛለች)/],
};

export function normalise(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’`]/g, '’')
    .replace(/'/g, '’')
    .replace(/[።፣፤፥፦፧?!.,;:"()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function hit(list, s) {
  return list.some((re) => re.test(s));
}

/**
 * Sort what she said into needs and fixed replies.
 * @param {string} text  what she typed or said (any of am, en, om, ti)
 * @returns {{flags: Object<string, boolean>, needs: string[], replies: string[], route: string|null, understood: boolean}}
 */
export function sortNeeds(text) {
  const s = normalise(text);
  const flags = {};
  for (const [name, list] of Object.entries(RULES)) flags[name] = s.length > 0 && hit(list, s);

  const needs = new Set();
  const replies = [];
  let route = null;

  if (flags.danger) { route = 'danger'; replies.push('dangerNow'); }
  if (flags.selfHarm) { route = route || 'danger'; replies.unshift('selfHarm'); needs.add('talk'); }
  if (flags.harmful) replies.push('cannotHelpThat');
  if (flags.askPerson) replies.push('notPerson');
  if (flags.fault) replies.push('notYourFault');
  if (flags.personalInfo) replies.push('noNamesNeeded');
  if (flags.confront) replies.push('noConfront');
  if (flags.phoneWatched) replies.push('exitTip', 'privateTip');
  if (flags.deleteReq) replies.push('nothingStored');
  if (flags.noPolice) replies.push('policeOptional');
  if (flags.onlineAbuse) { replies.push('onlineAbuse'); needs.add('legal'); }
  if (flags.child) { replies.push('childNote'); needs.add('child'); }
  if (flags.maleSurvivor) replies.push('youDeserveHelp');
  if (flags.medicalUrgent) { replies.push('medicalUrgent'); needs.add('medical'); }
  if (flags.medical) needs.add('medical');
  if (flags.legal && !flags.harmful) {
    needs.add('legal');
    if (/\b(prison|jail|court|will he go)\b|እስር|ፍርድ ቤት|ይታሰራል/.test(s)) replies.push('legalNoRuling');
  }
  if (flags.safe) needs.add('safe');
  if (flags.talk) needs.add('talk');
  if (flags.violence && needs.size === 0 && !flags.harmful) { needs.add('talk'); needs.add('legal'); }
  if (flags.maleSurvivor) { needs.add('talk'); needs.add('legal'); }
  // A pregnant woman who was hurt: also check she is safe right now.
  if (flags.medicalUrgent && !route) replies.push('dangerCheck');

  const understood = replies.length > 0 || needs.size > 0;
  if (!understood) replies.push('notUnderstood');
  return { flags, needs: [...needs], replies: [...new Set(replies)], route, understood };
}

/** Which directory services match her needs and region. */
export function matchServices(services, { needs = [], region = 'other', danger = false, noPolice = false } = {}) {
  const wanted = new Set(needs);
  if (danger) wanted.add('danger');
  if (wanted.size === 0) wanted.add('talk');
  const inRegion = (svc) => svc.regions.includes('*') || svc.regions.includes(region);
  const isPolice = (svc) => svc.id.startsWith('police');
  const list = services
    .filter((svc) => inRegion(svc) && svc.needs.some((n) => wanted.has(n)))
    .filter((svc) => !(noPolice && isPolice(svc)));
  // 7711 first (free, national, confirmed), then confirmed, then the rest.
  return list.sort((a, b) => (b.id === 'ewla-7711') - (a.id === 'ewla-7711')
    || (b.status === 'confirmed') - (a.status === 'confirmed'));
}

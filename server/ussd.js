// USSD menu for basic phones (Appendix N of the playbook).
//
// Uses the Africa's Talking request format: each request carries the whole chain
// of key presses in `text` (for example "2*2*1*1*1*3"), so we keep no session
// state at all. Replies start with "CON " (menu continues) or "END " (finished).
// The first screen looks like a recipe service; help lives under "Tips".
// Messages are kept short: USSD screens hold about 160 characters.

const M = {
  am: {
    start: '1. የምግብ አሰራር\n2. ምክሮች\n9. English',
    recipe: 'ሽሮ ወጥ፦ ሽንኩርት አቁላዪ፣ ዘይት፣ በርበሬ፣ ውሃ፣ ሽሮ ጨምሪ። 15 ደቂቃ አብስዪ።',
    tips: '1. አሁን አደጋ ላይ ነኝ\n2. እርዳታ እፈልጋለሁ\n3. ኮዴ',
    danger: 'ለፖሊስ 991 ደውዪ። ነፃ የእርዳታ መስመር፦ 7711። ደህና ሁኚ።',
    need: '1. ሕክምና\n2. ሕግ\n3. ደህና ቦታ\n4. የሚያናግረኝ ሰው',
    region: 'ክልል፦\n1. አዲስ አበባ\n2. አማራ\n3. ኦሮሚያ\n4. ሌላ',
    consent: 'ለ{p} ይላክ? መልሰው ይደውሉልሻል።\n1. አዎ\n2. አይ',
    notSent: 'አልተላከም። ነፃ እርዳታ፦ 7711።',
    time: 'ለመደወል ደህና ጊዜ?\n1. ጠዋት\n2. ከሰዓት\n3. አትደውሉ',
    done: 'ተልኳል። ኮድሽ፦ {c}። ለማየት ወይም ለማጥፋት፦ ደውዪ፣ 2፣ 3።',
    enterCode: 'ባለ 8 አሃዝ ኮድሽን አስገቢ',
    status: 'ሁኔታ፦ {s}\n1. ሁሉንም አጥፊ',
    notFound: 'የምግብ አሰራሩ አልተገኘም።',
    deleted: 'ተሰርዟል። ምንም አልቀረም።',
    invalid: 'የተሳሳተ ምርጫ።',
    st: { sent: 'ተልኳል', seen: 'ታይቷል', contacted: 'ተደውሏል', referred: 'ወደ ሌላ አገልግሎት ተላልፏል', closed: 'ተዘግቷል' },
  },
  en: {
    start: '1. Recipes\n2. Tips\n9. አማርኛ',
    recipe: 'Shiro wot: fry onion, add oil, berbere, water and shiro. Cook 15 minutes.',
    tips: '1. I am in danger now\n2. I need help\n3. My code',
    danger: 'Call 991 (police) or 7711 (free help). Stay safe.',
    need: '1. Medical\n2. Legal\n3. Safe place\n4. Someone to talk to',
    region: 'Choose region:\n1. Addis Ababa\n2. Amhara\n3. Oromia\n4. Other',
    consent: 'Send to {p}? They will call you.\n1. Yes\n2. No',
    notSent: 'Not sent. Free help: 7711.',
    time: 'Safe time to call?\n1. Morning\n2. Afternoon\n3. Do not call',
    done: 'Done. Your code: {c}. Dial again, 2, then 3 to check or delete.',
    enterCode: 'Enter your 8-digit code',
    status: 'Status: {s}\n1. Delete everything',
    notFound: 'Recipe not found.',
    deleted: 'Deleted. Nothing is left.',
    invalid: 'Invalid choice.',
    st: { sent: 'Sent', seen: 'Seen', contacted: 'Called', referred: 'Referred', closed: 'Closed' },
  },
};

const NEEDS = { 1: 'medical', 2: 'legal', 3: 'safe', 4: 'talk' };
const REGIONS = { 1: 'addis', 2: 'amhara', 3: 'oromia', 4: 'other' };
const TIMES = { 1: 'morning', 2: 'afternoon', 3: null };
const fmt = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');

export function createUssd({ db, now, saveReport, findByReceipt, deleteReport }) {
  const partner = () => db.prepare('SELECT id, name FROM partners ORDER BY created_at LIMIT 1').get();

  async function handle({ text = '', phoneNumber = '' }) {
    let keys = String(text).split('*').filter((k, i, a) => !(k === '' && a.length === 1));
    let lang = 'am';
    if (keys[0] === '9') { lang = 'en'; keys = keys.slice(1); }
    const m = M[lang];
    const con = (s) => `CON ${s}`;
    const end = (s) => `END ${s}`;
    const [a, b, c, d, e, f, g] = keys;

    if (keys.length === 0) return con(m.start);
    if (a === '1') return end(m.recipe);
    if (a !== '2') return end(m.invalid);
    if (b === undefined) return con(m.tips);
    if (b === '1') return end(m.danger);

    if (b === '2') {
      if (c === undefined) return con(m.need);
      if (!NEEDS[c]) return end(m.invalid);
      if (d === undefined) return con(m.region);
      if (!REGIONS[d]) return end(m.invalid);
      const p = partner();
      if (!p) return end(m.notSent);
      if (e === undefined) return con(fmt(m.consent, { p: p.name }));
      if (e === '2') return end(m.notSent);
      if (e !== '1') return end(m.invalid);
      if (f === undefined) return con(m.time);
      if (!(f in TIMES)) return end(m.invalid);
      const when = TIMES[f];
      const payload = {
        v: 1, channel: 'ussd', lang, needs: [NEEDS[c]], region: REGIONS[d], danger: false,
        callback: when ? { when, phone: String(phoneNumber).slice(0, 20) } : null,
        createdAt: new Date(now()).toISOString(),
      };
      const { code } = await saveReport({ partnerId: p.id, payload, channel: 'ussd' });
      return end(fmt(m.done, { c: `${code.slice(0, 4)} ${code.slice(4)}` }));
    }

    if (b === '3') {
      if (c === undefined) return con(m.enterCode);
      const row = findByReceipt(c);
      if (!row) return end(m.notFound);
      if (d === undefined) return con(fmt(m.status, { s: m.st[row.status] }));
      if (d === '1') { deleteReport(row.id); return end(m.deleted); }
      return end(m.invalid);
    }
    return end(m.invalid);
  }

  return { handle };
}

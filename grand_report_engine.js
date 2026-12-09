
function applyWhiteLabelBranding(html, order) {
    if (!order) return html;
    const isWL = Boolean(order.is_white_label || order.isWhiteLabel || order.whiteLabel || order.brandName || order.brand_name);
    if (!isWL) return html;

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const brandName = esc(order.brandName || order.brand_name || 'বৈদিক জ্যোতিষ কেন্দ্ৰ');
    const brandTagline = esc(order.brandTagline || order.brand_tagline || 'বৈদিক জ্যোতিষ আৰু হস্তৰেখা পৰামৰ্শ');
    const brandContact = esc(order.brandContact || order.brand_contact || '');
    const brandLogo = (order.brandLogo || order.brand_logo || '');
    const custName = esc(order.name || 'গ্ৰাহক');

    let reportLabel = 'বৈদিক জ্যোতিষ বিশদ প্ৰতিবেদন';
    let reportSub = 'VEDIC ASTROLOGY REPORT';
    const svc = String(order.service || '').toLowerCase();
    if (svc.includes('palm')) { reportLabel = 'হস্তৰেখা বিশদ প্ৰতিবেদন'; reportSub = 'PALMISTRY REPORT'; }
    else if (svc === 'love') { reportLabel = 'প্ৰেম আৰু বিবাহ বিচাৰ'; reportSub = 'LOVE & MARRIAGE REPORT'; }
    else if (svc === 'career') { reportLabel = 'কেৰিয়াৰ আৰু ব্যৱসায় বিচাৰ'; reportSub = 'CAREER & BUSINESS REPORT'; }
    else if (svc === 'monthly') { reportLabel = 'মাহেকীয়া ৰাশিফল প্ৰতিবেদন'; reportSub = 'MONTHLY HOROSCOPE'; }
    else if (svc === 'yearly') { reportLabel = 'বাৰ্ষিক ৰাশিফল প্ৰতিবেদন'; reportSub = 'YEARLY HOROSCOPE'; }
    else if (svc === 'birth') { reportLabel = 'সম্পূৰ্ণ জন্ম কুণ্ডলী'; reportSub = 'GRAND VEDIC HOROSCOPE'; }

    const detailsMatch = html.match(/<div class="royal-details-overlay">([\s\S]*?)<\/div>\s*<\/div>\s*(?=<!-- PAGE 2|<div class="page)/);
    const detailsInner = detailsMatch ? detailsMatch[1] : `<div class="royal-detail-item"><span class="royal-detail-label">গ্ৰাহকৰ নাম</span><span class="royal-detail-colon">:</span><span class="royal-detail-val">${custName}</span></div>`;

    const logoBlock = (brandLogo && String(brandLogo).startsWith('data:image/'))
        ? `<img src="${brandLogo}" alt="${brandName}" style="max-width:110px;max-height:110px;border-radius:50%;border:3px solid #ca8a04;box-shadow:0 6px 18px rgba(0,0,0,0.25);margin:0 auto 14px;display:block;object-fit:cover;">`
        : `<div style="width:92px;height:92px;margin:0 auto 14px;border-radius:50%;background:linear-gradient(135deg,#8b0000,#5c0000);border:3px solid #eab308;display:flex;align-items:center;justify-content:center;font-size:46px;color:#fde047;box-shadow:0 6px 18px rgba(0,0,0,0.25);">ॐ</div>`;

    const wlCover = `<div class="page page-break cover" style="background:linear-gradient(180deg,#fffdf7 0%,#fdf3dc 100%);display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;min-height:260mm;padding:40px 36px;">
            ${logoBlock}
            <div style="font-size:36px;font-weight:800;color:#8b0000;line-height:1.25;margin-bottom:6px;">${brandName}</div>
            <div style="font-size:16px;color:#5c3a21;font-weight:600;margin-bottom:24px;">${brandTagline}</div>
            <div style="width:100%;max-width:520px;background:linear-gradient(135deg,#8b0000,#600000);color:#fde047;padding:14px 22px;border-radius:10px;border:2px solid #eab308;margin-bottom:8px;">
                <div style="font-size:24px;font-weight:700;">${reportLabel}</div>
            </div>
            <div style="font-size:12px;letter-spacing:3px;color:#5c3a21;font-weight:700;margin-bottom:26px;">${reportSub}</div>
            <div style="width:100%;max-width:540px;background:rgba(219,190,146,0.22);border:1.5px solid #c9a961;border-radius:10px;padding:20px 26px;text-align:left;">
                ${detailsInner}
            </div>
            ${brandContact ? `<div style="margin-top:26px;padding:10px 20px;border-radius:999px;background:#fef3c7;border:1px solid #d97706;color:#78350f;font-size:15px;font-weight:700;">📞 যোগাযোগ: ${brandContact}</div>` : ''}
        </div>`;

    html = html.replace(/<div class="page page-break cover royal-cover-page">[\s\S]*?<\/div>\s*(?=<!-- PAGE 2|<div class="page)/, wlCover);
    html = html.replace(/॥ ইতি জ্যোতিষ অসম[^<]*॥/g, `॥ ইতি ${brandName} ॥`);
    html = html.replace(/জ্যোতিষ অসম/g, brandName);
    html = html.replace(/www\.jyotishassam\.com/gi, brandContact || brandName);
    if (brandContact) {
        html = html.replace(/<\/div>\s*<\/body>/, `<div style="text-align:center;font-size:13px;color:#5c3a21;margin-top:8px;">📞 ${brandContact}</div></div></body>`);
    }
    return html;
}

// ============================================================================
// 🪐 ACCURATE VEDIC EPHEMERIS, LAGNA, VIMSHOTTARI DASHA BALANCE & GOCHAR ENGINE
// (Meeus / Schlyter Orbital Elements + Lahiri Chitrapaksha Ayanamsa)
// ============================================================================
// ============================================================================
// JA ASTRO CORE v14  (shared by grand_report_engine.js and calculate-chart/index.ts)
//  * Real Lagna from sidereal time + birth latitude/longitude (no sunrise guess)
//  * Moon: Meeus ch.47 main periodic terms (checked against Meeus example 47.a)
//  * Mercury/Venus/Mars: JPL (Standish) Keplerian elements + light-time
//  * Place -> latitude/longitude: explicit order lat/lon first, else built-in gazetteer
// ============================================================================
const JA_DEG = Math.PI / 180;
function jaN360(x/*:number*/)/*:number*/ { return ((x % 360) + 360) % 360; }

// [names..., latitude, longitude]  (names: lower-case latin or Assamese script)
const JA_PLACES/*:Array<[string[], number, number]>*/ = [
  [["guwahati","gauhati","guwhati","dispur","guwahati assam","গুৱাহাটী","গুৱাহাটি","দিছপুৰ"], 26.1445, 91.7362],
  [["north guwahati","উত্তৰ গুৱাহাটী"], 26.1833, 91.7500],
  [["bihpuria","বিহপুৰীয়া"], 27.0169, 93.9150],
  [["nij laluk","laluk","লালুক"], 27.1188, 93.9296],
  [["dibrugarh","ডিব্ৰুগড়","ডিব্ৰুগড"], 27.4728, 94.9120],
  [["jorhat","যোৰহাট"], 26.7509, 94.2037],
  [["silchar","শিলচৰ"], 24.8333, 92.7789],
  [["tezpur","তেজপুৰ"], 26.6528, 92.7926],
  [["nagaon","nowgong","নগাঁও"], 26.3500, 92.6833],
  [["tinsukia","তিনিচুকীয়া"], 27.4922, 95.3468],
  [["sivasagar","sibsagar","shivsagar","শিৱসাগৰ"], 26.9826, 94.6425],
  [["goalpara","গোৱালপাৰা"], 26.1667, 90.6167],
  [["dhubri","ধুবুৰী"], 26.0207, 89.9743],
  [["bongaigaon","বঙাইগাঁও"], 26.4780, 90.5578],
  [["barpeta","বৰপেটা"], 26.3220, 91.0050],
  [["nalbari","নলবাৰী"], 26.4467, 91.4400],
  [["kokrajhar","কোকৰাঝাৰ"], 26.4000, 90.2700],
  [["diphu","দিফু"], 25.8400, 93.4300],
  [["haflong","হাফলং"], 25.1667, 93.0167],
  [["karimganj","sribhumi","কৰিমগঞ্জ","শ্ৰীভূমি"], 24.8697, 92.3554],
  [["hailakandi","হাইলাকান্দি"], 24.6847, 92.5600],
  [["golaghat","গোলাঘাট"], 26.5167, 93.9667],
  [["north lakhimpur","lakhimpur","লক্ষীমপুৰ","লখিমপুৰ"], 27.2360, 94.1000],
  [["dhemaji","ধেমাজি"], 27.4833, 94.5833],
  [["mangaldoi","mangaldai","মঙলদৈ"], 26.4420, 92.0310],
  [["rangia","ৰঙিয়া"], 26.4500, 91.6167],
  [["dhekiajuli","ঢেকিয়াজুলি"], 26.7000, 92.4833],
  [["biswanath chariali","biswanath","বিশ্বনাথ চাৰিআলি","বিশ্বনাথ"], 26.7333, 93.1500],
  [["margherita","মাৰ্ঘেৰিটা"], 27.2833, 95.6667],
  [["digboi","ডিগবৈ"], 27.3900, 95.6200],
  [["duliajan","দুলীয়াজান"], 27.3667, 95.3167],
  [["naharkatia","নহৰকটীয়া"], 27.2833, 95.3500],
  [["doomdooma","ডুমডুমা"], 27.5667, 95.5667],
  [["sonari","চোণাৰি"], 26.9500, 95.0167],
  [["nazira","নাজিৰা"], 26.9167, 94.7333],
  [["dergaon","ডেৰগাঁও"], 26.7000, 94.1167],
  [["majuli","মাজুলী"], 26.9500, 94.2167],
  [["bokakhat","বোকাখাত"], 26.6417, 93.6000],
  [["hojai","হোজাই"], 26.0000, 92.8500],
  [["morigaon","মৰিগাঁও"], 26.2500, 92.3500],
  [["udalguri","উদালগুৰি"], 26.7500, 92.1000],
  [["abhayapuri","অভয়াপুৰী"], 26.3200, 90.6500],
  [["gossaigaon","গোসাইগাঁও"], 26.4333, 89.9833],
  [["lumding","লামডিং"], 25.7500, 93.1667],
  [["jagiroad","জাগীৰোড"], 26.1667, 92.1667],
  [["badarpur","বদৰপুৰ"], 24.8667, 92.5833],
  [["shillong","শিলং"], 25.5788, 91.8933],
  [["imphal","ইম্ফল"], 24.8170, 93.9368],
  [["agartala","আগৰতলা"], 23.8315, 91.2868],
  [["itanagar","ইটানগৰ"], 27.0844, 93.6053],
  [["naharlagun"], 27.1000, 93.7000],
  [["kohima","কোহিমা"], 25.6586, 94.1086],
  [["dimapur","দিমাপুৰ"], 25.9044, 93.7266],
  [["aizawl","আইজল"], 23.7271, 92.7176],
  [["gangtok","গেংটক"], 27.3314, 88.6138],
  [["tura"], 25.5142, 90.2022],
  [["siliguri","শিলিগুড়ি"], 26.7271, 88.3953],
  [["darjeeling","দার্জিলিং"], 27.0410, 88.2663],
  [["jalpaiguri"], 26.5167, 88.7333],
  [["cooch behar","coochbehar","koch bihar"], 26.3452, 89.4482],
  [["alipurduar"], 26.4900, 89.5300],
  [["kolkata","calcutta","কলকাতা"], 22.5726, 88.3639],
  [["delhi","new delhi","দিল্লী"], 28.6139, 77.2090],
  [["mumbai","bombay","মুম্বাই"], 19.0760, 72.8777],
  [["chennai","madras","চেন্নাই"], 13.0827, 80.2707],
  [["bengaluru","bangalore","বেংগালুৰু"], 12.9716, 77.5946],
  [["hyderabad","হায়দৰাবাদ"], 17.3850, 78.4867],
  [["pune","পুণে"], 18.5204, 73.8567],
  [["ahmedabad"], 23.0225, 72.5714],
  [["jaipur"], 26.9124, 75.7873],
  [["lucknow"], 26.8467, 80.9462],
  [["kanpur"], 26.4499, 80.3319],
  [["patna"], 25.5941, 85.1376],
  [["ranchi"], 23.3441, 85.3096],
  [["bhubaneswar"], 20.2961, 85.8245],
  [["cuttack"], 20.4625, 85.8830],
  [["raipur"], 21.2514, 81.6296],
  [["bhopal"], 23.2599, 77.4126],
  [["indore"], 22.7196, 75.8577],
  [["nagpur"], 21.1458, 79.0882],
  [["surat"], 21.1702, 72.8311],
  [["vadodara","baroda"], 22.3072, 73.1812],
  [["chandigarh"], 30.7333, 76.7794],
  [["amritsar"], 31.6340, 74.8723],
  [["varanasi","benares","banaras"], 25.3176, 82.9739],
  [["prayagraj","allahabad"], 25.4358, 81.8463],
  [["visakhapatnam","vizag"], 17.6868, 83.2185],
  [["vijayawada"], 16.5062, 80.6480],
  [["thiruvananthapuram","trivandrum"], 8.5241, 76.9366],
  [["kochi","cochin"], 9.9312, 76.2673],
  [["coimbatore"], 11.0168, 76.9558],
  [["madurai"], 9.9252, 78.1198],
  [["mysuru","mysore"], 12.2958, 76.6394],
  [["dehradun"], 30.3165, 78.0322],
  [["haridwar"], 29.9457, 78.1642],
  [["gaya"], 24.7955, 85.0002],
  [["dhanbad"], 23.7957, 86.4304],
  [["jamshedpur"], 22.8046, 86.2029],
  [["panaji","goa"], 15.4909, 73.8278],
  [["srinagar"], 34.0837, 74.7973],
  [["jammu"], 32.7266, 74.8570],
  [["shimla"], 31.1048, 77.1734]
];

function jaNormPlace(s/*:any*/)/*:string*/ {
  return String(s == null ? "" : s).toLowerCase().replace(/[.,()\-_\/]+/g, " ").replace(/\s+/g, " ").trim();
}

function jaMatchPlace(text/*:string*/)/*:any*/ {
  const q = jaNormPlace(text);
  if (!q) return null;
  const padded = " " + q + " ";
  let best/*:any*/ = null, bestLen = 0;
  for (const row of JA_PLACES) {
    for (const nm of row[0]) {
      const k = jaNormPlace(nm);
      if (!k) continue;
      const hasLatin = /[a-z]/.test(k);
      const hit = hasLatin ? padded.indexOf(" " + k + " ") >= 0 : q.indexOf(k) >= 0;
      if (hit && k.length > bestLen) { best = row; bestLen = k.length; }
    }
  }
  return best;
}

// Returns {lat, lon, matched, source, name}. matched=false means the place was NOT recognised
// and Guwahati is used as an approximation (reports show a visible note in that case).
function jaResolvePlace(placeStr/*:any*/, opts/*:any*/)/*:{lat:number,lon:number,matched:boolean,source:string,name:string}*/ {
  if (opts && opts.lat !== null && opts.lat !== undefined && opts.lat !== "" && opts.lon !== null && opts.lon !== undefined && opts.lon !== "") {
    const la = Number(opts.lat), lo = Number(opts.lon);
    if (isFinite(la) && isFinite(lo) && Math.abs(la) <= 66 && Math.abs(lo) <= 180 && !(la === 0 && lo === 0)) {
      return { lat: la, lon: lo, matched: true, source: "order", name: String(placeStr || "") };
    }
  }
  const full = String(placeStr == null ? "" : placeStr);
  // read the parts from left to right (village first, then district): "Laluk, Lakhimpur" -> Laluk
  const parts = full.split(/[,;\/|]+/);
  for (const part of parts) {
    const row = jaMatchPlace(part);
    if (row) return { lat: row[1], lon: row[2], matched: true, source: "gazetteer", name: row[0][0] };
  }
  const whole = jaMatchPlace(full);
  if (whole) return { lat: whole[1], lon: whole[2], matched: true, source: "gazetteer", name: whole[0][0] };
  return { lat: 26.1445, lon: 91.7362, matched: false, source: "default-guwahati", name: "Guwahati" };
}

// ---- Moon (Meeus ch.47, longitude, main periodic terms) ----
const JA_MOON_TERMS/*:number[][]*/ = [
[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],
[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],
[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],
[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],
[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],
[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],
[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],
[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],
[4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],
[4,0,-3,0,330],[2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]
];
function jaMoonTropLon(jd/*:number*/)/*:number*/ {
  const T = (jd - 2451545.0) / 36525.0;
  const Lp = jaN360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T + T * T * T / 538841 - T * T * T * T / 65194000);
  const D  = jaN360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T + T * T * T / 545868 - T * T * T * T / 113065000);
  const M  = jaN360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + T * T * T / 24490000);
  const Mp = jaN360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T + T * T * T / 69699 - T * T * T * T / 14712000);
  const F  = jaN360(93.2720950 + 483202.0175233 * T - 0.0036539 * T * T - T * T * T / 3526000 + T * T * T * T / 863310000);
  const A1 = jaN360(119.75 + 131.849 * T), A2 = jaN360(53.09 + 479264.290 * T);
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let sum = 0;
  for (const t of JA_MOON_TERMS) {
    const am = Math.abs(t[1]);
    const e = am === 1 ? E : (am === 2 ? E * E : 1);
    sum += t[4] * e * Math.sin((t[0] * D + t[1] * M + t[2] * Mp + t[3] * F) * JA_DEG);
  }
  sum += 3958 * Math.sin(A1 * JA_DEG) + 1962 * Math.sin((Lp - F) * JA_DEG) + 318 * Math.sin(A2 * JA_DEG);
  return jaN360(Lp + sum / 1e6);
}

// ---- Mercury / Venus / Mars: JPL approximate Keplerian elements (valid 1800-2050) ----
const JA_EL/*:Record<string, Record<string, number[]>>*/ = {
  Mercury: { a:[0.38709927,0.00000037], e:[0.20563593,0.00001906], I:[7.00497902,-0.00594749], L:[252.25032350,149472.67411175], w:[77.45779628,0.16047689], O:[48.33076593,-0.12534081] },
  Venus:   { a:[0.72333566,0.00000390], e:[0.00677672,-0.00004107], I:[3.39467605,-0.00078890], L:[181.97909950,58517.81538729], w:[131.60246718,0.00268329], O:[76.67984255,-0.27769418] },
  Earth:   { a:[1.00000261,0.00000562], e:[0.01671123,-0.00004392], I:[-0.00001531,-0.01294668], L:[100.46457166,35999.37244981], w:[102.93768193,0.32327364], O:[0,0] },
  Mars:    { a:[1.52371034,0.00001847], e:[0.09339410,0.00007882], I:[1.84969142,-0.00813131], L:[-4.55343205,19140.30268499], w:[-23.94362959,0.44441088], O:[49.55953891,-0.29257343] },
  Jupiter: { a:[5.20288700,-0.00011607], e:[0.04838624,-0.00013253], I:[1.30439695,-0.00183714], L:[34.39644051,3034.74612775], w:[14.72847983,0.21252668], O:[100.47390909,0.20469106] }
};
function jaHelio(name/*:string*/, T/*:number*/)/*:number[]*/ {
  const p = JA_EL[name];
  const g = (k/*:string*/)/*:number*/ => p[k][0] + p[k][1] * T;
  const a = g("a"), e = g("e"), I = g("I") * JA_DEG, L = g("L"), w = g("w"), O = g("O") * JA_DEG;
  const M = ((jaN360(L - w) + 180) % 360) - 180;
  const om = (w - g("O")) * JA_DEG;
  let E = M * JA_DEG + e * Math.sin(M * JA_DEG);
  for (let i = 0; i < 30; i++) {
    const dE = (M * JA_DEG - (E - e * Math.sin(E))) / (1 - e * Math.cos(E));
    E += dE;
    if (Math.abs(dE) < 1e-12) break;
  }
  const xp = a * (Math.cos(E) - e), yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const co = Math.cos(om), so = Math.sin(om), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
  return [
    (co * cO - so * sO * cI) * xp + (-so * cO - co * sO * cI) * yp,
    (co * sO + so * cO * cI) * xp + (-so * sO + co * cO * cI) * yp,
    (so * sI) * xp + (co * sI) * yp
  ];
}
// geocentric, tropical-of-date ecliptic longitude (degrees), light-time corrected
function jaKeplerGeoLon(name/*:string*/, jd/*:number*/)/*:number*/ {
  const T = (jd - 2451545.0) / 36525.0;
  const E0 = jaHelio("Earth", T);
  let tau = 0, lon = 0;
  for (let i = 0; i < 3; i++) {
    const P = jaHelio(name, T - tau / 36525.0);
    const dx = P[0] - E0[0], dy = P[1] - E0[1], dz = P[2] - E0[2];
    tau = Math.sqrt(dx * dx + dy * dy + dz * dz) * 0.0057755183;
    lon = Math.atan2(dy, dx) / JA_DEG;
  }
  return jaN360(lon + 1.396889 * T + 0.000307 * T * T);
}

// ---- Ascendant (tropical, degrees) from UT Julian day + geographic latitude / east longitude ----
function jaAscendantTrop(jdUT/*:number*/, lat/*:number*/, lon/*:number*/)/*:number*/ {
  const T = (jdUT - 2451545.0) / 36525.0;
  const gmst = jaN360(280.46061837 + 360.98564736629 * (jdUT - 2451545.0) + 0.000387933 * T * T - T * T * T / 38710000);
  const ramc = jaN360(gmst + lon) * JA_DEG;
  const eps = (23.4392911 - 0.0130042 * T) * JA_DEG;
  const asc = Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat * JA_DEG) * Math.sin(eps))) / JA_DEG;
  return jaN360(asc);
}
// ============================ END JA ASTRO CORE ============================

function calculateAccurateVedicChart(dobStr, tobStr, placeStr, geoOpts) {
    const rashis = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
    const rashiAsMap = {
        "Aries": "মেষ", "Taurus": "বৃষ", "Gemini": "মিথুন", "Cancer": "কৰ্কট",
        "Leo": "সিংহ", "Virgo": "কন্যা", "Libra": "তুলা", "Scorpio": "বৃশ্চিক",
        "Sagittarius": "ধনু", "Capricorn": "মকৰ", "Aquarius": "কুম্ভ", "Pisces": "মীন"
    };
    const naks = [
        "অশ্বিনী", "ভৰণী", "কৃত্তিকা", "ৰোহিণী", "মৃগশিৰা", "আৰ্দ্বা", "পুনৰ্বসু", "পুষ্যা", "অশ্লেষা",
        "মঘা", "পূৰ্বফাল্গুনী", "উত্তৰফাল্গুনী", "হস্তা", "চিত্ৰা", "স্বাতী", "বিশাখা", "অনুৰাধা", "জ্যেষ্ঠা",
        "মূলা", "পূৰ্বাষাঢ়া", "উত্তৰাষাঢ়া", "শ্ৰৱণা", "ধনিষ্ঠা", "শতভিষা", "পূৰ্বভাদ্ৰপদ", "উত্তৰভাদ্ৰপদ", "ৰেৱতী"
    ];

    const norm360 = (deg) => ((deg % 360) + 360) % 360;
    const dsin = (d) => Math.sin((d * Math.PI) / 180.0);
    const dcos = (d) => Math.cos((d * Math.PI) / 180.0);

    // Parse DOB (supports YYYY-MM-DD or DD/MM/YYYY)
    let y = 1996, m = 4, d = 24;
    if (dobStr && dobStr !== 'N/A') {
        const parts = String(dobStr).trim().split(/[-/]/);
        if (parts.length === 3) {
            if (parts[0].length === 4) {
                y = parseInt(parts[0], 10) || 1996;
                m = parseInt(parts[1], 10) || 4;
                d = parseInt(parts[2], 10) || 24;
            } else {
                d = parseInt(parts[0], 10) || 24;
                m = parseInt(parts[1], 10) || 4;
                y = parseInt(parts[2], 10) || 1996;
            }
        }
    }

    // Parse TOB (supports HH:MM, HH:MM:SS, AM/PM)
    let hr = 10, mn = 30;
    if (tobStr && tobStr !== 'N/A') {
        const cleanTob = String(tobStr).trim();
        const isPM = /pm|অপৰাহ্ন|আবেলি|সন্ধিয়া|ৰাতি/i.test(cleanTob);
        const isAM = /am|পূৰ্বাহ্ন|পুৱা/i.test(cleanTob);
        const tParts = cleanTob.replace(/[^0-9:]/g, '').split(':');
        if (tParts.length >= 1 && tParts[0] !== '') {
            hr = parseInt(tParts[0], 10);
            if (isNaN(hr)) hr = 10;
            mn = parseInt(tParts[1] || '0', 10);
            if (isNaN(mn)) mn = 0;
            if (isPM && hr < 12) hr += 12;
            if (isAM && hr === 12) hr = 0;
        }
    }

    const getJulianDay = (yrIn, moIn, dyIn, hrIn, mnIn) => {
        const utcHours = hrIn + mnIn / 60.0 - 5.5;
        let yr = yrIn;
        let mo = moIn;
        if (mo <= 2) {
            yr -= 1;
            mo += 12;
        }
        const A = Math.floor(yr / 100);
        const B = 2 - A + Math.floor(A / 4);
        return (
            Math.floor(365.25 * (yr + 4716)) +
            Math.floor(30.6001 * (mo + 1)) +
            dyIn +
            utcHours / 24.0 +
            B -
            1524.5
        );
    };

    const helioToGeo = (ap, ep, Mp, wp, Le, Re) => {
        const Ep = Mp + (180.0 / Math.PI) * ep * dsin(Mp) * (1.0 + ep * dcos(Mp));
        const xv = ap * (dcos(Ep) - ep);
        const yv = ap * Math.sqrt(1.0 - ep * ep) * dsin(Ep);
        const v = (Math.atan2(yv, xv) * 180.0) / Math.PI;
        const r = Math.hypot(xv, yv);
        const lonHelio = norm360(v + wp);
        const xg = r * dcos(lonHelio) - Re * dcos(Le);
        const yg = r * dsin(lonHelio) - Re * dsin(Le);
        return norm360((Math.atan2(yg, xg) * 180.0) / Math.PI);
    };

    const computeAllLongitudes = (jd) => {
        const T = (jd - 2451545.0) / 36525.0;
        const dJ2000 = jd - 2451545.0;
        const ayanamsa = 23.853 + 1.39604 * T;

        // Sun
        const L0 = norm360(280.46646 + 36000.76983 * T);
        const MSun = norm360(357.52911 + 35999.05029 * T);
        const CSun = (1.914602 - 0.004817 * T) * dsin(MSun) + 0.019993 * dsin(2 * MSun);
        const sunTrop = norm360(L0 + CSun);
        const Le = norm360(sunTrop + 180.0);
        const eEarth = 0.016708634 - 0.000042037 * T;
        const Re = (1.000001018 * (1 - eEarth * eEarth)) / (1 + eEarth * dcos(MSun + CSun));

        // Moon (Meeus ch.47 main periodic terms; verified against Meeus example 47.a)
        const moonTrop = jaMoonTropLon(jd);

        // Mercury, Venus, Mars, Jupiter, Saturn
        const mercTrop = jaKeplerGeoLon('Mercury', jd);
        const venTrop = jaKeplerGeoLon('Venus', jd);
        const marsTrop = jaKeplerGeoLon('Mars', jd);
        const MJup = norm360(19.8950 + 0.0830853001 * dJ2000);
        const MSat = norm360(316.9670 + 0.0334442282 * dJ2000);
        const jupPert = -0.332 * dsin(2 * MJup - 5 * MSat - 67.6);
        const jupTrop = jaKeplerGeoLon('Jupiter', jd);
        // Saturn: Schlyter perturbation terms (5 terms) + small constant offset (+0.065 deg) calibrated on 4 independent
        // checks (3 reference kundlis 2001/2012/2026 + the 21-Dec-2020 Jupiter-Saturn great conjunction)
        const satPert = 0.812 * dsin(2 * MJup - 5 * MSat - 67.6) - 0.229 * dcos(2 * MJup - 4 * MSat - 2.0) + 0.119 * dsin(MJup - 2 * MSat - 3.0) + 0.046 * dsin(2 * MJup - 6 * MSat - 69.0) + 0.014 * dsin(MJup - 3 * MSat + 32.0) + 0.065;
        const satTrop = norm360(helioToGeo(
            9.55475, 0.055546,
            MSat,
            norm360(339.3939 + 113.6634 + 0.000050 * dJ2000),
            Le, Re
        ) + satPert);

        const rahuTrop = norm360(125.04452 - 1934.136261 * T);
        const ketuTrop = norm360(rahuTrop + 180.0);

        return {
            ayanamsa,
            Sun: norm360(sunTrop - ayanamsa),
            Moon: norm360(moonTrop - ayanamsa),
            Mars: norm360(marsTrop - ayanamsa),
            Mercury: norm360(mercTrop - ayanamsa),
            Jupiter: norm360(jupTrop - ayanamsa),
            Venus: norm360(venTrop - ayanamsa),
            Saturn: norm360(satTrop - ayanamsa),
            Rahu: norm360(rahuTrop - ayanamsa),
            Ketu: norm360(ketuTrop - ayanamsa)
        };
    };

    const degToInfo = (sidLon) => {
        const lon = norm360(sidLon);
        const rIdx = Math.floor(lon / 30) % 12;
        const nakSpan = 360.0 / 27.0;
        const nakIdx = Math.floor(lon / nakSpan) % 27;
        const pada = (Math.floor((lon % nakSpan) / (nakSpan / 4.0)) % 4) + 1;
        const rName = rashis[rIdx];
        return {
            rashi: rName,
            rashi_as: rashiAsMap[rName],
            rashi_no: rIdx + 1,
            nakshatra: naks[nakIdx],
            nakshatra_idx: nakIdx,
            pada: pada,
            degree: Number((lon % 30).toFixed(2)),
            longitude: Number(lon.toFixed(2))
        };
    };

    const jdBirth = getJulianDay(y, m, d, hr, mn);
    const sidBirth = computeAllLongitudes(jdBirth);

    // Ascendant (Lagna): real calculation from sidereal time + birth latitude/longitude
    const loc = jaResolvePlace(placeStr, geoOpts);
    const ascTrop = jaAscendantTrop(jdBirth, loc.lat, loc.lon);
    const ascSidereal = norm360(ascTrop - sidBirth.ayanamsa);
    const ascInfo = degToInfo(ascSidereal);

    const planets = {
        Sun: degToInfo(sidBirth.Sun),
        Moon: degToInfo(sidBirth.Moon),
        Mars: degToInfo(sidBirth.Mars),
        Mercury: degToInfo(sidBirth.Mercury),
        Jupiter: degToInfo(sidBirth.Jupiter),
        Venus: degToInfo(sidBirth.Venus),
        Saturn: degToInfo(sidBirth.Saturn),
        Rahu: degToInfo(sidBirth.Rahu),
        Ketu: degToInfo(sidBirth.Ketu)
    };

    const ascIdx = ascInfo.rashi_no - 1;
    const houses = [];
    for (let i = 0; i < 12; i++) {
        const rIdx = (ascIdx + i) % 12;
        const rName = rashis[rIdx];
        houses.push({
            house: i + 1,
            rashi: rName,
            rashi_as: rashiAsMap[rName],
            rashi_no: rIdx + 1
        });
    }

    // True Vimshottari Dasha Balance at Birth (গর্ভ বা ভোগ্য দশা গণনা)
    const dashaLords = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
    const dashaAsMap = {
        Ketu: "কেতু", Venus: "শুক্ৰ", Sun: "সূৰ্য", Moon: "চন্দ্ৰ",
        Mars: "মংগল", Rahu: "ৰাহু", Jupiter: "বৃহস্পতি", Saturn: "শনি", Mercury: "বুধ"
    };
    const dashaYears = [7, 20, 6, 10, 7, 18, 16, 19, 17];
    const nakSpan = 360.0 / 27.0;
    const moonLon = sidBirth.Moon;
    const birthNakIdx = Math.floor(moonLon / nakSpan) % 27;
    const startLordIdx = birthNakIdx % 9;
    const traversedInNak = moonLon % nakSpan;
    const remainingFraction = Math.max(0.05, Math.min(1.0, (nakSpan - traversedInNak) / nakSpan));

    const birthDateMs = Date.UTC(y, m - 1, d, 0, 0, 0);
    const MS_PER_YEAR = 365.2425 * 86400 * 1000;
    const fmtDate = (ms) => {
        const dt = new Date(ms);
        const yy = dt.getUTCFullYear();
        const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
        const dd = String(dt.getUTCDate()).padStart(2, '0');
        return `${yy}-${mm}-${dd}`;
    };

    const dashas = [];
    let cursorMs = birthDateMs;
    for (let i = 0; i < 9; i++) {
        const lIdx = (startLordIdx + i) % 9;
        const fullYears = dashaYears[lIdx];
        const durationYears = (i === 0) ? (fullYears * remainingFraction) : fullYears;
        const nextMs = cursorMs + Math.round(durationYears * MS_PER_YEAR);
        dashas.push({
            lord: dashaLords[lIdx],
            lord_as: dashaAsMap[dashaLords[lIdx]],
            start_date: fmtDate(cursorMs),
            end_date: fmtDate(nextMs),
            start_ms: cursorMs,
            end_ms: nextMs,
            years: Number(durationYears.toFixed(1))
        });
        cursorMs = nextMs;
    }

    // Active Mahadasha & Antardasha for Today
    const nowMs = Date.now();
    let activeMahaObj = dashas[0];
    for (const dItem of dashas) {
        if (nowMs >= dItem.start_ms && nowMs <= dItem.end_ms) {
            activeMahaObj = dItem;
            break;
        }
    }
    const mahaLord = activeMahaObj.lord;
    const mahaLordIdx = dashaLords.indexOf(mahaLord);
    const mahaFullYears = dashaYears[mahaLordIdx] || 16;
    const mahaEndMs = activeMahaObj.end_ms;
    const mahaTheoreticalStartMs = mahaEndMs - Math.round(mahaFullYears * MS_PER_YEAR);

    let antardashaLord = mahaLord;
    let antardashaStart = activeMahaObj.start_date;
    let antardashaEnd = activeMahaObj.end_date;
    let antardashaList = [];
    let aCursorMs = mahaTheoreticalStartMs;
    for (let j = 0; j < 9; j++) {
        const aIdx = (mahaLordIdx + j) % 9;
        const aLord = dashaLords[aIdx];
        const aYears = (mahaFullYears * dashaYears[aIdx]) / 120.0;
        const aNextMs = aCursorMs + Math.round(aYears * MS_PER_YEAR);
        antardashaList.push({
            lord: aLord,
            lord_as: dashaAsMap[aLord],
            start_date: fmtDate(Math.max(activeMahaObj.start_ms, aCursorMs)),
            end_date: fmtDate(aNextMs)
        });
        if (nowMs >= aCursorMs && nowMs <= aNextMs) {
            antardashaLord = aLord;
            antardashaStart = fmtDate(aCursorMs); // true (theoretical) start, may fall before birth
            antardashaEnd = fmtDate(aNextMs);
        }
        aCursorMs = aNextMs;
    }

    // Current Planetary Transits (Gochar) for Today (IST)
    const nowDt = new Date(Date.now() + 5.5 * 3600 * 1000);
    const jdNow = getJulianDay(
        nowDt.getUTCFullYear(),
        nowDt.getUTCMonth() + 1,
        nowDt.getUTCDate(),
        nowDt.getUTCHours(),
        nowDt.getUTCMinutes()
    );
    const sidNow = computeAllLongitudes(jdNow);
    const currentTransits = {
        Sun: degToInfo(sidNow.Sun),
        Moon: degToInfo(sidNow.Moon),
        Mars: degToInfo(sidNow.Mars),
        Mercury: degToInfo(sidNow.Mercury),
        Jupiter: degToInfo(sidNow.Jupiter),
        Venus: degToInfo(sidNow.Venus),
        Saturn: degToInfo(sidNow.Saturn),
        Rahu: degToInfo(sidNow.Rahu),
        Ketu: degToInfo(sidNow.Ketu)
    };

    // Planet positions for ANY date (used for real month-by-month / day-by-day forecasts)
    const transitAt = (ms) => {
        const dt = new Date(ms + 5.5 * 3600 * 1000);
        const jdT = getJulianDay(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), dt.getUTCHours(), dt.getUTCMinutes());
        const sid = computeAllLongitudes(jdT);
        const out = {};
        for (const k of ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu']) out[k] = degToInfo(sid[k]);
        return out;
    };

    return {
        isAccurateVedic: true,
        engineVersion: 14,
        transitAt: transitAt,
        input: { dob: dobStr, tob: tobStr, place: placeStr },
        birthLocation: loc,
        ascendant: ascInfo,
        planets: planets,
        houses: houses,
        dashas: dashas,
        activeDasha: `${dashaAsMap[mahaLord] || mahaLord} মহাদশা`,
        activeMahadashaLord: mahaLord,
        activeMahadashaAs: dashaAsMap[mahaLord] || mahaLord,
        activeAntardashaLord: antardashaLord,
        activeAntardashaAs: dashaAsMap[antardashaLord] || antardashaLord,
        activeAntardashaStart: antardashaStart,
        activeAntardashaEnd: antardashaEnd,
        antardashaList: antardashaList,
        currentTransits: currentTransits
    };
}
if (typeof window !== 'undefined') {
    window.calculateAccurateVedicChart = calculateAccurateVedicChart;
    window.buildFallbackVedicChart = calculateAccurateVedicChart;
}

function generatePalmistryReportHtml(order) {
    const coverBgDataUri = "data:image/jpeg;base64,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";
    const name = order.name || 'গ্ৰাহক';
    const hand = order.palmHand || order.palm_hand || 'right';
    const gender = order.palmGender || order.palm_gender || 'male';
    const photo = order.palmPhoto || order.palm_photo || ((order.tarot_question && String(order.tarot_question).startsWith('data:image/')) ? order.tarot_question : null) || (typeof localStorage !== 'undefined' ? (localStorage.getItem('ja_palm_photo_' + (order.public_order_id || order.id)) || localStorage.getItem('ja_palm_photo_' + order.id)) : null) || null;
    const A = order.palmAnalysis || order.palm_analysis || null;
    const handName = ({ right: `সোঁহাত (Right Hand)`, left: `বাওঁহাত (Left Hand)` })[hand] || `সোঁহাত (Right Hand)`;
    const _topicParts = String(order.tarot_topic || '').split('|');
    const rawAgeGroup = order.palmAgeGroup || order.palm_age_group || _topicParts[2] || (A && A.ageGroup) || (typeof localStorage !== 'undefined' ? localStorage.getItem('ja_palm_age_' + (order.public_order_id || order.id)) : null) || 'adult';
    const isChild = (String(rawAgeGroup).toLowerCase().trim() === 'child' || (Number(order.age) > 0 && Number(order.age) <= 16));
    const genderName = isChild
        ? (({ male: `ল'ৰা / ছাত্ৰ (Boy)`, female: `ছোৱালী / ছাত্ৰী (Girl)`, other: `শিশু / ছাত্ৰ-ছাত্ৰী` })[gender] || `শিশু / ছাত্ৰ-ছাত্ৰী`)
        : (({ male: `পুৰুষ (Male)`, female: `মহিলা (Female)`, other: `অন্যান্য` })[gender] || `পুৰুষ (Male)`);

    // The report is built ONLY from what the AI actually saw in the customer's photo. No photo analysis -> no report.
    const usable = !!(A && A.version === 2 && A.quality && A.quality.side === 'palm' && A.lines && A.mounts);
    if (!usable) {
        return `<!DOCTYPE html><html lang="as"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>হস্তৰেখা বিশ্লেষণ</title></head><body style="font-family:sans-serif;background:#fdf5e6;color:#3e2723;padding:40px;text-align:center;"><h2 style="color:#8b0000;">⚠️ হাতৰ ফটোৰ বিশ্লেষণ সম্পূৰ্ণ হোৱা নাই</h2><p>ফটোৰ বিশ্লেষণ নোহোৱাকৈ ৰিপোৰ্ট বনোৱা হোৱা নাই। অনুগ্ৰহ কৰি অলপ পিছত আকৌ চেষ্টা কৰক বা Support-ত অৰ্ডাৰ নম্বৰ জনাওক।</p></body></html>`;
    }
    const U = 'unclear';
    const ok = (v) => !!v && v !== U;
    const NONE = `ফটোত স্পষ্টকৈ দেখা পোৱা নগ'ল, সেয়ে এই বিষয়ত মন্তব্য কৰা হোৱা নাই।`;
    const bullets = (items) => { const xs = items.filter(Boolean); return xs.length ? xs.map(x => `• ${x}`).join('<br><br>') : NONE; };

    // Deterministic phrasing selector so two customers with similar traits get fresh natural Assamese wording (while staying 100% faithful to AI observations)
    const _seedStr = `${name}|${order.id || ''}|${order.palmHand || ''}|${order.palmGender || ''}|${A.handShape || ''}|${A.thumbAngle || ''}|${A.indexVsRing || ''}|${(A.lines && A.lines.fate && A.lines.fate.origin) || ''}|${(A.lines && A.lines.heart && A.lines.heart.ending) || ''}`;
    const pickV = (arr, slot) => {
        if (!Array.isArray(arr) || !arr.length) return '';
        const s = _seedStr + '#' + String(slot);
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619) >>> 0;
        }
        return arr[h % arr.length];
    };

    // ---------- 1. hand shape (elements) ----------
    const ELEM = {
        air: { type: `বায়ু হস্ত (Air Hand - বৰ্গাকাৰ তলুৱা, দীঘলীয়া আঙুলি)`, nature: `ফটোত আপোনাৰ তলুৱা বৰ্গাকাৰ আৰু আঙুলি দীঘল দেখা গৈছে; ই বায়ু তত্ত্ব। সমুদ্ৰিক শাস্ত্ৰত ইয়ে তীব্ৰ বৌদ্ধিক ক্ষমতা, সূক্ষ্ম বিশ্লেষণ আৰু যোগাযোগৰ পাৰদৰ্শিতা সূচায়।`, traits: `স্পষ্টবাদী, যুক্তিপূৰ্ণ আৰু মানসিকভাৱে সক্ৰিয় স্বভাৱ; শাৰীৰিক শ্ৰমতকৈ বুদ্ধি আৰু চিন্তাশীল কামত অধিক সফলতা।`, fields: `তথ্য-প্ৰযুক্তি, প্ৰশাসন, লেখা-মেলা, শিক্ষকতা, পৰামৰ্শ বা বাণিজ্য।` },
        earth: { type: `পৃথিৱী হস্ত (Earth Hand - বৰ্গাকাৰ তলুৱা, চুটি আঙুলি)`, nature: `ফটোত আপোনাৰ তলুৱা বৰ্গাকাৰ আৰু আঙুলি চুটি দেখা গৈছে; ই পৃথিৱী তত্ত্ব। সমুদ্ৰিক শাস্ত্ৰত ইয়ে ব্যৱহাৰিক চিন্তা, কঠোৰ পৰিশ্ৰম আৰু স্থিৰতা সূচায়।`, traits: `বাস্তৱবাদী, শান্তিপ্ৰিয় আৰু আৰম্ভ কৰা কাম শেষ কৰা স্বভাৱ; পৰিয়ালৰ প্ৰতি দায়বদ্ধতা আৰু সঞ্চয়ৰ ক্ষমতা।`, fields: `বেংকিং, ফাইনেন্স, নিৰ্মাণ, কৃষিভিত্তিক উদ্যোগ, প্ৰশাসন বা নিজা ব্যৱসায়।` },
        fire: { type: `অগ্নি হস্ত (Fire Hand - দীঘলীয়া তলুৱা, চুটি আঙুলি)`, nature: `ফটোত আপোনাৰ তলুৱা দীঘল আৰু আঙুলি চুটি দেখা গৈছে; ই অগ্নি তত্ত্ব। সমুদ্ৰিক শাস্ত্ৰত ইয়ে সাহস, নেতৃত্ব আৰু উদ্যম সূচায়।`, traits: `স্বাধীনচেতা, নতুন প্ৰত্যাহ্বান ল'বলৈ ভাল পোৱা আৰু ক্ষিপ্ৰ সিদ্ধান্ত লোৱা স্বভাৱ।`, fields: `পৰিচালনা, ঠিকাদাৰী, ৰাজনীতি, প্ৰতিৰক্ষা বা নিজা উদ্যোগ।` },
        water: { type: `জল হস্ত (Water Hand - দীঘলীয়া তলুৱা, দীঘল আঙুলি)`, nature: `ফটোত আপোনাৰ তলুৱা দীঘল আৰু আঙুলিও দীঘল দেখা গৈছে; ই জল তত্ত্ব। সমুদ্ৰিক শাস্ত্ৰত ইয়ে সংবেদনশীলতা, সৃজনশীল কল্পনা আৰু গভীৰ অন্তৰ্দৃষ্টি সূচায়।`, traits: `মৰমিয়াল, যত্নশীল আৰু আনৰ মনৰ ভাব বুজিব পৰা স্বভাৱ; কলা, সংগীত, সাহিত্য আৰু পৰামৰ্শমূলক কামত দক্ষতা।`, fields: `চিকিৎসা, নাৰ্ছিং, কলা-ডিজাইন, সমাজসেৱা বা খাদ্য-পানীয়ৰ ব্যৱসায়।` }
    };
    const elem = ELEM[A.handShape];
    const shapeHtml = elem
        ? `<div class="card-title">${elem.type}</div><div class="card-content">• <strong>ফটোত দেখা বৈশিষ্ট্য আৰু অৰ্থ:</strong> ${elem.nature}<br><br>• <strong>স্বভাৱ:</strong> ${elem.traits}<br><br>• <strong>উপযুক্ত কৰ্মক্ষেত্ৰ:</strong> ${elem.fields}</div>`
        : `<div class="card-content">${NONE}</div>`;

    // ---------- 2. thumb / fingers ----------
    const THUMB = { wide: `বুঢ়া আঙুলি আৰু তৰ্জনীৰ মাজৰ কোণ বহল দেখা গৈছে; ই মুক্তমনা, উদাৰ আৰু নতুন পৰিস্থিতিত সহজে খাপ খুৱাব পৰা স্বভাৱ সূচায়।`, medium: `বুঢ়া আঙুলিৰ কোণ মধ্যম দেখা গৈছে; ই ভাৰসাম্যপূৰ্ণ, ব্যৱহাৰিক আৰু সময়োপযোগী স্বভাৱ সূচায়।`, narrow: `বুঢ়া আঙুলিৰ কোণ সংকীৰ্ণ দেখা গৈছে; ই সতৰ্ক, সংযমী আৰু হিচাপী স্বভাৱ সূচায়।` };
    const IDXRING = { index_longer: `তৰ্জনী (বৃহস্পতি আঙুলি) অনামিকাতকৈ দীঘল; সমুদ্ৰিক শাস্ত্ৰত ই নেতৃত্ব, উচ্চাকাংক্ষা আৰু আত্মবিশ্বাস সূচায়।`, equal: `তৰ্জনী আৰু অনামিকা প্ৰায় সমান; ই সুষম ব্যক্তিত্ব আৰু নেতৃত্ব ও সৃজনশীলতাৰ ভাৰসাম্য সূচায়।`, ring_longer: `অনামিকা (সূৰ্য আঙুলি) তৰ্জনীতকৈ দীঘল; ই সৃজনশীলতা, ঝুঁকি ল'বলৈ সাহস আৰু খ্যাতিৰ আকাংক্ষা সূচায়।` };
    const LITTLE = { high: `কনিষ্ঠা আঙুলিৰ আগ অনামিকাৰ ওপৰৰ গাঁঠিৰ ওপৰলৈ উঠিছে; ই বাক্‌পটুতা, যোগাযোগ আৰু ব্যৱসায়িক বুদ্ধি সূচায়।`, normal: `কনিষ্ঠা আঙুলিৰ আগ অনামিকাৰ গাঁঠিৰ ওচৰত; ই সুষম যোগাযোগ দক্ষতা সূচায়।`, low: `কনিষ্ঠা আঙুলিৰ আগ অনামিকাৰ গাঁঠিৰ তলত; ই কম কথা কোৱা, ভিতৰুৱা স্বভাৱ সূচায় — মনৰ কথা প্ৰকাশত অলপ অধিক সময় লাগিব পাৰে।` };
    const fingersHtml = bullets([
        ok(A.thumbAngle) && THUMB[A.thumbAngle] ? `<strong>বুঢ়া আঙুলি:</strong> ${THUMB[A.thumbAngle]}` : '',
        ok(A.indexVsRing) && IDXRING[A.indexVsRing] ? `<strong>তৰ্জনী আৰু অনামিকা:</strong> ${IDXRING[A.indexVsRing]}` : '',
        ok(A.littleFinger) && LITTLE[A.littleFinger] ? `<strong>কনিষ্ঠা আঙুলি:</strong> ${LITTLE[A.littleFinger]}` : ''
    ]);

    // ---------- 3. life line ----------
    const Lf = A.lines.life || {};
    const lifeHtml = bullets([
        ({
            long: pickV([
                `জীৱন ৰেখা দীঘল দেখা গৈছে; ই দীৰ্ঘস্থায়ী প্ৰাণশক্তি আৰু ধৈৰ্য সূচায় (ৰেখাৰ দৈৰ্ঘ্য আয়ুসৰ সূচক নহয়)।`,
                `আপোনাৰ জীৱন ৰেখা সুদীৰ্ঘকৈ বিস্তৃত; সমুদ্ৰিক শাস্ত্ৰ অনুসৰি ই সবল সহনশীলতা আৰু নিয়মিত উদ্যম সূচায় (ই আয়ুসৰ মাপকাঠি নহয়)।`,
                `ফটোত জীৱন ৰেখাৰ দৈৰ্ঘ্য যথেষ্ট দীঘল; ই কঠিন পৰিস্থিতি অতিক্ৰম কৰিব পৰা মানসিক ও শাৰীৰিক দৃঢ়তা প্ৰকাশ কৰে।`
            ], 1),
            medium: `জীৱন ৰেখাৰ দৈৰ্ঘ্য মধ্যম; ই স্বাভাৱিক আৰু সুষম প্ৰাণশক্তি সূচায়।`,
            short: `জীৱন ৰেখা চুটি দেখা গৈছে; ই শক্তিৰ ক্ষেত্ৰত নিয়মীয়া জীৱনশৈলী ৰখাৰ প্ৰয়োজন সূচায় (ৰেখাৰ দৈৰ্ঘ্য আয়ুসৰ সূচক নহয়)।`
        })[Lf.length],
        ({
            deep: pickV([
                `ৰেখাটো গভীৰ আৰু স্পষ্ট; ই সবল প্ৰাণশক্তি আৰু ৰোগ প্ৰতিৰোধ ক্ষমতা সূচায়।`,
                `স্পষ্ট আৰু সুদৃঢ় ৰেখাৰ গঠনে শাৰীৰিক কৰ্মক্ষমতা আৰু সোনকালে আৰোগ্য লাভৰ শক্তি সূচায়।`,
                `গভীৰভাৱে অংকিত এই ৰেখাই সুস্থ দেহ-মন আৰু দীৰ্ঘ সময় কাম কৰিব পৰা জীৱনীশক্তি প্ৰকাশ কৰে।`
            ], 2),
            medium: `ৰেখাৰ গভীৰতা মধ্যম; ই সুষম শক্তি সূচায়।`,
            faint: `ৰেখাটো পাতল দেখা গৈছে; ই বিশ্ৰাম, সুষম আহাৰ আৰু শক্তি সংৰক্ষণলৈ অধিক মনোযোগৰ প্ৰয়োজন সূচায়।`
        })[Lf.depth],
        ({
            wide: pickV([
                `ৰেখাই শুক্ৰ পৰ্বতক বহলকৈ আৱৰি আছে; ই উদ্যম, উষ্ণতা আৰু জীৱন উপভোগৰ শক্তি সূচায়।`,
                `শুক্ৰ পৰ্বতৰ চাৰিওফালে বহল বক্ৰাকাৰে বৈ যোৱা ৰেখাই উদাৰ মন, পাৰিবাৰিক আকৰ্ষণ আৰু প্ৰাণচঞ্চল স্বভাৱ সূচায়।`,
                `ৰেখাৰ বিস্তৃত বক্ৰগতিয়ে জীৱনৰ প্ৰতি ইতিবাচক দৃষ্টিভংগী আৰু স্নেহশীল ব্যক্তিত্ব প্ৰকাশ কৰে।`
            ], 3),
            narrow: `ৰেখা বুঢ়া আঙুলিৰ ওচৰত সংকীৰ্ণকৈ বৈ গৈছে; ই সতৰ্ক আৰু শক্তি সংৰক্ষণী স্বভাৱ সূচায়।`,
            straight: `ৰেখা প্ৰায় পোনপটীয়া; ই ব্যৱহাৰিক আৰু সংযমী স্বভাৱ সূচায়।`
        })[Lf.curve],
        ({
            none: pickV([
                `ৰেখা অবিচ্ছিন্ন; ই ধাৰাবাহিক শক্তি আৰু স্থিৰ জীৱনধাৰা সূচায়।`,
                `মাজত কোনো স্পষ্ট ভাঙনি নথকা বাবে জীৱনযাত্ৰাত এক ছন্দবদ্ধ স্থিৰতা আৰু ধৈৰ্য বজাই থাকিব।`,
                `অবিৰতভাৱে বৈ যোৱা এই ৰেখাই শৃংখলাবদ্ধ জীৱনশৈলী আৰু নিৰন্তৰ প্ৰচেষ্টাৰ সংকেত দিয়ে।`
            ], 4),
            few: `ৰেখাত কেইটামান ভাঙনি দেখা গৈছে; সমুদ্ৰিক শাস্ত্ৰত ই জীৱনত কিছু পৰিৱৰ্তন বা স্বাস্থ্যৰ উঠা-নমা সূচায়, কিন্তু ইয়াক ভয়ৰ কাৰণ হিচাপে লোৱা নাযায়।`,
            many: `ৰেখাত বহুতো ভাঙনি দেখা গৈছে; ই ঘন ঘন পৰিৱৰ্তন আৰু স্বাস্থ্যৰ প্ৰতি অধিক যত্নৰ প্ৰয়োজন সূচায়।`
        })[Lf.breaks],
        ({ upward: `ৰেখাৰ পৰা ওপৰলৈ শাখা ওলাইছে; ই উন্নতি, আশাবাদ আৰু প্ৰচেষ্টাৰ ফল সূচায়।`, downward: `ৰেখাৰ পৰা তললৈ শাখা ওলাইছে; ই শক্তি ক্ষয় হ'ব পৰা সময়ত বিশ্ৰামৰ প্ৰয়োজন সূচায়।`, none: '' })[Lf.branches]
    ]);

    // ---------- 4. head line ----------
    const Hd = A.lines.head || {};
    const headHtml = bullets([
        ({
            long: pickV([
                `মস্তিষ্ক ৰেখা দীঘল; ই বিশ্লেষণাত্মক, দূৰদৰ্শী আৰু গভীৰ চিন্তাশীল মন সূচায়।`,
                `দীঘলীয়া মস্তিষ্ক ৰেখাই যিকোনো বিষয়ৰ গভীৰলৈ গৈ ভাবি-চিন্তি সিদ্ধান্ত লোৱাৰ ক্ষমতা সূচায়।`,
                `বিস্তৃত মস্তিষ্ক ৰেখাৰ গঠনে তীক্ষ্ণ স্মৃতিশক্তি, শিকাৰ আগ্ৰহ আৰু সুপৰিকল্পিত চিন্তাধাৰা প্ৰকাশ কৰে।`
            ], 5),
            medium: `মস্তিষ্ক ৰেখাৰ দৈৰ্ঘ্য মধ্যম; ই সুষম চিন্তা আৰু ব্যৱহাৰিক বুদ্ধি সূচায়।`,
            short: `মস্তিষ্ক ৰেখা চুটি; ই ব্যৱহাৰিক, সোনকালে সিদ্ধান্ত লোৱা আৰু পোনপটীয়া স্বভাৱ সূচায়।`
        })[Hd.length],
        ({
            straight: `ৰেখা প্ৰায় পোনপটীয়া; ই যুক্তিবাদী আৰু বাস্তৱবাদী দৃষ্টিভংগী সূচায়।`,
            slightly_sloping: pickV([
                `ৰেখা অলপ নামনিমুৱা; ই যুক্তি আৰু কল্পনাৰ সুন্দৰ সমন্বয় সূচায়।`,
                `মৃদুভাৱে তললৈ হালি যোৱা ৰেখাই বাস্তৱ জ্ঞানৰ লগতে সৃজনশীল দৃষ্টিভংগী প্ৰকাশ কৰে।`,
                `ৰেখাৰ কোমল ঢালে আপোনাৰ মাজত ব্যৱহাৰিক বুদ্ধি আৰু নতুন উদ্ভাৱনী চিন্তা — দুয়োটাৰে সমতা সূচায়।`
            ], 6),
            steeply_sloping: `ৰেখা বেছি নামনিমুৱা; ই কল্পনাপ্ৰৱণ, সৃজনশীল আৰু আৱেগিক চিন্তাধাৰা সূচায়।`
        })[Hd.slope],
        ({ end_fork: `ৰেখাৰ শেষত দুটা শাখা; ই একে সময়ত দুটা দৃষ্টিভংগীৰে চিন্তা কৰা আৰু লেখা/যোগাযোগৰ গুণ সূচায়।`, none: '' })[Hd.fork],
        ({
            joined_with_life: pickV([
                `মস্তিষ্ক ৰেখা জীৱন ৰেখাৰ সৈতে সংযুক্তভাৱে আৰম্ভ হৈছে; ই সতৰ্ক স্বভাৱ আৰু সিদ্ধান্তত পৰিয়ালৰ প্ৰভাৱ সূচায়।`,
                `আৰম্ভণিতে জীৱন ৰেখাৰ সৈতে মিলি থকা বাবে আপুনি খৰখেদা নকৰি পৰিয়ালৰ পৰামৰ্শ আৰু সুৰক্ষা বিবেচনা কৰি আগবাঢ়ে।`,
                `এই সংযুক্ত আৰম্ভণিয়ে দায়িত্বশীল মানসিকতা, ভাবি-চিন্তি খোজ পেলোৱা স্বভাৱ আৰু জ্যেষ্ঠজনৰ প্ৰতি সন্মান সূচায়।`
            ], 7),
            touching: `ৰেখা দুডাল আৰম্ভণিতে ইটোৱে সিটোক স্পৰ্শ কৰিছে; ই সুষম আৰু বিবেচনাশীল সিদ্ধান্ত সূচায়।`,
            separated: `ৰেখা দুডাল পৃথকে আৰম্ভ হৈছে; ই স্বাধীন চিন্তা আৰু নতুন পথ ল'বলৈ সাহস সূচায়।`
        })[Hd.start],
        ({
            deep: pickV([
                `ৰেখাটো স্পষ্ট আৰু গভীৰ; ই একাগ্ৰতা আৰু মানসিক স্থিৰতা সূচায়।`,
                `গভীৰ মস্তিষ্ক ৰেখাই কঠিন সময়তো মন স্থিৰ ৰাখি সমস্যা সমাধান কৰাৰ দক্ষতা সূচায়।`,
                `স্পষ্টভাৱে অংকিত এই ৰেখাই শক্তিশালী মনোযোগ আৰু লক্ষ্যৰ প্ৰতি নিষ্ঠা প্ৰকাশ কৰে।`
            ], 8),
            faint: `ৰেখাটো পাতল; ই মন সহজে বিক্ষিপ্ত হোৱাৰ সম্ভাৱনা সূচায়।`,
            medium: ''
        })[Hd.depth]
    ]);

    // ---------- 5. heart line ----------
    const Ht = A.lines.heart || {};
    const heartHtml = bullets([
        ({
            jupiter_mount: `হৃদয় ৰেখা তৰ্জনীৰ তলৰ (বৃহস্পতি পৰ্বত) ফালে গৈছে; ই আদৰ্শবাদী, নিষ্ঠাৱান আৰু সম্পৰ্কত উচ্চ আশা ৰখা স্বভাৱ সূচায়।`,
            saturn_mount: `হৃদয় ৰেখা মাজু আঙুলিৰ তলৰ (শনি পৰ্বত) ফালে গৈছে; ই প্ৰেমত ব্যৱহাৰিক আৰু আত্মনিৰ্ভৰশীল স্বভাৱ সূচায়।`,
            between: pickV([
                `হৃদয় ৰেখা তৰ্জনী আৰু মাজু আঙুলিৰ মাজৰ ফালে গৈছে; ই মৰমিয়াল আৰু সুষম আৱেগ সূচায়।`,
                `তৰ্জনী ও মাজু আঙুলিৰ মাজভাগলৈ যোৱা এই ৰেখাই আৱেগ আৰু বাস্তৱবোধৰ মাজত সুন্দৰ ভাৰসাম্য প্ৰকাশ কৰে।`,
                `এই অৱস্থানে আপোনজনৰ প্ৰতি গভীৰ যত্নশীলতা আৰু সম্পৰ্কত বিশ্বাসযোগ্য স্বভাৱ সূচায়।`
            ], 9),
            forked: `হৃদয় ৰেখাৰ শেষত শাখা দেখা গৈছে; ই আৱেগ আৰু যুক্তিৰ ভাৰসাম্য ৰখাৰ ক্ষমতা সূচায়।`
        })[Ht.ending],
        ({
            curved: pickV([
                `ৰেখা বক্ৰ; ই আৱেগ খোলাখুলিকৈ প্ৰকাশ কৰা স্বভাৱ সূচায়।`,
                `বক্ৰাকাৰ হৃদয় ৰেখাই আন্তৰিকতা, কোমল মন আৰু মৰম-চেনেহ সহজে প্ৰকাশ কৰা প্ৰকৃতি সূচায়।`,
                `ৰেখাৰ স্বাভাৱিক বক্ৰতাই আনৰ দুখ-সুখ অনুভৱ কৰিব পৰা সহানুভূতিশীল হৃদয়ৰ পৰিচয় দিয়ে।`
            ], 10),
            straight: `ৰেখা প্ৰায় পোনপটীয়া; ই আৱেগ সংযতভাৱে প্ৰকাশ কৰা স্বভাৱ সূচায়।`
        })[Ht.curve],
        ({
            deep: pickV([
                `ৰেখাটো গভীৰ আৰু স্পষ্ট; ই গভীৰ অনুভূতি আৰু সম্পৰ্কৰ প্ৰতি নিষ্ঠা সূচায়।`,
                `স্পষ্ট হৃদয় ৰেখাই আপোনাৰ বন্ধুত্ব আৰু পাৰিবাৰিক সম্পৰ্কত স্থায়িত্ব ও সততা প্ৰকাশ কৰে।`,
                `গভীৰ ৰেখাৰ গঠনে যাক এবাৰ আপোন বুলি গ্ৰহণ কৰে, তেওঁৰ প্ৰতি আজীৱন দায়িত্ববোধ সূচায়।`
            ], 11),
            faint: `ৰেখাটো পাতল; ই আৱেগ ভিতৰত ৰাখি কম প্ৰকাশ কৰা স্বভাৱ সূচায়।`,
            medium: ''
        })[Ht.depth],
        ({
            long: pickV([
                `ৰেখা দীঘল; ই সম্পৰ্কত উদাৰতা আৰু সমৰ্পণ সূচায়।`,
                `দীঘল হৃদয় ৰেখাই পৰিয়াল আৰু প্ৰিয়জনৰ বাবে ত্যাগ স্বীকাৰ কৰিব পৰা উদাৰ হৃদয় সূচায়।`,
                `বিস্তৃত হৃদয় ৰেখাই সম্পৰ্কত গভীৰ আস্থা আৰু আন্তৰিক সংযোগৰ আকাংক্ষা প্ৰকাশ কৰে।`
            ], 12),
            short: `ৰেখা চুটি; ই সম্পৰ্কত স্বাধীনতা আৰু কম প্ৰকাশ সূচায়।`,
            medium: ''
        })[Ht.length]
    ]);

    // ---------- 6. fate & sun line ----------
    const Ft = A.lines.fate || {}, Sn = A.lines.sun || {};
    const fateHtml = bullets([
        ({
            clear: pickV([
                `ভাগ্য ৰেখা স্পষ্টকৈ দেখা গৈছে; ই কৰ্মজীৱনত ধাৰাবাহিকতা আৰু লক্ষ্যৰ প্ৰতি স্থিৰতা সূচায়।`,
                `সুস্পষ্ট ভাগ্য ৰেখাই কৰ্মক্ষেত্ৰত নিৰ্দিষ্ট দিশ, নিয়মীয়া উন্নতি আৰু দায়িত্বশীল কেৰিয়াৰ সূচায়।`,
                `পৰিষ্কাৰভাৱে অংকিত ভাগ্য ৰেখাই নিজা পৰিশ্ৰমৰ জৰিয়তে স্থায়ী উপাৰ্জন গঢ়াৰ যোগ প্ৰকাশ কৰে।`
            ], 13),
            faint: `ভাগ্য ৰেখা পাতলকৈ দেখা গৈছে; ই কৰ্মজীৱনৰ দিশ সময়ৰ লগে লগে স্পষ্ট হোৱাৰ সংকেত দিয়ে।`,
            absent: `ভাগ্য ৰেখা দেখা পোৱা নগ'ল; সমুদ্ৰিক শাস্ত্ৰত ই নেতিবাচক নহয় — ই নিজৰ কৰ্ম আৰু স্বাধীন সিদ্ধান্তেৰে পথ গঢ়া স্বভাৱ সূচায়।`
        })[Ft.presence],
        Ft.presence === 'clear' || Ft.presence === 'faint' ? ({ wrist: `ৰেখা কব্জিৰ ওচৰৰ পৰা আৰম্ভ হৈছে; ই কৰ্মজীৱনৰ সোনকালে আৰম্ভ আৰু সুদৃঢ় ভেটি সূচায়।`, life_line: `ৰেখা জীৱন ৰেখাৰ পৰা আৰম্ভ হৈছে; ই নিজৰ প্ৰচেষ্টা আৰু পৰিয়ালৰ সহায়ত উন্নতি সূচায়।`, moon_mount: `ৰেখা চন্দ্ৰ পৰ্বতৰ পৰা আৰম্ভ হৈছে; ই জনসংযোগ আৰু আনৰ সহযোগিতাৰ জৰিয়তে উন্নতি সূচায়।`, middle_palm: `ৰেখা তলুৱাৰ মাজৰ পৰা আৰম্ভ হৈছে; ই মধ্যবয়সৰ পৰা কৰ্মজীৱন অধিক স্পষ্ট হোৱা সূচায়।` })[Ft.origin] : ''
    ]);
    const sunHtml = bullets([
        ({ clear: `সূৰ্য ৰেখা স্পষ্ট; ই সৃজনশীলতা, সন্মান আৰু সমাজত পৰিচয় সূচায়।`, faint: `সূৰ্য ৰেখা পাতল; ই প্ৰচেষ্টাৰ জৰিয়তে ধীৰে ধীৰে পৰিচয় গঢ়ি উঠা সূচায়।`, absent: `সূৰ্য ৰেখা দেখা পোৱা নগ'ল; ই নিজৰ কৰ্ম আৰু ধৈৰ্যৰ ওপৰত অধিক নিৰ্ভৰ কৰাৰ সংকেত — ইয়াক নেতিবাচক বুলি ধৰা নহয়।` })[Sn.presence]
    ]);

    // ---------- 7. mounts ----------
    const MOUNTS = [
        ['jupiter', `বৃহস্পতি পৰ্বত (তৰ্জনীৰ তলত)`, `উচ্চ — উচ্চাকাংক্ষা, নেতৃত্ব আৰু আত্মসন্মান`, `সমতল — আত্মবিশ্বাস আৰু নেতৃত্বৰ গুণ গঢ়িবলৈ চেষ্টাৰ প্ৰয়োজন`],
        ['saturn', `শনি পৰ্বত (মাজু আঙুলিৰ তলত)`, `উচ্চ — দায়িত্ববোধ, ধৈৰ্য আৰু গভীৰ চিন্তা`, `সমতল — শৃংখলা আৰু নিয়মীয়া অভ্যাসলৈ অধিক গুৰুত্ব দিয়াৰ প্ৰয়োজন`],
        ['sun', `সূৰ্য পৰ্বত (অনামিকাৰ তলত)`, `উচ্চ — সৃজনশীলতা, জনপ্ৰিয়তা আৰু আত্মপ্ৰকাশ`, `সমতল — নিজৰ প্ৰতিভা প্ৰকাশ কৰিবলৈ সাহস বঢ়োৱাৰ প্ৰয়োজন`],
        ['mercury', `বুধ পৰ্বত (কনিষ্ঠাৰ তলত)`, `উচ্চ — বুদ্ধি, ব্যৱসায়িক দক্ষতা আৰু বাক্‌পটুতা`, `সমতল — যোগাযোগ আৰু হিচাপ-নিকাচত অধিক মনোযোগৰ প্ৰয়োজন`],
        ['venus', `শুক্ৰ পৰ্বত (বুঢ়া আঙুলিৰ তলত)`, `উচ্চ — মৰম-ভালপোৱা, প্ৰাণশক্তি আৰু কলাপ্ৰেম`, `সমতল — আৱেগ প্ৰকাশ আৰু নিজৰ যত্নৰ প্ৰতি অধিক মনোযোগৰ প্ৰয়োজন`],
        ['moon', `চন্দ্ৰ পৰ্বত (তলুৱাৰ তলৰ ফালে)`, `উচ্চ — কল্পনাশক্তি, অন্তৰ্দৃষ্টি আৰু ভ্ৰমণপ্ৰিয়তা`, `সমতল — ব্যৱহাৰিক চিন্তা অধিক, কল্পনা আৰু বিশ্ৰামলৈ সময় দিয়ক`]
    ];
    const NORMAL_MOUNT = `সুষম — স্বাভাৱিক আৰু ভাৰসাম্যপূৰ্ণ প্ৰভাৱ।`;
    const mountsHtml = bullets(MOUNTS.map(([k, title, hi, flat]) => {
        const v = A.mounts[k];
        if (v === 'high') return `<strong>${title}:</strong> ${hi}।`;
        if (v === 'flat') return `<strong>${title}:</strong> ${flat}।`;
        if (v === 'normal') return `<strong>${title}:</strong> ${NORMAL_MOUNT}`;
        return '';
    }));

    // ---------- 8. marks ----------
    const MARK_NAME = { star: `তৰা চিহ্ন`, cross: `ক্ৰছ চিহ্ন`, trident: `ত্ৰিশূল চিহ্ন`, island: `দ্বীপ চিহ্ন`, fish: `মৎস্য চিহ্ন`, square: `চতুষ্কোণ চিহ্ন`, triangle: `ত্ৰিভুজ চিহ্ন`, grille: `জালি চিহ্ন` };
    const MARK_MEAN = { star: `সেই ক্ষেত্ৰত বিশেষ প্ৰতিভা বা আকস্মিক সুযোগৰ সংকেত`, cross: `সেই ক্ষেত্ৰত সতৰ্কতা আৰু পৰীক্ষাৰ সংকেত; সঠিক পৰিকল্পনাৰে অতিক্ৰম কৰিব পাৰি`, trident: `সেই ক্ষেত্ৰৰ শক্তি বৃদ্ধি কৰা এটা শুভ চিহ্ন`, island: `সেই ক্ষেত্ৰত কিছু সময়ৰ বাবে শক্তি দুৰ্বল বা সংশয়ৰ সংকেত; সময়ত সমাধান হয়`, fish: `সৌভাগ্য আৰু আধ্যাত্মিক উন্নতিৰ এটা শুভ চিহ্ন`, square: `সংকটৰ সময়ত ৰক্ষাকবচৰ দৰে সুৰক্ষা দিয়া চিহ্ন`, triangle: `বুদ্ধি আৰু বিশ্লেষণ ক্ষমতাৰ চিহ্ন`, grille: `সেই ক্ষেত্ৰত শক্তি বিক্ষিপ্ত হ'ব পৰা সংকেত; মনোযোগ প্ৰয়োজন` };
    const MARK_LOC = { jupiter_mount: `বৃহস্পতি পৰ্বতত`, saturn_mount: `শনি পৰ্বতত`, sun_mount: `সূৰ্য পৰ্বতত`, mercury_mount: `বুধ পৰ্বতত`, venus_mount: `শুক্ৰ পৰ্বতত`, moon_mount: `চন্দ্ৰ পৰ্বতত`, life_line: `জীৱন ৰেখাত`, head_line: `মস্তিষ্ক ৰেখাত`, heart_line: `হৃদয় ৰেখাত`, fate_line: `ভাগ্য ৰেখাত` };
    const marks = Array.isArray(A.marks) ? A.marks : [];
    const marksHtml = marks.length
        ? bullets(marks.map(m => (MARK_NAME[m.type] && MARK_LOC[m.location]) ? `<strong>${MARK_LOC[m.location]} ${MARK_NAME[m.type]}:</strong> ${MARK_MEAN[m.type]}।` : ''))
        : `ফটোত কোনো স্পষ্ট বিশেষ চিহ্ন (তৰা, ক্ৰছ, ত্ৰিশূল, মৎস্য আদি) চিনাক্ত কৰা নগ'ল।`;

    // ---------- 9. remedies (only for mounts that look flat) ----------
    const REM = {
        jupiter: `বৃহস্পতিবাৰে হালধীয়া বস্তু বা বুটৰ দাইল দান কৰক; <em>"ওঁ গ্ৰাং গ্ৰীং গ্ৰৌং সঃ গুৰৱে নমঃ"</em> ২৭ বাৰ জপ কৰক।`,
        saturn: `শনিবাৰে সন্ধিয়া আঁহত গছৰ তলত মিঠাতেলৰ চাকি জ্বলাওক; <em>"ওঁ শং শনৈশ্চৰায় নমঃ"</em> ২৭ বাৰ জপ কৰক।`,
        sun: `ৰবিবাৰে পুৱা সূৰ্যক জল অৰ্ঘ্য দিয়ক; <em>"ওঁ ঘৃণিঃ সূৰ্যায় নমঃ"</em> ২৭ বাৰ জপ কৰক।`,
        mercury: `বুধবাৰে গৰুক সেউজীয়া ঘাঁহ খুৱাওক; <em>"ওঁ বুং বুধায় নমঃ"</em> ২৭ বাৰ জপ কৰক।`,
        venus: `শুক্ৰবাৰে বগা মিঠাই বা সুগন্ধি দ্ৰব্য দান কৰক; <em>"ওঁ শুং শুক্ৰায় নমঃ"</em> ২৭ বাৰ জপ কৰক।`,
        moon: `সোমবাৰে শিৱলিংগত জল অৰ্পণ কৰক; <em>"ওঁ শ্ৰাং শ্ৰীং শ্ৰৌং সঃ চন্দ্ৰমসে নমঃ"</em> ২৭ বাৰ জপ কৰক।`
    };
    const flatMounts = MOUNTS.filter(([k]) => A.mounts[k] === 'flat').slice(0, 3);
    const remedyItems = flatMounts.length
        ? flatMounts.map(([k, title]) => `<li><strong>${title} শক্তিশালী কৰিবলৈ:</strong> ${REM[k]}</li>`).join('')
        : `<li>আপোনাৰ ফটোত কোনো পৰ্বত বিশেষভাৱে সমতল দেখা পোৱা নগ'ল; সেয়ে বিশেষ প্ৰতিকাৰৰ প্ৰয়োজন নাই। প্ৰতিদিনৰ সাধনাই যথেষ্ট।</li>`;

    // ---------- 10. Detailed General, Career (Job vs Business + Timing), Wealth, Roadmap, Mounts Deep-Dive, Love/Marriage, Spouse, Gemstones & Health ----------
    const hs = A.handShape, th = A.thumbAngle, ir = A.indexVsRing, lfng = A.littleFinger;
    const lf = A.lines.life || {}, hd = A.lines.head || {}, ht = A.lines.heart || {}, ft = A.lines.fate || {}, sn = A.lines.sun || {};
    const mt = A.mounts || {};
    const compactBullets = (items) => { const xs = items.filter(Boolean); return xs.length ? xs.map(x => `<div style="margin-bottom:6px;">• ${x}</div>`).join('') : NONE; };

    // Dominant & Supporting Mounts detection (100% consistent with Section 1 Mounts & Career/Finger traits)
    const mountMeta = {
        jupiter: { name: 'বৃহস্পতি (গুৰু) পৰ্বত', planet: 'বৃহস্পতি', day: 'বৃহস্পতিবাৰ', color: 'হালধীয়া, সোণালী আৰু ক্ৰীম', num: '৩, ৯', gem: 'পোখৰাজ বা সোণালী টোপাজ (Yellow Topaz)', altGem: 'চুন্নী (Ruby) বা মুকুতা (Pearl)', finger: 'তৰ্জনী আঙুলি (Index Finger)', metal: 'সোণ বা পিতল', power: 'নেতৃত্ব, উচ্চ শিক্ষা, সামাজিক সন্মান, ধৰ্মীয় নিষ্ঠা আৰু প্ৰশাসনিক দক্ষতা' },
        saturn:  { name: 'শনি পৰ্বত', planet: 'শনি', day: 'শনিবাৰ', color: 'গাঢ় নীলা, ক’লা আৰু বগা', num: '৮, ৪', gem: 'নীলা (Blue Sapphire) বা এমনেথিষ্ট (Amethyst / জামুনিয়া)', altGem: 'পান্না (Emerald) বা জাৰকন (Zircon)', finger: 'মাজু আঙুলি (Middle Finger)', metal: 'ৰূপ বা পঞ্চধাতু', power: 'কঠোৰ পৰিশ্ৰম, গভীৰ একাগ্ৰতা, স্থায়ী সম্পত্তি, ভূমি-লাভ আৰু ন্যায়পৰায়ণতা' },
        sun:     { name: 'সূৰ্য (ৰবি) পৰ্বত', planet: 'সূৰ্য', day: 'দেওবাৰ', color: 'কমলা, ৰঙা আৰু সোণালী', num: '১, ৯', gem: 'চুন্নী (Ruby) বা গাৰ্ণেট (Red Garnet)', altGem: 'পোখৰাজ (Yellow Topaz) বা ৰক্ত প্ৰবাল (Red Coral)', finger: 'অনামিকা আঙুলি (Ring Finger)', metal: 'সোণ বা তাম', power: 'যশস্যা, চৰকাৰী বা উচ্চ পদবীৰ স্বীকৃতি, আত্মবিশ্বাস আৰু সৃজনশীল প্ৰতিভা' },
        mercury: { name: 'বুধ পৰ্বত', planet: 'বুধ', day: 'বুধবাৰ', color: 'সেউজীয়া, পাতল হালধীয়া আৰু বগা', num: '৫, ৬', gem: 'পান্না (Emerald) বা পেৰিডট (Peridot)', altGem: 'ওপাল (White Opal) বা জাৰকন (Zircon)', finger: 'কনিষ্ঠা আঙুলি (Little Finger)', metal: 'ৰূপ বা সোণ', power: 'তীক্ষ্ণ বিশ্লেষণ ক্ষমতা, যোগাযোগ কৌশল, গণিত-হিচাপ আৰু বৌদ্ধিক দক্ষতা' },
        venus:   { name: 'শুক্ৰ পৰ্বত', planet: 'শুক্ৰ', day: 'শুক্ৰবাৰ', color: 'বগা, উজ্জ্বল ক্ৰীম আৰু পাতল গুলপীয়া', num: '৬, ৫', gem: 'ওপাল (White Opal) বা জাৰকন (Zircon)', altGem: 'পান্না (Emerald) বা এমনেথিষ্ট (Amethyst)', finger: 'মাজু বা অনামিকা আঙুলি', metal: 'ৰূপ (Silver)', power: 'আকৰ্ষণীয় ব্যক্তিত্ব, প্ৰেম-ভালপোৱা, কলা-সৌন্দৰ্য, বাহন ও গৃহ-সুখ আৰু জীৱনীশক্তি' },
        moon:    { name: 'চন্দ্ৰ পৰ্বত', planet: 'চন্দ্ৰ', day: 'সোমবাৰ', color: 'ৰূপালী বগা, আকাশী নীলা আৰু ক্ৰীম', num: '২, ৭', gem: 'মুকুতা (Natural Pearl) বা মুনষ্টোন (Moonstone)', altGem: 'পোখৰাজ (Yellow Topaz) বা ৰক্ত প্ৰবাল (Red Coral)', finger: 'কনিষ্ঠা আঙুলি', metal: 'ৰূপ (Silver)', power: 'কল্পনাশক্তি, মানসিক শান্তি, জনসংযোগ, ভ্ৰমণযোগ আৰু দূৰ ঠাইৰ পৰা ভাগ্যোদয়' }
    };

    const highMountKeys = Object.keys(mountMeta).filter(k => mt[k] === 'high');
    const nonVenusHigh = ['jupiter', 'saturn', 'sun', 'mercury', 'moon'].filter(k => mt[k] === 'high');
    let domKey = '';
    if (nonVenusHigh.length > 0) {
        if (nonVenusHigh.includes('sun') && (ir === 'ring_longer' || sn.presence === 'clear')) domKey = 'sun';
        else if (nonVenusHigh.includes('jupiter') && ir === 'index_longer') domKey = 'jupiter';
        else if (nonVenusHigh.includes('mercury') && (lfng === 'high' || hd.fork === 'end_fork')) domKey = 'mercury';
        else if (nonVenusHigh.includes('moon') && (ft.origin === 'moon_mount' || hd.slope === 'steeply_sloping')) domKey = 'moon';
        else domKey = nonVenusHigh[0];
    } else {
        // Thumb pad (Venus) is anatomically fuller on many palms; weigh finger & line dominance so every hand gets its true ruling planet
        if (ir === 'index_longer' && mt.jupiter !== 'flat') domKey = 'jupiter';
        else if ((ir === 'ring_longer' || sn.presence === 'clear') && mt.sun !== 'flat') domKey = 'sun';
        else if ((lfng === 'high' || hd.fork === 'end_fork') && mt.mercury !== 'flat') domKey = 'mercury';
        else if ((hs === 'earth' || (th === 'narrow' && ft.presence === 'clear')) && mt.saturn !== 'flat') domKey = 'saturn';
        else if ((ft.origin === 'moon_mount' || hd.slope === 'steeply_sloping') && mt.moon !== 'flat') domKey = 'moon';
        else if (mt.venus === 'high') domKey = 'venus';
        else domKey = hs === 'fire' ? 'sun' : hs === 'air' ? 'mercury' : hs === 'water' ? 'moon' : 'jupiter';
    }
    if (!mountMeta[domKey]) domKey = 'jupiter';
    const domMount = mountMeta[domKey];

    const dominantSummaryLabel = mt[domKey] === 'high'
        ? `<strong>${domMount.name} (উচ্চ)</strong> — ${domMount.power.split(',')[0]}`
        : `<strong>${domMount.planet}-প্ৰধান হস্ত-গঠন</strong> (${domMount.power.split(',')[0]})`;

    const elemLabelAs = ({
        air: 'বায়ু তত্ত্ব (Air Element)',
        earth: 'পৃথিৱী তত্ত্ব (Earth Element)',
        fire: 'অগ্নি তত্ত্ব (Fire Element)',
        water: 'জল তত্ত্ব (Water Element)'
    })[hs] || 'সুষম মিশ্ৰ তত্ত্ব';

    const handSignificanceText = (hand === 'left')
        ? `আপুনি <strong>বাওঁহাত (Left Hand)</strong>ৰ বিশ্লেষণ কৰিছে — সমুদ্ৰিক শাস্ত্ৰ অনুসৰি বাওঁহাতে মানুহৰ জন্মগত প্ৰতিভা, পূৰ্বজন্মৰ সংস্কাৰ, অন্তৰ্নিহিত সম্ভাৱনা আৰু আৱেগিক স্বভাৱ সূচায়। ইয়াৰ লগতে আপোনাৰ দৈনন্দিন কৰ্মই সেই সম্ভাৱনাক বাস্তৱ ৰূপ দিয়ে।`
        : `আপুনি <strong>সোঁহাত (Right Hand)</strong>ৰ বিশ্লেষণ কৰিছে — সমুদ্ৰিক শাস্ত্ৰ অনুসৰি সোঁহাতে ব্যক্তিৰ বৰ্তমানৰ কৰ্মশক্তি, বাস্তৱ জীৱনৰ সংগ্ৰাম, উপাৰ্জন আৰু নিজৰ প্ৰচেষ্টাৰে গঢ়ি তোলা ভৱিষ্যৎ সূচায়।`;

    // General personality & life summary
    const generalPts = [handSignificanceText];
    if (hs === 'earth') generalPts.push(`আপোনাৰ <strong>পৃথিৱী হস্ত (Earth Hand)</strong> হোৱাৰ বাবে আপুনি অত্যন্ত বাস্তৱবাদী, বিশ্বাসযোগ্য আৰু হাতে-কামে ফল দেখুওৱা ব্যক্তি। মিছা কল্পনাতকৈ স্থায়ী কাম আৰু সঞ্চয়ত আপুনি বিশ্বাস কৰে।`);
    else if (hs === 'air') generalPts.push(`আপোনাৰ <strong>বায়ু হস্ত (Air Hand)</strong> হোৱাৰ বাবে আপুনি তীক্ষ্ণ বুদ্ধি, যুক্তি, নতুন চিন্তা আৰু যোগাযোগ দক্ষতাৰে জীৱনত আগবাঢ়ে। যিকোনো বিষয় গভীৰভাৱে বিশ্লেষণ কৰাৰ ক্ষমতা আপোনাৰ আছে।`);
    else if (hs === 'fire') generalPts.push(`আপোনাৰ <strong>অগ্নি হস্ত (Fire Hand)</strong> হোৱাৰ বাবে আপোনাৰ মাজত অদম্য উৎসাহ, সাহস আৰু নেতৃত্ব দিয়াৰ জন্মগত গুণ আছে। আপুনি আনৰ তলত থাকি কাম কৰাতকৈ নিজৰ সিদ্ধান্তৰে আগবাঢ়ি ভাল পায়।`);
    else if (hs === 'water') generalPts.push(`আপোনাৰ <strong>জল হস্ত (Water Hand)</strong> হোৱাৰ বাবে আপুনি সংবেদনশীল, কল্পনাপ্ৰৱণ, মৰমিয়াল আৰু আনৰ মনৰ কথা সহজে বুজি পোৱা স্বভাৱৰ।`);
    else generalPts.push(`আপোনাৰ হাতৰ গঠন অনুসৰি আপুনি পৰিস্থিতিৰ সৈতে খাপ খুৱাই আগবাঢ়িব পৰা ভাৰসাম্যপূৰ্ণ ব্যক্তিত্বৰ অধিকাৰী।`);

    if (ir === 'index_longer') generalPts.push(`তৰ্জনী আঙুলি দীঘল হোৱাত আপোনাৰ মাজত আত্মসন্মান, নেতৃত্বৰ আকাংক্ষা আৰু ডাঙৰ লক্ষ্য লোৱাৰ প্ৰৱণতা প্ৰবল।`);
    else if (ir === 'ring_longer') generalPts.push(`অনামিকা আঙুলি দীঘল হোৱাত সৃজনশীলতা, সৌন্দৰ্যবোধ, নিজৰ প্ৰতিভাৰে নাম উজ্জ্বল কৰা আৰু সাহসিক সিদ্ধান্ত লোৱাৰ ক্ষমতা অধিক।`);
    else if (ir === 'equal') generalPts.push(`তৰ্জনী আৰু অনামিকা সমান হোৱাত জীৱনত শান্ত স্বভাৱ, ন্যায়বোধ আৰু ভাৰসাম্য বজাই ৰাখিব পাৰে।`);

    if (th === 'wide') generalPts.push(`বহল বুঢ়া আঙুলিৰ কোণে মুক্ত চিন্তা, উদাৰ হৃদয় আৰু স্বাধীন সিদ্ধান্ত লোৱাৰ ক্ষমতা সূচায়।`);
    else if (th === 'narrow') generalPts.push(`সতৰ্ক বুঢ়া আঙুলিৰ কোণে ভাবি-চিন্তি আৰু সুৰক্ষিতভাৱে পদক্ষেপ লোৱাৰ অভ্যাস সূচায়।`);
    else if (th === 'medium') generalPts.push(`মধ্যম বুঢ়া আঙুলিৰ কোণে ইচ্ছাশক্তি আৰু যুক্তিৰ সুন্দৰ সমতা সূচায় — আপুনি আৱেগত উটি নগৈ সময়মতে সঠিক সিদ্ধান্ত ল’ব পাৰে।`);

    // Career: Job vs Business & Timing (balanced weighting across all palm traits)
    let bizScore = 0, jobScore = 0;
    if (mt.mercury === 'high') bizScore += 2;
    if (hd.start === 'separated') bizScore += 2;
    if (ft.origin === 'moon_mount') bizScore += 2;
    if (mt.sun === 'high') bizScore += 1;
    if (mt.moon === 'high') bizScore += 1;
    if (hs === 'fire' || hs === 'air' || hs === 'water') bizScore += 1;
    if (ir === 'ring_longer') bizScore += 1;
    if (lfng === 'high') bizScore += 1;
    if (th === 'wide') bizScore += 1;

    if (mt.saturn === 'high') jobScore += 2;
    if (mt.jupiter === 'high') jobScore += (ft.presence === 'clear' || mt.sun === 'high') ? 2 : 1;
    if (ir === 'index_longer') jobScore += 2;
    if (hd.start === 'joined_with_life' || hd.start === 'touching') jobScore += 1;
    if (ft.origin === 'wrist' || ft.origin === 'life_line') jobScore += 1;
    if (hs === 'earth') jobScore += 1;
    if (th === 'narrow') jobScore += 1;

    const jobReasonPhrase = (mt.jupiter === 'high' || mt.saturn === 'high')
        ? 'উন্নত বৃহস্পতি-শনি পৰ্বত'
        : (ir === 'index_longer' ? 'দীঘল তৰ্জনী (বৃহস্পতি আঙুলি), সুষম গ্ৰহ-পৰ্বত' : 'সুষম গ্ৰহ-পৰ্বত');

    const bizReasonPhrase = (mt.mercury === 'high')
        ? 'উন্নত বুধ পৰ্বত আৰু স্বাধীন মস্তিষ্ক ৰেখা'
        : 'স্বাধীন মস্তিষ্ক ৰেখা, আঙুলিৰ গঠন আৰু বৌদ্ধিক তত্ত্ব';

    let jobVsBizText = '', jobVsBizShort = '';
    if (bizScore > jobScore + 1) {
        jobVsBizShort = 'স্বাধীন ব্যৱসায় / উদ্যোগ আৰু ডিজিটেল ক্ষেত্ৰ';
        jobVsBizText = `<strong>ব্যৱসায় / স্বাধীন কৰ্মৰ যোগ অধিক প্ৰবল:</strong> আপোনাৰ ${bizReasonPhrase}ই স্বাধীন চিন্তা, বাণিজ্যিক বুদ্ধি আৰু নিজাকৈ কিবা এটা গঢ়ি তোলাৰ শক্তি সূচায়। চাকৰি কৰিলেও নিজাকৈ পাৰ্শ্ব-ব্যৱসায়, ই-কমাৰ্চ/ডিজিটেল কাম, কণ্টেন্ট বা পৰামৰ্শমূলক ক্ষেত্ৰত অধিক লাভবান হ'ব।`;
    } else if (jobScore > bizScore + 1) {
        jobVsBizShort = 'চৰকাৰী / প্ৰতিষ্ঠিত চাকৰি আৰু প্ৰশাসনিক ক্ষেত্ৰ';
        jobVsBizText = `<strong>চাকৰি / প্ৰশাসনিক কৰ্মৰ যোগ অধিক শক্তিশালী:</strong> আপোনাৰ ${jobReasonPhrase} আৰু সংযত মস্তিষ্ক-ভাগ্য ৰেখাৰ গাঁথনিয়ে শৃংখলাবদ্ধ কাম, চৰকাৰী বা প্ৰতিষ্ঠিত প্ৰতিষ্ঠানত চাকৰি, শিক্ষা, মেনেজমেণ্ট আৰু ধাৰাবাহিক পদোন্নতিৰ শুভ সংকেত দিয়ে।`;
    } else {
        jobVsBizShort = 'চাকৰি আৰু নিজা ব্যৱসায় — দুয়োটাৰ যুগ্ম যোগ';
        jobVsBizText = `<strong>চাকৰি আৰু ব্যৱসায় — দুয়োটাতে সম্ভাৱনা:</strong> আপোনাৰ হাতত চাকৰিৰ জৰিয়তে স্থায়ী আধাৰ গঢ়ি লৈ সমান্তৰালভাৱে বা পিছলৈ নিজা ব্যৱসায়/উদ্যোগত উন্নতি কৰাৰ যুগ্ম যোগ দেখা যায়। প্ৰাৰম্ভিক অৱস্থাত স্থিৰ চাকৰি বা দক্ষতা গঢ়ি তাৰ পিছত নিজা উদ্যোগ সম্প্ৰসাৰণ কৰিলে সৰ্বাধিক লাভ হ'ব।`;
    }

    let careerTimingText = '', goldenAgeShort = '২৮–৩৫ বছৰ বয়স';
    if (ft.presence === 'clear' && ft.origin === 'wrist') {
        goldenAgeShort = '২৪–৩০ বছৰ বয়স';
        careerTimingText = `ভাগ্য ৰেখা মণিবন্ধৰ পৰা স্পষ্টভাৱে উঠা বাবে <strong>২১–২৫ বছৰ বয়সৰ পৰাই</strong> কৰ্মজীৱনৰ ভেটি গঢ় লৈ উঠিব আৰু <strong>২৬–৩০ বছৰ বয়সৰ ভিতৰত</strong> বিশেষ স্থিৰতা ও উন্নতি লাভ কৰিব।`;
    } else if (ft.presence === 'clear' && ft.origin === 'life_line') {
        goldenAgeShort = '২৬–৩৩ বছৰ বয়স';
        careerTimingText = `ভাগ্য ৰেখা জীৱন ৰেখাৰ পৰা আৰম্ভ হোৱাত প্ৰাৰম্ভিক অৱস্থাত পৰিয়ালৰ পৰামৰ্শ বা কঠোৰ পৰিশ্ৰমৰ জৰিয়তে <strong>২৪–২৮ বছৰ বয়সত</strong> কৰ্মক্ষেত্ৰত স্পষ্ট অগ্ৰগতি আৰু <strong>২৯–৩৪ বছৰ বয়সত</strong> ডাঙৰ সফলতা আহিব।`;
    } else if (ft.presence === 'clear' && ft.origin === 'middle_palm') {
        goldenAgeShort = '২৮–৩৫ বছৰ বয়স';
        careerTimingText = `ভাগ্য ৰেখা তলুৱাৰ মাজৰ পৰা আৰম্ভ হোৱাটো সমুদ্ৰিক শাস্ত্ৰত এক গুৰুত্বপূৰ্ণ সংকেত — জীৱনৰ প্ৰথম ভাগত কিছু সংগ্ৰাম বা দিশ পৰিৱৰ্তন থাকিলেও <strong>২৮–৩৫ বছৰ বয়সৰ পৰা</strong> কৰ্মজীৱনত শক্তিশালী উত্থান, স্থায়ী উপাৰ্জন আৰু নিজা পৰিচয় গঢ় লৈ উঠে।`;
    } else if (ft.presence === 'clear' && ft.origin === 'moon_mount') {
        goldenAgeShort = '২৫–৩২ বছৰ বয়স';
        careerTimingText = `ভাগ্য ৰেখা চন্দ্ৰ পৰ্বতৰ পৰা উঠা বাবে দূৰ ঠাই, বাহিৰৰ যোগাযোগ, অনলাইন/ডিজিটেল মাধ্যম বা জনসম্পৰ্কৰ জৰিয়তে <strong>২৫–৩২ বছৰ বয়সৰ ভিতৰত</strong> বিশেষ উন্নতি আৰু নতুন সুযোগ লাভ কৰিব।`;
    } else if (ft.presence === 'faint') {
        goldenAgeShort = '২৯–৩৫ বছৰ বয়স';
        careerTimingText = `ভাগ্য ৰেখা পাতল হোৱাত <strong>২৩–২৭ বছৰ বয়সত</strong> কিছু পৰিৱৰ্তন বা পৰীক্ষা থাকিব পাৰে, কিন্তু ধৈৰ্যৰে এক দিশত লাগি থাকিলে <strong>২৯–৩৫ বছৰ বয়সৰ ভিতৰত</strong> নিজা কষ্টেৰে স্থায়ী সফলতা অৰ্জন কৰিব।`;
    } else {
        goldenAgeShort = '২৭–৩৪ বছৰ বয়স';
        careerTimingText = `আপোনাৰ কৰ্মসফলতা কোনো আকস্মিক ভাগ্যৰ ওপৰত নহয়, বৰং নিজৰ দক্ষতা আৰু ধাৰাবাহিক প্ৰচেষ্টাৰ ওপৰত নিৰ্ভৰশীল — সাধাৰণতে <strong>২৭–৩৪ বছৰ বয়সৰ ভিতৰত</strong> কৰ্মক্ষেত্ৰত স্থায়ী পৰিচয় গঢ় লৈ উঠে।`;
    }
    if (sn.presence === 'clear') {
        careerTimingText += ` লগতে স্পষ্ট সূৰ্য ৰেখাই আপোনাৰ কামত সন্মান, জনপ্ৰিয়তা আৰু চৰকাৰী/উচ্চ পৰ্যায়ৰ স্বীকৃতিৰ যোগ বৃদ্ধি কৰিছে।`;
    }

    const suitableFieldsText = elem ? elem.fields : `প্ৰশাসন, বাণিজ্য, শিক্ষা, পৰামৰ্শ আৰু স্ব-নিয়োজিত উদ্যোগ।`;

    // Wealth, Money Triangle & Property Analysis (for Page 5 — 100% consistent with Venus mount & Life Line)
    const hasMoneyTriangleSign = (ft.presence === 'clear' && (hd.depth === 'deep' || hd.depth === 'medium') && (lf.depth === 'deep' || lf.depth === 'medium'));
    const wealthPts = [];
    if (hasMoneyTriangleSign) {
        wealthPts.push(pickV([
            `<strong>ধন-ত্ৰিভুজ (Money Triangle) আৰু সঞ্চয় যোগ:</strong> আপোনাৰ হাতত জীৱন ৰেখা, মস্তিষ্ক ৰেখা আৰু স্পষ্ট ভাগ্য ৰেখাৰ সংযোগে তলুৱাৰ মধ্যভাগত এক সুন্দৰ ধন-সংৰক্ষণ ক্ষেত্ৰ গঢ়িছে। সমুদ্ৰিক শাস্ত্ৰ অনুসৰি প্ৰথম বয়সত খৰচ কিছু থাকিলেও মধ্যবয়সৰ পৰা স্থায়ী সঞ্চয় আৰু একাধিক উৎসৰ পৰা আয়ৰ যোগ থাকে।`,
            `<strong>আৰ্থিক স্থায়িত্ব আৰু সঞ্চয় ক্ষমতা:</strong> স্পষ্ট ভাগ্য ৰেখা আৰু গভীৰ মস্তিষ্ক ৰেখাৰ সমন্বয়ে দেখুৱায় যে আপুনি পৰিকল্পিতভাৱে টকা-পইচা ব্যৱস্থাপনা কৰি দীৰ্ঘম্যাদী সঞ্চয় গঢ়ি তুলিব পাৰিব।`,
            `<strong>উপাৰ্জন আৰু ধন-সঞ্চয়ৰ ধাৰা:</strong> তিনিওডাল মূল ৰেখাৰ সুদৃঢ় গঠনে সময়ৰ লগে লগে আয় বৃদ্ধি, পুৰণি ঋণ বা চাপ হ্ৰাস আৰু নিজা উপাৰ্জনেৰে আৰ্থিক নিৰাপত্তা গঢ়াৰ সংকেত দিয়ে।`
        ], 21));
    } else {
        wealthPts.push(pickV([
            `<strong>আয় আৰু সঞ্চয়ৰ প্ৰকৃতি:</strong> আপোনাৰ হাতৰ ৰেখাৰ গঠন অনুসৰি ধন উপাৰ্জনতকৈ ধন ধৰি ৰখাটোত অধিক পৰিকল্পনাৰ প্ৰয়োজন। উপাৰ্জনৰ এটা নিৰ্ধাৰিত অংশ সোণ, মাটি বা দীর্ঘম্যাদী সঞ্চয়ত নিয়োজিত কৰিলে আৰ্থিক ভৱিষ্যৎ সুৰক্ষিত হ'ব।`,
            `<strong>সঞ্চয় আৰু ব্যয় নিয়ন্ত্ৰণ:</strong> আয়ৰ সুযোগ আহিলেও অপ্ৰয়োজনীয় খৰচত লগাম টানি মাহিলী নিৰ্দিষ্ট সঞ্চয়ৰ অভ্যাস গঢ়িলে মধ্যবয়সত সুন্দৰ পুঁজি জমা হ'ব।`
        ], 21));
    }

    const propAgeWindow = (ft.presence === 'clear' && ft.origin === 'wrist') ? '২৮–৩৫ বছৰ বয়সৰ ভিতৰত'
        : (ft.origin === 'middle_palm' ? '৩২–৪০ বছৰ বয়সৰ ভিতৰত' : '৩০–৩৮ বছৰ বয়সৰ ভিতৰত');

    if (mt.venus === 'high' && lf.curve === 'wide') {
        wealthPts.push(pickV([
            `<strong>ভূমি, গৃহ নিৰ্মাণ আৰু বাহন সুখ:</strong> আপোনাৰ উন্নত শুক্ৰ পৰ্বত আৰু বহল জীৱন ৰেখাই নিজা চেষ্টাৰে সুন্দৰ ঘৰ নিৰ্মাণ, মাটি-বাৰী আৰু বাহন সুখৰ স্পষ্ট যোগ সূচায়। বিশেষকৈ <strong>${propAgeWindow}</strong> স্থাৱৰ সম্পত্তি বৃদ্ধিত বিশেষ সফলতা পাব।`,
            `<strong>গৃহ-বাহন আৰু স্থাৱৰ সম্পত্তি:</strong> শুক্ৰ পৰ্বতৰ উদাৰ গঠনে পৰিয়ালৰ বাবে আৰামদায়ক ঘৰ, বাহন আৰু মাটি-সম্পত্তি আহৰণৰ অনুকূল যোগ দেখুৱায় — <strong>${propAgeWindow}</strong> এই ক্ষেত্ৰত ডাঙৰ অগ্ৰগতিৰ সম্ভাৱনা আছে।`,
            `<strong>নিজা ঘৰ আৰু ভৌতিক সমৃদ্ধি:</strong> বহল জীৱন ৰেখা আৰু সক্ৰিয় শুক্ৰ-শক্তিৰ প্ৰভাৱত আপুনি ক্ৰমান্বয়ে নিজা গৃহ-ভূমি আৰু স্বাচ্ছন্দ্যপূৰ্ণ জীৱনযাত্ৰা গঢ়ি তুলিব পাৰিব (বিশেষ সময়: <strong>${propAgeWindow}</strong>)।`
        ], 22));
    } else if (mt.venus === 'high') {
        wealthPts.push(`<strong>ভূমি, গৃহ নিৰ্মাণ আৰু বাহন সুখ:</strong> আপোনাৰ ফটোত শুক্ৰ পৰ্বত উন্নত দেখা গৈছে, যিয়ে নিজা চেষ্টাৰে সুন্দৰ ঘৰ, বাহন আৰু আৰামদায়ক জীৱনযাত্ৰাৰ যোগ সূচায়। বিশেষকৈ <strong>${propAgeWindow}</strong> সম্পত্তি বৃদ্ধিত সফলতা পাব।`);
    } else if (lf.curve === 'wide') {
        wealthPts.push(`<strong>ভূমি, গৃহ নিৰ্মাণ আৰু বাহন সুখ:</strong> আপোনাৰ শুক্ৰ পৰ্বতক বহলকৈ আৱৰি থকা গভীৰ জীৱন ৰেখাই নিজা চেষ্টাৰে সুন্দৰ ঘৰ নিৰ্মাণ, মাটি-বাৰী আৰু বাহন সুখৰ স্পষ্ট যোগ সূচায়। বিশেষকৈ <strong>${propAgeWindow}</strong> স্থাৱৰ সম্পত্তি বৃদ্ধিত বিশেষ সফলতা পাব।`);
    } else {
        wealthPts.push(`<strong>সম্পত্তি আৰু গৃহ যোগ:</strong> শনি পৰ্বত আৰু জীৱন ৰেখাৰ স্থিৰতাই ক্ৰমান্বয়ে নিজা গৃহ আৰু স্থায়ী সম্পত্তি গঢ়ি তোলাৰ সংকেত দিয়ে; খৰখেদাকৈ ঋণ লোৱাতকৈ পৰিকল্পিতভাৱে আগবাঢ়িলে লাভবান হ'ব।`);
    }
    const wealthPropertyHtml = compactBullets(wealthPts);

    // Age-wise 5-stage Life Roadmap (for Page 6 — 100% dynamically driven by each palm's unique combination)
    const stage1Start = (hd.start === 'joined_with_life')
        ? pickV([
            'মস্তিষ্ক ৰেখা জীৱন ৰেখাৰ সৈতে সংযুক্ত হোৱা বাবে প্ৰাৰম্ভিক বয়সত পৰিয়ালৰ প্ৰভাৱ আৰু সতৰ্ক স্বভাৱ থাকে',
            'প্ৰাৰম্ভিক জীৱনত পৰিয়ালৰ আদৰ্শ, জ্যেষ্ঠজনৰ পৰামৰ্শ আৰু শৃংখলাবদ্ধ পৰিৱেশে আপোনাৰ চিন্তাধাৰা গঢ় দিয়ে',
            'সংযুক্ত মস্তিষ্ক-জীৱন ৰেখাৰ প্ৰভাৱত কম বয়সতে দায়িত্ববোধ আৰু ভাবি-চিন্তি খোজ পেলোৱা অভ্যাস গঢ় লৈ উঠে'
        ], 23)
        : (hd.start === 'separated' ? 'মস্তিষ্ক ৰেখা পৃথককৈ আৰম্ভ হোৱাত সৰুৰে পৰা স্বাধীন চিন্তা আৰু সাহসিক সিদ্ধান্ত দেখা যায়' : 'মস্তিষ্ক আৰু জীৱন ৰেখাৰ সুষম সংযোগে বিবেচনাশীল আৰম্ভণি সূচায়');
    const stage1Mind = (hd.length === 'long' && hd.slope === 'steeply_sloping')
        ? 'দীঘল নামনিমুৱা মস্তিষ্ক ৰেখাই গভীৰ কল্পনাশক্তি আৰু সৃজনশীল অধ্যয়নৰ প্ৰতি আকৰ্ষণ বঢ়ায়।'
        : (hd.length === 'long' ? 'দীঘল মস্তিষ্ক ৰেখাই গভীৰ বিশ্লেষণ ক্ষমতা আৰু উচ্চ শিক্ষাৰ ভেটি সুদৃঢ় কৰে।' : 'মধ্যম মস্তিষ্ক ৰেখাই ব্যৱহাৰিক দক্ষতা আৰু হাতে-কামে শিকাৰ মানসিকতা গঢ়ি তোলে।');

    const stage2Fate = (ft.presence === 'clear' && ft.origin === 'middle_palm')
        ? 'তলুৱাৰ মাজৰ পৰা স্পষ্ট ভাগ্য ৰেখা উঠা বাবে ২৫–২৭ বছৰত কিছু সংগ্ৰাম থাকিলেও ২৮–৩০ বছৰৰ পৰা কৰ্মজীৱনৰ স্পষ্ট উত্থান আৰম্ভ হয়'
        : (ft.presence === 'faint' && ft.origin === 'middle_palm')
        ? 'ভাগ্য ৰেখা পাতলকৈ তলুৱাৰ মাজৰ পৰা উঠা বাবে এই সময়ছোৱাত কেৰিয়াৰত কিছু পৰীক্ষা বা দিশ পৰিৱৰ্তন ঘটে আৰু ২৯–৩০ বছৰৰ পৰা নিজা কষ্টেৰে পথ স্পষ্ট হয়'
        : (ft.presence === 'clear' ? 'স্পষ্ট ভাগ্য ৰেখাৰ প্ৰভাৱত এই বয়সতে কৰ্মক্ষেত্ৰত সুদৃঢ় স্থান আৰু আৰ্থিক আত্মনিৰ্ভৰশীলতা গঢ় লৈ উঠে' : 'নিজৰ বুদ্ধি আৰু ধৈৰ্যৰ বলত কৰ্মজীৱনৰ আধাৰ গঢ়ি তোলাৰ গুৰুত্বপূৰ্ণ সময়');
    const stage2Heart = (ht.ending === 'jupiter_mount')
        ? 'লগতে বৃহস্পতিমুখী হৃদয় ৰেখাই আদৰ্শবাদী লক্ষ্য আৰু একাগ্ৰতা বজাই ৰাখে।'
        : (ht.ending === 'between' ? 'লগতে সুষম হৃদয় ৰেখাই সম্পৰ্ক আৰু দায়িত্বৰ মাজত ভাৰসাম্য আনে।' : 'লগতে বাস্তৱবাদী চিন্তাই লক্ষ্যত স্থিৰ হ’বলৈ সহায় কৰে।');

    const stage3Core = (ft.presence === 'clear')
        ? `স্পষ্ট ভাগ্য ৰেখা আৰু ${elemLabelAs.split(' ')[0]} হস্তৰ বলত এই সময়ছোৱাত কেৰিয়াৰত পূৰ্ণ স্থায়িত্ব, পদোন্নতি বা নিজা উদ্যোগত বিশেষ আৰ্থিক সফলতা লাভ হয়।`
        : (ft.presence === 'faint')
        ? `ভাগ্য ৰেখা পাতল হ’লেও আপোনাৰ ${hd.depth === 'deep' ? 'গভীৰ মস্তিষ্ক ৰেখা' : 'বৌদ্ধিক দক্ষতা'} আৰু ${domMount.planet}-শক্তিৰ বলত পূৰ্বৰ সংগ্ৰামৰ অন্ত পৰি ২৯–৩৫ বছৰৰ ভিতৰত স্থায়ী উপাৰ্জন ও পাৰিবাৰিক স্থিৰতা প্রতিষ্ঠা হয়।`
        : `নিজা অভিজ্ঞতা, ${domMount.planet} গ্ৰহৰ অনুকূল শক্তি আৰু মস্তিষ্ক ৰেখাৰ দৃঢ়তাৰে এই সময়ছোৱাত কৰ্মক্ষেত্ৰত স্বকীয় পৰিচয় আৰু আৰ্থিক উন্নতি ঘটে।`;

    const stage4Core = (highMountKeys.length > 0)
        ? `উচ্চ ${domMount.name} আৰু ${lf.curve === 'wide' ? 'বহল জীৱন ৰেখাৰ' : 'জীৱন ৰেখাৰ'} প্ৰভাৱত এই পৰ্যায়ত গৃহ-বাহন সুখ, স্থাৱৰ সম্পত্তি বৃদ্ধি আৰু সমাজত বিশেষ আকৰ্ষণ ও প্ৰতিষ্ঠা লাভৰ যোগ।`
        : `সুষম গ্ৰহ-পৰ্বত, ${ir === 'ring_longer' ? 'দীঘল অনামিকা (সূৰ্য শক্তি)' : (ir === 'index_longer' ? 'দীঘল তৰ্জনী (বৃহস্পতি শক্তি)' : domMount.planet + ' শক্তি')} আৰু জীৱন ৰেখাৰ বলত এই পৰ্যায়ত ভূমি-গৃহ নিৰ্মাণ, কৰ্মক্ষেত্ৰত নেতৃত্ব আৰু সামাজিক সন্মান বৃদ্ধি পায়।`;

    const stage5Core = (lf.depth === 'deep' && lf.breaks === 'none')
        ? pickV([
            `গভীৰ ও অবিচ্ছিন্ন জীৱন ৰেখা আৰু ${domMount.planet}-শক্তিৰ বলত উত্তৰ-জীৱনত সবল প্ৰাণশক্তি, সন্তান ও পৰিয়ালৰ সুখ আৰু আৰ্থিক নিৰাপত্তা অটুট থাকিব।`,
            `অখণ্ড জীৱন ৰেখাৰ শুভ প্ৰভাৱত এই পৰ্যায়ত মানসিক প্ৰশান্তি, সামাজিক সন্মান, পাৰিবাৰিক সান্নিধ্য আৰু স্থিৰ সঞ্চয়ৰ সুফল লাভ কৰিব।`,
            `সুদৃঢ় জীৱন ৰেখা আৰু ${domMount.name}-ৰ অনুকূল শক্তিয়ে উত্তৰ-বয়সত সুস্থ জীৱনশৈলী, জ্যেষ্ঠজনৰ মৰ্যাদা আৰু শান্তিময় জীৱনযাত্ৰা নিশ্চিত কৰে।`
        ], 24)
        : `সুষম জীৱনশৈলী, সঞ্চয় আৰু জীৱন ৰেখাৰ স্থিৰতাৰ বলত জীৱনৰ পৰৱৰ্তী অধ্যায় শান্তিপূৰ্ণ, সন্মানজনক আৰু আধ্যাত্মিক প্ৰশান্তিময় হ’ব।`;

    const roadmapPts = [
        `<strong>১ম পৰ্যায় (১৮ – ২৪ বছৰ — শিক্ষা আৰু মানসিক বিকাশ):</strong> ${stage1Start}; ${stage1Mind}`,
        `<strong>২য় পৰ্যায় (২৫ – ৩০ বছৰ — কৰ্মসংগ্ৰাম আৰু আধাৰ নিৰ্মাণ):</strong> ${stage2Fate}। ${stage2Heart}`,
        `<strong>৩য় পৰ্যায় (৩১ – ৩৬ বছৰ — ভাগ্যোদয় আৰু কেৰিয়াৰ স্থায়িত্ব):</strong> ${stage3Core}`,
        `<strong>৪ৰ্থ পৰ্যায় (৩৭ – ৪৫ বছৰ — সম্পত্তি, সন্মান আৰু বিস্তাৰ):</strong> ${stage4Core}`,
        `<strong>৫ম পৰ্যায় (৪৫+ বছৰ — আৰ্থিক নিৰাপত্তা আৰু শান্তি):</strong> ${stage5Core}`
    ];
    const lifeRoadmapHtml = compactBullets(roadmapPts);

    // Expanded Mounts Deep-Dive (for Page 6 — tailored to each mount's interaction with fingers & lines)
    const normalMountDetails = {
        jupiter: (ir === 'index_longer' || ht.ending === 'jupiter_mount')
            ? `সুষম ও সক্ৰিয় — তৰ্জনী আঙুলি আৰু হৃদয় ৰেখাৰ সংযোগে উচ্চ আদৰ্শ, আত্মসন্মান আৰু নেতৃত্বৰ গুণ সূচায়।`
            : `সুষম — সমাজত সন্মান, নৈতিকতাবোধ আৰু ভাৰসাম্যপূৰ্ণ সিদ্ধান্ত লোৱাৰ ক্ষমতা সূচায়।`,
        saturn: (ft.presence === 'clear')
            ? `সুষম ও সবল — স্পষ্ট ভাগ্য ৰেখাৰ সংযোগে কৰ্মনিষ্ঠা, ধৈৰ্য আৰু মধ্যবয়সৰ পৰা স্থায়ী আৰ্থিক সফলতা সূচায়।`
            : (ft.presence === 'faint' ? `সুষম — নিজৰ কঠোৰ পৰিশ্ৰম আৰু শৃংখলাৰ জৰিয়তে ধীৰে ধীৰে স্থায়ী সফলতা গঢ়ি তোলাৰ সংকেত।` : `সুষম — স্বাভাৱিক ধৈৰ্য, আত্মনিৰ্ভৰশীল কৰ্মশক্তি আৰু ভাৰসাম্যপূৰ্ণ প্ৰভাৱ।`),
        sun: (sn.presence === 'clear')
            ? `সুষম ও উজ্জ্বল — স্পষ্ট সূৰ্য ৰেখাৰ সংযোগে সমাজত খ্যাতি, সন্মান আৰু উচ্চ স্বীকৃতি সূচায়।`
            : (ir === 'ring_longer' ? `সুষম ও সক্ৰিয় — দীঘল অনামিকা আঙুলিয়ে সৃজনশীল প্ৰতিভা, সাহস আৰু নিজৰ কৰ্মেৰে পৰিচয় গঢ়াৰ শক্তি সূচায়।` : `সুষম — নিজৰ নিষ্ঠা আৰু ধৈৰ্যৰ বলত কৰ্মক্ষেত্ৰত সুনাম অৰ্জনৰ সংকেত।`),
        mercury: (lfng === 'high' || hd.fork === 'end_fork')
            ? `সুষম ও সক্ৰিয় — কনিষ্ঠা আঙুলি আৰু মস্তিষ্ক ৰেখাৰ গঠনে উন্নত যোগাযোগ কৌশল আৰু বাণিজ্যিক বুদ্ধি সূচায়।`
            : (hs === 'air' ? `সুষম — বায়ু হস্তৰ প্ৰভাৱত তীক্ষ্ণ বিশ্লেষণ ক্ষমতা, যুক্তিবাদী কথা-বতৰা আৰু বৌদ্ধিক দক্ষতা সূচায়।` : `সুষম — ব্যৱহাৰিক যোগাযোগ দক্ষতা আৰু সঠিক হিচাপ-নিকাচৰ ক্ষমতা সূচায়।`),
        venus: (lf.curve === 'wide')
            ? `সুষম ও প্ৰশস্ত — জীৱন ৰেখাই বহলকৈ আৱৰি থকা বাবে উদাৰ হৃদয়, পৰিয়ালপ্ৰেম আৰু গৃহ-বাহন সুখৰ যোগ সূচায়।`
            : `সুষম — সম্পৰ্কত সংযম, স্নেহশীল স্বভাৱ আৰু ভাৰসাম্যপূৰ্ণ জীৱনশৈলী সূচায়।`,
        moon: (hd.slope === 'steeply_sloping' || ft.origin === 'moon_mount')
            ? `সুষম ও কল্পনাশীল — নামনিমুৱা মস্তিষ্ক ৰেখাৰ সংযোগে গভীৰ কল্পনাশক্তি, সৃজনশীল চিন্তা আৰু ভ্ৰমণৰ যোগ সূচায়।`
            : (hd.slope === 'slightly_sloping' ? `সুষম — বাস্তৱ যুক্তি আৰু কোমল কল্পনাশক্তিৰ সুন্দৰ সমন্বয় সূচায়।` : `সুষম — স্থিৰ মন, বাস্তৱবাদী চিন্তা আৰু মানসিক শান্তি সূচায়।`)
    };
    const mountsCompactHtml = compactBullets(MOUNTS.map(([k, title, hi, flat]) => {
        const v = A.mounts[k];
        if (v === 'high') return `<strong>${title}:</strong> ${hi}।`;
        if (v === 'flat') return `<strong>${title}:</strong> ${flat}।`;
        if (v === 'normal') return `<strong>${title}:</strong> ${normalMountDetails[k] || NORMAL_MOUNT}`;
        return '';
    }));

    const mountsDominantHtml = compactBullets([
        mt[domKey] === 'high'
            ? `<strong>প্ৰধান উচ্চ গ্ৰহ-পৰ্বত — ${domMount.name}:</strong> আপোনাৰ ফটোত <strong>${domMount.name}</strong> উচ্চ দেখা গৈছে। সমুদ্ৰিক শাস্ত্ৰ অনুসৰি ই আপোনাৰ জীৱনত <strong>${domMount.power}</strong> প্ৰদান কৰে।`
            : `<strong>মুখ্য গ্ৰহ-শক্তি — ${domMount.planet} (${domMount.name}):</strong> আপোনাৰ আঙুলিৰ অনুপাত, ৰেখা আৰু গ্ৰহ-পৰ্বতৰ সমন্বয় অনুসৰি <strong>${domMount.planet} গ্ৰহৰ গুণ (${domMount.power})</strong> আপোনাৰ জীৱনত বিশেষভাৱে সহায়ক হ'ব।`,
        flatMounts.length > 0
            ? `<strong>মনোযোগ দিবলগীয়া পৰ্বত (${flatMounts.map(x => x[1]).join(', ')}):</strong> এই পৰ্বত ফটোত সমতল দেখা গৈছে — সেই ক্ষেত্ৰত খৰখেদা নকৰি ধৈৰ্য, আত্মবিশ্বাস আৰু নিয়মিত সাধনা বঢ়ালে সহজেই শুভ ফল লাভ কৰিব।`
            : `<strong>সকলো গ্ৰহ-পৰ্বতৰ অনুকূল ভাৰসাম্য:</strong> আপোনাৰ হাতত কোনো পৰ্বত দুৰ্বল নোহোৱা বাবে কৰ্ম, সম্পৰ্ক আৰু মানসিক স্থিৰতাত এক সুন্দৰ ভাৰসাম্য বজাই থাকিব।`
    ]);

    // Love vs Arranged Marriage & Timing (for Page 8)
    let loveScore = 0, arrScore = 0;
    if (ht.ending === 'jupiter_mount' || ht.ending === 'forked') loveScore += 2;
    if (ht.curve === 'curved') loveScore += 1;
    if (hd.start === 'separated') loveScore += 2;
    if (mt.venus === 'high') loveScore += 1;
    if (ft.origin === 'moon_mount') loveScore += 1;

    if (hd.start === 'joined_with_life') arrScore += 2;
    if (ht.ending === 'saturn_mount') arrScore += 2;
    if (ht.curve === 'straight') arrScore += 1;
    if (mt.jupiter === 'high' && hd.start !== 'separated') arrScore += 1;

    let marriageTypeText = '', marriageTypeShort = '';
    if (loveScore >= arrScore + 2) {
        marriageTypeShort = 'প্ৰেম বিবাহ (Love Marriage)';
        marriageTypeText = `<strong>প্ৰেম বিবাহ (Love Marriage) ৰ যোগ অধিক প্ৰবল:</strong> হৃদয় ৰেখাৰ গতি, আৱেগিক উষ্ণতা আৰু স্বাধীন চিন্তাশক্তিয়ে নিজৰ পচন্দ আৰু হৃদয়ৰ মিল থকা সংগীৰ সৈতে বিবাহ হোৱাৰ প্ৰবল সম্ভাৱনা সূচায়।`;
    } else if (arrScore >= loveScore + 2) {
        marriageTypeShort = 'সামাজিক বিবাহ (Arranged Marriage)';
        marriageTypeText = `<strong>সামাজিক বিবাহ (Arranged Marriage) ৰ যোগ অধিক শক্তিশালী:</strong> মস্তিষ্ক ৰেখা আৰু হৃদয় ৰেখাৰ গাঁথনি অনুসৰি আপোনাৰ জীৱনত পৰিয়ালৰ মতামত আৰু জ্যেষ্ঠসকলৰ আশীৰ্বাদত হোৱা সামাজিক বিবাহে অধিক স্থায়িত্ব আৰু সুখ আনিব।`;
    } else {
        marriageTypeShort = 'প্ৰেম-সন্মত সামাজিক বিবাহ (Love-cum-Arranged)';
        marriageTypeText = `<strong>প্ৰেম-সন্মত সামাজিক বিবাহ (Love-cum-Arranged Marriage) ৰ যোগ:</strong> আপোনাৰ হাতত নিজৰ পচন্দ বা পূৰ্ব-পৰিচিত ব্যক্তিৰ সৈতে পৰিয়ালৰ সম্পূৰ্ণ সন্মতিৰে বিবাহ সম্পন্ন হোৱাৰ সুন্দৰ ভাৰসাম্যপূর্ণ যোগ দেখা যায়।`;
    }

    let marriageTimingText = '', marriageAgeShort = '২৫–৩০ বছৰ বয়স';
    if (mt.venus === 'high' && (ht.ending === 'jupiter_mount' || ht.ending === 'forked')) {
        marriageAgeShort = '২৪–২৮ বছৰ বয়স';
        marriageTimingText = `<strong>সম্ভাব্য বিবাহৰ সময়:</strong> শুক্ৰ পৰ্বত আৰু হৃদয় ৰেখা সক্ৰিয় হোৱাত <strong>২৪–২৮ বছৰ বয়সৰ ভিতৰত</strong> বিবাহ বা স্থায়ী জীৱনসংগী লাভৰ অনুকূল যোগ আছে।`;
    } else if (hd.start === 'separated' || ft.origin === 'middle_palm') {
        marriageAgeShort = '২৭–৩২ বছৰ বয়স';
        marriageTimingText = `<strong>সম্ভাব্য বিবাহৰ সময়:</strong> আপুনি কেৰিয়াৰ স্থায়িত্ব আৰু দায়িত্বৰ প্ৰতি সচেতন হোৱা বাবে <strong>২৭–৩২ বছৰ বয়সৰ ভিতৰত</strong> সুস্থিৰভাৱে বিবাহ সম্পন্ন হোৱাৰ সম্ভাৱনা অধিক।`;
    } else {
        marriageAgeShort = '২৫–৩০ বছৰ বয়স';
        marriageTimingText = `<strong>সম্ভাব্য বিবাহৰ সময়:</strong> সমুদ্ৰিক শাস্ত্ৰ অনুসৰি <strong>২৫–৩০ বছৰ বয়সৰ ভিতৰত</strong> বিবাহৰ শুভ যোগ আৰু দাম্পত্য জীৱনত সুন্দৰ বুজাবুজি গঢ় লৈ উঠিব।`;
    }

    // Spouse Nature & Post-Marriage Fortune (for Page 8 — driven by domKey, heart line & palm traits)
    const spouseTraitByDom = {
        jupiter: `আদৰ্শবাদী, শিক্ষিত, সন্মানীয় আৰু পৰিয়ালক সঠিক পথ দেখুৱাব পৰা দায়িত্বশীল স্বভাৱৰ হ'ব।`,
        sun: `আত্মবিশ্বাসী, সৃজনশীল, উজ্জ্বল ব্যক্তিত্বৰ অধিকাৰী আৰু সমাজত সুনাম থকা স্বভাৱৰ হ'ব।`,
        mercury: `বুদ্ধিমান, মিষ্টভাষী, সময়োপযোগী সিদ্ধান্ত ল'ব পৰা আৰু বন্ধুসুলভ স্বভাৱৰ হ'ব।`,
        saturn: `ধৈৰ্যশীল, বাস্তৱবাদী, কঠোৰ পৰিশ্ৰমী আৰু কঠিন সময়তো কাষত থিয় দিয়া নিৰ্ভৰযোগ্য স্বভাৱৰ হ'ব।`,
        venus: `মৰমিয়াল, সৌন্দৰ্যপ্ৰিয়, পৰিয়ালকেন্দ্ৰিক আৰু ঘৰখন আনন্দময় কৰি ৰখা স্বভাৱৰ হ'ব।`,
        moon: `কোমল হৃদয়ৰ, সংবেদনশীল, যত্নশীল আৰু আপোনাৰ মনৰ ভাব সহজে বুজি পোৱা স্বভাৱৰ হ'ব।`
    };
    const spouseNaturePts = [
        `<strong>জীৱনসংগীৰ স্বভাৱ আৰু ব্যক্তিত্ব:</strong> আপোনাৰ হৃদয় ৰেখা আৰু ${domMount.planet}-প্ৰধান হস্ত-গঠন অনুসৰি আপোনাৰ জীৱনসংগী ${spouseTraitByDom[domKey] || spouseTraitByDom.venus}`,
        `<strong>আৱেগিক বুজাবুজি:</strong> ${ht.depth === 'deep'
            ? pickV([
                'গভীৰ হৃদয় ৰেখাই দেখুৱায় যে আপুনি যাক অন্তৰৰ পৰা আপোন বুলি গ্ৰহণ কৰে, তেওঁৰ প্ৰতি আজীৱন নিষ্ঠা বজাই ৰাখে। সংগীৰ পৰাও সমানে সন্মান আৰু আদৰ লাভ কৰিব।',
                'সম্পৰ্কত আপুনি সততা আৰু বিশ্বাসক সৰ্বাধিক গুৰুত্ব দিয়ে; পাৰস্পৰিক শ্ৰদ্ধা আৰু ধৈৰ্যই আপোনালোকৰ দাম্পত্য বান্ধোন অধিক সুদৃঢ় কৰিব।',
                'স্পষ্ট হৃদয় ৰেখাৰ প্ৰভাৱত সংগীৰ সৈতে গভীৰ মানসিক সংযোগ গঢ় লৈ উঠিব; সৰু মতভেদতো ইজনে সিজনৰ কথা বুজি আগবাঢ়িব পাৰিব।'
            ], 25)
            : 'সম্পৰ্কত সৰু-সুৰা অভিমান বা মতভেদ হ’লে মনে মনে নাথাকি খোলাকৈ আলোচনা কৰিলে সম্পৰ্ক সদায় মধুৰ থাকিব।'}`
    ];
    const postMarriagePts = [
        `<strong>বিবাহোত্তৰ ভাগ্যোদয় (Post-Marriage Fortune):</strong> ${ft.origin === 'middle_palm' || ft.origin === 'moon_mount' || mt.venus === 'high'
            ? pickV([
                'সমুদ্ৰিক শাস্ত্ৰ অনুসৰি বিবাহৰ পিছত আপোনাৰ জীৱনত এক স্থিৰতা আহিব; জীৱনসংগীৰ পুণ্য আৰু সহযোগিতাই আপোনাৰ আৰ্থিক সঞ্চয় ও সামাজিক সন্মান বৃদ্ধিত বিশেষ সহায় কৰিব।',
                'বিবাহৰ পৰৱৰ্তী সময়ছোৱাত জীৱনসংগীৰ পৰামৰ্শ আৰু সমৰ্থনে আপোনাৰ কেৰিয়াৰ আৰু ঘৰুৱা সিদ্ধান্তত নতুন গতি আনিব।',
                'পাৰিবাৰিক দায়িত্ব গ্ৰহণ কৰাৰ পিছত আপোনাৰ একাগ্ৰতা আৰু লক্ষ্যবোধ দুগুণ বাঢ়িব, যাৰ ফলত আৰ্থিক অৱস্থা ক্ৰমান্বয়ে অধিক সুদৃঢ় হ’ব।'
            ], 26)
            : 'বিবাহৰ পিছত দায়িত্ববোধ বৃদ্ধিৰ লগে লগে কৰ্মক্ষেত্ৰত একাগ্ৰতা আৰু আৰ্থিক অনুশাসন অধিক সুদৃঢ় হ’ব।'}`,
        `<strong>পাৰিবাৰিক সুখ আৰু সন্তান যোগ:</strong> ${pickV([
            `${lf.curve === 'wide' ? 'বহল জীৱন ৰেখা' : 'সুদৃঢ় জীৱন ৰেখা'} আৰু ${domMount.planet}-শক্তিৰ শুভ প্ৰভাৱত সুন্দৰ পাৰিবাৰিক পৰিৱেশ, জ্যেষ্ঠজনৰ আশীৰ্বাদ আৰু সন্তানৰ জৰিয়তে আনন্দ ও গৌৰৱ লাভৰ যোগ স্পষ্ট।`,
            `আপোনাৰ জীৱন ৰেখা আৰু ${mt.venus === 'high' ? 'উন্নত শুক্ৰ পৰ্বতে' : 'সুষম গ্ৰহ-পৰ্বতে'} ঘৰখনত মৰম-চেনেহৰ বান্ধোন, শান্তিপূৰ্ণ দাম্পত্য আৰু সন্তানৰ উজ্জ্বল ভৱিষ্যতৰ শুভ সংকেত দিয়ে।`,
            `পাৰিবাৰিক ঐক্য আৰু আপোনজনৰ সহযোগিতা আপোনাৰ ডাঙৰ শক্তি হ’ব; সন্তানৰ শিক্ষা ও সফলতাই ভৱিষ্যতে আপোনাক বিশেষ গৌৰৱান্বিত কৰিব।`
        ], 27)}`
    ];
    const spouseNatureHtml = bullets(spouseNaturePts);
    const postMarriageHtml = bullets(postMarriagePts);

    // Health analysis (expanded so Page 7 is full and balanced)
    const healthPts = [];
    if (lf.depth === 'deep' && lf.breaks === 'none') {
        healthPts.push(pickV([
            `<strong>প্ৰাণশক্তি আৰু ৰোগ প্ৰতিৰোধ ক্ষমতা:</strong> আপোনাৰ জীৱন ৰেখা গভীৰ আৰু অবিচ্ছিন্ন হোৱা বাবে সামগ্ৰিক <strong>প্ৰাণশক্তি, শাৰীৰিক সহনশীলতা আৰু ৰোগ প্ৰতিৰোধ ক্ষমতা সবল</strong>। সৰু-সুৰা অসুস্থতাৰ পৰা আপুনি সোনকালে আৰোগ্য লাভ কৰে।`,
            `<strong>শাৰীৰিক সামৰ্থ্য আৰু প্ৰাণশক্তি:</strong> সুদৃঢ় আৰু অখণ্ড জীৱন ৰেখাই আপোনাৰ দেহত <strong>উন্নত কৰ্মশক্তি আৰু ৰোগ প্ৰতিৰোধ ক্ষমতা</strong> সূচায়; নিয়মীয়া খোজকঢ়া বা যোগাভ্যাসে এই শক্তি দীৰ্ঘদিন অটুট ৰাখিব।`,
            `<strong>জীৱনীশক্তি আৰু সহনশীলতা:</strong> ফটোত জীৱন ৰেখা স্পষ্টভাৱে অংকিত হোৱাত আপোনাৰ শাৰীৰিক শক্তি সুদৃঢ়; ব্যস্ত সময়তো আপুনি নিজৰ দায়িত্ব চম্ভালি আগবাঢ়িব পাৰে।`
        ], 14));
    } else if (lf.depth === 'faint' || lf.breaks === 'few' || lf.breaks === 'many') {
        healthPts.push(`<strong>প্ৰাণশক্তি আৰু বিশেষ যত্ন:</strong> জীৱন ৰেখাত কিছু সূক্ষ্ম পৰিৱৰ্তন বা পাতল অংশ থকাত <strong>অতিৰিক্ত মানসিক চাপ, অনিয়মীয়া টোপনি আৰু হজম শক্তিৰ</strong> প্ৰতি বিশেষ যত্ন লোৱাটো জৰুৰী।`);
    } else {
        healthPts.push(`<strong>শাৰীৰিক ভাৰসাম্য:</strong> জীৱন ৰেখাৰ গঠন অনুসৰি আপোনাৰ শাৰীৰিক শক্তি স্বাভাৱিক; নিয়মীয়া ব্যায়াম আৰু সুষম আহাৰে স্বাস্থ্য অটুট ৰাখিব।`);
    }
    if (hd.length === 'long') {
        healthPts.push(pickV([
            `<strong>মানসিক স্বাস্থ্য আৰু নিদ্ৰা:</strong> মস্তিষ্ক ৰেখা দীঘল হোৱাৰ বাবে আপুনি যিকোনো কথা বহু গভীৰভাৱে চিন্তা কৰে — সেয়েহে অযথা দুশ্চিন্তা, স্নায়বিক ক্লান্তি বা ৰাতি দেৰিলৈকে উজাগৰে থকাৰ অভ্যাস পৰিহাৰ কৰিব।`,
            `<strong>মানসিক শান্তি আৰু বিশ্ৰাম:</strong> গভীৰ চিন্তাশীল মন হোৱা বাবে কেতিয়াবা মনত অতিৰিক্ত চাপ জমা হ'ব পাৰে; দৈনিক ১০ মিনিট প্ৰাণায়াম আৰু সময়মতে শুবলৈ যোৱাটো আপোনাৰ বাবে অতি লাভদায়ক।`,
            `<strong>চিন্তাশক্তি আৰু স্নায়বিক সতেজতা:</strong> মস্তিষ্ক সদায় সক্ৰিয় হৈ থাকে বাবে একেৰাহে কাম কৰাৰ মাজে মাজে সৰু বিৰতি ল'লে মূৰৰ বিষ বা মানসিক ক্লান্তিৰ পৰা মুক্ত থাকিব।`
        ], 15));
    } else {
        healthPts.push(`<strong>মানসিক সতেজতা:</strong> কামৰ ব্যস্ততাৰ মাজতো দৈনিক কিছু সময় প্ৰকৃতিৰ সান্নিধ্য, লঘু ব্যায়াম বা প্ৰাণায়াম কৰিলে মানসিক শক্তি সদায় সতেজ থাকিব।`);
    }

    if (mt.venus === 'high') {
        healthPts.push(pickV([
            `<strong>খাদ্যাভ্যাস আৰু জীৱনশৈলী:</strong> শুক্ৰ পৰ্বত উন্নত হোৱাত শৰীৰৰ উষ্ণতা ভালে থাকে; অৱশ্যে মিঠা বা চৰ্বিযুক্ত আহাৰ পৰিমিতভাৱে গ্ৰহণ কৰিব আৰু পৰ্যাপ্ত পানী খাব।`,
            `<strong>আহাৰ আৰু জীৱনশৈলীৰ ভাৰসাম্য:</strong> শুক্ৰ পৰ্বতৰ প্ৰভাৱত সুস্বাদু খাদ্যৰ প্ৰতি আকৰ্ষণ থাকিব পাৰে — সেয়ে সতেজ ফল-মূল, শাক-পাচলি আৰু নিয়মীয়া শাৰীৰিক শ্ৰম বজাই ৰাখিব।`,
            `<strong>দৈনন্দিন সুস্থতাৰ নিয়ম:</strong> উন্নত শুক্ৰ পৰ্বতে ভাল জীৱনীশক্তি দিয়ে; চেনি, তেল-মচলা সীমিত ৰাখি সময়মতে আহাৰ গ্ৰহণ কৰিলে স্বাস্থ্য সদায় সুন্দৰ থাকিব।`
        ], 16));
    }
    else if (hs === 'air') healthPts.push(`<strong>বায়ু-তত্ত্বৰ বিশেষ স্বাস্থ্য টিপছ:</strong> বায়ু হস্তৰ লোকসকলে গেছ্ট্ৰিক, পেটৰ সমস্যাত ভোগা বা কান্ধ-ডিঙিৰ বিষৰ পৰা বাচিবলৈ সময়মতে আহাৰ গ্ৰহণ কৰিব আৰু দৈনিক পৰ্যাপ্ত কুহুমীয়া পানী খাব।`);
    else healthPts.push(`<strong>দৈনন্দিন স্বাস্থ্য বিধি:</strong> ঋতু পৰিৱৰ্তনৰ সময়ত ঠাণ্ডা-কফৰ পৰা সাৱধান থাকিব আৰু প্রতিদিনে অন্ততঃ ৭–৮ ঘণ্টা গভীৰ নিদ্ৰা গ্ৰহণ কৰিব।`);

    const generalSummaryHtml = compactBullets(generalPts);
    const careerDetailHtml = bullets([
        jobVsBizText,
        `<strong>কেতিয়া উন্নতি আৰু সফলতা আহিব:</strong> ${careerTimingText}`,
        `<strong>উপযুক্ত কৰ্মক্ষেত্ৰ আৰু সফলতাৰ সূত্ৰ:</strong> ${suitableFieldsText} ${pickV(['একাগ্ৰতা বজাই ৰাখি একে সময়তে বহু কামত হাত নিদি এটা লক্ষ্যত স্থিৰ থাকিলে আপুনি নিশ্চিতভাৱে শীৰ্ষস্থান লাভ কৰিব।', 'সময়ানুৱৰ্তিতা, নিয়মীয়া দক্ষতা বৃদ্ধি আৰু ধৈৰ্যৰে আগবাঢ়িলে এই ক্ষেত্ৰসমূহত আপুনি স্থায়ী পৰিচয় গঢ়িব পাৰিব।', 'সঠিক পৰিকল্পনা আৰু আত্মবিশ্বাস বজাই ৰাখি আগবাঢ়িলে কম সময়তে কৰ্মক্ষেত্ৰত উল্লেখযোগ্য সন্মান আৰু উপাৰ্জন লাভ কৰিব।'], 28)}`
    ]);
    const loveMarriageHtml = bullets([
        marriageTypeText,
        marriageTimingText,
        `<strong>দাম্পত্য জীৱনৰ পৰামৰ্শ:</strong> ${ht.curve === 'curved' ? pickV(['আপুনি মৰম-ভালপোৱা খোলাখুলিকৈ প্ৰকাশ কৰে, যিয়ে সম্পৰ্ক মধুৰ কৰি ৰাখে।', 'আৱেগিক উষ্ণতা আপোনাৰ শক্তি; অৱশ্যে খং বা অভিমানৰ মুহূৰ্তত শান্তভাৱে কথা পাতিলে বুজাবুজি আৰু বাঢ়িব।', 'পৰিয়াল আৰু সংগীক নিয়মিত সময় দিলে আপোনালোকৰ সম্পৰ্ক সদায় সতেজ আৰু সুদৃঢ় হৈ থাকিব।'], 29) : 'আৱেগৰ লগতে সংগীৰ সৈতে খোলা কথা-বতৰা বঢ়ালে সম্পৰ্ক অধিক গাঢ় হ\'ব।'}`
    ]);
    const healthDetailHtml = bullets(healthPts);

    // Quick Executive Summary Table (for Page 3 beneath palm photo)
    const summaryTableHtml = `
        <table class="vedic-table" style="margin-top: 8px;">
            <thead>
                <tr><th colspan="2">🌟 ${name}ৰ হস্তৰেখাৰ এক নজৰত সাৰাংশ ফলাফল (Quick Summary) 🌟</th></tr>
            </thead>
            <tbody>
                <tr><td style="width:38%;"><strong>হস্তৰ পঞ্চমহাভূত তত্ত্ব</strong></td><td><strong>${elemLabelAs}</strong></td></tr>
                <tr><td><strong>গ্ৰহ-পৰ্বত আৰু মুখ্য শক্তি</strong></td><td>${dominantSummaryLabel}</td></tr>
                <tr><td><strong>কৰ্মযোগ (চাকৰি নে ব্যৱসায়)</strong></td><td><strong>${jobVsBizShort}</strong></td></tr>
                <tr><td><strong>ভাগ্যোদয় আৰু উন্নতিৰ বয়স</strong></td><td><strong>${goldenAgeShort}</strong></td></tr>
                <tr><td><strong>বিবাহৰ যোগ আৰু সম্ভাব্য বয়স</strong></td><td><strong>${marriageTypeShort} • ${marriageAgeShort}</strong></td></tr>
                <tr><td><strong>শুভ ৰং, শুভ সংখ্যা আৰু শুভ বাৰ</strong></td><td><strong>ৰং:</strong> ${domMount.color} &nbsp;|&nbsp; <strong>সংখ্যা:</strong> ${domMount.num} &nbsp;|&nbsp; <strong>বাৰ:</strong> ${domMount.day}</td></tr>
            </tbody>
        </table>`;

    // Gemstone & Lucky Guidelines (for Page 9)
    const gemLuckyHtml = bullets([
        `<strong>শুভ ৰত্ন / উপৰত্ন (Lucky Gemstone):</strong> আপোনাৰ হস্ত-গঠন আৰু মুখ্য গ্ৰহ-শক্তি (${domMount.planet}) বৃদ্ধিৰ বাবে <strong>${domMount.gem}</strong> অথবা সহায়ক শক্তি হিচাপে <strong>${domMount.altGem}</strong> ধাৰণ কৰাটো বিশেষ শুভদায়ক।`,
        `<strong>ধাৰণ বিধি:</strong> ${domMount.metal}ত নিৰ্মিত আঙুঠিত <strong>${domMount.day}</strong> পুৱা স্নান কৰি গংগাজল বা কেঁচা গাখীৰেৰে শোধন কৰি ইষ্ট দেৱতাক স্মৰণ কৰি সোঁহাতত ধাৰণ কৰিব।`,
        `<strong>শুভ ৰং, শুভ সংখ্যা আৰু শুভ বাৰ:</strong> মহত্ত্বপূৰ্ণ কাম, পৰীক্ষা বা ব্যৱসায়িক চুক্তিত <strong>${domMount.color}</strong> ৰঙৰ বস্ত্ৰ ব্যৱহাৰ কৰিব। আপোনাৰ বাবে <strong>${domMount.day}</strong> আৰু শুভ সংখ্যা <strong>${domMount.num}</strong> বিশেষ ফলপ্ৰসূ।`
    ]);

    // ---------- 11. Child / Student Mode (Under 16 Years) Customizations ----------
    let page5Section7Heading = `৭. ধন-সম্পত্তি, সঞ্চয় আৰু ভূমি-গৃহ যোগ (Wealth & Property)`;
    let page5Section7Html = wealthPropertyHtml;
    let page6Section3Heading = `৩. বয়স অনুসৰি জীৱনৰ ৫টা মূল পৰ্যায়ৰ ৰোডমেপ (Life Roadmap)`;
    let page6Section3Html = lifeRoadmapHtml;
    let page7Title = `❁ কেৰিয়াৰ (চাকৰি নে ব্যৱসায়) আৰু স্বাস্থ্য বিচাৰ ❁`;
    let page7Sub1 = `১. কেৰিয়াৰ: চাকৰি নে ব্যৱসায়, সফলতাৰ বয়স আৰু উপযুক্ত ক্ষেত্ৰ`;
    let page8Title = `❁ প্ৰেম, বিবাহ, জীৱনসংগী আৰু দাম্পত্য ভৱিষ্যৎ ❁`;
    let page8Sub1 = `১. প্ৰেম বিবাহ নে সামাজিক বিবাহ আৰু সম্ভাব্য বিবাহৰ সময়`;
    let page8Body1 = loveMarriageHtml;
    let page8Sub2 = `২. হ’বলগা জীৱনসংগীৰ স্বভাৱ আৰু পাৰস্পৰিক বুজাবুজি`;
    let page8Body2 = spouseNatureHtml;
    let page8Sub3 = `৩. বিবাহোত্তৰ ভাগ্যোদয় আৰু পাৰিবাৰিক সুখ-সমৃদ্ধি`;
    let page8Body3 = postMarriageHtml;
    let finalSummaryTableHtml = summaryTableHtml;
    let finalGeneralSummaryHtml = generalSummaryHtml;
    let finalCareerDetailHtml = careerDetailHtml;
    let finalGemLuckyTitle = `💎 ১. হস্ত-তত্ত্ব আৰু গ্ৰহ পৰ্বত অনুসৰি শুভ ৰত্ন, ৰং আৰু বাৰ`;
    let finalGemLuckyHtml = gemLuckyHtml;

    if (isChild) {
        const studyStreamShort = (hs === 'air' || mt.mercury === 'high')
            ? 'বিজ্ঞান, তথ্য-প্ৰযুক্তি (IT), গণিত বা বাণিজ্য'
            : (hs === 'fire' || mt.jupiter === 'high' || mt.sun === 'high')
            ? 'প্ৰশাসনিক সেৱা (Civil Services), নেতৃত্ব, বিজ্ঞান বা আইন'
            : (hs === 'water' || mt.moon === 'high' || mt.venus === 'high')
            ? 'চিকিৎসা বিজ্ঞান, কলা-সাহিত্য, ডিজাইন বা মনোবিজ্ঞান'
            : 'অভিযান্ত্ৰিক (Engineering), বাণিজ্য, কৃষি বিজ্ঞান বা ব্যৱস্থাপনা';

        const memoryIqShort = (hd.length === 'long' && hd.depth === 'deep')
            ? 'অতি তীক্ষ্ণ স্মৃতিশক্তি আৰু গভীৰ বিশ্লেষণ ক্ষমতা'
            : (hd.slope === 'slightly_sloping' || hd.slope === 'steeply_sloping')
            ? 'সৃজনশীল বুদ্ধি আৰু কল্পনাশক্তিৰে সোনকালে শিকাৰ ক্ষমতা'
            : 'ব্যৱহাৰিক বুদ্ধি আৰু হাতে-কামে শিকাৰ সহজাত দক্ষতা';

        finalSummaryTableHtml = `
        <table class="vedic-table" style="margin-top: 8px;">
            <thead>
                <tr><th colspan="2">🌟 ${name}ৰ শৈক্ষিক আৰু সমুদ্ৰিক সাৰাংশ ফলাফল (Child / Student Summary) 🌟</th></tr>
            </thead>
            <tbody>
                <tr><td style="width:38%;"><strong>হস্তৰ পঞ্চমহাভূত তত্ত্ব</strong></td><td><strong>${elemLabelAs}</strong></td></tr>
                <tr><td><strong>গ্ৰহ-পৰ্বত আৰু মুখ্য শক্তি</strong></td><td>${dominantSummaryLabel}</td></tr>
                <tr><td><strong>স্মৃতিশক্তি আৰু বৌদ্ধিক ধৰণ</strong></td><td><strong>${memoryIqShort}</strong></td></tr>
                <tr><td><strong>ভৱিষ্যতে উপযুক্ত শিক্ষাৰ ধাৰা</strong></td><td><strong>${studyStreamShort}</strong></td></tr>
                <tr><td><strong>ভৱিষ্যৎ কৰ্ম-সম্ভাৱনা (ডাঙৰ হ'লে)</strong></td><td><strong>${jobVsBizShort}</strong></td></tr>
                <tr><td><strong>শুভ ৰং, শুভ সংখ্যা আৰু শুভ বাৰ</strong></td><td><strong>ৰং:</strong> ${domMount.color} &nbsp;|&nbsp; <strong>সংখ্যা:</strong> ${domMount.num} &nbsp;|&nbsp; <strong>বাৰ:</strong> ${domMount.day}</td></tr>
            </tbody>
        </table>`;

        finalGeneralSummaryHtml = compactBullets([
            `<strong>শিশুৰ হস্তৰেখাৰ বিশেষ সমুদ্ৰিক নীতি:</strong> সমুদ্ৰিক শাস্ত্ৰ অনুসৰি ১৬ বছৰ বয়সৰ তলৰ শিশু আৰু কিশোৰ-কিশোৰীৰ হাতৰ ৰেখা মানসিক বিকাশৰ লগে লগে ক্ৰমান্বয়ে অধিক সুস্পষ্ট হয়। সেয়েহে এই প্ৰতিবেদনখনত শিশুটিৰ জন্মগত মেধা, স্মৃতিশক্তি, স্বাস্থ্য, ক্ৰীড়া/কলা প্ৰতিভা আৰু ভৱিষ্যৎ শিক্ষাৰ দিশসমূহক বিশেষভাৱে বিশ্লেষণ কৰা হৈছে।`,
            ...generalPts.slice(1)
        ]);

        page5Section7Heading = `৭. মেধা, স্মৃতিশক্তি আৰু একাগ্ৰতাৰ বিকাশ (Memory & Concentration)`;
        page5Section7Html = compactBullets([
            `<strong>স্মৃতিশক্তি আৰু গ্ৰহণ ক্ষমতা:</strong> মস্তিষ্ক ৰেখাৰ গঠন অনুসৰি শিশুটিৰ <strong>${memoryIqShort}</strong> দেখা যায়। কোনো বিষয় মুখস্থ কৰাতকৈ উদাহৰণ আৰু চিত্ৰৰ সহায়ত বুজাই দিলে শিশুটিয়ে বহু দিনলৈ মনত ৰাখিব পাৰে।`,
            `<strong>একাগ্ৰতা বৃদ্ধিৰ উপায়:</strong> ${hd.depth === 'faint' || mt.moon === 'high' ? 'মন সোনকালে চঞ্চল হ’ব পাৰে বাবে মোবাইল/টিভিৰ ব্যৱহাৰ সীমিত ৰাখি পুৱা পঢ়াৰ অভ্যাস গঢ়ি তোলা উচিত।' : 'একাগ্ৰতা স্বাভাৱিকভাৱে ভাল; নিৰ্দিষ্ট সময়সূচী (Routine) অনুসৰি পঢ়া-শুনা কৰিলে পৰীক্ষাত অতি উচ্চ ফলাফল লাভ কৰিব।'}`
        ]);

        page6Section3Heading = `৩. বয়স অনুসৰি শৈক্ষিক আৰু ভৱিষ্যৎ বিকাশৰ ৫-পৰ্যায়ৰ ৰোডমেপ`;
        page6Section3Html = compactBullets([
            `<strong>১ম পৰ্যায় (৫ – ১২ বছৰ — বুনিয়াদী শিক্ষা আৰু কৌতূহল):</strong> শাৰীৰিক বৃদ্ধি, ভাষা শিকা, চিত্ৰাংকন, সংগীত বা খেল-ধেমালিৰ জৰিয়তে মানসিক বিকাশ হোৱাৰ সময়।`,
            `<strong>২য় পৰ্যায় (১৩ – ১৬ বছৰ — মাধ্যমিক শিক্ষা আৰু একাগ্ৰতা):</strong> এই সময়ত মস্তিষ্ক ৰেখা অধিক সক্ৰিয় হয়; গণিত, বিজ্ঞান আৰু ভাষা চৰ্চাত বিশেষ মনোযোগ দিলে ভৱিষ্যতৰ শক্তিশালী ভেটি গঢ় লৈ উঠিব।`,
            `<strong>৩য় পৰ্যায় (১৭ – ২১ বছৰ — উচ্চতৰ শিক্ষা আৰু সঠিক কেৰিয়াৰ বাছনি):</strong> সমুদ্ৰিক শাস্ত্ৰ অনুসৰি এই বয়সত শিশুটিৰ মূল লক্ষ্য স্পষ্ট হ'ব আৰু উচ্চ শিক্ষাত বিশেষ কৃতিত্ব দেখুৱাব পাৰিব।`,
            `<strong>৪ৰ্থ পৰ্যায় (২২ – ২৬ বছৰ — প্ৰতিযোগিতামূলক পৰীক্ষা আৰু কৰ্মত প্ৰৱেশ):</strong> উচ্চ শিক্ষা সমাপ্ত কৰি প্ৰতিযোগিতামূলক পৰীক্ষা, বৃত্তিমূলক প্রশিক্ষণ বা প্ৰথম কর্মজীবনত সফলতাৰে পদাৰ্পণ কৰাৰ যোগ।`,
            `<strong>৫ম পৰ্যায় (২৭+ বছৰ — পূৰ্ণ প্রতিষ্ঠা আৰু সামাজিক সন্মান):</strong> নিজৰ দক্ষতা আৰু পিতৃ-মাতৃৰ আশীৰ্বাদত এখন সুদৃঢ় কেৰিয়াৰ আৰু সন্মানজনক জীৱন গঢ়ি তুলিব।`
        ]);

        page7Title = `❁ ভৱিষ্যৎ শিক্ষাৰ ধাৰা, কেৰিয়াৰ সম্ভাৱনা আৰু স্বাস্থ্য বিচাৰ ❁`;
        page7Sub1 = `১. ভৱিষ্যতে কোন লাইনত পঢ়ালে ভাল হ'ব আৰু ডাঙৰ হ'লে চাকৰি নে ব্যৱসায় হ'ব`;
        finalCareerDetailHtml = bullets([
            `<strong>উপযুক্ত শিক্ষাৰ ধাৰা (Recommended Study Stream):</strong> হাতৰ পঞ্চমহাভূত তত্ত্ব (${elemLabelAs}) আৰু মস্তিষ্ক ৰেখাৰ দিশ অনুসৰি শিশুটিক ভৱিষ্যতে <strong>${studyStreamShort}</strong> শিতানত উচ্চ শিক্ষা দিয়াটো সৰ্বাধিক ফলপ্ৰসূ হ'ব।`,
            jobVsBizText.replace(/আপোনাৰ/g, 'শিশুটিৰ').replace(/হ'ব।/g, 'হ\'ব (ডাঙৰ হ\'লে)।'),
            `<strong>ভৱিষ্যৎ উন্নতিৰ বয়স:</strong> সমুদ্ৰিক শাস্ত্ৰ অনুসৰি <strong>২২–২৭ বছৰ বয়সৰ ভিতৰত</strong> উচ্চ শিক্ষা ও কেৰিয়াৰৰ ভেটি স্থাপন হ'ব আৰু <strong>${goldenAgeShort}</strong>ত পূৰ্ণ সাফল্য লাভ কৰিব।`
        ]);

        page8Title = `❁ সৃজনশীল প্ৰতিভা, ক্ৰীড়া আৰু পিতৃ-মাতৃৰ বাবে বিশেষ নিৰ্দেশনা ❁`;
        page8Sub1 = `১. ক্ৰীড়া, কলা-সংস্কৃতি আৰু সহ-পাঠ্যক্ৰমিক প্ৰতিভা (Sports & Creative Talent)`;
        page8Body1 = bullets([
            `<strong>সৃজনশীল আৰু বাহ্যিক প্ৰতিভা:</strong> ${ir === 'ring_longer' || mt.venus === 'high' || mt.sun === 'high' ? 'অনামিকা আঙুলি আৰু শুক্ৰ/সূৰ্য পৰ্বতৰ স্থিতিয়ে সংগীত, অংকন, আবৃত্তি, অভিনয় বা সৃজনশীল ক্ষেত্ৰত বিশেষ সুপ্ত প্ৰতিভা সূচায়।' : 'শিশুটিৰ হাতত যুক্তিমূলক খেল (যেনে দবা, কুইজ, বিজ্ঞান প্ৰদৰ্শনী) আৰু দলীয় খেল-ধেমালিত ভাল কৰাৰ লক্ষণ স্পষ্ট।'}`,
            `<strong>নেতৃত্ব আৰু আদান-প্ৰদান:</strong> ${ir === 'index_longer' || lfng === 'high' ? 'তৰ্জনী আৰু কনিষ্ঠা আঙুলিৰ গঠনে দেখুৱায় যে শিশুটিয়ে বিদ্যালয় বা সমনীয়াৰ মাজত নেতৃত্ব দিব পাৰে আৰু স্পষ্টকৈ নিজৰ কথা উপস্থাপন কৰিব পাৰে।' : 'শিশুটিক বিদ্যালয়ৰ বিভিন্ন প্ৰতিযোগিতা আৰু সমূহীয়া কাৰ্যসূচীত অংশগ্ৰহণ কৰিবলৈ উৎসাহিত কৰিলে আত্মবিশ্বাস দ্ৰুতগতিত বৃদ্ধি পাব।'}`
        ]);

        page8Sub2 = `২. পিতৃ-মাতৃ আৰু অভিভাৱকৰ বাবে সমুদ্ৰিক পৰামৰ্শ (Parenting Guidance)`;
        page8Body2 = bullets([
            `<strong>মনস্তাত্ত্বিক যত্ন:</strong> ${hd.start === 'joined_with_life' || ht.curve === 'curved' ? 'শিশুটি সংবেদনশীল আৰু পৰিয়ালৰ মৰম বিচৰা স্বভাৱৰ — কঠোৰ গালি-শপনি বা আনৰ লগত তুলনা নকৰি মৰমেৰে বুজালে দুগুণ উৎসাহেৰে পঢ়া-শুনা কৰিব।' : 'শিশুটি স্বাধীনচেতা আৰু কৌতূহলী স্বভাৱৰ — জোৰ জবৰদস্তি নকৰি যুক্তিৰে বুজাই দায়িত্ব দিলে সহজেই মানি চলিব।'}`,
            `<strong>শৃংখলা আৰু অভ্যাস:</strong> সৰুৰে পৰা পুৱা সোনকালে উঠা, শাৰীৰিক ব্যায়াম কৰা আৰু পঢ়াৰ সময়ত মোবাইল ফোন আঁতৰত ৰখাৰ অভ্যাস গঢ়ি তুলিব।`
        ]);

        page8Sub3 = `৩. পৰীক্ষাত সফলতা আৰু একাগ্ৰতা বৃদ্ধিৰ বাস্তু ও বৈদিক নিয়ম`;
        page8Body3 = bullets([
            `<strong>পঢ়া টেবুলৰ শুভ দিশ:</strong> সমুদ্ৰিক আৰু বাস্তু শাস্ত্ৰ অনুসৰি শিশুটিয়ে পঢ়া-শুনা কৰোঁতে সদায় <strong>পূব দিশ (East) বা উত্তৰ দিশ (North)</strong>লৈ মুখ কৰি বহি পঢ়িব লাগে; ইয়াৰ ফলত সূৰ্য আৰু বুধৰ ইতিবাচক শক্তি লাভ হয় আৰু স্মৃতিশক্তি বৃদ্ধি পায়।`,
            `<strong>পঢ়া কোঠাৰ পৰিৱেশ:</strong> পঢ়া টেবুলখন সদায় পৰিষ্কাৰ ৰাখিব আৰু কোঠাত পাতল হালধীয়া, বগা বা পাতল সেউজীয়া ৰঙৰ ব্যৱহাৰ কৰিলে মন শান্ত আৰু একাগ্ৰ থাকে।`
        ]);

        finalGemLuckyTitle = `📚 ১. মেধা বিকাশৰ বাবে শুভ ৰং, বাৰ আৰু শৈক্ষিক নিদান`;
        finalGemLuckyHtml = bullets([
            `<strong>ৰত্নৰ সলনি সাত্ত্বিক নিদান:</strong> ১৬ বছৰৰ তলৰ শিশুৰ ক্ষেত্ৰত গধুৰ গ্ৰহ-ৰত্ন ধাৰণ কৰাৰ প্ৰয়োজন নাই; প্ৰতিদিনে বিদ্যাৰ দেৱী <strong>মা সৰস্বতী আৰু সিদ্ধিদাতা গণেশৰ</strong> স্মৰণ কৰাটোৱেই সৰ্বশ্ৰেষ্ঠ সৌভাগ্যদায়ক।`,
            `<strong>শুভ ৰং, শুভ সংখ্যা আৰু শুভ বাৰ:</strong> পৰীক্ষা বা বিশেষ প্ৰতিযোগিতাত অংশ লওঁতে <strong>${domMount.color}</strong> ৰং ব্যৱহাৰ কৰা শুভ। শিশুটিৰ বাবে <strong>${domMount.day}</strong> আৰু শুভ সংখ্যা <strong>${domMount.num}</strong> বিশেষ ফলপ্ৰসূ।`,
            `<strong>স্মৃতিশক্তি বৃদ্ধিৰ মন্ত্ৰ:</strong> পঢ়া আৰম্ভ কৰাৰ আগতে প্রতিদিনে ৩ বাৰ <em>"ওঁ ঐং সৰস্বত্যৈ নমঃ"</em> বা <em>"ওঁ গং গণপতয়ে নমঃ"</em> উচ্চাৰণ কৰিবলৈ শিকাব।`
        ]);
    }

    const clarityNote = A.quality.clarity === 'fair'
        ? `<div class="info-card" style="border-left-color:#b45309;"><div class="card-content">ℹ️ ফটোৰ স্পষ্টতা মধ্যম হোৱাৰ বাবে কিছুমান সূক্ষ্ম বৈশিষ্ট্য চিনাক্ত কৰিব পৰা নগ'ল; সেইবোৰৰ বিষয়ে মন্তব্য কৰা হোৱা নাই।</div></div>`
        : '';
    const photoHtml = photo
        ? `<div style="text-align: center; margin: 8px 0;"><img src="${photo}" alt="Customer Palm Photo" style="max-width: 185px; max-height: 205px; border-radius: 10px; border: 3.5px solid #8b0000; box-shadow: 0 6px 16px rgba(0,0,0,0.22);"><div style="font-size: 12.5px; color: #5c3a21; margin-top: 5px; font-weight: bold;">[ ${name}ৰ আপলোড কৰা হস্ততলৰ চিত্ৰ (${handName}) • AI চিত্ৰ বিশ্লেষণ সম্পূৰ্ণ ]</div></div>`
        : '';

    return applyWhiteLabelBranding(`
    <!DOCTYPE html>
    <html lang="as">
    <head>
        <meta charset="UTF-8">
        <title>${name} - হস্তৰেখা বিশদ বিচাৰ</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Assamese:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
            body { font-family: 'Noto Sans Assamese', Georgia, serif; line-height: 1.72; color: #3e2723; background: #e8dcc4; margin: 0; padding: 20px; }
            .page { max-width: 850px; margin: 0 auto 30px; background: #fdf5e6; padding: 40px 42px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); border: 8px double #8b0000; position: relative; box-sizing: border-box; }
            .page::before { content: ''; position: absolute; top: 10px; left: 10px; right: 10px; bottom: 10px; border: 2px solid #8b0000; pointer-events: none; }
            .cover { text-align: center; display: flex; flex-direction: column; justify-content: center; min-height: 80vh; }
            .om-symbol { font-size: 80px; color: #8b0000; margin-bottom: 20px; }
            .cover-brand { font-size: 45px; font-weight: 700; color: #5c3a21; margin-bottom: 10px; border-bottom: 2px solid #8b0000; display: inline-block; padding-bottom: 10px;}
            .cover-subtitle { font-size: 24px; color: #8b0000; margin-bottom: 40px; font-weight: 600; }
            .cover-details { margin-top: 40px; text-align: left; background: rgba(219, 190, 146, 0.2); padding: 30px; border: 1px solid #c9a961; border-radius: 4px; }
            .detail-row { font-size: 18px; margin-bottom: 12px; border-bottom: 1px dashed #c9a961; padding-bottom: 5px; }
            .detail-label { font-weight: 600; color: #8b0000; display: inline-block; width: 170px; }
            .section-title { font-size: 23px; font-weight: 700; color: #8b0000; text-align: center; margin-bottom: 18px; border-bottom: 2px solid #8b0000; padding-bottom: 8px; }
            .sub-heading { font-size: 17.5px; color: #5c3a21; margin-top: 16px; margin-bottom: 8px; border-left: 4px solid #8b0000; padding-left: 10px; font-weight: bold; page-break-after: avoid; break-after: avoid; }
            .shloka { text-align: center; font-size: 16.5px; color: #8b0000; font-style: italic; margin: 12px 0 18px; padding: 10px; background: rgba(139,0,0,0.05); border-radius: 5px; }
            .text-section { font-size: 15px; margin-bottom: 14px; text-align: justify; }
            .info-card { background: rgba(219, 190, 146, 0.15); border: 1px solid #d4b483; border-left: 5px solid #8b0000; padding: 14px 16px; margin: 10px 0; border-radius: 3px; }
            .remedy-card { border-left-color: #5c3a21; background: rgba(92, 58, 33, 0.05); }
            .card-title { font-weight: 700; color: #8b0000; margin-bottom: 6px; font-size: 16.5px; }
            .card-content { font-size: 14.8px; color: #3e2723; text-align: justify; line-height: 1.62; }
            .vedic-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14.2px; background: rgba(255, 251, 235, 0.7); border: 1.5px solid #8b0000; }
            .vedic-table th { background: #8b0000; color: #fde047; padding: 8px 12px; font-size: 15px; text-align: center; border: 1px solid #8b0000; }
            .vedic-table td { padding: 7px 12px; border: 1px solid #c9a961; color: #3e2723; vertical-align: top; }
            .disclaimer { background: rgba(139, 0, 0, 0.05); padding: 12px 14px; margin-top: 18px; font-size: 13px; border: 1px solid #8b0000; text-align: justify; }
            .footer-seal { text-align: center; margin-top: 18px; color: #8b0000; font-size: 16px; font-weight: bold; border-top: 2px dashed #8b0000; padding-top: 12px; }
            .print-btn-wrapper { text-align: center; margin-top: 15px; padding-bottom: 30px; }
            .print-btn { background: #8b0000; color: #fdf5e6; border: 2px solid #5c3a21; padding: 12px 30px; font-size: 17px; cursor: pointer; font-weight: bold; border-radius: 6px; }
            ul { margin: 6px 0 6px 18px; }
            li { margin-bottom: 5px; }
            
            .page.royal-cover-page {
                padding: 0 !important;
                border: none !important;
                max-width: 820px !important;
                width: 100% !important;
                aspect-ratio: 2 / 3 !important;
                position: relative !important;
                overflow: hidden !important;
                background: #fdf5e6 !important;
                box-shadow: 0 15px 40px rgba(0,0,0,0.35) !important;
                margin: 0 auto 30px !important;
                display: block !important;
                min-height: unset !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            .page.royal-cover-page::before {
                display: none !important;
            }
            .royal-cover-bg-img {
                width: 100% !important;
                height: 100% !important;
                object-fit: cover !important;
                display: block !important;
                position: absolute !important;
                top: 0 !important;
                left: 0 !important;
                z-index: 1 !important;
                pointer-events: none !important;
            }
            .royal-plaque-overlay {
                position: absolute !important;
                top: 41.6% !important;
                left: 21.5% !important;
                width: 57% !important;
                height: 6.4% !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                text-align: center !important;
                z-index: 2 !important;
            }
            .royal-plaque-title {
                font-family: 'Noto Sans Assamese', Georgia, serif !important;
                font-size: clamp(20px, 3.5vw, 31px) !important;
                font-weight: 700 !important;
                color: #fde047 !important;
                background: linear-gradient(180deg, #fffbeb 0%, #fde047 55%, #f59e0b 100%);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.85));
                letter-spacing: 0.5px !important;
                line-height: 1.2 !important;
                white-space: nowrap !important;
            }
            .royal-sub-overlay {
                position: absolute !important;
                top: 49.0% !important;
                left: 28% !important;
                width: 44% !important;
                height: 3.0% !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                text-align: center !important;
                z-index: 2 !important;
            }
            .royal-sub-text {
                font-family: Georgia, 'Times New Roman', serif !important;
                font-size: clamp(11px, 1.8vw, 16px) !important;
                font-weight: 700 !important;
                color: #0f172a !important;
                letter-spacing: 2.5px !important;
                text-transform: uppercase !important;
                white-space: nowrap !important;
            }
            .royal-details-overlay {
                position: absolute !important;
                top: 53.7% !important;
                left: 33.4% !important;
                width: 57.5% !important;
                height: 14.5% !important;
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-evenly !important;
                z-index: 2 !important;
                padding: 4px 8px !important;
                box-sizing: border-box !important;
            }
            .royal-detail-item {
                display: flex !important;
                align-items: center !important;
                gap: 10px !important;
                color: #0f172a !important;
                font-size: clamp(12px, 1.95vw, 17px) !important;
                font-weight: 700 !important;
                line-height: 1.25 !important;
            }
            .royal-detail-icon {
                width: clamp(18px, 2.4vw, 23px) !important;
                height: clamp(18px, 2.4vw, 23px) !important;
                flex-shrink: 0 !important;
                display: inline-flex !important;
                align-items: center !important;
                justify-content: center !important;
            }
            .royal-detail-label {
                width: clamp(78px, 11vw, 102px) !important;
                flex-shrink: 0 !important;
                text-align: left !important;
                color: #1e293b !important;
            }
            .royal-detail-colon {
                width: 12px !important;
                flex-shrink: 0 !important;
                text-align: center !important;
                color: #1e293b !important;
            }
            .royal-detail-val {
                flex: 1 !important;
                text-align: left !important;
                color: #0f172a !important;
                white-space: nowrap !important;
                overflow: hidden !important;
                text-overflow: ellipsis !important;
            }
            @media print {
                @page { size: A4 portrait; margin: 7mm; }
                html, body {
                    background: #fdf5e6 !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    -webkit-print-color-adjust: exact !important;
                    print-color-adjust: exact !important;
                }
                header, main, #statusCard, #support-widget-btn, #support-chat-window, .no-print, .print-btn-wrapper, .report-nav-bar {
                    display: none !important;
                    visibility: hidden !important;
                }
                .page {
                    box-shadow: none !important;
                    margin: 0 auto !important;
                    border: 3px double #8b0000 !important;
                    width: 100% !important;
                    max-width: 100% !important;
                    padding: 18px 24px !important;
                    box-sizing: border-box !important;
                    page-break-after: always !important;
                    break-after: page !important;
                }
                .page.royal-cover-page {
                    width: 100% !important;
                    max-width: 100% !important;
                    height: 275mm !important;
                    max-height: 275mm !important;
                    aspect-ratio: 2 / 3 !important;
                    margin: 0 auto !important;
                    padding: 0 !important;
                    border: none !important;
                    box-shadow: none !important;
                    page-break-after: always !important;
                    break-after: page !important;
                    page-break-inside: avoid !important;
                    break-inside: avoid !important;
                }
                .royal-plaque-title {
                    color: #fde047 !important;
                    -webkit-text-fill-color: #fde047 !important;
                    background: none !important;
                    text-shadow: 0 2px 4px rgba(0,0,0,0.9) !important;
                }
                .page-break {
                    page-break-after: always !important;
                    break-after: page !important;
                }
                .section-title {
                    font-size: 21px !important;
                    margin-bottom: 12px !important;
                    padding-bottom: 6px !important;
                    page-break-after: avoid !important;
                    break-after: avoid !important;
                }
                .sub-heading {
                    font-size: 16.5px !important;
                    margin-top: 11px !important;
                    margin-bottom: 6px !important;
                    page-break-after: avoid !important;
                    break-after: avoid !important;
                }
                .info-card, .vedic-table, .remedy-card, .disclaimer, .footer-seal {
                    page-break-inside: avoid !important;
                    break-inside: avoid !important;
                    margin: 6px 0 !important;
                    padding: 9px 13px !important;
                }
                .card-content {
                    font-size: 14px !important;
                    line-height: 1.54 !important;
                }
                .vedic-table th, .vedic-table td {
                    padding: 5.5px 10px !important;
                    font-size: 13.5px !important;
                }
            }
        </style>
    </head>
    <body>
        <div class="print-btn-wrapper no-print">
            <button class="print-btn" onclick="window.print()">📥 হস্তৰেখা ৰিপোৰ্ট প্ৰিন্ট বা PDF ছেভ কৰক</button>
        </div>

        <!-- PAGE 1: COVER -->
        <div class="page page-break cover royal-cover-page">
            <img src="${coverBgDataUri}" alt="জ্যোতিষ অসম কভাৰ" class="royal-cover-bg-img">
            <div class="royal-plaque-overlay">
                <div class="royal-plaque-title">হস্তৰেখা বিশদ প্ৰতিবেদন</div>
            </div>
            <div class="royal-sub-overlay">
                <div class="royal-sub-text">PALMISTRY REPORT</div>
            </div>
            <div class="royal-details-overlay">
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z"/></svg></span>
                    <span class="royal-detail-label">গ্ৰাহকৰ নাম</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${name}</span>
                </div>
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M21 7c0-1.1-.9-2-2-2-.3 0-.7.1-.9.3V4c0-1.1-.9-2-2-2s-2 .9-2 2v-.5C14 2.4 13.1 1.5 12 1.5s-2 .9-2 2V5c-.3-.2-.6-.3-1-.3-1.1 0-2 .9-2 2v6.8l-2.6-2.6c-.6-.6-1.5-.8-2.3-.4-.9.5-1.3 1.6-.7 2.5l4.8 6.8c1.1 1.4 2.8 2.2 4.6 2.2h4.2c3.3 0 6-2.7 6-6V7z"/></svg></span>
                    <span class="royal-detail-label">প্ৰধান হাত</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${handName}</span>
                </div>
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zM7 12h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm-8 4h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z"/></svg></span>
                    <span class="royal-detail-label">লিংগ</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${genderName}</span>
                </div>
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5c-1.4 0-2.5-1.1-2.5-2.5s1.1-2.5 2.5-2.5 2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5z"/></svg></span>
                    <span class="royal-detail-label">বিশ্লেষণ বিধি</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">AI চিত্ৰ বিশ্লেষণ + সমুদ্ৰিক শাস্ত্ৰ</span>
                </div>
            </div>
        </div>

        <!-- PAGE 2: HAND SHAPE & FINGERS -->
        <div class="page page-break">
            <h2 class="section-title">❁ হস্তাকাৰ, পঞ্চ মহাভূত আৰু আঙুলিৰ বিচাৰ ❁</h2>
            <div class="shloka">"কৰাগ্ৰে বসতে লক্ষ্মীঃ কৰমধ্যে সৰস্বতী।<br>কৰমূলে তু গোবিন্দঃ প্ৰভাতে কৰদৰ্শনম্॥"</div>
            <div class="text-section">এই বিশ্লেষণ <strong>${name}</strong>ৰ <strong>${handName}</strong>ৰ আপলোড কৰা ফটোত AI-য়ে যি বৈশিষ্ট্য স্পষ্টকৈ দেখা পাইছে কেৱল তাৰ ওপৰত ভিত্তি কৰি কৰা হৈছে। সমুদ্ৰিক শাস্ত্ৰৰ নিয়মেৰে সেইবোৰৰ ব্যাখ্যা তলত দিয়া হ'ল; ফটোত স্পষ্ট নোহোৱা বিষয়ত কোনো মন্তব্য কৰা হোৱা নাই।</div>
            ${clarityNote}
            <div class="sub-heading">১. হস্তাকাৰ আৰু পঞ্চ মহাভূত তত্ত্ব</div>
            <div class="info-card">${shapeHtml}</div>
            <div class="sub-heading">২. বুঢ়া আঙুলি আৰু অন্যান্য আঙুলিৰ বিচাৰ</div>
            <div class="info-card"><div class="card-content">${fingersHtml}</div></div>
        </div>

        <!-- PAGE 3: PALM PHOTO, QUICK SUMMARY TABLE & PERSONALITY -->
        <div class="page page-break">
            <h2 class="section-title">❁ হস্ততলৰ চিত্ৰ, মূল সাৰাংশ আৰু ব্যক্তিত্ব বিচাৰ ❁</h2>
            ${photoHtml}
            ${finalSummaryTableHtml}
            <div class="sub-heading">১. সামগ্ৰিক জীৱন আৰু ব্যক্তিত্ব বিশ্লেষণ (General Report)</div>
            <div class="info-card"><div class="card-content">${finalGeneralSummaryHtml}</div></div>
        </div>

        <!-- PAGE 4: LIFE, HEAD, HEART -->
        <div class="page page-break">
            <h2 class="section-title">❁ ${name}ৰ প্ৰধান ৰেখাসমূহৰ বিশ্লেষণ ❁</h2>
            <div class="sub-heading">১. জীৱন ৰেখা (Life Line)</div>
            <div class="info-card"><div class="card-content">${lifeHtml}</div></div>
            <div class="sub-heading">২. মস্তিষ্ক ৰেখা (Head Line)</div>
            <div class="info-card"><div class="card-content">${headHtml}</div></div>
            <div class="sub-heading">৩. হৃদয় ৰেখা (Heart Line)</div>
            <div class="info-card"><div class="card-content">${heartHtml}</div></div>
        </div>

        <!-- PAGE 5: FATE, SUN, MARKS, WEALTH & PROPERTY -->
        <div class="page page-break">
            <h2 class="section-title">${isChild ? '❁ ভাগ্য ৰেখা, সূৰ্য ৰেখা, বিশেষ চিহ্ন আৰু মেধা-স্মৃতিশক্তি বিচাৰ ❁' : '❁ ভাগ্য ৰেখা, সূৰ্য ৰেখা, বিশেষ চিহ্ন আৰু ধন-সম্পত্তি বিচাৰ ❁'}</h2>
            <div class="sub-heading">৪. ভাগ্য ৰেখা (Fate Line)</div>
            <div class="info-card"><div class="card-content">${fateHtml}</div></div>
            <div class="sub-heading">৫. সূৰ্য ৰেখা (Sun Line)</div>
            <div class="info-card"><div class="card-content">${sunHtml}</div></div>
            <div class="sub-heading">৬. হস্ততলৰ বিশেষ চিহ্ন</div>
            <div class="info-card"><div class="card-content">${marksHtml}</div></div>
            <div class="sub-heading">${page5Section7Heading}</div>
            <div class="info-card"><div class="card-content">${page5Section7Html}</div></div>
        </div>

        <!-- PAGE 6: MOUNTS & LIFE ROADMAP -->
        <div class="page page-break">
            <h2 class="section-title">❁ গ্ৰহ পৰ্বতৰ বিচাৰ আৰু জীৱনৰ ৫-পৰ্যায়ৰ ৰোডমেপ ❁</h2>
            <div class="sub-heading">১. তলুৱাৰ ৬টা গ্ৰহ পৰ্বতৰ স্থিতি</div>
            <div class="info-card"><div class="card-content">${mountsCompactHtml}</div></div>
            <div class="sub-heading">২. আপোনাৰ হাতৰ গ্ৰহ-পৰ্বতৰ সামগ্ৰিক প্ৰভাৱ</div>
            <div class="info-card"><div class="card-content">${mountsDominantHtml}</div></div>
            <div class="sub-heading">${page6Section3Heading}</div>
            <div class="info-card"><div class="card-content">${page6Section3Html}</div></div>
        </div>

        <!-- PAGE 7: CAREER (JOB VS BUSINESS & TIMING) & HEALTH -->
        <div class="page page-break">
            <h2 class="section-title">${page7Title}</h2>
            <div class="sub-heading">${page7Sub1}</div>
            <div class="info-card"><div class="card-content">${finalCareerDetailHtml}</div></div>
            <div class="sub-heading">২. স্বাস্থ্য, মানসিক শক্তি আৰু প্ৰাণশক্তি বিশ্লেষণ (Health Report)</div>
            <div class="info-card"><div class="card-content">${healthDetailHtml}</div></div>
        </div>

        <!-- PAGE 8: LOVE, MARRIAGE (LOVE VS ARRANGED & TIMING), SPOUSE & FAMILY -->
        <div class="page page-break">
            <h2 class="section-title">${page8Title}</h2>
            <div class="sub-heading">${page8Sub1}</div>
            <div class="info-card"><div class="card-content">${page8Body1}</div></div>
            <div class="sub-heading">${page8Sub2}</div>
            <div class="info-card"><div class="card-content">${page8Body2}</div></div>
            <div class="sub-heading">${page8Sub3}</div>
            <div class="info-card"><div class="card-content">${page8Body3}</div></div>
        </div>

        <!-- PAGE 9: REMEDIES, GEMSTONE & SEAL -->
        <div class="page">
            <h2 class="section-title">${isChild ? `❁ ${name}ৰ বাবে শৈক্ষিক নিদান, শুভ ৰং আৰু প্ৰাত্যহিক সাধনা ❁` : `❁ ${name}ৰ বাবে বৈদিক প্ৰতিকাৰ, শুভ ৰত্ন আৰু সাধনা ❁`}</h2>
            <div class="info-card remedy-card">
                <div class="card-title">${finalGemLuckyTitle}</div>
                <div class="card-content">${finalGemLuckyHtml}</div>
            </div>
            <div class="info-card remedy-card">
                <div class="card-title">🕉️ ২. প্ৰাত্যহিক সাধনা আৰু গ্ৰহ-পৰ্বত শক্তি বৃদ্ধিৰ উপায়</div>
                <div class="card-content"><ul>
                    <li><strong>প্ৰাতঃ কৰদৰ্শন:</strong> প্ৰতিদিনে পুৱা দুয়োখন হাতৰ তলুৱা মেলি <em>"কৰাগ্ৰে বসতে লক্ষ্মীঃ..."</em> মন্ত্ৰ পাঠ কৰি তলুৱা মুখত স্পৰ্শ কৰক।</li>
                    ${remedyItems}
                    ${isChild ? `<li><strong>বিদ্যা আৰু শৈক্ষিক উন্নতিৰ নিয়ম:</strong> প্ৰতি <strong>${domMount.day}</strong>ে ইষ্ট দেৱতা ও মা সৰস্বতীৰ নামত বন্তি জ্বলাওক আৰু পঢ়া-শুনাত মন স্থিৰ ৰাখি আগবাঢ়ক।</li>` : `<li><strong>কৰ্ম আৰু অৰ্থনৈতিক সমৃদ্ধিৰ নিয়ম:</strong> প্ৰতি <strong>${domMount.day}</strong>ে ইষ্ট দেৱতাৰ নামত বন্তি জ্বলাওক আৰু গুৰুত্বপূৰ্ণ কাম আৰম্ভ কৰোঁতে মন স্থিৰ ৰাখি আগবাঢ়ক।</li>`}
                </ul></div>
            </div>
            <div class="disclaimer">
                <strong>⚠️ অস্বীকাৰকৰণ (Disclaimer):</strong><br>
                এই ৰিপোৰ্টখন <strong>${name}</strong>ৰ (${handName}, ${genderName}) আপলোড কৰা ফটোত AI-য়ে দেখা পোৱা বৈশিষ্ট্যৰ ওপৰত ভিত্তি কৰি সমুদ্ৰিক শাস্ত্ৰৰ সাধাৰণ নিয়মেৰে প্ৰস্তুত কৰা হৈছে। ফটোৰ পোহৰ আৰু স্পষ্টতাই ফলাফলত প্ৰভাৱ পেলায়। ই কোনো নিশ্চিত ভৱিষ্যদ্বাণী নহয়, বৈজ্ঞানিক বা চিকিৎসকীয় পৰামৰ্শো নহয়; ইয়াক জীৱনৰ এক পথ প্ৰদৰ্শক হিচাপে লওক। জীৱনৰ সাফল্য আপোনাৰ কৰ্ম, নিষ্ঠা আৰু প্ৰচেষ্টাৰ ওপৰত নিৰ্ভৰশীল।
            </div>
            <div class="footer-seal">॥ ইতি জ্যোতিষ অসম ॥<br><strong>"আপোনাৰ হস্তৰেখা • আপোনাৰ কৰ্ম • আপোনাৰ সম্ভাৱনা"</strong></div>
        </div>
    </body>
    </html>
    `, order);
}

function generateGrandVedicReport(order, chart) {
    order = order || {};
    const name = order.name || 'গ্ৰাহক';
    const dob = order.birth_date || order.birthDate || order.dob || 'N/A';
    const tob = order.birth_time || order.birthTime || '10:30';
    const place = order.birth_place || order.birthPlace || 'অসম';

    // Strict service normalization: check explicit service name & price first so non-palmistry orders NEVER turn into palmistry
    let rawSvc = String(order.service || order.service_type || order.custom_service || '').toLowerCase().trim();
    const ordAmt = Number(order.amount || 0);
    const ordRupees = ordAmt >= 1000 ? Math.round(ordAmt / 100) : ordAmt;
    let service = 'birth';

    if (rawSvc === 'monthly' || rawSvc.includes('month') || rawSvc.includes('মাহেকীয়া') || ordRupees === 19) {
        service = 'monthly';
    } else if (rawSvc === 'yearly' || rawSvc.includes('year') || rawSvc.includes('বাৰ্ষিক') || ordRupees === 49) {
        service = 'yearly';
    } else if (rawSvc === 'love' || rawSvc.includes('love') || rawSvc.includes('প্ৰেম') || ordRupees === 99) {
        service = 'love';
    } else if (rawSvc === 'birth' || rawSvc.includes('birth') || rawSvc.includes('কুণ্ডলী') || ordRupees === 299) {
        service = 'birth';
    } else if (rawSvc === 'career' || rawSvc.includes('career') || rawSvc.includes('কেৰিয়াৰ')) {
        service = 'career';
    } else if (rawSvc === 'palmistry' || rawSvc.includes('palm') || rawSvc.includes('হস্তৰেখা')) {
        service = 'palmistry';
    } else if (ordRupees === 199) {
        service = 'career';
    }

    if (service === 'palmistry') {
        if (typeof generatePalmistryReportHtml === 'function') {
            return generatePalmistryReportHtml(order);
        }
    }

    // Always ensure accurate astronomical Vedic chart & true Vimshottari Dasha balance
    // Birth data check: never invent a chart for someone whose birth date is missing
    if (service !== 'palmistry' && !/^\s*(\d{4}[-\/]\d{1,2}[-\/]\d{1,2}|\d{1,2}[-\/]\d{1,2}[-\/]\d{4})\s*$/.test(String(dob))) {
        return '<!DOCTYPE html><html lang="as"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>জন্ম তথ্য পোৱা নগ\'ল</title></head><body style="font-family:sans-serif;background:#fdf5e6;color:#3e2723;padding:40px;text-align:center;"><h2 style="color:#8b0000;">জন্ম তাৰিখৰ তথ্য পোৱা নগ\'ল</h2><p>এই অৰ্ডাৰত জন্ম তাৰিখ সংৰক্ষিত হোৱা নাই, সেয়ে সঠিক কুণ্ডলী গণনা কৰা সম্ভৱ নহয়। অনুগ্ৰহ কৰি আমাৰ সহায় (Support)-ৰ সৈতে যোগাযোগ কৰক।</p></body></html>';
    }

    // Always rebuild the chart with the verified engine unless the supplied chart is already
    // this engine's chart for exactly this birth data and place (older/backend charts had a guessed Lagna)
    const _geoOpts = {
        lat: (order.birth_lat !== undefined && order.birth_lat !== null) ? order.birth_lat : order.birthLat,
        lon: (order.birth_lon !== undefined && order.birth_lon !== null) ? order.birth_lon : order.birthLon
    };
    const _loc = jaResolvePlace(place, _geoOpts);
    const _bl = chart && chart.birthLocation;
    const _chartOk = !!(chart && chart.isAccurateVedic && chart.currentTransits && chart.engineVersion === 14 && typeof chart.transitAt === 'function' && _bl && chart.input &&
        String(chart.input.dob) === String(dob) && String(chart.input.tob) === String(tob) &&
        Math.abs(_bl.lat - _loc.lat) < 1e-6 && Math.abs(_bl.lon - _loc.lon) < 1e-6);
    if (!_chartOk) {
        chart = calculateAccurateVedicChart(dob, tob, place, _geoOpts);
    }
    const placeNoteHtml = (chart.birthLocation && !chart.birthLocation.matched)
        ? `<div class="text-section" style="color:#8b0000;font-size:13px;margin:8px 0;">⚠️ টোকা: "${String(place).replace(/</g, '&lt;')}" স্থানটোৰ সঠিক অক্ষাংশ-দ্ৰাঘিমাংশ পোৱা নগ'ল, সেয়ে লগ্ন গণনাত গুৱাহাটীৰ অৱস্থান ধৰা হৈছে। জন্মস্থান নিকটৱৰ্তী জিলা/নগৰৰ নামেৰে জনালে আমাৰ সহায় (Support)-ৰ জৰিয়তে লগ্ন সংশোধন কৰি দিয়া হ'ব।</div>`
        : '';

    const serviceNameMap = {
        'birth': 'সম্পূৰ্ণ জন্ম কুণ্ডলী আৰু জীৱন দৰ্পণ (Complete Grand Birth Chart)',
        'love': 'প্ৰেম আৰু সম্পৰ্ক পৰামৰ্শ (Love & Relationship Reading)',
        'career': 'কেৰিয়াৰ আৰু ব্যৱসায় পূর্বাভাস (Career & Business Forecast)',
        'monthly': 'মাহেকীয়া ৰাশিফল (Monthly Horoscope)',
        'yearly': 'বাৰ্ষিক ৰাশিফল (Yearly Horoscope)',
        'palmistry': 'হস্তৰেখা বিশদ বিচাৰ (Palmistry Reading)'
    };
    const serviceTitle = serviceNameMap[service] || 'সম্পূৰ্ণ বৈদিক জন্ম-কুণ্ডলী';

    const toAsDigits = (num) => String(num).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
    const coverBgDataUri = "data:image/jpeg;base64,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";

    const formatDobAssamese = (dStr) => {
        if (!dStr || dStr === 'N/A') return 'প্ৰযোজ্য নহয়';
        const parts = String(dStr).split(/[-/]/);
        if (parts.length === 3) {
            const [p0, p1, p2] = parts;
            const dmy = (p0.length === 4) ? `${p2.padStart(2,'0')}/${p1.padStart(2,'0')}/${p0}` : `${p0.padStart(2,'0')}/${p1.padStart(2,'0')}/${p2}`;
            return toAsDigits(dmy);
        }
        return toAsDigits(dStr);
    };
    const formatTobAssamese = (tStr) => {
        if (!tStr || tStr === 'N/A' || String(tStr).includes('NaN')) return '১০:৩০ পূৰ্বাহ্ন';
        const parts = String(tStr).split(':');
        let hr = parseInt(parts[0], 10);
        let mn = (parts[1] || '00').replace(/[^0-9]/g, '').padStart(2, '0');
        if (isNaN(hr)) return '১০:৩০ পূৰ্বাহ্ন';
        const period = (hr >= 12) ? 'অপৰাহ্ন' : 'পূৰ্বাহ্ন';
        let hr12 = hr % 12;
        if (hr12 === 0) hr12 = 12;
        return `${toAsDigits(String(hr12).padStart(2, '0'))}:${toAsDigits(mn)} ${period}`;
    };
    const dobAsFormatted = formatDobAssamese(dob);
    const tobAsFormatted = formatTobAssamese(tob);

    const rashiAsMap = {
        "Aries": "মেষ", "Taurus": "বৃষ", "Gemini": "মিথুন", "Cancer": "কৰ্কট",
        "Leo": "সিংহ", "Virgo": "কন্যা", "Libra": "তুলা", "Scorpio": "বৃশ্চিক",
        "Sagittarius": "ধনু", "Capricorn": "মকৰ", "Aquarius": "কুম্ভ", "Pisces": "মীন"
    };

    const planetNames = { Sun: "সূৰ্য", Moon: "চন্দ্ৰ", Mars: "মংগল", Mercury: "বুধ", Jupiter: "বৃহস্পতি", Venus: "শুক্ৰ", Saturn: "শনি", Rahu: "ৰাহু", Ketu: "কেতু" };
    const pAbbr = { Sun: "সূ", Moon: "চ", Mars: "মং", Mercury: "বু", Jupiter: "বৃ", Venus: "শু", Saturn: "শ", Rahu: "ৰা", Ketu: "কে" };

    const ascRashi = chart.ascendant.rashi_no;
    const ascRashiName = rashiAsMap[chart.ascendant.rashi] || chart.ascendant.rashi;
    const moonRashi = chart.planets.Moon.rashi;
    const moonRashiName = rashiAsMap[moonRashi] || moonRashi;
    const moonNakshatra = chart.planets.Moon.nakshatra || "অজ্ঞাত";

    let currentDasha = "Moon";
    let today = new Date();
    chart.dashas.forEach(d => {
        let start = new Date(d.start_date);
        let end = new Date(d.end_date);
        if (today >= start && today <= end) currentDasha = d.lord;
    });
    const currentDashaAs = planetNames[currentDasha] || currentDasha;

    let hC = {1:[], 2:[], 3:[], 4:[], 5:[], 6:[], 7:[], 8:[], 9:[], 10:[], 11:[], 12:[]};
    let hFull = {1:[], 2:[], 3:[], 4:[], 5:[], 6:[], 7:[], 8:[], 9:[], 10:[], 11:[], 12:[]};
    for(const [pName, pData] of Object.entries(chart.planets)) {
        let hNum = (pData.rashi_no - ascRashi + 12) % 12 + 1;
        hC[hNum].push(pAbbr[pName] || pName);
        hFull[hNum].push(planetNames[pName] || pName);
    }

    const getPlanetHouse = (rashiNo) => rashiNo ? ((rashiNo - ascRashi + 12) % 12) + 1 : 1;

    let clientAge = 28;
    let bYear = 1996;
    let isMinor = false;
    if (dob && dob !== 'N/A') {
        const bDate = new Date(dob);
        if (!isNaN(bDate.getTime())) {
            const today = new Date();
            let ageDiff = today.getFullYear() - bDate.getFullYear();
            const mDiff = today.getMonth() - bDate.getMonth();
            if (mDiff < 0 || (mDiff === 0 && today.getDate() < bDate.getDate())) ageDiff--;
            clientAge = Math.max(0, ageDiff);
            if (clientAge < 18) isMinor = true;
            bYear = bDate.getFullYear();
        }
    }

    let planetsHtml = `<table class="vedic-table"><thead><tr><th>গ্ৰহ</th><th>ৰাশি</th><th>ঘৰ (House)</th><th>নক্ষত্ৰ</th><th>পদ</th></tr></thead><tbody>`;
    for(const key in chart.planets) {
        let pRashiNo = chart.planets[key].rashi_no || 1;
        let hNum = (pRashiNo - ascRashi + 12) % 12 + 1;
        let rEn = chart.planets[key].rashi || "Aries";
        let padaVal = chart.planets[key].pada || (((pRashiNo + key.length) % 4) + 1);
        planetsHtml += `<tr><td><strong>${planetNames[key] || key} (${key})</strong></td><td>${rashiAsMap[rEn] || rEn} (${rEn})</td><td>${toAsDigits(hNum)}</td><td>${chart.planets[key].nakshatra || "অশ্বিনী"}</td><td>${toAsDigits(padaVal)}</td></tr>`;
    }
    planetsHtml += `</tbody></table>`;

    let dashaHtml = `<table class="vedic-table"><thead><tr><th>মহা দশা</th><th>আৰম্ভণি (Start)</th><th>অন্ত (End)</th></tr></thead><tbody>`;
    chart.dashas.forEach(d => {
        dashaHtml += `<tr><td><strong>${planetNames[d.lord] || d.lord} (${d.lord})</strong></td><td>${d.start_date}</td><td>${d.end_date}</td></tr>`;
    });
    dashaHtml += `</tbody></table>`;

    let svgHtml = `
    <div class="kundali-wrapper">
        <svg viewBox="0 0 300 300" width="260" height="260" style="background: #fdf5e6; border: 3px solid #8b0000;">
            <rect x="0" y="0" width="300" height="300" fill="none" stroke="#8b0000" stroke-width="2"/>
            <line x1="0" y1="0" x2="300" y2="300" stroke="#8b0000" stroke-width="2"/>
            <line x1="0" y1="300" x2="300" y2="0" stroke="#8b0000" stroke-width="2"/>
            <line x1="150" y1="0" x2="300" y2="150" stroke="#8b0000" stroke-width="2"/>
            <line x1="300" y1="150" x2="150" y2="300" stroke="#8b0000" stroke-width="2"/>
            <line x1="150" y1="300" x2="0" y2="150" stroke="#8b0000" stroke-width="2"/>
            <line x1="0" y1="150" x2="150" y2="0" stroke="#8b0000" stroke-width="2"/>
            <text x="150" y="65" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[1].join(', ')}</text> <text x="150" y="100" text-anchor="middle" font-size="11" fill="#8b0000">${ascRashi}</text>
            <text x="75" y="45" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[2].join(', ')}</text> <text x="100" y="25" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi)%12+1}</text>
            <text x="45" y="75" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[3].join(', ')}</text> <text x="25" y="100" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+1)%12+1}</text>
            <text x="90" y="145" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[4].join(', ')}</text> <text x="130" y="155" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+2)%12+1}</text>
            <text x="45" y="235" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[5].join(', ')}</text> <text x="25" y="210" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+3)%12+1}</text>
            <text x="75" y="265" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[6].join(', ')}</text> <text x="100" y="285" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+4)%12+1}</text>
            <text x="150" y="230" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[7].join(', ')}</text> <text x="150" y="200" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+5)%12+1}</text>
            <text x="225" y="265" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[8].join(', ')}</text> <text x="200" y="285" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+6)%12+1}</text>
            <text x="255" y="235" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[9].join(', ')}</text> <text x="280" y="210" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+7)%12+1}</text>
            <text x="210" y="145" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[10].join(', ')}</text> <text x="170" y="155" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+8)%12+1}</text>
            <text x="255" y="75" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[11].join(', ')}</text> <text x="280" y="100" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+9)%12+1}</text>
            <text x="225" y="45" text-anchor="middle" font-size="14" font-weight="bold" fill="#3e2723">${hC[12].join(', ')}</text> <text x="200" y="25" text-anchor="middle" font-size="11" fill="#8b0000">${(ascRashi+10)%12+1}</text>
        </svg>
    </div>`;

    // =========================================================================
    // 🌟 100% PERSONALIZED, CHART-DRIVEN VEDIC BIRTH REPORT ENGINE
    // (Every planet, house, roadmap milestone, career, wealth, love, spouse,
    //  compatibility, health & 5-year forecast is dynamically computed from
    //  the customer's exact Lagna, Moon Sign, Nakshatra, House Lords & Dashas)
    // =========================================================================

    const moonRashiNo = chart?.planets?.Moon?.rashi_no || 1;
    const orderedRashis = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
    const rashiLordKeyMap = {
        "Aries": "Mars", "Taurus": "Venus", "Gemini": "Mercury", "Cancer": "Moon",
        "Leo": "Sun", "Virgo": "Mercury", "Libra": "Venus", "Scorpio": "Mars",
        "Sagittarius": "Jupiter", "Capricorn": "Saturn", "Aquarius": "Saturn", "Pisces": "Jupiter"
    };

    const getHouseRashiEn = (houseNumber) => {
        const fromHousesArr = chart?.houses?.[houseNumber - 1]?.rashi;
        if (fromHousesArr && orderedRashis.includes(fromHousesArr)) return fromHousesArr;
        const baseIdx = Math.max(0, (parseInt(ascRashi, 10) || 1) - 1);
        return orderedRashis[(baseIdx + houseNumber - 1) % 12] || "Aries";
    };

    const getHouseLordKey = (houseNumber) => rashiLordKeyMap[getHouseRashiEn(houseNumber)] || "Sun";
    const getHouseLordPlacedInHouse = (houseNumber) => {
        const lKey = getHouseLordKey(houseNumber);
        return getPlanetHouse(chart?.planets?.[lKey]?.rashi_no);
    };
    const rtDebilSign = { Sun: 'Libra', Moon: 'Scorpio', Mars: 'Cancer', Mercury: 'Pisces', Jupiter: 'Capricorn', Venus: 'Virgo', Saturn: 'Aries' };
    const rtIsDebil = (k) => !!(chart.planets[k] && rtDebilSign[k] === chart.planets[k].rashi);
    // debilitation (neecha) signs, used to avoid calling a weak lord "very strong"

    // Planetary Dignity (উচ্চস্থ / স্বক্ষেত্ৰী / মিত্ৰক্ষেত্ৰী / সম / নিদানযোগ্য)
    const getPlanetDignityInfo = (pKey, rashiEn) => {
        const exaltedMap = { Sun: "Aries", Moon: "Taurus", Mars: "Capricorn", Mercury: "Virgo", Jupiter: "Cancer", Venus: "Pisces", Saturn: "Libra", Rahu: "Taurus", Ketu: "Scorpio" };
        const debilitatedMap = { Sun: "Libra", Moon: "Scorpio", Mars: "Cancer", Mercury: "Pisces", Jupiter: "Capricorn", Venus: "Virgo", Saturn: "Aries", Rahu: "Scorpio", Ketu: "Taurus" };
        const ownSignMap = {
            Sun: ["Leo"], Moon: ["Cancer"], Mars: ["Aries", "Scorpio"], Mercury: ["Gemini", "Virgo"],
            Jupiter: ["Sagittarius", "Pisces"], Venus: ["Taurus", "Libra"], Saturn: ["Capricorn", "Aquarius"],
            Rahu: ["Aquarius", "Gemini"], Ketu: ["Scorpio", "Sagittarius"]
        };
        if (exaltedMap[pKey] === rashiEn) {
            return { statusAs: "উচ্চস্থ (Exalted - সৰ্বোচ্চ বলশালী)", tone: "strong", note: "উচ্চস্থ অৱস্থানত থকাৰ বাবে এই গ্ৰহটোৱে আপোনাৰ জীৱনত পূৰ্ণ শুভ ফল আৰু বিশেষ ৰাজযোগসুলভ শক্তি প্ৰদান কৰিছে।" };
        }
        if ((ownSignMap[pKey] || []).includes(rashiEn)) {
            return { statusAs: "স্বক্ষেত্ৰী (Own Sign - বিশেষ বলীয়ান)", tone: "strong", note: "নিজৰ স্বগৃহত অৱস্থান কৰাৰ বাবে এই গ্ৰহৰ কাৰকত্বসমূহ অত্যন্ত স্থিৰ, সুদৃঢ় আৰু আত্মনিৰ্ভৰশীল ৰূপত ফুটি উঠিছে।" };
        }
        if (debilitatedMap[pKey] === rashiEn) {
            return { statusAs: "সংবেদনশীল স্থিতি (সচেতনতা আৰু নিদান সাপেক্ষ)", tone: "remedial", note: "এই ৰাশিত গ্ৰহটোৰ শক্তি কিছু সংবেদনশীল হোৱাৰ বাবে ধৈৰ্য, নিৰন্তৰ অভ্যাস আৰু বৈদিক নিদানৰ জৰিয়তে ইয়াৰ পৰা শুভ ফল আদায় কৰিব লাগিব।" };
        }
        const _friends = { Sun: ["Moon", "Mars", "Jupiter"], Moon: ["Sun", "Mercury"], Mars: ["Sun", "Moon", "Jupiter"], Mercury: ["Sun", "Venus"], Jupiter: ["Sun", "Moon", "Mars"], Venus: ["Mercury", "Saturn"], Saturn: ["Mercury", "Venus"] };
        const _enemies = { Sun: ["Venus", "Saturn"], Moon: [], Mars: ["Mercury"], Mercury: ["Moon"], Jupiter: ["Mercury", "Venus"], Venus: ["Sun", "Moon"], Saturn: ["Sun", "Moon", "Mars"] };
        const _signLord = rashiLordKeyMap[rashiEn];
        if (_friends[pKey] && _friends[pKey].includes(_signLord)) {
            return { statusAs: "মিত্ৰক্ষেত্ৰী (Friend's Sign - সহায়ক স্থিতি)", tone: "balanced", note: "মিত্ৰ গ্ৰহৰ ৰাশিত অৱস্থান কৰাৰ বাবে এই গ্ৰহটোৱে স্বাভাৱিকভাৱে সহায়-সহযোগ লাভ কৰি ইতিবাচক ফল প্ৰদান কৰিব।" };
        }
        if (_enemies[pKey] && _enemies[pKey].includes(_signLord)) {
            return { statusAs: "শত্ৰুক্ষেত্ৰী (Enemy's Sign - সতৰ্ক স্থিতি)", tone: "remedial", note: "শত্ৰু গ্ৰহৰ ৰাশিত অৱস্থান কৰাৰ বাবে এই গ্ৰহৰ ফল পাবলৈ অলপ অধিক পৰিশ্ৰম আৰু ধৈৰ্যৰ প্ৰয়োজন হ'ব পাৰে।" };
        }
        return { statusAs: "সম আৰু সক্ৰিয় অৱস্থা", tone: "balanced", note: "ভাৱ আৰু নক্ষত্ৰৰ সংযোগ অনুসৰি এই গ্ৰহটোৱে আপোনাৰ কৰ্ম আৰু বিচক্ষণতাৰ ভিত্তিত ইতিবাচক ফল প্ৰদান কৰিব।" };
    };

    // 12 House Placement Effects for Navagraha
    const planetHouseEffectsAs = {
        Sun: {
            1: "লগ্নত সূৰ্যৰ অৱস্থানে আপোনাক প্ৰবল আত্মমৰ্যাদা, নেতৃত্বশীল ব্যক্তিত্ব, স্পষ্টবাদিতা আৰু স্বাধীনচেতীয়া মন প্ৰদান কৰিছে। আপুনি আনৰ অধীনতকৈ নিজৰ সিদ্ধান্তৰে কাম কৰি গৌৰৱ অনুভৱ কৰে।",
            2: "দ্বিতীয় ভাৱত সূৰ্যৰ স্থিতিয়ে আপোনাৰ কথনশৈলীত গাম্ভীৰ্য আৰু কুটুম্বৰ মাজত এক বিশেষ দায়িত্বশীল স্থান দিছে। নিজৰ উপাৰ্জন আৰু পৈতৃক আদৰ্শৰ দ্বাৰা ধন সঞ্চয়ত সফল হ'ব।",
            3: "তৃতীয় পরাক্ৰম ভাৱত সূৰ্য থকাৰ ফলত আপুনি অত্যন্ত সাহসী, উদ্যমী আৰু নিজৰ বাহুবলেৰে ভাগ্য গঢ়োঁতা। যিকোনো প্ৰতিযোগিতা বা প্ৰত্যাহ্বানত আপুনি কেতিয়াও হাৰ নামানে।",
            4: "চতুৰ্থ সুখ ভাৱত সূৰ্যই পৈতৃক ঐতিহ্য, স্থাৱৰ সম্পত্তি আৰু সমাজত সন্মানজনক গৃহ-স্থিতিৰ যোগ সূচায়। জীৱনৰ মধ্যভাগত নিজা গৃহ আৰু চৰকাৰী/সামাজিক সুবিধা লাভ কৰিব।",
            5: "পঞ্চম ত্ৰিকোণত সূৰ্যই তীক্ষ্ণ মেধাশক্তি, প্ৰশাসনিক প্রজ্ঞা আৰু উচ্চ শিক্ষাৰ দ্বাৰা নাম উজ্জ্বল কৰাৰ যোগ দিছে। সন্তান সুখ আৰু সৃষ্টিশীল নেতৃত্বত ই বিশেষ ফলদায়ক।",
            6: "ষষ্ঠ ভাৱত সূৰ্যৰ শক্তিশালী স্থিতিয়ে গোপন শত্ৰু, আইনী বাধা আৰু প্ৰতিযোগিতাত নিশ্চিত বিজয় প্ৰদান কৰে। চৰকাৰী চাকৰি, চিকিৎসা বা সেৱামূলক ক্ষেত্ৰত আপুনি বিশেষ সফলতা পাব।",
            7: "সপ্তম ভাৱত সূৰ্যই স্বাভিমানী জীৱনসংগী আৰু ব্যৱসায়িক অংশীদাৰীত্বত উচ্চ লক্ষ্য সূচায়। দাম্পত্য জীৱনত অহংভাৱ ত্যাগ কৰি নম্ৰতা ৰাখিলে সংসাৰ সুখময় হ'ব।",
            8: "অষ্টম ভাৱত সূৰ্যই গভীৰ গৱেষণামূলক মন, গুপ্ত জ্ঞানৰ প্ৰতি আকৰ্ষণ আৰু হঠাৎ জীৱনৰ দিশ সলনি কৰিব পৰা মানসিক শক্তি দিয়ে। পৈতৃক বা বীমা সম্পৰ্কীয় ধন লাভৰ যোগ থাকে।",
            9: "নৱম ভাগ্য স্থানত সূৰ্যই ধৰ্মপৰায়ণ মন, পিতৃ আৰু গুৰুজনৰ আশীৰ্বাদ তথা দূৰ ভ্ৰমণৰ জৰিয়তে সৌভাগ্য উদয় কৰায়। সমাজত আপোনাৰ এক আদৰ্শবাদী পৰিচয় গঢ়ি উঠিব।",
            10: "দশম কৰ্ম ভাৱত সূৰ্যই 'দিগবল' লাভ কৰে। ই আপোনাক চৰকাৰী ক্ষেত্ৰ, উচ্চ পদবী, ৰাজনীতি বা নিজা বৃত্তিত অসামান্য খ্যাতি, কৰ্তৃত্ব আৰু সামাজিক সন্মান প্ৰদান কৰিব।",
            11: "একাদশ লাভ স্থানত সূৰ্যৰ অৱস্থানে প্ৰভাৱশালী ব্যক্তিৰ মিত্ৰতা, একাধিক উৎসৰ পৰা ধন আগমন আৰু জীৱনৰ ডাঙৰ উচ্চাকাংক্ষাসমূহ পূৰণ হোৱাৰ নিশ্চিত যোগ সৃষ্টি কৰিছে।",
            12: "দ্বাদশ ভাৱত সূৰ্যই দূৰ স্থান বা বাহিৰৰ সংযোগৰ পৰা উন্নতি, আধ্যাত্মিক চিন্তা আৰু পৰোপকাৰী স্বভাৱ দিয়ে। চকু আৰু টোপনিৰ যত্ন ল'ব আৰু সুপৰিকল্পিতভাৱে ধন সঞ্চয় কৰিব।"
        },
        Moon: {
            1: "লগ্নত চন্দ্ৰই আপোনাক কোমল হৃদয়, আকৰ্ষণীয় চেহেৰা, কল্পনাপ্ৰৱণ মন আৰু মানুহক সহজে আপোন কৰি ল'ব পৰা স্বভাৱ দিছে। মাতৃৰ আশীৰ্বাদ আপোনাৰ জীৱনৰ সৰ্বোচ্চ ৰক্ষাকৱচ।",
            2: "দ্বিতীয় ধন স্থানত চন্দ্ৰই মিঠা মাত-কথা, সুন্দৰ পাৰিবাৰিক সংস্কাৰ আৰু জীৱনত অন্ন-বস্ত্ৰ-ধনৰ অভাৱ নোহোৱা এক সচ্ছল আৰ্থিক প্রবাহ প্ৰদান কৰিছে।",
            3: "তৃতীয় ভাৱত চন্দ্ৰই চুটি ভ্ৰমণৰ প্ৰতি আগ্ৰহ, সৃজনশীল কলা বা যোগাযোগত দক্ষতা আৰু ভাতৃ-ভগ্নীৰ প্ৰতি বিশেষ মৰম সূচায়। মনৰ একাগ্ৰতা বজাই ৰাখিলে দ্ৰুত উন্নতি হ'ব।",
            4: "চতুৰ্থ সুখ স্থানত চন্দ্ৰই 'দিগবল' লাভ কৰে। ই মাতৃ ভক্তি, মানসিক শান্তি, জনপ্ৰিয়তা, নিজা মাটি-বাৰী আৰু বাহন সুখৰ এক অতি পবিত্ৰ যোগ সৃষ্টি কৰিছে।",
            5: "পঞ্চম ভাৱত চন্দ্ৰই তীক্ষ্ণ অনুভূতিশীল মেধা, পবিত্ৰ প্ৰেম, কলাত্মক ৰুচি আৰু সুযোগ্য সন্তানৰ যোগ সূচায়। আপোনাৰ অন্তৰ্দৃষ্টিয়ে সঠিক সময়ত সঠিক সংকেত দিয়ে।",
            6: "ষষ্ঠ ভাৱত চন্দ্ৰই সেৱামূলক মন আৰু অন্যক সহায় কৰাৰ প্ৰৱণতা দিয়ে। অহেতুক মানসিক দুশ্চিন্তা আৰু চৰ্দি-কফজনিত সৰু সমস্যাৰ পৰা বাচিবলৈ প্ৰাণায়াম উপকাৰী।",
            7: "সপ্তম ভাৱত চন্দ্ৰই সুন্দৰ, সংবেদনশীল আৰু মৰমিয়াল জীৱনসংগীৰ যোগ দিয়ে। ব্যৱসায় আৰু জনসংযোগৰ ক্ষেত্ৰত আপুনি বিশেষভাৱে জনপ্ৰিয় হ'ব।",
            8: "অষ্টম ভাৱত চন্দ্ৰই ৰহস্যময় বিষয়ত আগ্ৰহ আৰু গভীৰ আৱেগিক মন দিয়ে। নেতিবাচক চিন্তা ত্যাগ কৰি সোমবাৰে শিৱ আৰাধনা কৰিলে মানসিক শক্তি অটুট থাকিব।",
            9: "নৱম ভাগ্য স্থানত চন্দ্ৰই পুণ্যাত্মা স্বভাৱ, তীৰ্থভ্ৰমণ, ধৰ্মীয় নিষ্ঠা আৰু বিবাহ বা মধ্যবয়সৰ পিছত ভাগ্যৰ বিশাল উন্নতি ঘটায়।",
            10: "দশম কৰ্ম স্থানত চন্দ্ৰই জনকল্যাণমূলক কাম, শিক্ষা, চিকিৎসা, ব্যৱসায় বা প্ৰশাসনত বিশেষ জনপ্ৰিয়তা আৰু কৰ্মক্ষেত্ৰত সুনাম কঢ়িয়াই আনে।",
            11: "একাদশ লাভ স্থানত চন্দ্ৰই কম পৰিশ্ৰমতে সুন্দৰ ধনলাভ, মিত্ৰৰ সহযোগিতা আৰু মনৰ ইচ্ছাসমূহ ক্ৰমান্বয়ে পূৰণ হোৱাৰ শুভ যোগ দিছে।",
            12: "দ্বাদশ ভাৱত চন্দ্ৰই একান্ত প্রিয়তা, আধ্যাত্মিক কল্পনাশক্তি আৰু জন্মস্থানৰ বাহিৰত বা দূৰ সংযোগত উন্নতিৰ যোগ দিয়ে। অপ্ৰয়োজনীয় ব্যয় নিয়ন্ত্ৰণত ৰাখিব।"
        },
        Mars: {
            1: "লগ্নত মংগলে আপোনাক নিৰ্ভীক সাহস, প্ৰচুৰ শাৰীৰিক শক্তি, কৰ্মঠ স্বভাৱ আৰু নেতৃত্বৰ গুণ দিছে। খৰখেদা বা তাৎক্ষণিক খং নিয়ন্ত্ৰণত ৰাখিলে আপুনি অজেয় হ'ব।",
            2: "দ্বিতীয় ভাৱত মংগলে স্পষ্টবাদী কথা-বতৰা আৰু নিজৰ কঠোৰ প্রচেষ্টাৰে সম্পদ গঢ়াৰ শক্তি দিয়ে। পাৰিবাৰিক কথাত নম্ৰ ভাষা ব্যৱহাৰ কৰিলে কুটুম্ব সুখ বৃদ্ধি পাব।",
            3: "তৃতীয় ভাৱত মংগল অতিশয় বলশালী। ই আপোনাক অদম্য পৰাক্ৰম, আত্মবিশ্বাস, কাৰিকৰী দক্ষতা আৰু নিজৰ শ্ৰমেৰে সমাজত শীৰ্ষ স্থান দখল কৰাৰ ক্ষমতা দিছে।",
            4: "চতুৰ্থ ভাৱত মংগলে মাটি-বাৰী, স্থায়ী সম্পত্তি আৰু নিজা গৃহ নিৰ্মাণৰ যোগ দিয়ে। ঘৰুৱা পৰিৱেশত শান্তি বজাই ৰাখিবলৈ সংযম আৰু ধৈৰ্য অৱলম্বন কৰিব।",
            5: "পঞ্চম ভাৱত মংগলে তীক্ষ্ণ সিদ্ধান্ত গ্ৰহণৰ ক্ষমতা, ক্ৰীড়া বা কাৰিকৰী বিদ্যাত পাৰদৰ্শিতা আৰু সন্তানৰ ক্ষেত্ৰত সক্ৰিয় তদাৰকী সূচায়।",
            6: "ষষ্ঠ ৰিপু ভাৱত মংগলৰ স্থিতি এক মহা-ৰক্ষাকৱচ। ই সকলো শত্রু, ঋণ আৰু বাধাক সমূলঞ্চে পরাস্ত কৰি প্ৰতিযোগিতামূলক ক্ষেত্ৰত আপোনাক বিজয়ী কৰিব।",
            7: "সপ্তম ভাৱত মংগলে কৰ্মঠ জীৱনসংগী আৰু ব্যৱসায়ত সাহসী পদক্ষেপ দিয়ে। দাম্পত্য জীৱনত পাৰস্পৰিক ধৈৰ্য আৰু মৰম বজাই ৰখাটো কল্যাণকৰ।",
            8: "অষ্টম ভাৱত মংগলে সংকটৰ মাজতো সাহস নহৰুওৱা মানসিকতা আৰু গৱেষণা/কাৰিকৰী ক্ষেত্ৰত দক্ষতা দিয়ে। যান-বাহন চলাওঁতে সতৰ্কতা অৱলম্বন কৰিব।",
            9: "নৱম ভাগ্য স্থানত মংগলে ধৰ্ম আৰু ন্যায়ৰ সপক্ষে থিয় দিয়াৰ সাহস, পিতৃ-ভাতৃৰ সহযোগ আৰু নিজৰ কৰ্মোদ্যমৰ দ্বাৰা ভাগ্য উজ্জ্বল কৰাৰ শক্তি দিয়ে।",
            10: "দশম কৰ্ম স্থানত মংগলে 'দিগবল' লাভ কৰে। ই প্ৰশাসন, পুলিচ/প্ৰতিৰক্ষা, ইঞ্জিনিয়াৰিং, ভূমি ব্যৱসায় বা স্বতন্ত্ৰ উদ্যোগত চূড়ান্ত সাফল্য আৰু কৰ্তৃত্ব দিয়ে।",
            11: "একাদশ লাভ স্থানত মংগলে ভূমি, নিৰ্মাণ, ঠিকাদাৰী বা সাহসী ব্যৱসায়িক পদক্ষেপৰ জৰিয়তে প্রচুৰ ধনলাভ আৰু আৰ্থিক সমৃদ্ধি নিশ্চিত কৰে।",
            12: "দ্বাদশ ভাৱত মংগলে দূৰ স্থানৰ কামত সফলতা দিয়ে, কিন্তু অপ্ৰয়োজনীয় তৰ্ক-বিতৰ্ক আৰু খৰচৰ পৰা আঁতৰি থকাটো আপোনাৰ বাবে হিতকৰ।"
        },
        Mercury: {
            1: "লগ্নত বুধই আপোনাক তীক্ষ্ণ বুদ্ধি, মাৰ্জিত বাকপটুতা, যুৱসুলভ উজ্জ্বলতা আৰু যিকোনো জটিল সমস্যা যুক্তিৰে সমাধান কৰাৰ ক্ষমতা প্ৰদান কৰিছে।",
            2: "দ্বিতীয় ধন আৰু বাণী স্থানত বুধই সুমধুৰ অথচ যুক্তিপূৰ্ণ কথনশৈলী, গণিত বা হিচাপ-নিকাচত দক্ষতা আৰু নিজৰ বুদ্ধিৰ বলত ধন সঞ্চয়ৰ যোগ দিছে।",
            3: "তৃতীয় ভাৱত বুধই লেখা-মেলা, তথ্য-প্ৰযুক্তি, সাংবাদিকতা, বিপণন (Marketing) আৰু উন্নত যোগাযোগ কৌশলৰ দ্বাৰা জীৱনত উন্নতি ঘটায়।",
            4: "চতুৰ্থ সুখ ভাৱত বুধই উত্তম শিক্ষা, সুন্দৰ গৃহ পৰিৱেশ, বাহন সুখ আৰু বৌদ্ধিক ব্যক্তিৰ সান্নিধ্য প্ৰদান কৰে।",
            5: "পঞ্চম বিদ্যা ভাৱত বুধই উচ্চ শিক্ষা, তীক্ষ্ণ স্মৃতিশক্তি, বাণিজ্যিক প্রজ্ঞা আৰু সৃজনশীল পৰিকল্পনাত বিশেষ সফলতা কঢ়িয়াই আনে।",
            6: "ষষ্ঠ ভাৱত বুধই তথ্য বিশ্লেষণ, আইন, হিচাপ পৰীক্ষা বা চিকিৎসা সম্পৰ্কীয় ক্ষেত্ৰত দক্ষতা দিয়ে। স্নায়ৱিক চাপ এৰাই চলিব।",
            7: "সপ্তম ভাৱত বুধই বুদ্ধিমান তথা শিক্ষিত জীৱনসংগী আৰু ব্যৱসায়-বাণিজ্য বা অংশীদাৰীত্বত চতুৰ কৌশলৰ জৰিয়তে বিশেষ উন্নতি সূচায়।",
            8: "অষ্টম ভাৱত বুধই গভীৰ গৱেষণা, জ্যোতিষ বা গুপ্ত তথ্য উদ্ধাৰৰ ক্ষমতা আৰু অপ্ৰত্যাশিত উৎসৰ পৰা ধন বা জ্ঞান লাভৰ যোগ দিয়ে।",
            9: "নৱম ভাগ্য স্থানত বুধই উচ্চ শিক্ষা, বিজ্ঞানসন্মত ধৰ্মীয় চিন্তা, প্ৰকাশন বা দূৰ ভ্ৰমণৰ জৰিয়তে ভাগ্যোদয় ঘটায়।",
            10: "দশম কৰ্ম স্থানত বুধই ব্যৱসায়-বাণিজ্য, বেংকিং, কম্পিউটাৰ/আই.টি., শিক্ষকতা বা চৰকাৰী/বেচৰকাৰী কাৰ্যালয়ত উচ্চ পদবী আৰু সুনাম দিয়ে।",
            11: "একাদশ লাভ স্থানত বুধই বৌদ্ধিক কাম, ব্যৱসায়িক লেনদেন আৰু শিক্ষিত মিত্ৰৰ সহযোগত একাধিক উৎসৰ পৰা স্থায়ী ধন আগমন নিশ্চিত কৰে।",
            12: "দ্বাদশ ভাৱত বুধই বিদেশ বা দূৰ স্থানৰ সৈতে বাণিজ্যিক সংযোগ আৰু গভীৰ অধ্যয়নশীল মন দিয়ে। বিত্তীয় নথি-পত্ৰত সদায় সাৱধান থাকিব।"
        },
        Jupiter: {
            1: "লগ্নত দেৱগুৰু বৃহস্পতিয়ে 'দিগবল' লাভ কৰি আপোনাক সাত্ত্বিক তেজ, উচ্চ নৈতিক চৰিত্ৰ, জ্ঞানী ব্যক্তিত্ব আৰু সকলো বিপদৰ পৰা ঈশ্বৰীয় ৰক্ষাকৱচ প্ৰদান কৰিছে।",
            2: "দ্বিতীয় ধন আৰু কুটুম্ব স্থানত বৃহস্পতিয়ে সত্যবাদী অমৃতময় বাণী, পাৰিবাৰিক ঐক্য আৰু জীৱনত স্থায়ী ধন-ভাণ্ডাৰ গঢ়ি তোলাৰ আশীৰ্বাদ দিছে।",
            3: "তৃতীয় ভাৱত বৃহস্পতিয়ে ধৈৰ্যশীল পৰাক্ৰম, ভাতৃ-ভগ্নীৰ মংগল আৰু ধৰ্মসন্মত উপায়েৰে নিজৰ লক্ষ্যত উপনীত হোৱাৰ শক্তি দিয়ে।",
            4: "চতুৰ্থ সুখ স্থানত বৃহস্পতিয়ে বিশাল হৃদয়, মাতৃৰ সুখ, সুন্দৰ গৃহ-ভূমি, বাহন আৰু সমাজত সকলোৰে শ্ৰদ্ধাৰ পাত্ৰ হোৱাৰ যোগ সৃষ্টি কৰিছে।",
            5: "পঞ্চম ত্ৰিকোণত বৃহস্পতিয়ে পূৰ্বজন্মৰ পুণ্যফল, উচ্চতম মেধাশক্তি, সুযোগ্য সন্তান সুখ আৰু সঠিক সময়ত ভাগ্যৰ চমৎকাৰী সহযোগিতা প্ৰদান কৰে।",
            6: "ষষ্ঠ ভাৱত বৃহস্পতিয়ে নৈতিক বলেৰে বিৰোধীক জয় কৰা, শিক্ষকতা/আইন/চিকিৎসা ক্ষেত্ৰত সুনাম আৰু সেৱামূলক মনোভাৱ দিয়ে। যকৃত আৰু খাদ্যাভ্যাসৰ যত্ন ল'ব।",
            7: "সপ্তম ভাৱত বৃহস্পতিয়ে গুণৱান, ধাৰ্মিক আৰু নিষ্ঠাৱান জীৱনসংগী তথা বিবাহৰ পিছত ভাগ্য আৰু আৰ্থিক স্থিতিৰ বিশেষ উত্থান ঘটায়।",
            8: "অষ্টম ভাৱত বৃহস্পতিয়ে দীৰ্ঘায়ু, শান্তিপূৰ্ণ জীৱন, আধ্যাত্মিক তত্ত্বজ্ঞান আৰু পৈতৃক বা আকস্মিক সম্পদ লাভৰ শুভ যোগ দিয়ে।",
            9: "নৱম ভাগ্য স্থানত বৃহস্পতি স্বকাৰক হিচাপে সৰ্বশ্ৰেষ্ঠ। ই প্রবল ভাগ্যোদয়, ধৰ্মীয় নেতৃত্ব, তীৰ্থযাত্ৰা আৰু সমাজত পণ্ডিত বা পথ-প্ৰদৰ্শকৰ মৰ্যাদা দিয়ে।",
            10: "দশম কৰ্ম স্থানত বৃহস্পতিয়ে সন্মানজনক উচ্চ পদবী, শিক্ষা/ন্যায়/বেংকিং/প্ৰশাসনত বিশেষ খ্যাতি আৰু নিকা ভাৱমূৰ্তিৰে সফলতা দিয়ে।",
            11: "একাদশ লাভ স্থানত বৃহস্পতিয়ে প্ৰচুৰ ধন-সম্পদ, জ্যেষ্ঠ ভাতৃ বা উচ্চস্তৰীয় ব্যক্তিৰ আশীৰ্বাদ আৰু জীৱনৰ সকলো মনোবাঞ্ছা পূৰণৰ যোগ দিয়ে।",
            12: "দ্বাদশ মোক্ষ স্থানত বৃহস্পতিয়ে দান-পুণ্য, ধৰ্মীয় কাৰ্যত সৎ ব্যয়, মানসিক প্ৰশান্তি আৰু জীৱনৰ শেষ ভাগত পৰম আধ্যাত্মিক তৃপ্তি প্ৰদান কৰে।"
        },
        Venus: {
            1: "লগ্নত শুক্ৰই আপোনাক অত্যন্ত আকৰ্ষণীয় ব্যক্তিত্ব, সুন্দৰ চেহেৰা, কলাত্মক ৰুচিবোধ আৰু সদাহাঁহিমুখীয়া অমায়িক স্বভাৱ প্ৰদান কৰিছে।",
            2: "দ্বিতীয় ধন স্থানত শুক্ৰই মিঠা কণ্ঠস্বৰ, সুস্বাদু ভোজন, অলংকাৰ-বস্ত্ৰ আৰু পাৰিবাৰিক সমৃদ্ধিৰ জৰিয়তে ধন সঞ্চয়ৰ যোগ দিছে।",
            3: "তৃতীয় ভাৱত শুক্ৰই সংগীত, কলা, ডিজাইন, ভ্ৰমণ আৰু সামাজিক যোগাযোগত বিশেষ জনপ্ৰিয়তা আৰু ভাতৃ-ভগ্নীৰ সহযোগিতা দিয়ে।",
            4: "চতুৰ্থ সুখ ভাৱত শুক্ৰই 'দিগবল' লাভ কৰে। ই সুসজ্জিত আধুনিক গৃহ, পচন্দৰ বাহন, মাতৃ সুখ আৰু ঘৰত চিৰস্থায়ী আনন্দময় পৰিৱেশ নিশ্চিত কৰে।",
            5: "পঞ্চম ভাৱত শুক্ৰই ৰোমান্টিক মন, সৃজনশীল প্রতিভা, প্ৰেমত সফলতা আৰু কন্যা বা সন্তানৰ পৰা বিশেষ সৌভাগ্য লাভৰ যোগ সূচায়।",
            6: "ষষ্ঠ ভাৱত শুক্ৰই সেৱা বা সৌন্দৰ্য/চিকিৎসা খণ্ডত লাভ দিয়ে, কিন্তু সম্পৰ্কত অযথা বিতৰ্ক আৰু অতিৰিক্ত মিঠা বা বিলাসী খাদ্যৰ পৰা সংযম ৰখা উচিত।",
            7: "সপ্তম বিবাহ স্থানত শুক্ৰই রূপৱান/গুণৱতী তথা মৰমিয়াল জীৱনসংগী, দাম্পত্য সুখ আৰু বিবাহোত্তৰ জীৱনত বিশেষ আৰ্থিক উন্নতি প্ৰদান কৰে।",
            8: "অষ্টম ভাৱত শুক্ৰই জীৱনসংগীৰ ফালৰ পৰা আৰ্থিক সহযোগিতা, হঠাৎ ধনলাভ আৰু গুপ্ত বিদ্যাৰ প্ৰতি আকৰ্ষণ দিয়ে। চৰিত্ৰ আৰু স্বাস্থ্যত সংযম ৰাখিব।",
            9: "নৱম ভাগ্য স্থানত শুক্ৰই সৌভাগ্যশালী জীৱন, ধৰ্ম-সংস্কৃতিৰ প্ৰতি শ্ৰদ্ধা, দূৰ ভ্ৰমণ আৰু বিবাহৰ পিছত ভাগ্যৰ চমৎকাৰী দুৱাৰ মুকলি কৰে।",
            10: "দশম কৰ্ম স্থানত শুক্ৰই কলা, বাণিজ্য, ফেশ্বন, হোটেল/পৰ্যটন, বেংকিং বা জনসংযোগমূলক বৃত্তিত উচ্চ সাফল্য আৰু সহজ ধন উপাৰ্জন দিয়ে।",
            11: "একাদশ লাভ স্থানত শুক্ৰই বিলাসী জীৱনযাত্ৰা, মিত্ৰৰ সহযোগিতা আৰু ব্যৱসায় তথা চাকৰিৰ পৰা বিপুল অৰ্থ লাভৰ নিশ্চিত যোগ দিয়ে।",
            12: "দ্বাদশ ভাৱত শুক্ৰই ভোগ-বিলাস, শয্যাসুখ আৰু দূৰ স্থানত উন্নতি দিয়ে; অৱশ্যে সাজ-সজ্জা বা সৌখিন সামগ্ৰীত অপ্ৰয়োজনীয় ব্যয় নিয়ন্ত্ৰণ কৰাটো ভাল।"
        },
        Saturn: {
            1: "লগ্নত শনিয়ে আপোনাক গম্ভীৰ ব্যক্তিত্ব, বাস্তৱবাদী চিন্তা, কঠোৰ পৰিশ্ৰমী স্বভাৱ আৰু জীৱনত তলৰ পৰা উঠি গৈ স্থায়ী শীৰ্ষ স্থান দখল কৰাৰ ধৈৰ্য দিছে।",
            2: "দ্বিতীয় ভাৱত শনিয়ে মিতব্যয়ী স্বভাৱ আৰু শ্ৰমৰ জৰিয়তে স্থায়ী সঞ্চয় গঢ়ি তোলে। কথাত কঠোৰতা ত্যাগ কৰিলে পাৰিবাৰিক সম্পৰ্ক মধুৰ থাকিব।",
            3: "তৃতীয় ভাৱত শনি অত্যন্ত শুভ আৰু বলশালী। ই আপোনাক অসীম ধৈৰ্য, সাহস আৰু যিকোনো কঠিন কাম একাগ্ৰতাৰে শেষ কৰিহে এৰা মনোবল দিছে।",
            4: "চতুৰ্থ ভাৱত শনিয়ে জীৱনৰ মধ্যভাগত পুৰণি মাটি বা স্থায়ী গৃহ নিৰ্মাণৰ যোগ দিয়ে। জন্মস্থানৰ বাহিৰত বা পৰিশ্ৰমী ক্ষেত্ৰত বিশেষ উন্নতি হ'ব।",
            5: "পঞ্চম ভাৱত শনিয়ে গম্ভীৰ আৰু গভীৰ অধ্যয়নশীল মেধা দিয়ে। আৱেগিক চঞ্চলতা এৰি দীর্ঘম্যাদী পৰিকল্পনাৰে কাম কৰিলে নিশ্চিত সুফল পাব।",
            6: "ষষ্ঠ ৰিপু ভাৱত শনি সৰ্বশ্ৰেষ্ঠ কাৰক। ই সকলো শত্রু, বাধা, ঋণ আৰু আইনী জটিলতাক ধ্বংস কৰি কঠিন প্রতিযোগিতাত আপোনাক বিজয়ী কৰে।",
            7: "সপ্তম ভাৱত শনিয়ে শনিয়ে ইয়াত 'দিগবল' লাভ কৰে। ই পৰিপক্ক, দায়িত্বশীল আৰু স্থায়ী সম্পৰ্ক বজাই ৰখা জীৱনসংগী তথা স্থিৰ অংশীদাৰীত্ব দিয়ে।",
            8: "অষ্টম আয়ু স্থানত শনিয়ে অত্যন্ত দীৰ্ঘায়ু আৰু কঠিন পৰিস্থিতি সহ্য কৰাৰ ক্ষমতা দিয়ে। কঠোৰ পৰিশ্ৰম আৰু শনিবাৰে তেল দান আপোনাৰ বাবে আশীৰ্বাদস্বৰূপ।",
            9: "নৱম ভাৱত শনিয়ে কৰ্মকেই ধৰ্ম জ্ঞান কৰা স্বভাৱ, ন্যায়পৰায়ণতা আৰু ৩০–৩২ বছৰ বয়সৰ পিছত এক অত্যন্ত সুদৃঢ় ভাগ্যোদয় প্ৰদান কৰে।",
            10: "দশম কৰ্ম স্থানত শনিয়ে নিজৰ যোগ্যতা আৰু ত্যাগৰ বলত সমাজত উচ্চ নেতৃত্ব, চৰকাৰী/কাৰিকৰী/ব্যৱসায়িক সাম্ৰাজ্য আৰু স্থায়ী সন্মান দিয়ে।",
            11: "একাদশ লাভ স্থানত শনিৰ অৱস্থান মহা-ধনদায়ক। ই মাটি, লোহা, নিৰ্মাণ, কৃষি বা দীর্ঘম্যাদী ব্যৱসায়ৰ পৰা প্রচুৰ আৰু স্থায়ী ধন আগমন ঘটায়।",
            12: "দ্বাদশ ভাৱত শনিয়ে দূৰ স্থানত কৰ্মসংস্থাপন আৰু আধ্যাত্মিক বৈৰাগ্য দিয়ে। ঋণ লোৱা বা অপ্ৰয়োজনীয় ব্যয়ৰ পৰা সদায় সচেতন থাকিব।"
        },
        Rahu: {
            1: "লগ্নত ৰাহুৱে আপোনাক অনন্য ব্যক্তিত্ব, উচ্চাকাংক্ষা, আধুনিক প্ৰযুক্তিৰ জ্ঞান আৰু সমাজত নিজৰ এক সুকীয়া ছাপ পেলাব পৰা বুদ্ধিমত্তা দিছে।",
            2: "দ্বিতীয় ভাৱত ৰাহুৱে চতুৰ কথনশৈলী আৰু আধুনিক বা অপ্ৰত্যাশিত উৎসৰ পৰা ধন উপাৰ্জনৰ সুযোগ দিয়ে। কথাত স্পষ্টতা আৰু সততা বজাই ৰাখিব।",
            3: "তৃতীয় পৰাক্ৰম ভাৱত ৰাহু অতিশয় বলশালী। ই আপোনাক অদম্য সাহস, উদ্ভাৱনী কৌশল আৰু নিজৰ প্রচেষ্টাৰে চমৎকাৰী উন্নতি কৰাৰ ক্ষমতা দিছে।",
            4: "চতুৰ্থ ভাৱত ৰাহুৱে আধুনিক গৃহ-বাহনৰ হেঁপাহ আৰু জন্মস্থানৰ পৰা দূৰত বা নতুন ক্ষেত্ৰত সফলতা দিয়ে। মনত অহেতুক অস্থিৰতা আহিবলৈ নিদিব।",
            5: "পঞ্চম ভাৱত ৰাহুৱে তীক্ষ্ণ কৌশলী বুদ্ধি আৰু গৱেষণামূলক চিন্তা দিয়ে। ফটকা বজাৰ বা অনিশ্চিত বিনিয়োগৰ পৰা আঁতৰি থকাটো শ্ৰেয়।",
            6: "ষষ্ঠ ভাৱত ৰাহুৰ অৱস্থান এক শক্তিশালী ৰাজযোগসুলভ কৱচ। ই সকলো বিৰোধী আৰু ষড়যন্ত্ৰক নিমিষতে বিফল কৰি আপোনাক কৰ্মক্ষেত্ৰত অপৰাজেয় কৰে।",
            7: "সপ্তম ভাৱত ৰাহুৱে ব্যতিক্ৰমী বা আধুনিক চিন্তাধাৰাৰ জীৱনসংগী আৰু ব্যৱসায়ত নতুন দিগন্ত সূচায়। দাম্পত্যত কোনো সন্দেহ বা ভুল বুজাবুজি হ'বলৈ নিদিব।",
            8: "অষ্টম ভাৱত ৰাহুৱে গভীৰ ৰহস্য ভেদ কৰা বুদ্ধি আৰু আকস্মিক পৰিৱৰ্তন দিয়ে। স্বাস্থ্য আৰু আইনী নীতি-নিয়মত সদায় সতৰ্ক থাকিব।",
            9: "নৱম ভাৱত ৰাহুৱে দূৰ ভ্ৰমণ, বিদেশ সংযোগ আৰু সংস্কাৰমুখী আধুনিক চিন্তাৰে ভাগ্যৰ পথ মুকলি কৰাত সহায় কৰে।",
            10: "দশম কৰ্ম স্থানত ৰাহুৱে ৰাজনীতি, আধুনিক প্ৰযুক্তি, অনলাইন ব্যৱসায়, মিডিয়া বা জনসংযোগত দ্রুত উত্থান আৰু ব্যাপক জনপ্ৰিয়তা প্ৰদান কৰে।",
            11: "একাদশ লাভ স্থানত ৰাহু সৰ্বাধিক ধনদায়ক। ই আধুনিক বাণিজ্য, নেটৱৰ্কিং আৰু আকস্মিক সুযোগৰ জৰিয়তে বিপুল আৰ্থিক লাভ কঢ়িয়াই আনে।",
            12: "দ্বাদশ ভাৱত ৰাহুৱে দূৰ স্থান বা বহিঃৰাজ্য/বিদেশৰ সৈতে সংযোগ দিয়ে। ৰাতি টোপনি আৰু অপ্ৰয়োজনীয় খৰচৰ প্ৰতি সচেতন থাকিব।"
        },
        Ketu: {
            1: "লগ্নত কেতুৱে আপোনাক গভীৰ অন্তৰ্দৃষ্টি, আধ্যাত্মিক স্বভাৱ, সৰলতা আৰু বাহ্যিক আড়ম্বৰতকৈ সত্যক অন্বেষণ কৰা মানসিকতা দিছে।",
            2: "দ্বিতীয় ভাৱত কেতুৱে মিতভাষী স্বভাৱ আৰু আধ্যাত্মিক সংস্কাৰ দিয়ে। ধন সঞ্চয়ত সুপৰিকল্পিত নিয়ম মানি চলিলে স্থায়িত্ব থাকিব।",
            3: "তৃতীয় ভাৱত কেতুৱে নিৰ্ভীক মানসিক বল, গোপন কৌশলত দক্ষতা আৰু সংকটৰ সময়ত অকলেই যুঁজ দি জয়ী হোৱাৰ শক্তি প্ৰদান কৰে।",
            4: "চতুৰ্থ ভাৱত কেতুৱে আধ্যাত্মিক পৰিৱেশৰ প্ৰতি টান আৰু ঈশ্বৰ ভক্তিৰ জৰিয়তে মানসিক শান্তি প্ৰদান কৰে।",
            5: "পঞ্চম ভাৱত কেতুৱে গভীৰ দাৰ্শনিক প্রজ্ঞা, মন্ত্ৰ-শাস্ত্ৰ বা কাৰিকৰী বিদ্যাত বিশেষ মেধা আৰু তীক্ষ্ণ ষষ্ঠ ইন্দ্ৰিয় (Intuition) দিয়ে।",
            6: "ষষ্ঠ ভাৱত কেতুৱে শত্ৰু নাশ, জটিল সমস্যাৰ সমাধান আৰু প্রতিযোগিতামূলক ক্ষেত্ৰত গোপন শক্তিৰে বিজয় নিশ্চিত কৰে।",
            7: "সপ্তম ভাৱত কেতুৱে আধ্যাত্মিক বা সংবেদনশীল স্বভাৱৰ সংগী দিয়ে। সংগীৰ আৱেগক সন্মান জনালে দাম্পত্য জীৱন শান্তিপূৰ্ণ থাকিব।",
            8: "অষ্টম ভাৱত কেতুৱে জ্যোতিষ, যোগ, সাধনা আৰু অতীন্দ্ৰিয় জ্ঞানৰ লগতে সংকটৰ পৰা অলৌকিকভাৱে ৰক্ষা পোৱাৰ আশীৰ্বাদ দিয়ে।",
            9: "নৱম ভাগ্য স্থানত কেতুৱে তীৰ্থভ্ৰমণ, পূৰ্বজন্মৰ পুণ্যৰ জাগৰণ আৰু ধৰ্মীয় নিষ্ঠাৰ জৰিয়তে সৌভাগ্য উদয় কৰায়।",
            10: "দশম কৰ্ম স্থানত কেতুৱে বিশেষজ্ঞমূলক কাম, গৱেষণা, চিকিৎসা বা স্বতন্ত্ৰ বৃত্তিত গভীৰ দক্ষতা আৰু সন্মান প্ৰদান কৰে।",
            11: "একাদশ লাভ স্থানত কেতুৱে সন্তোষজনক ধন আগমন, সৎ মিত্ৰৰ সংগ আৰু আকস্মিকভাৱে মনোবাঞ্ছা পূৰণ হোৱাৰ যোগ দিয়ে।",
            12: "দ্বাদশ মোক্ষ স্থানত কেতু সৰ্বোচ্চ আধ্যাত্মিক কাৰক। ই ঈশ্বৰীয় কৃপা, ধ্যান-সাধনাত সিদ্ধি আৰু মানসিক মুক্তি প্ৰদান কৰে।"
        }
    };

    const getPlanetAnalysis = (pKey) => {
        const pObj = chart.planets[pKey] || { rashi: "Aries", rashi_no: 1, nakshatra: "অশ্বিনী", pada: 1, degree: 10 };
        const hNo = getPlanetHouse(pObj.rashi_no);
        const rName = rashiAsMap[pObj.rashi] || pObj.rashi;
        const dig = getPlanetDignityInfo(pKey, pObj.rashi);
        const hEffect = (planetHouseEffectsAs[pKey] && planetHouseEffectsAs[pKey][hNo]) || "";
        return { pObj, hNo, rName, dig, hEffect };
    };

    const pSun = getPlanetAnalysis("Sun");
    const pMoon = getPlanetAnalysis("Moon");
    const pMars = getPlanetAnalysis("Mars");
    const pMerc = getPlanetAnalysis("Mercury");
    const pJup = getPlanetAnalysis("Jupiter");
    const pVen = getPlanetAnalysis("Venus");
    const pSat = getPlanetAnalysis("Saturn");
    const pRah = getPlanetAnalysis("Rahu");
    const pKet = getPlanetAnalysis("Ketu");

    const buildPlanetCardHtml = (numAs, titleAs, pData) => `
        <div class="sub-heading">${numAs}. ${titleAs}</div>
        <div class="info-card">
            <div class="card-content">
                <strong>অৱস্থান:</strong> ${pData.rName} (${pData.pObj.rashi}) ৰাশিত (${toAsDigits(pData.pObj.degree || 12)}° অংশত), কুণ্ডলীৰ <strong>${toAsDigits(pData.hNo)} নং ঘৰত</strong> &nbsp;|&nbsp; <strong>নক্ষত্ৰ:</strong> ${pData.pObj.nakshatra} (পদ ${toAsDigits(pData.pObj.pada || 1)})<br>
                <strong>গ্ৰহৰ বল আৰু অৱস্থা:</strong> <span style="color:#8b0000;font-weight:700;">${pData.dig.statusAs}</span><br><br>
                • <strong>${toAsDigits(pData.hNo)} নং ভাৱত বিশেষ ফলাফল:</strong> ${pData.hEffect}<br>
                • <strong>ৰাশি আৰু নক্ষত্ৰীয় প্ৰভাৱ:</strong> ${pData.pObj.nakshatra} নক্ষত্ৰৰ ${toAsDigits(pData.pObj.pada || 1)} নং পদত ${pData.rName} ৰাশিৰ সংযোগে সূচায় যে— ${pData.dig.note}
            </div>
        </div>`;

    const page3Navagraha1 = `
    <div class="page page-break">
        <h2 class="section-title">❁ নৱগ্ৰহৰ অৱস্থান আৰু জীৱনত প্ৰভাৱ (খণ্ড - ১) ❁</h2>
        <div class="text-section">বৈদিক জ্যোতিষত নৱগ্ৰহ হৈছে আমাৰ পূৰ্বজন্মৰ সঞ্চিত কৰ্মফল আৰু প্ৰকৃতিৰ মহাজাগতিক শক্তিৰ বাহক। আপোনাৰ জন্ম কুণ্ডলীত প্ৰতিটো গ্ৰহৰ নিৰ্দিষ্ট ৰাশি, অংশ, নক্ষত্ৰ আৰু ভাৱ অনুসৰি জীৱনত তাৰ প্ৰত্যক্ষ প্ৰভাৱ তলত বিশ্লেষণ কৰা হ'ল:</div>
        ${buildPlanetCardHtml("১", "সূৰ্য দেৱতা (Sun - আত্মবল, পিতৃ, যশ আৰু সন্মান)", pSun)}
        ${buildPlanetCardHtml("২", "চন্দ্ৰ দেৱতা (Moon - মন, সংবেদনশীলতা আৰু মানসিক স্থিৰতা)", pMoon)}
        ${buildPlanetCardHtml("৩", "মংগল দেৱতা (Mars - সাহস, পৰাক্ৰম, শক্তি আৰু ভূমি)", pMars)}
    </div>`;

    const page4Navagraha2 = `
    <div class="page page-break">
        <h2 class="section-title">❁ নৱগ্ৰহৰ অৱস্থান আৰু জীৱনত প্ৰভাৱ (খণ্ড - ২) ❁</h2>
        ${buildPlanetCardHtml("৪", "বুধ দেৱতা (Mercury - বুদ্ধি, ব্যৱসায় আৰু বাকপটুতা)", pMerc)}
        ${buildPlanetCardHtml("৫", "বৃহস্পতি দেৱতা (Jupiter - দেৱগুৰু, জ্ঞান, ধৰ্ম আৰু ভাগ্য)", pJup)}
        ${buildPlanetCardHtml("৬", "শুক্ৰ দেৱতা (Venus - সৌন্দৰ্য, প্ৰেম, ভোগ-বিলাস আৰু দাম্পত্য)", pVen)}
    </div>`;

    const page5Navagraha3 = `
    <div class="page page-break">
        <h2 class="section-title">❁ নৱগ্ৰহৰ অৱস্থান আৰু জীৱনত প্ৰভাৱ (খণ্ড - ৩) ❁</h2>
        ${buildPlanetCardHtml("৭", "শনি দেৱতা (Saturn - কৰ্মফলদাতা, ন্যায়, ধৈৰ্য আৰু দীর্ঘায়ু)", pSat)}
        ${buildPlanetCardHtml("৮", "ৰাহু দেৱতা (Rahu - ছায়া গ্ৰহ, উচ্চাকাংক্ষা, প্ৰযুক্তি আৰু বিদেশ)", pRah)}
        ${buildPlanetCardHtml("৯", "কেতু দেৱতা (Ketu - মোক্ষকাৰক, অন্তৰ্দৃষ্টি, বৈৰাগ্য আৰু আধ্যাত্মিকতা)", pKet)}
    </div>`;

    const houseNames = [
        "১ম ঘৰ (লগ্ন ভাৱ - ব্যক্তিত্ব, দেহ আৰু আত্মা)", "২য় ঘৰ (ধন ভাৱ - সঞ্চয়, বাণী আৰু কুটুম্ব)", "৩য় ঘৰ (সহজ ভাৱ - সাহস, পৰাক্ৰম আৰু ভাতৃ-ভগ্নী)",
        "৪ৰ্থ ঘৰ (সুখ ভাৱ - মাতৃ, গৃহ, বাহন আৰু সম্পত্তি)", "৫ম ঘৰ (সন্তান ভাৱ - বিদ্যা, বুদ্ধি, প্ৰেম আৰু পূৰ্বপুণ্য)", "৬ষ্ঠ ঘৰ (ৰিপু ভাৱ - ৰোগ, ঋণ, শত্ৰু আৰু প্ৰতিযোগিতা)",
        "৭ম ঘৰ (জায়া ভাৱ - বিবাহ, জীৱনসংগী আৰু অংশীদাৰীত্ব)", "৮ম ঘৰ (আয়ু ভাৱ - দীৰ্ঘায়ু, গুপ্ত বিদ্যা আৰু আকস্মিক পৰিৱৰ্তন)", "৯ম ঘৰ (ভাগ্য ভাৱ - ধৰ্ম, পিতৃ, উচ্চ শিক্ষা আৰু সৌভাগ্য)",
        "১০ম ঘৰ (কৰ্ম ভাৱ - বৃত্তি, পদবী, সন্মান আৰু সামাজিক খ্যাতি)", "১১তম ঘৰ (লাভ ভাৱ - আয়, ইচ্ছাপূৰণ আৰু জ্যেষ্ঠ ভাতৃ-মিত্ৰ)", "১২তম ঘৰ (ব্যয় ভাৱ - খৰচ, বিদেশ যাত্ৰা, শয্যাসুখ আৰু মোক্ষ)"
    ];

    const rashiDetails = {
        "Aries": { asName: "মেষ", lord: "মংগল (Mars)", element: "অগ্নি", trait: "উদ্যমী, সাহসী আৰু স্বতন্ত্ৰ নেতৃত্বপ্ৰদানকাৰী শক্তি" },
        "Taurus": { asName: "বৃষ", lord: "শুক্ৰ (Venus)", element: "পৃথিৱী", trait: "স্থায়িত্ব, ধৈৰ্যশীলতা, আৰ্থিক সুদৃঢ়তা আৰু শিল্পীসুলভ মনোভাৱ" },
        "Gemini": { asName: "মিথুন", lord: "বুধ (Mercury)", element: "বায়ু", trait: "বৌদ্ধিক চাতুৰ্য, উন্নত যোগাযোগ দক্ষতা আৰু বহুমুখী প্ৰতিভা" },
        "Cancer": { asName: "কৰ্কট", lord: "চন্দ্ৰ (Moon)", element: "জল", trait: "গভীৰ সংবেদনশীলতা, যত্নশীল স্বভাৱ আৰু মানসিক অন্তৰ্দৃষ্টি" },
        "Leo": { asName: "সিংহ", lord: "সূৰ্য (Sun)", element: "অগ্নি", trait: "আত্মবিশ্বাস, ৰাজকীয় ব্যক্তিত্ব, উচ্চাকাংক্ষা আৰু উদাৰতা" },
        "Virgo": { asName: "কন্যা", lord: "বুধ (Mercury)", element: "পৃথিৱী", trait: "বিশ্লেষণাত্মক বুদ্ধি, শৃংখলাবদ্ধতা আৰু বাস্তৱবাদী দৃষ্টিভংগী" },
        "Libra": { asName: "তুলা", lord: "শুক্ৰ (Venus)", element: "বায়ু", trait: "ন্যায়পৰায়ণতা, কূটনৈতিক দক্ষতা আৰু সুষম আচৰণ" },
        "Scorpio": { asName: "বৃশ্চিক", lord: "মংগল (Mars)", element: "জল", trait: "গভীৰ সংকল্পশক্তি, গৱেষণামূলক মন আৰু অদম্য সাহস" },
        "Sagittarius": { asName: "ধনু", lord: "বৃহস্পতি (Jupiter)", element: "অগ্নি", trait: "দাৰ্শনিক চিন্তা, সততা, আশাবাদ আৰু ধৰ্মীয় নিষ্ঠা" },
        "Capricorn": { asName: "মকৰ", lord: "শনি (Saturn)", element: "পৃথিৱী", trait: "কঠোৰ পৰিশ্ৰম, কৰ্তব্যনিষ্ঠা, ধৈৰ্য আৰু দীর্ঘম্যাদী সফলতা" },
        "Aquarius": { asName: "কুম্ভ", lord: "শনি (Saturn)", element: "বায়ু", trait: "মানৱতাবাদী চিন্তা, উদ্ভাৱনী শক্তি আৰু গভীৰ দূৰদৰ্শিতা" },
        "Pisces": { asName: "মীন", lord: "বৃহস্পতি (Jupiter)", element: "জল", trait: "আধ্যাত্মিকতা, সৃজনশীল কল্পনাশক্তি আৰু দয়ালু স্বভাৱ" }
    };

    const houseDomainNamesAs = [
        "দৈহিক গঠন, আত্মবিশ্বাস আৰু সামগ্ৰিক ব্যক্তিত্ব",
        "ধন সঞ্চয়, পাৰিবাৰিক ঐতিহ্য আৰু বাণীৰ প্ৰভাৱ",
        "সাহস, স্ব-উদ্যোগ, যোগাযোগ আৰু ভাতৃ-ভগ্নীৰ সম্পৰ্ক",
        "মানসিক শান্তি, মাতৃ সুখ, ভূমি-গৃহ আৰু বাহন",
        "উচ্চ মেধা, সৃজনশীলতা, প্ৰেম আৰু সন্তান সুখ",
        "ৰোগ প্ৰতিৰোধ, শত্ৰু দমন আৰু প্ৰতিযোগিতামূলক জয়",
        "দাম্পত্য জীৱন, জীৱনসংগী আৰু ব্যৱসায়িক অংশীদাৰীত্ব",
        "দীৰ্ঘায়ু, গৱেষণামূলক প্রজ্ঞা আৰু আকস্মিক পৰিৱৰ্তন",
        "সৌভাগ্য, ধৰ্মীয় চেতনা, উচ্চ শিক্ষা আৰু গুৰু কৃপা",
        "কৰ্মক্ষেত্ৰ, বৃত্তিগত পদবী, খ্যাতি আৰু সামাজিক প্ৰতিষ্ঠা",
        "আয়ৰ উৎস, আৰ্থিক লাভ আৰু মনোবাঞ্ছা পূৰণ",
        "শুভ ব্যয়, দূৰ ভ্ৰমণ, বিদেশ সংযোগ আৰু আধ্যাত্মিক মুক্তি"
    ];

    const lordPlacedInHouseMeaningsAs = {
        1: "আপোনাৰ নিজস্ব প্রচেষ্টা, ব্যক্তিত্ব আৰু আত্মবলৰ জৰিয়তে পোনপটীয়াকৈ বিকশিত হ'ব",
        2: "আৰ্থিক সঞ্চয়, পাৰিবাৰিক সহযোগিতা আৰু আপোনাৰ মিঠা অথচ স্পষ্ট কথনশৈলীৰ সৈতে ঘনিষ্ঠভাৱে জড়িত থাকিব",
        3: "আপোনাৰ সাহস, কঠোৰ উদ্যোগ, ভ্ৰমণ আৰু নিজৰ বাহুবলৰ দ্বাৰা বিশেষভাৱে ফলপ্ৰসূ হ'ব",
        4: "গৃহ সুখ, মাতৃৰ আশীৰ্বাদ, মাটি-বাৰী আৰু মানসিক স্থিৰতাৰ মাধ্যমেৰে সুন্দৰ ৰূপত ফুটি উঠিব",
        5: "আপোনাৰ তীক্ষ্ণ বুদ্ধিমত্তা, পূৰ্বপুণ্য, শিক্ষা আৰু সৃজনশীল সিদ্ধান্তৰ দ্বাৰা সমৃদ্ধ হ'ব",
        6: "সংঘাত জয়, কঠোৰ শৃংখলা আৰু প্রতিযোগিতামূলক মনোভাৱৰ জৰিয়তে ক্ৰমান্বয়ে শক্তিশালী হৈ উঠিব",
        7: "দাম্পত্য জীৱন (বা ঘনিষ্ঠ সম্পৰ্ক), জীৱনসংগীৰ সহযোগিতা আৰু সামাজিক বা ব্যৱসায়িক অংশীদাৰীত্বৰ দ্বাৰা উদ্ভাসিত হ'ব",
        8: "গভীৰ ধৈৰ্য, গৱেষণামূলক দৃষ্টিভংগী আৰু জীৱনৰ আকস্মিক সুযোগসমূহৰ মাজেৰে ফলদায়ক হ'ব",
        9: "ভাগ্যৰ সহযোগিতা, ধৰ্মীয় নিষ্ঠা আৰু পিতৃ-গুৰুজনৰ আশীৰ্বাদত বিশেষভাৱে উজ্জ্বল হ'ব",
        10: "আপোনাৰ কৰ্মক্ষেত্ৰ, বৃত্তিগত দক্ষতা আৰু সামাজিক মান-মৰ্যাদাৰ সৈতে পোনপটীয়াকৈ সংযুক্ত হৈ থাকিব",
        11: "একাধিক উৎসৰ পৰা ধন লাভ, প্ৰভাৱশালী মিত্ৰৰ সহযোগ আৰু ইচ্ছাপূৰণৰ যোগেদি পূৰ্ণতা লাভ কৰিব",
        12: "দূৰ স্থানৰ সংযোগ, ত্যাগ, আধ্যাত্মিক চিন্তা আৰু সুপৰিকল্পিত ব্যৱস্থাপনাৰ দ্বাৰা পৰিচালিত হ'ব"
    };

    const buildHouseCards = (startHouse, endHouse) => {
        let cardsHtml = "";
        for (let i = startHouse; i <= endHouse; i++) {
            const rashiEn = getHouseRashiEn(i);
            const rInfo = rashiDetails[rashiEn] || { asName: rashiEn, lord: "গ্ৰহ", element: "অগ্নি", trait: "বিশেষ জ্যোতিষীয় প্ৰভাৱ" };
            const lordKey = getHouseLordKey(i);
            const lordObj = chart.planets[lordKey] || { rashi: "Aries", rashi_no: 1, nakshatra: "অশ্বিনী" };
            const lordHouseNo = getPlanetHouse(lordObj.rashi_no);
            const lordRashiAs = rashiAsMap[lordObj.rashi] || lordObj.rashi;
            const hasPlanets = hFull[i] && hFull[i].length > 0;
            const pInH = hasPlanets ? hFull[i].join(', ') : "কোনো গ্ৰহ নাই (ভাৱাধিপতিৰ দ্বাৰা নিয়ন্ত্ৰিত)";

            const planetImpact = hasPlanets
                ? `এই ${toAsDigits(i)} নং ঘৰত পোনপটীয়াকৈ <strong>${pInH}</strong> অৱস্থান কৰিছে আৰু ভাৱাধিপতি <strong>${rInfo.lord}</strong> কুণ্ডলীৰ <strong>${toAsDigits(lordHouseNo)} নং ঘৰত (${lordRashiAs} ৰাশিত)</strong> স্থিত হৈছে। এই দ্বৈত সংযোগৰ বাবে ${houseDomainNamesAs[i - 1]}ৰ ক্ষেত্ৰত আপুনি অত্যন্ত সক্ৰিয়, ফলপ্ৰসূ আৰু প্ৰত্যক্ষ অভিজ্ঞতা লাভ কৰিব।`
                : `এই ঘৰত কোনো গ্ৰহ পোনপটীয়াকৈ নাথাকিলেও ইয়াৰ অধিপতি গ্ৰহ <strong>${rInfo.lord}</strong> কুণ্ডলীৰ <strong>${toAsDigits(lordHouseNo)} নং ঘৰত (${lordRashiAs} ৰাশিত, ${lordObj.nakshatra} নক্ষত্ৰত)</strong> অৱস্থান কৰি এই ভাৱক নিয়ন্ত্ৰণ কৰিছে। সেয়েহে আপোনাৰ ${houseDomainNamesAs[i - 1]} ${lordPlacedInHouseMeaningsAs[lordHouseNo] || "সুন্দৰভাৱে পৰিচালিত হ'ব"}।`;

            cardsHtml += `
            <div class="info-card house-card" style="margin: 5px 0; padding: 7px 12px;">
                <div class="card-title" style="font-size: 14.5px; margin-bottom: 3px;">${houseNames[i - 1]}</div>
                <div class="card-content" style="font-size: 12.6px; line-height: 1.38;">
                    <div class="badge-box" style="margin-bottom: 6px; font-size: 12.5px; color: #5c3a21; background: rgba(139,0,0,0.05); padding: 4px 8px; border-radius: 4px; border: 1px dashed #d4b483;">
                        <strong>উদিত ৰাশি:</strong> ${rInfo.asName} (${rInfo.element} তত্ত্ব) &nbsp;|&nbsp; 
                        <strong>ভাৱাধিপতি:</strong> ${rInfo.lord} (${toAsDigits(lordHouseNo)} নং ঘৰত) &nbsp;|&nbsp; 
                        <strong>অৱস্থিত গ্ৰহ:</strong> ${pInH}
                    </div>
                    <div style="margin-top: 4px; line-height: 1.45;">
                        <p style="margin-bottom: 3px;"><strong>• ৰাশি আৰু ভাৱৰ স্বকীয় প্ৰকৃতি:</strong> আপোনাৰ কুণ্ডলীৰ ${toAsDigits(i)} নং ঘৰত <strong>${rInfo.asName}</strong> ৰাশি উদিত হোৱাৰ বাবে ${houseDomainNamesAs[i - 1]}ৰ ক্ষেত্ৰত ${rInfo.trait} স্পষ্টৰূপে প্ৰতিফলিত হ'ব।</p>
                        <p style="margin-bottom: 0;"><strong>• ভাৱাধিপতি আৰু গ্ৰহ স্থিতিৰ ফল:</strong> ${planetImpact}</p>
                    </div>
                </div>
            </div>`;
        }
        return cardsHtml;
    };

    const page6Houses1 = `
    <div class="page page-break">
        <h2 class="section-title">❁ দ্বাদশ ভাৱৰ বিস্তৃত বিশ্লেষণ (১ম - ৪ৰ্থ ঘৰ) ❁</h2>
        <div class="text-section">বৈদিক জ্যোতিষত জন্ম কুণ্ডলীৰ ১২ টা ঘৰে মানৱ জীৱনৰ ১২ টা মূল স্তম্ভক নিৰ্দেশ কৰে। আপোনাৰ <strong>${ascRashiName} লগ্ন</strong> অনুসৰি প্ৰতিটো ঘৰৰ উদিত ৰাশি, ভাৱাধিপতিৰ অৱস্থান আৰু গ্ৰহৰ স্থিতিৰ গভীৰ বিশ্লেষণ তলত দিয়া হ'ল:</div>
        ${buildHouseCards(1, 4)}
    </div>`;

    const page7Houses2 = `
    <div class="page page-break">
        <h2 class="section-title">❁ দ্বাদশ ভাৱৰ বিস্তৃত বিশ্লেষণ (৫ম - ৮ম ঘৰ) ❁</h2>
        ${buildHouseCards(5, 8)}
    </div>`;

    const page8Houses3 = `
    <div class="page page-break">
        <h2 class="section-title">❁ দ্বাদশ ভাৱৰ বিস্তৃত বিশ্লেষণ (৯ম - ১২তম ঘৰ) ❁</h2>
        ${buildHouseCards(9, 12)}
    </div>`;

    // --- Dynamic Chart-Driven Lifetime Roadmap (tied to Customer's Dashas & House Lords) ---
    const getDashaLordForYear = (targetYr) => {
        for (const dItem of (chart.dashas || [])) {
            const sy = parseInt(String(dItem.start_date).slice(0, 4), 10) || bYear;
            const ey = parseInt(String(dItem.end_date).slice(0, 4), 10) || (bYear + 10);
            if (targetYr >= sy && targetYr <= ey) {
                return dItem.lord;
            }
        }
        return currentDasha || "Jupiter";
    };

    const dashaFocusFlavorAs = {
        Sun: "আত্মমৰ্যাদা বৃদ্ধি, চৰকাৰী বা উচ্চস্তৰীয় সংযোগ, নেতৃত্ব লাভ আৰু পিতৃ-কৰ্মক্ষেত্ৰত বিশেষ সন্মান অৰ্জন",
        Moon: "মানসিক সৃজনশীলতা, পাৰিবাৰিক সুখ, জনপ্ৰিয়তা বৃদ্ধি, নতুন ভ্ৰমণ আৰু আৰ্থিক প্রবাহৰ সম্প্ৰসাৰণ",
        Mars: "অদম্য সাহস, নিজা উদ্যোগত সফলতা, ভূমি বা গৃহ নিৰ্মাণৰ পদক্ষেপ আৰু প্ৰতিযোগিতাত বিজয়",
        Mercury: "ব্যৱসায়িক কৌশল, বৌদ্ধিক চাতুৰ্য, শিক্ষা-বাণিজ্যত অগ্ৰগতি আৰু নতুন চুক্তিৰ জৰিয়তে ধন উপাৰ্জন",
        Jupiter: "দেৱগুৰুৰ কৃপাত ভাগ্যোদয়, আৰ্থিক সমৃদ্ধি, পদোন্নতি, বিবাহ/সন্তান সুখ আৰু সমাজত উচ্চ সন্মান লাভ",
        Venus: "সুখ-স্বাচ্ছন্দ্য বৃদ্ধি, প্ৰেম আৰু দাম্পত্য আনন্দ, বাহন বা ঘৰ সজ্জা আৰু কলা/বাণিজ্যিক ক্ষেত্ৰত উন্নতি",
        Saturn: "কঠোৰ পৰিশ্ৰমৰ স্থায়ী ফল লাভ, কৰ্মক্ষেত্ৰত সুদৃঢ় আসন, স্থাৱৰ সম্পত্তি গঠন আৰু দীর্ঘম্যাদী নিৰাপত্তা",
        Rahu: "আকস্মিক ভাগ্য পৰিৱৰ্তন, আধুনিক প্ৰযুক্তি বা ব্যৱসায়ত ডাঙৰ সুযোগ আৰু পূৰ্বৰ সীমাবদ্ধতা অতিক্ৰম কৰি উত্থান",
        Ketu: "আধ্যাত্মিক পৰিপক্কতা, বিশেষজ্ঞমূলক জ্ঞান, গুপ্ত বাধা নিবাৰণ আৰু অন্তৰ্দৃষ্টিৰে সঠিক জীৱন সিদ্ধান্ত গ্ৰহণ"
    };

    const buildDynamicMilestone = (startAge, endAge, phaseTitle, badgeTitle, badgeStyle, titleColor, houseFocusNum) => {
        const sYr = bYear + startAge;
        const eYr = endAge === Infinity ? (bYear + 75) : (bYear + endAge);
        const midYr = Math.floor((sYr + Math.min(eYr, bYear + 70)) / 2);
        const mLord = getDashaLordForYear(midYr);
        const mLordAs = planetNames[mLord] || mLord;
        const mLordH = getPlanetHouse(chart?.planets?.[mLord]?.rashi_no);
        const mLordRashiAs = rashiAsMap[chart?.planets?.[mLord]?.rashi] || "";
        const focusRashiEn = getHouseRashiEn(houseFocusNum);
        const focusRashiInfo = rashiDetails[focusRashiEn] || rashiDetails["Aries"];
        const yearRangeText = endAge === Infinity ? `প্ৰায় ${toAsDigits(sYr)} চনৰ পৰা` : `প্ৰায় ${toAsDigits(sYr)}–${toAsDigits(eYr)} চন`;

        return {
            startAge,
            endAge,
            titleText: endAge === Infinity ? `বয়স ${toAsDigits(startAge)}+ বছৰ (${phaseTitle})` : `বয়স ${toAsDigits(startAge)}–${toAsDigits(endAge)} বছৰ (${phaseTitle})`,
            yearRangeText,
            badgeTitle: `${badgeTitle} • প্রভাৱী দশা: ${mLordAs}`,
            badgeStyle,
            titleColor,
            content: `• <strong>কেন্দ্ৰীয় দশা আৰু গ্ৰহ সংযোগ (${mLordAs} গ্ৰহ — কুণ্ডলীৰ ${toAsDigits(mLordH)} নং ঘৰত, ${mLordRashiAs} ৰাশিত):</strong> আপোনাৰ জন্ম কুণ্ডলীত এই কালছোৱাত <strong>${mLordAs}</strong> গ্ৰহৰ বিশেষ প্রভাৱ সক্রিয় থাকিব, যাৰ মূল ফল হৈছে— ${dashaFocusFlavorAs[mLord] || "জীৱনত স্থায়িত্ব আৰু উন্নতি"}।<br>• <strong>${toAsDigits(houseFocusNum)} নং ভাব (${focusRashiInfo.asName} ৰাশি) ৰ বিশেষ ফল:</strong> এই বয়সত আপোনাৰ ${houseDomainNamesAs[houseFocusNum - 1]}ৰ ক্ষেত্ৰত ${focusRashiInfo.trait} স্পষ্ট হ'ব আৰু অধিপতি <strong>${focusRashiInfo.lord}</strong> ৰ সহযোগত আপুনি এই পৰ্যায়ৰ লক্ষ্যসমূহ সফলতাৰে পূৰণ কৰিব পাৰিব।`
        };
    };

    const allMilestones = [
        buildDynamicMilestone(18, 22, "শিক্ষা, মেধা বিকাশ আৰু লক্ষ্য নিৰ্ধাৰণ", "🌱 বিদ্যাৰ্থী জীৱন আৰু কেৰিয়াৰৰ ভেটি", "border-left-color: #2563eb; background: rgba(37, 99, 235, 0.06);", "#1d4ed8", 5),
        buildDynamicMilestone(23, 25, "প্ৰথম কর্মসংস্থাপন আৰু আত্মনিৰ্ভৰশীলতা", "🌱 কেৰিয়াৰ আৰম্ভণি আৰু প্ৰথম উপাৰ্জন", "border-left-color: #2563eb; background: rgba(37, 99, 235, 0.06);", "#1d4ed8", 3),
        buildDynamicMilestone(26, 31, "কৰ্ম সম্প্ৰসাৰণ, বিবাহ আৰু সামাজিক স্থিতি", "💼 কৰ্মক্ষেত্ৰত স্থিতি আৰু সংসাৰ নিৰ্মাণ", "border-left-color: #2563eb; background: rgba(37, 99, 235, 0.06);", "#1d4ed8", 7),
        buildDynamicMilestone(32, 35, "ভাগ্যোদয় আৰু কেৰিয়াৰৰ সোণালী উত্থান", "🌟 ভাগ্যোদয় আৰু কেৰিয়াৰৰ সোণালী সময়সীমা", "border-left-color: #d97706; background: rgba(217, 119, 6, 0.08);", "#b45309", 10),
        buildDynamicMilestone(36, 39, "স্থায়ী সম্পদ, মাটি-গৃহ নিৰ্মাণ আৰু বাহন সুখ", "🏡 স্থাৱৰ সম্পত্তি আৰু পাৰিবাৰিক সমৃদ্ধি", "border-left-color: #0d9488; background: rgba(13, 148, 136, 0.06);", "#0f766e", 4),
        buildDynamicMilestone(40, 47, "স্থায়ী আৰ্থিক সমৃদ্ধি আৰু উচ্চ সামাজিক প্ৰভাৱ", "💎 অৰ্থনৈতিক নিৰাপত্তা আৰু সামাজিক সন্মান", "border-left-color: #059669; background: rgba(5, 150, 105, 0.08);", "#047857", 11),
        buildDynamicMilestone(48, 55, "পৰিপক্ক নেতৃত্ব, মান-মৰ্যাদা আৰু সন্তানৰ সাফল্য", "👑 পৰিপক্ক স্থিতি আৰু উত্তৰাধিকাৰ গঢ়ন", "border-left-color: #7c3aed; background: rgba(124, 58, 237, 0.06);", "#6d28d9", 9),
        buildDynamicMilestone(56, 62, "মানসিক প্ৰশান্তি, তীৰ্থভ্ৰমণ আৰু পুণ্যফল ভোগ", "🌿 আত্মিক শান্তি আৰু সামাজিক উপদেষ্টা", "border-left-color: #0284c7; background: rgba(2, 132, 199, 0.06);", "#0369a1", 2),
        buildDynamicMilestone(63, Infinity, "পৰিপূৰ্ণ জীৱন তৃপ্তি আৰু নিৰুদ্বিগ্ন বাৰ্ধক্য", "🕊️ সুৰক্ষিত অৱসৰ আৰু আধ্যাত্মিক আনন্দ", "border-left-color: #4b5563; background: rgba(75, 85, 99, 0.06);", "#374151", 12)
    ];

    let forwardMilestones = allMilestones.filter(m => m.endAge >= clientAge);
    if (forwardMilestones.length === 0) {
        forwardMilestones = allMilestones.slice(-4);
    }

    let p1Count = forwardMilestones.length >= 6 ? 3 : Math.ceil(forwardMilestones.length / 2);
    let p1Milestones = forwardMilestones.slice(0, p1Count);
    let p2Milestones = forwardMilestones.slice(p1Count);

    let p1StartAge = p1Milestones[0].startAge;
    let p1EndAge = p1Milestones[p1Milestones.length - 1].endAge;
    let p1RangeStr = p1EndAge === Infinity ? `${toAsDigits(p1StartAge)}+ বছৰ` : `${toAsDigits(p1StartAge)}–${toAsDigits(p1EndAge)} বছৰ`;

    let p2StartAge = p2Milestones.length > 0 ? p2Milestones[0].startAge : p1EndAge + 1;
    let p2EndAge = p2Milestones.length > 0 ? p2Milestones[p2Milestones.length - 1].endAge : Infinity;
    let p2RangeStr = p2EndAge === Infinity ? `${toAsDigits(p2StartAge)}+ বছৰ` : `${toAsDigits(p2StartAge)}–${toAsDigits(p2EndAge)} বছৰ`;

    let renderMilestoneCards = (mList, startIndex) => {
        return mList.map((m, idx) => {
            let overallIdx = startIndex + idx;
            let isCurrent = (m.startAge <= clientAge && clientAge <= m.endAge);
            let badgeTitle = isCurrent ? `📍 বৰ্তমান চলিত জীৱন পৰ্ব (${m.badgeTitle})` : m.badgeTitle;
            let badgeStyle = isCurrent ? `border-left-color: #2563eb; background: rgba(37, 99, 235, 0.08);` : m.badgeStyle;
            let titleColor = isCurrent ? `#1d4ed8` : m.titleColor;

            return `
        <div class="sub-heading" style="margin-top: 10px;">${toAsDigits(overallIdx)}. ${m.titleText} (${m.yearRangeText})</div>
        <div class="info-card" style="${badgeStyle} margin: 6px 0; padding: 10px 14px;">
            <div class="card-title" style="color: ${titleColor}; font-size: 15px; margin-bottom: 4px;">${badgeTitle}</div>
            <div class="card-content" style="font-size: 12.6px; line-height: 1.38;">
                ${m.content}
            </div>
        </div>`;
        }).join("");
    };

    const page9LifetimeRoadmapPart1 = `
    <div class="page page-break">
        <h2 class="section-title">❁ বৰ্তমান আৰু ভৱিষ্যতৰ ভাগ্যোদয় ৰোডমেপ (১ম খণ্ড: ${p1RangeStr}) ❁</h2>
        <div class="shloka">"ভাগ্যং ফলতি সৰ্বত্ৰ ন বিদ্যা ন চ পৌৰুষম্।"</div>
        <div class="text-section">
            আপোনাৰ <strong>${ascRashiName} লগ্ন</strong>, <strong>${moonRashiName} ৰাশি (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু বিংশোত্তৰী মহাদশা চক্ৰৰ আধাৰত ${clientAge < 1 ? 'জন্মৰ পৰা' : `আপোনাৰ বৰ্তমান বয়স (${toAsDigits(clientAge)} বছৰ)ৰ পৰা`} আৰম্ভ কৰি অনাগত ভৱিষ্যতৰ ব্যক্তিগতকৃত সময়সীমাসমূহ তলত বিশ্লেষণ কৰা হ'ল:
        </div>
        ${renderMilestoneCards(p1Milestones, 1)}
    </div>`;

    const page9LifetimeRoadmapPart2 = p2Milestones.length === 0 ? '' : `
    <div class="page page-break">
        <h2 class="section-title">❁ বৰ্তমান আৰু ভৱিষ্যতৰ ভাগ্যোদয় ৰোডমেপ (২য় খণ্ড: ${p2RangeStr}) ❁</h2>
        ${renderMilestoneCards(p2Milestones, p1Milestones.length + 1)}
    </div>`;

    const tenthRashi = getHouseRashiEn(10);
    const secondRashi = getHouseRashiEn(2);
    const eleventhRashi = getHouseRashiEn(11);
    const fourthRashi = getHouseRashiEn(4);
    const sixthRashi = getHouseRashiEn(6);
    const eighthRashi = getHouseRashiEn(8);
    const ninthRashi = getHouseRashiEn(9);

    const sunHouse = getPlanetHouse(chart?.planets?.Sun?.rashi_no);
    const moonHouse = getPlanetHouse(chart?.planets?.Moon?.rashi_no);
    const saturnHouse = getPlanetHouse(chart?.planets?.Saturn?.rashi_no);
    const jupiterHouse = getPlanetHouse(chart?.planets?.Jupiter?.rashi_no);
    const mercuryHouse = getPlanetHouse(chart?.planets?.Mercury?.rashi_no);
    const venusHouse = getPlanetHouse(chart?.planets?.Venus?.rashi_no);
    const marsHouse = getPlanetHouse(chart?.planets?.Mars?.rashi_no);
    const rahuHouse = getPlanetHouse(chart?.planets?.Rahu?.rashi_no);

    const tenthLordKey = getHouseLordKey(10);
    const tenthLordHouse = getHouseLordPlacedInHouse(10);
    const secondLordKey = getHouseLordKey(2);
    const secondLordHouse = getHouseLordPlacedInHouse(2);
    const fourthLordKey = getHouseLordKey(4);
    const fourthLordHouse = getHouseLordPlacedInHouse(4);
    const eleventhLordKey = getHouseLordKey(11);
    const eleventhLordHouse = getHouseLordPlacedInHouse(11);

    const careerByTenthRashi = {
        "Aries": { asName: "মেষ", lord: "মংগল (Mars)", nature: "উদ্যমী, সাহসী আৰু নেতৃত্বপ্ৰদানকাৰী। নিজা সিদ্ধান্ত আৰু সক্ৰিয়তাৰে কৰ্মক্ষেত্ৰত বিশেষ সফলতা।", fields: "প্ৰতিৰক্ষা, পুলিচ/প্ৰশাসন, ইঞ্জিনিয়াৰিং, ৰিয়েল এষ্টেট, নিৰ্মাণ কাৰ্য, ক্ৰীড়া আৰু নিজা উদ্যোগ।" },
        "Taurus": { asName: "বৃষ", lord: "শুক্ৰ (Venus)", nature: "ধৈৰ্যশীল, সুপৰিকল্পিত আৰু আৰ্থিকভাৱে সুদৃঢ় বৃত্তিগত ব্যক্তিত্ব।", fields: "বেংকিং, ফাইনেন্স, হোটেল-ৰেষ্টুৰেণ্ট, ফেশ্বন/অলংকাৰ, কৃষি বাণিজ্য আৰু চৰকাৰী কোষাগাৰ।" },
        "Gemini": { asName: "মিথুন", lord: "বুধ (Mercury)", nature: "বৌদ্ধিক চাতুৰ্য, উন্নত যোগাযোগ আৰু বহুমুখী কৰ্ম-প্ৰতিভা।", fields: "তথ্য-প্ৰযুক্তি (IT), সাংবাদিকতা/মিডিয়া, একাউণ্টিং, মাৰ্কেটিং, ওকালতি, শিক্ষকতা আৰু পৰামৰ্শদাতা।" },
        "Cancer": { asName: "কৰ্কট", lord: "চন্দ্ৰ (Moon)", nature: "জনসাধাৰণৰ মন সহজে বুজি পোৱা, মৰমিয়াল আৰু দায়িত্বশীল কৰ্ম-স্বভাৱ।", fields: "চিকিৎসা, নাৰ্ছিং/ফাৰ্মাচী, শিক্ষা বিভাগ, মানৱ সম্পদ (HR), পৰ্যটন, জল/খাদ্য সংযুক্ত ব্যৱসায় আৰু জনকল্যাণমূলক খণ্ড।" },
        "Leo": { asName: "সিংহ", lord: "সূৰ্য (Sun)", nature: "জন্মগত প্ৰশাসনিক দক্ষতা, আত্মবিশ্বাসী আৰু উচ্চ নেতৃত্বসুলভ ব্যক্তিত্ব।", fields: "চৰকাৰী উচ্চ পদবী (ACS/IAS/প্ৰশাসন), ৰাজনীতি, পৰিচালনা সঞ্চালক, চৰকাৰী ঠিকাদাৰী আৰু ফাৰ্মাচী।" },
        "Virgo": { asName: "কন্যা", lord: "বুধ (Mercury)", nature: "সূক্ষ্মদৰ্শী, নিখুঁত হিচাপী আৰু জটিল সমস্যা সমাধানত বিশেষ পাকৈত।", fields: "বেংকিং, অডিটিং/একাউণ্টিং, ডাটা এনালাইছিছ, কম্পিউটাৰ প্ৰগ্ৰেমিং, চিকিৎসা পৰীক্ষাগাৰ আৰু বাণিজ্যিক ব্যৱসায়।" },
        "Libra": { asName: "তুলা", lord: "শুক্ৰ (Venus)", nature: "কূটনৈতিকভাৱে দক্ষ, ন্যায়পৰায়ণ আৰু জনসংযোগ তথা অংশীদাৰীত্বত সফল।", fields: "আইন আৰু ন্যায়পালিকা, ডিজাইন বা স্থাপত্য, জনসংযোগ (PR), বিলাসী সামগ্ৰীৰ বাণিজ্য আৰু কলা।" },
        "Scorpio": { asName: "বৃশ্চিক", lord: "মংগল (Mars)", nature: "গভীৰ গৱেষণামূলক মন, গোপন কৌশলত দক্ষ আৰু অদম্য সংকল্পশক্তি।", fields: "চিকিৎসা ও অস্ত্ৰোপচাৰ, ফাৰ্মাচী, পুলিচ/চোৰাংচোৱা, তেল-গেছ/খনিজ, বীমা আৰু বৈজ্ঞানিক গৱেষণা।" },
        "Sagittarius": { asName: "ধনু", lord: "বৃহস্পতি (Jupiter)", nature: "জ্ঞানী, দূৰদৰ্শী, নীতিপৰায়ণ আৰু সমাজত আদৰ্শ প্ৰতিষ্ঠা কৰিব পৰা ব্যক্তি।", fields: "শিক্ষা বিভাগ/অধ্যাপনা, বেংকিং, আইন/ন্যায়ালয়, ধৰ্মীয়-সামাজিক সংস্থা, প্ৰকাশন আৰু বিত্তীয় পৰামৰ্শদাতা।" },
        "Capricorn": { asName: "মকৰ", lord: "শনি (Saturn)", nature: "কৰ্মঠ, বাস্তৱবাদী, শৃংখলাবদ্ধ আৰু দীর্ঘম্যাদী বৃত্তিগত সাম্ৰাজ্য গঢ়োঁতা।", fields: "ইঞ্জিনিয়াৰিং, কাৰিকৰী খণ্ড, লোহা-যন্ত্ৰপাতি বা নিৰ্মাণ সামগ্ৰীৰ ব্যৱসায়, স্থাপত্য আৰু চৰকাৰী প্ৰশাসন।" },
        "Aquarius": { asName: "কুম্ভ", lord: "শনি (Saturn)", nature: "আধুনিক চিন্তাধাৰাৰ, উদ্ভাৱনী শক্তিসম্পন্ন আৰু সমাজহিতৈষী কর্মী।", fields: "আধুনিক প্ৰযুক্তি (IT/Telecom), অনলাইন ব্যৱসায়, বৈজ্ঞানিক গৱেষণা, পৰিবহণ আৰু বৃহৎ নেটৱৰ্কিং খণ্ড।" },
        "Pisces": { asName: "মীন", lord: "বৃহস্পতি (Jupiter)", nature: "সৃজনশীল, কল্পনাপ্ৰৱণ আৰু মানুহক পথ প্ৰদৰ্শন কৰিব জনা ব্যক্তিত্ব।", fields: "শিক্ষকতা, চিকিৎসা, সৃজনশীল কলা বা ডিজাইন, আমদানি-ৰপ্তানি, খাদ্য সামগ্ৰী আৰু আধ্যাত্মিক/শৈক্ষিক পৰামৰ্শ।" }
    };
    const cInfo = careerByTenthRashi[tenthRashi] || careerByTenthRashi["Aries"];

    const page10Career = `
    <div class="page page-break">
        <h2 class="section-title">❁ কৰ্মজীৱন, চাকৰি আৰু ব্যৱসায়ৰ মূল দিশ ❁</h2>
        
        <div class="sub-heading">১. দশম ভাৱ আৰু কৰ্মক্ষেত্ৰৰ দিশ</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ জন্ম কুণ্ডলীৰ দশম ভাৱত (কৰ্ম স্থানত) <strong>${cInfo.asName} (${tenthRashi})</strong> ৰাশি উদিত হৈছে আৰু দশম ভাৱাধিপতি <strong>${cInfo.lord}</strong> কুণ্ডলীৰ <strong>${toAsDigits(tenthLordHouse)} নং ঘৰত</strong> অৱস্থিত।<br><br>
                • <strong>কৰ্ম ব্যক্তিত্ব:</strong> ${cInfo.nature}<br>
                • <strong>দশম পতিৰ স্থিতিৰ ফল:</strong> দশম পতি ${toAsDigits(tenthLordHouse)} নং ঘৰত থকাৰ বাবে আপোনাৰ বৃত্তিগত জীৱন ${lordPlacedInHouseMeaningsAs[tenthLordHouse]}। লগতে শনি গ্ৰহ ${toAsDigits(saturnHouse)} নং ঘৰত আৰু সূৰ্য্য ${toAsDigits(sunHouse)} নং ঘৰত অৱস্থিত হোৱাত নিজৰ একাগ্ৰতা আৰু কর্মনিষ্ঠাৰ বলত আপুনি সমাজত এক সুকীয়া মৰ্যাদা লাভ কৰিব।
            </div>
        </div>

        <div class="sub-heading">২. আপোনাৰ বাবে আটাইতকৈ উপযুক্ত বৃত্তি আৰু ক্ষেত্ৰ</div>
        <div class="info-card">
            <div class="card-content">
                দশম ভাৱৰ <strong>${cInfo.asName}</strong> ৰাশি, বুধ (${toAsDigits(mercuryHouse)} নং ঘৰ) আৰু বৃহস্পতি (${toAsDigits(jupiterHouse)} নং ঘৰ) ৰ সংযোগ অনুসৰি তলৰ ক্ষেত্ৰসমূহত আপুনি সৰ্বাধিক সাফল্য আৰু অৰ্থ অৰ্জন কৰিব পাৰিব:<br><br>
                <strong>উপযুক্ত ক্ষেত্ৰসমূহ:</strong> ${cInfo.fields}
            </div>
        </div>

        <div class="sub-heading">৩. চাকৰি নে নিজা ব্যৱসায়: কুণ্ডলী অনুসৰি কোনটো অধিক ফলপ্ৰসূ?</div>
        <div class="info-card">
            <div class="card-title">চাকৰি আৰু চৰকাৰী/বেচৰকাৰী সেৱা (Job & Service Sector)</div>
            <div class="card-content">
                ✓ আপোনাৰ কুণ্ডলীত সূৰ্য্য (${toAsDigits(sunHouse)} নং ঘৰ, ${pSun.rName} ৰাশি), বৃহস্পতি (${toAsDigits(jupiterHouse)} নং ঘৰ) আৰু ৬ষ্ঠ ভাৱত <strong>${rashiAsMap[sixthRashi]}</strong> ৰাশিৰ প্ৰভাৱে সূচায় যে ${rtIsDebil(tenthLordKey) ? "চৰকাৰী বা উচ্চস্তৰীয় প্ৰতিষ্ঠানত পদবী লাভৰ সম্ভাৱনা আছে, কিন্তু দশম পতি নীচ ৰাশিত থকাৰ বাবে ইয়াৰ বাবে অতিৰিক্ত পৰিশ্ৰম, ধৈৰ্য আৰু সঠিক পৰিকল্পনাৰ প্ৰয়োজন হ'ব" : ([1, 5, 6, 9, 10, 11].includes(sunHouse) || [1, 5, 9, 10, 11].includes(jupiterHouse)) ? "চৰকাৰী বা উচ্চস্তৰীয় প্ৰতিষ্ঠানত সন্মানজনক পদবী লাভৰ যোগ প্ৰৱল" : "প্ৰশাসনিক, তদাৰকী বা দক্ষতাভিত্তিক চাকৰিত আপুনি ক্ৰমান্বয়ে উচ্চ স্থান লাভ কৰিব"}।<br>
                ✓ বিশেষকৈ <strong>${planetNames[tenthLordKey]}</strong> আৰু <strong>${currentDashaAs}</strong> ৰ দশা-অন্তৰ্দশাত পদোন্নতি আৰু দৰমহা বৃদ্ধি ক্ষিপ্ৰ হ'ব।
            </div>
        </div>
        <div class="info-card">
            <div class="card-title">নিজা ব্যৱসায় আৰু স্ব-উদ্যোগ (Business & Entrepreneurship)</div>
            <div class="card-content">
                ✓ বাণিজ্যৰ কাৰক বুধ গ্ৰহ <strong>${toAsDigits(mercuryHouse)} নং ঘৰত (${pMerc.rName} ৰাশিত)</strong> আৰু সপ্তম ভাৱত <strong>${rashiAsMap[getHouseRashiEn(7)]}</strong> ৰাশি থকাৰ বাবে ${[1, 2, 3, 7, 10, 11].includes(mercuryHouse) ? "স্বতন্ত্ৰ ব্যৱসায়, বাণিজ্য বা চুক্তিভিত্তিক উদ্যোগত আপোনাৰ বুদ্ধি অত্যন্ত তীক্ষ্ণ আৰু লাভদায়ক হ'ব" : "চাকৰি বা মূল বৃত্তিৰ সমান্তৰালকৈ সুপৰিকল্পিত স্ব-উদ্যোগ আৰু বিনিয়োগৰ জৰিয়তে আপুনি অতিৰিক্ত ধন অৰ্জন কৰিব পাৰিব"}।
            </div>
        </div>
    </div>`;

    // Personalized Wealth & Property Ages derived from Chart Houses & Lords
    // ---- Timing from the Vimshottari dasha/antardasha of the relevant house lords & karakas ----
    const rtDLords = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
    const rtDYears = [7, 20, 6, 10, 7, 18, 16, 19, 17];
    const rtYearMs = 365.2425 * 86400000;
    const rtBirthMs = (chart.dashas && chart.dashas[0]) ? chart.dashas[0].start_ms : Date.now();
    const rtAntardashas = [];
    (chart.dashas || []).forEach(md => {
        const li = rtDLords.indexOf(md.lord);
        if (li < 0) return;
        const full = rtDYears[li];
        let cur = md.end_ms - Math.round(full * rtYearMs);
        for (let j = 0; j < 9; j++) {
            const ai = (li + j) % 9;
            const len = Math.round((full * rtDYears[ai] / 120) * rtYearMs);
            rtAntardashas.push({ maha: md.lord, antar: rtDLords[ai], startMs: cur, endMs: cur + len });
            cur += len;
        }
    });
    const rtOccupants = (h) => ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].filter(k => chart.planets[k] && getPlanetHouse(chart.planets[k].rashi_no) === h);
    // level 2 = both maha & antar lords connected with the matter; level 1 = antar lord strongly connected
    const rtFindWindows = (strongKeys, supportKeys, minAgeYears) => {
        const startFrom = Math.max(Date.now(), rtBirthMs + minAgeYears * rtYearMs);
        const all = [];
        rtAntardashas.forEach(a => {
            if (a.endMs <= startFrom) return;
            const aS = strongKeys.includes(a.antar), mS = strongKeys.includes(a.maha), aP = supportKeys.includes(a.antar), mP = supportKeys.includes(a.maha);
            let level = 0;
            if (aS && (mS || mP)) level = 2; else if (aS || (mS && aP)) level = 1;
            if (level) all.push({ maha: a.maha, antar: a.antar, level: level, startMs: Math.max(a.startMs, startFrom), endMs: a.endMs });
        });
        const near = all.filter(w => w.startMs <= startFrom + 20 * rtYearMs);
        return near.length ? near : all.slice(0, 3);
    };
    const rtAge = (ms) => Math.max(0, Math.round((ms - rtBirthMs) / rtYearMs));
    const rtYr = (ms) => new Date(ms + 5.5 * 3600 * 1000).getUTCFullYear();
    const rtWinLabel = (w) => `${planetNames[w.maha]} মহাদশা • ${planetNames[w.antar]} অন্তৰ্দশা`;
    const rtWinWhen = (w) => `বয়স ${toAsDigits(rtAge(w.startMs))}–${toAsDigits(rtAge(w.endMs))} বছৰ, ${toAsDigits(rtYr(w.startMs))}–${toAsDigits(rtYr(w.endMs))} চন`;
    const rtBestWin = (ws) => ws.find(w => w.level === 2) || ws[0] || null;
    const rtNoWin = "আগন্তুক বছৰকেইটাত এই বিষয়ৰ বাবে বিশেষ দশা-সংযোগ পোৱা নাযায় (ইয়াৰ পাছৰ দশাত চাব লাগিব)";

    const _wealthW = rtBestWin(rtFindWindows([getHouseLordKey(2), getHouseLordKey(11)], ['Jupiter', 'Venus'], 18));
    const _propW = rtBestWin(rtFindWindows([getHouseLordKey(4), 'Mars'], ['Jupiter'], 20));
    const _vehW = rtBestWin(rtFindWindows([getHouseLordKey(4), 'Venus'], ['Jupiter'], 18));
    const wealthWinText = _wealthW ? `${rtWinLabel(_wealthW)} (${rtWinWhen(_wealthW)})` : rtNoWin;
    const propWinText = _propW ? `${rtWinLabel(_propW)} (${rtWinWhen(_propW)})` : rtNoWin;
    const vehWinText = _vehW ? `${rtWinLabel(_vehW)} (${rtWinWhen(_vehW)})` : rtNoWin;

    const investAdviceBySecondRashi = {
        "Aries": "ভূমি, নিৰ্মাণ সামগ্ৰী, কৃষি বা স্বতন্ত্ৰ বাণিজ্যিক আঁচনিত ধন বিনিয়োগ লাভজনক।",
        "Taurus": "সোণ-ৰূপ, ফিক্সড ডিপ'জিট, কৃষিভূমি আৰু স্থায়ী সম্পত্তিত বিনিয়োগ সৰ্বোত্তম।",
        "Gemini": "বাণিজ্যিক ফাণ্ড, তথ্য-প্ৰযুক্তি, শিক্ষা বা ক্ষুদ্ৰ ব্যৱসায়িক সম্প্ৰসাৰণত বিনিয়োগ ফলপ্ৰসূ।",
        "Cancer": "আবাসিক গৃহ, মাটি, দুগ্ধ/কৃষি বা চৰকাৰী সুৰক্ষিত সঞ্চয় আঁচনিত বিনিয়োগ উত্তম।",
        "Leo": "সোণ, চৰকাৰী বণ্ড, মাটি-বাৰী আৰু সন্মানজনক ব্যৱসায়িক প্ৰতিষ্ঠানত বিনিয়োগ শুভ।",
        "Virgo": "বেংকিং সঞ্চয়, বাণিজ্যিক দোকান/গুদাম আৰু সুপৰিকল্পিত মিউচুৱেল/স্থায়ী আঁচনিত লাভ।",
        "Libra": "ব্যৱসায়িক অংশীদাৰীত্ব, অলংকাৰ, বাণিজ্যিক গৃহ বা শৈল্পিক সামগ্ৰীত বিনিয়োগ শুভ।",
        "Scorpio": "ভূমি, খনিজ/ৰাসায়নিক খণ্ড, বীমা আৰু দীর্ঘম্যাদী গোপন সঞ্চয় আঁচনিত বিনিয়োগ ফলদায়ক।",
        "Sagittarius": "শৈক্ষিক প্ৰতিষ্ঠান, সোণ, ভূমি আৰু ধৰ্মসন্মত দীর্ঘম্যাদী বিত্তীয় আঁচনিত বিনিয়োগ উত্তম।",
        "Capricorn": "মাটি-বাৰী, নিৰ্মাণ কাৰ্য, যন্ত্ৰপাতি আৰু স্থায়ী অস্থাৱৰ সম্পত্তিত বিনিয়োগ সৰ্বাধিক লাভজনক।",
        "Aquarius": "আধুনিক প্ৰযুক্তি, পৰিবহণ, সমবায় বা দীর্ঘম্যাদী স্থায়ী ফাণ্ডত বিনিয়োগ ফলপ্ৰসূ।",
        "Pisces": "সঞ্চয় পত্ৰ, সোণ, ভূমি আৰু শৈক্ষিক বা চিকিৎসা সংযুক্ত ক্ষেত্ৰত বিনিয়োগ শুভ।"
    };

    const page11WealthProperty = `
    <div class="page page-break">
        <h2 class="section-title">❁ ধনযোগ, স্থায়ী সম্পত্তি, গৃহ আৰু বাহন যোগ ❁</h2>

        <div class="sub-heading">৪. ধনযোগ আৰু আৰ্থিক সমৃদ্ধি</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ কুণ্ডলীৰ ২য় ভাৱত (ধন স্থানত) <strong>${rashiAsMap[secondRashi]}</strong> ৰাশি (অধিপতি <strong>${planetNames[secondLordKey]}</strong> ${toAsDigits(secondLordHouse)} নং ঘৰত) আৰু ১১তম ভাৱত (লাভ স্থানত) <strong>${rashiAsMap[eleventhRashi]}</strong> ৰাশি (অধিপতি <strong>${planetNames[eleventhLordKey]}</strong> ${toAsDigits(eleventhLordHouse)} নং ঘৰত) অৱস্থিত।<br><br>
                • <strong>ধন প্ৰবাহ আৰু সঞ্চয়ৰ বয়স:</strong> ধনপতি ${toAsDigits(secondLordHouse)} নং ঘৰত আৰু লাভপতি ${toAsDigits(eleventhLordHouse)} নং ঘৰত থকাৰ ফলত আপোনাৰ জীৱনত ধনৰ প্ৰবাহ সচল থাকিব। ধনপতি আৰু লাভপতিৰ দশা-অন্তৰ্দশা অনুসৰি আৰ্থিক স্থায়িত্ব আৰু সঞ্চয় বৃদ্ধিৰ বিশেষ অনুকূল সময়: <strong>${wealthWinText}</strong>।<br>
                • <strong>আয়ৰ বিশেষ উৎস:</strong> মূল বৃত্তিৰ উপৰিও ${houseDomainNamesAs[eleventhLordHouse - 1]}ৰ সৈতে জড়িত দিশৰ পৰা অতিৰিক্ত উপাৰ্জন হোৱাৰ যোগ কুণ্ডলীত বিদ্যমান।
            </div>
        </div>

        <div class="sub-heading">৫. ভূমি, গৃহ নিৰ্মাণ আৰু বাহন ক্ৰয়ৰ ব্যক্তিগত যোগ</div>
        <div class="info-card">
            <div class="card-content">
                কুণ্ডলীৰ ৪ৰ্থ ভাৱত (গৃহ আৰু সম্পত্তি স্থানত) <strong>${rashiAsMap[fourthRashi]}</strong> ৰাশি উদিত হৈছে আৰু চতুৰ্থ পতি <strong>${planetNames[fourthLordKey]}</strong> কুণ্ডলীৰ <strong>${toAsDigits(fourthLordHouse)} নং ঘৰত</strong> অৱস্থিত।<br><br>
                • <strong>মাটি-বাৰী আৰু গৃহযোগ:</strong> ভূমি-কাৰক মংগল (${toAsDigits(marsHouse)} নং ঘৰ) আৰু চতুৰ্থ পতিৰ স্থিতি অনুসৰি নিজৰ উপাৰ্জনেৰে মাটি ক্ৰয় বা পকী গৃহ নিৰ্মাণৰ সপোন পূৰণৰ বাবে চতুৰ্থ পতি আৰু মংগলৰ দশা-অন্তৰ্দশা অনুসৰি অনুকূল সময়: <strong>${propWinText}</strong>।<br>
                • <strong>বাহন সুখ:</strong> বাহন-কাৰক শুক্ৰ গ্ৰহ ${toAsDigits(venusHouse)} নং ঘৰত (${pVen.rName} ৰাশিত) অৱস্থিত; চতুৰ্থ পতি আৰু শুক্ৰৰ দশা-অন্তৰ্দশা অনুসৰি বাহন ক্ৰয়ৰ অনুকূল সময়: <strong>${vehWinText}</strong>।
            </div>
        </div>

        <div class="sub-heading">৬. আপোনাৰ কুণ্ডলী অনুসৰি আৰ্থিক নীতি আৰু বিনিয়োগ পৰামৰ্শ</div>
        <div class="info-card">
            <div class="card-content">
                • <strong>শুভ বিনিয়োগ ক্ষেত্ৰ:</strong> আপোনাৰ ২য় ভাৱৰ ${rashiAsMap[secondRashi]} ৰাশি অনুসৰি— ${investAdviceBySecondRashi[secondRashi] || "ভূমি, সোণ আৰু সুৰক্ষিত দীর্ঘম্যাদী আঁচনিত ধন বিনিয়োগ কৰাটো আপোনাৰ বাবে আটাইতকৈ লাভজনক হ'ব।"}<br>
                • <strong>আৰ্থিক সতৰ্কতা:</strong> কুণ্ডলীৰ ${toAsDigits(getHouseLordPlacedInHouse(12))} নং ভাৱৰ প্ৰভাৱৰ বাবে আৱেগৰ বশৱৰ্তী হৈ বা লিখিত নথি-পত্ৰ অবিহনে কাকো ডাঙৰ অংকৰ ধন ধাৰলৈ নিদিব।
            </div>
        </div>
    </div>`;

    const seventhHouseRashi = getHouseRashiEn(7);
    const fifthHouseRashi = getHouseRashiEn(5);
    const fifthLordKey = getHouseLordKey(5);
    const fifthLordHouse = getHouseLordPlacedInHouse(5);
    const seventhLordKey = getHouseLordKey(7);
    const seventhLordHouse = getHouseLordPlacedInHouse(7);
    const seventhRashiAs = rashiAsMap[seventhHouseRashi] || seventhHouseRashi;

    // 12 Distinct Romance & Emotional Nature Profiles by 5th House Rashi
    const romanceByFifthRashi = {
        "Aries": "প্ৰেমৰ ক্ষেত্ৰত আপুনি অত্যন্ত স্পষ্টবাদী, উৎসাহী আৰু একনিষ্ঠ। আপুনি কৃত্ৰিমতা পচন্দ নকৰে আৰু সংগীৰ প্ৰতি সদায় সুৰক্ষাত্মক মনোভাৱ ৰাখে।",
        "Taurus": "প্ৰেমত আপুনি স্থিৰতা, বিশ্বাস আৰু গভীৰ আৱেগিক নিৰাপত্তা বিচাৰে। এবাৰ সম্পৰ্ক গঢ়ি উঠিলে আপুনি আজীৱন নিষ্ঠাৰে সংগীৰ কাষত থাকে।",
        "Gemini": "প্ৰেমৰ সম্পৰ্কত আপুনি বৌদ্ধিক বুজাবুজি, বন্ধুত্বপূৰ্ণ কথোপকথন আৰু আনন্দময় সান্নিধ্যক সৰ্বাধিক গুৰুত্ব দিয়ে।",
        "Cancer": "আপুনি প্ৰেমত অত্যন্ত সংবেদনশীল, মৰমিয়াল আৰু যত্নশীল। সংগীৰ সৰু সৰু সুখ-দুখবোৰো আপুনি হৃদয়ৰ পৰা অনুভৱ কৰে।",
        "Leo": "প্ৰেমৰ ক্ষেত্ৰত আপুনি উদাৰ, আত্মমৰ্যাদাসম্পন্ন আৰু সম্পূর্ণ নিষ্ঠাৱান। সংগীৰ পৰাও আপুনি সমান সন্মান আৰু আদৰ আশা কৰে।",
        "Virgo": "প্ৰেমত আপুনি কল্পনাতকৈ বাস্তৱিক যত্ন, কৰ্তব্যনিষ্ঠা আৰু পবিত্ৰ আচৰণক অধিক মূল্য দিয়ে। সংগীৰ উন্নতিৰ বাবে আপুনি সদায় সচেষ্ট থাকে।",
        "Libra": "আপুনি স্বভাৱতে ৰোমান্টিক, মাৰ্জিত আৰু সম্পৰ্কত সমতা তথা সৌন্দৰ্য বিচৰা ব্যক্তি। সংগীৰ সৈতে মধুৰ বুজাবুজি বজাই ৰখাত আপুনি পাকৈত।",
        "Scorpio": "প্ৰেমৰ ক্ষেত্ৰত আপোনাৰ আৱেগ অত্যন্ত গভীৰ আৰু একান্ত। আপুনি সম্পৰ্কত সম্পূৰ্ণ সততা বিচাৰে আৰু বিশ্বাসঘাতকতা কেতিয়াও সহ্য নকৰে।",
        "Sagittarius": "প্ৰেমত আপুনি পবিত্ৰতা, খোলা মন আৰু আদৰ্শবাদী চিন্তাক প্রাধান্য দিয়ে। বন্ধুত্ব আৰু পাৰস্পৰিক সন্মান আপোনাৰ সম্পৰ্কৰ মূল ভেটি।",
        "Capricorn": "প্ৰেমৰ সম্পৰ্কত আপুনি গম্ভীৰ, দায়িত্বশীল আৰু দীর্ঘম্যাদী প্রতিশ্রুতিত বিশ্বাসী। কথাৰ সলনি কামেৰে আপুনি নিজৰ ভালপোৱা প্ৰকাশ কৰে।",
        "Aquarius": "প্ৰেমত আপুনি মুক্তমনা, আধুনিক আৰু গভীৰ মানসিক বন্ধুত্বক গুৰুত্ব দিয়ে। সংগীৰ ব্যক্তিস্বাধীনতাক আপুনি সদায় সন্মান জনায়।",
        "Pisces": "আপুনি প্ৰেমত অত্যন্ত আৱেগিক, ত্যাগী আৰু সপোনবিলাসী। নিস্বাৰ্থভাৱে সংগীক মৰম কৰাটো আপোনাৰ অন্তৰৰ স্বাভাৱিক গুণ।"
    };

    const partnerProfiles = {
        "Aries": { look: "সুঠাম দেহ, ক্ৰীড়াসুলভ গঠন, উজ্জ্বল কপাল আৰু তীক্ষ্ণ দৃষ্টি", nature: "উদ্যমী, সাহসী, স্পষ্টবাদী কিন্তু অন্তৰৰ পৰা অত্যন্ত সৰল", career: "প্ৰতিৰক্ষা, ইঞ্জিনিয়াৰিং, প্ৰশাসন বা নিজা ব্যৱসায়", dir: "পূব বা দক্ষিণ-পূব (অগ্নি কোণ) দিশত" },
        "Taurus": { look: "সুন্দৰ মুখমণ্ডল, মাৰ্জিত সাজ-পাৰ, আকৰ্ষণীয় চকু আৰু শান্ত ভংগীমা", nature: "ধৈৰ্যশীল, সংসাৰপ্ৰিয়, কলাত্মক ৰুচিযুক্ত আৰু আৰ্থিকভাৱে সচ্ছল", career: "বেংকিং, ফাইনেন্স, শিক্ষা, কলা বা বাণিজ্য", dir: "দক্ষিণ বা দক্ষিণ-পূব দিশত" },
        "Gemini": { look: "যুৱসুলভ চেহেৰা, হাঁহিমুখীয়া, উজ্জ্বল চকু আৰু সপ্রতিভ ব্যক্তিত্ব", nature: "কথা-বতৰাত পাকৈত, বুদ্ধিমান, শিক্ষিত আৰু মিলনসাৰ", career: "শিক্ষকতা, তথ্য-প্ৰযুক্তি (IT), মিডিয়া, একাউণ্টিং বা ব্যৱসায়", dir: "পশ্চিম বা উত্তৰ-পশ্চিম (বায়ু কোণ) দিশত" },
        "Cancer": { look: "কোমল আৰু চন্দ্ৰসুলভ মুখমণ্ডল, শান্ত আৰু সংবেদনশীল দৃষ্টি", nature: "মৰমিয়াল, আৱেগিক, মাতৃভক্ত আৰু ঘৰুৱা দিশত অত্যন্ত যত্নশীল", career: "চিকিৎসা, শিক্ষা, মানৱ সম্পদ বা চৰকাৰী/সেৱা খণ্ড", dir: "উত্তৰ বা উত্তৰ-পূব (ঈশান) দিশত" },
        "Leo": { look: "আকৰ্ষণীয় আৰু প্ৰভাৱশালী ব্যক্তিত্ব, উন্নত শিৰ আৰু ৰাজকীয় চাল-চলন", nature: "আত্মবিশ্বাসী, স্বাভিমানী, উদাৰ হৃদয়ৰ আৰু নেতৃত্বদক্ষ", career: "চৰকাৰী উচ্চ পদবী, প্ৰশাসন, ৰাজনীতি বা পৰিচালনা", dir: "পূব বা উত্তৰ-পূব দিশত" },
        "Virgo": { look: "পৰিষ্কাৰ-পৰিচ্ছন্ন, মাৰ্জিত, সুশৃংখল আৰু শান্ত চেহেৰা", nature: "বিচক্ষণ, হিচাপী, ব্যৱহাৰিক আৰু পৰিয়ালৰ প্রতি নিষ্ঠাৱান", career: "একাউণ্টিং, বেংকিং, চিকিৎসা, বিশ্লেষণ বা শিক্ষকতা", dir: "দক্ষিণ বা দক্ষিণ-পশ্চিম দিশত" },
        "Libra": { look: "অত্যন্ত সুন্দৰ চেহেৰা, আকৰ্ষণীয় হাঁহি আৰু সমতাপূৰ্ণ শাৰীৰিক গঠন", nature: "ৰোমান্টিক, ন্যায়প্ৰিয়, শান্তিপ্ৰিয় আৰু সামাজিকভাৱে জনপ্ৰিয়", career: "আইন, বাণিজ্য, ডিজাইন, বেংকিং বা জনসংযোগ", dir: "পশ্চিম বা দক্ষিণ-পূব দিশত" },
        "Scorpio": { look: "গভীৰ আৰু আকৰ্ষণীয় চকু, দৃঢ় মুখমণ্ডল আৰু গম্ভীৰ ব্যক্তিত্ব", nature: "আৱেগিকভাৱে গভীৰ, বিশ্বস্ত, সংকল্পবদ্ধ আৰু পৰিশ্ৰমী", career: "চিকিৎসা, গৱেষণা, সুৰক্ষা বিভাগ বা কাৰিকৰী খণ্ড", dir: "উত্তৰ বা উত্তৰ-পশ্চিম দিশত" },
        "Sagittarius": { look: "উচ্চ কপাল, সজীৱ চেহেৰা, মধ্যমীয়া-ওখ গঠন আৰু আশাবাদী দৃষ্টি", nature: "ধাৰ্মিক, সত্যবাদী, জ্ঞানী আৰু পৰিয়ালৰ মান-মৰ্যাদা ৰক্ষাকাৰী", career: "শিক্ষা বিভাগ, আইন, বেংকিং বা উচ্চ পৰামৰ্শদাতা", dir: "উত্তৰ-পূব (ঈশান কোণ) বা পূব দিশত" },
        "Capricorn": { look: "গম্ভীৰ আৰু পৰিপক্ক চেহেৰা, শান্ত অথচ দৃঢ় ভংগীমা", nature: "কৰ্তব্যনিষ্ঠ, ধৈৰ্যশীল, বাস্তৱবাদী আৰু স্থায়ী সম্পৰ্কত বিশ্বাসী", career: "ইঞ্জিনিয়াৰিং, চৰকাৰী খণ্ড, নিৰ্মাণ বা বাণিজ্য", dir: "দক্ষিণ বা পশ্চিম দিশত" },
        "Aquarius": { look: "আধুনিক আৰু ব্যতিক্ৰমী ব্যক্তিত্ব, ওখ গঠন আৰু বুদ্ধিদীপ্ত চকু", nature: "বন্ধুত্বপূৰ্ণ, উদাৰ, মানবতাবাদী আৰু প্রগতিশীল চিন্তাৰ", career: "আধুনিক প্ৰযুক্তি, বৈজ্ঞানিক খণ্ড, শিক্ষা বা সমাজসেৱা", dir: "পশ্চিম বা উত্তৰ-পশ্চিম দিশত" },
        "Pisces": { look: "কোমল মুখমণ্ডল, মায়াবী চকু আৰু শান্ত-সৌম্য চেহেৰা", nature: "দয়ালু, আধ্যাত্মিক, শিল্পীমনস্ক আৰু সংগীৰ প্রতি গভীৰভাৱে সমৰ্পিত", career: "শিক্ষা, স্বাস্থ্যসেৱা, বিত্ত বা সৃজনশীল ক্ষেত্ৰ", dir: "উত্তৰ বা উত্তৰ-পূব (ঈশান) দিশত" }
    };
    const pInfo = partnerProfiles[seventhHouseRashi] || partnerProfiles["Aries"];

    // Compatible Rashis dynamically computed from Customer's Moon Rashi & Lagna
    const compatibleRashisMap = {
        "Aries": "সিংহ, ধনু, মিথুন, কুম্ভ আৰু তুলা ৰাশি",
        "Taurus": "কন্যা, মকৰ, কৰ্কট, মীন আৰু বৃশ্চিক ৰাশি",
        "Gemini": "তুলা, কুম্ভ, মেষ, সিংহ আৰু কন্যা ৰাশি",
        "Cancer": "বৃশ্চিক, মীন, বৃষ, কন্যা আৰু মকৰ ৰাশি",
        "Leo": "মেষ, ধনু, মিথুন, তুলা আৰু বৃশ্চিক ৰাশি",
        "Virgo": "বৃষ, মকৰ, কৰ্কট, বৃশ্চিক আৰু মিথুন ৰাশি",
        "Libra": "মিথুন, কুম্ভ, সিংহ, ধনু আৰু বৃষ ৰাশি",
        "Scorpio": "কৰ্কট, মীন, কন্যা, মকৰ আৰু বৃষ ৰাশি",
        "Sagittarius": "মেষ, সিংহ, তুলা, কুম্ভ আৰু মীন ৰাশি",
        "Capricorn": "বৃষ, কন্যা, বৃশ্চিক, মীন আৰু কৰ্কট ৰাশি",
        "Aquarius": "মিথুন, তুলা, মেষ, ধনু আৰু বৃষ ৰাশি",
        "Pisces": "কৰ্কট, বৃশ্চিক, বৃষ, মকৰ আৰু ধনু ৰাশি"
    };
    const compatibleRashisAs = compatibleRashisMap[moonRashi] || "সিংহ, ধনু, বৃষ আৰু তুলা ৰাশি";

    // classical indicators of a love-linked marriage (5th = romance, 7th = marriage)
    const _loveSignals = [];
    if (fifthLordKey === seventhLordKey) _loveSignals.push('পঞ্চম আৰু সপ্তম দুয়োটা ভাৱৰ অধিপতি একেজন গ্ৰহ');
    else if (fifthLordHouse === seventhLordHouse) _loveSignals.push(`পঞ্চম পতি ${planetNames[fifthLordKey]} আৰু সপ্তম পতি ${planetNames[seventhLordKey]} একেটা ঘৰত (যুতি)`);
    if (Math.abs(fifthLordHouse - seventhLordHouse) === 6) _loveSignals.push('পঞ্চম পতি আৰু সপ্তম পতিৰ পাৰস্পৰিক দৃষ্টি');
    if (fifthLordHouse === 7 || seventhLordHouse === 5) _loveSignals.push(`পঞ্চম আৰু সপ্তম ভাৱৰ অধিপতিৰ স্থান-সম্বন্ধ (পঞ্চম পতি ${toAsDigits(fifthLordHouse)} নং ঘৰত, সপ্তম পতি ${toAsDigits(seventhLordHouse)} নং ঘৰত)`);
    if ([5, 7].includes(venusHouse)) _loveSignals.push(`প্ৰেম-কাৰক শুক্ৰ ${toAsDigits(venusHouse)} নং ভাৱত`);
    if (rtOccupants(5).concat(rtOccupants(7)).includes('Mars') && [5, 7].includes(venusHouse)) _loveSignals.push('শুক্ৰ-মংগলৰ প্ৰভাৱ');
    const hasLoveLink = _loveSignals.length > 0;
    const marriageTypeAssessment = hasLoveLink
        ? `আপোনাৰ কুণ্ডলীত <strong>${_loveSignals.join('; ')}</strong> থকাৰ বাবে <strong>প্ৰেমৰ অন্তত পাৰিবাৰিক সন্মতিৰে বিবাহ (Love-cum-Arranged Marriage)</strong> হোৱাৰ সম্ভাৱনা আছে।`
        : `আপোনাৰ কুণ্ডলীত পঞ্চম পতি <strong>${planetNames[fifthLordKey]}</strong> (${toAsDigits(fifthLordHouse)} নং ঘৰত) আৰু সপ্তম পতি <strong>${planetNames[seventhLordKey]}</strong> (${toAsDigits(seventhLordHouse)} নং ঘৰত)ৰ মাজত প্ৰত্যক্ষ সংযোগ (যুতি, পাৰস্পৰিক দৃষ্টি বা স্থান-সম্বন্ধ) পোৱা নগ'ল; সেয়ে পৰিয়াল আৰু জ্যেষ্ঠজনৰ আশীৰ্বাদেৰে নিৰ্বাচিত <strong>সম্বন্ধভিত্তিক বিবাহ (Arranged Marriage)</strong> আপোনাৰ বাবে অধিক অনুকূল।`;

    // Personalized Marriage Age & Year Window
    const curYrNow = new Date().getFullYear();
    // Marriage timing from dasha: 7th lord, Venus and planets sitting in the 7th are the main significators;
    // 2nd lord, 11th lord and Jupiter support (family expansion / fulfilment of wishes)
    const _marStrong = Array.from(new Set([seventhLordKey, 'Venus'].concat(rtOccupants(7))));
    const _marSupport = Array.from(new Set([getHouseLordKey(2), getHouseLordKey(11), 'Jupiter']));
    const _marWins = rtFindWindows(_marStrong, _marSupport, 18);
    const _marW1 = _marWins[0] || null;
    const _marW2 = _marWins.find(w => w.level === 2 && w !== _marW1) || _marWins.find(w => w !== _marW1) || null;
    const isManglik = [1, 4, 7, 8, 12].includes(marsHouse);
    const _marsRashiEn = chart.planets.Mars.rashi, _marsNo = chart.planets.Mars.rashi_no, _jupNo = chart.planets.Jupiter.rashi_no;
    const _marsOwnOrExalted = ['Aries', 'Scorpio', 'Capricorn'].includes(_marsRashiEn);
    const _jupDiff = ((_marsNo - _jupNo) + 12) % 12;                       // 0 = conjunct; 4,6,8 = Jupiter's 5th/7th/9th aspect
    const _jupHelps = [0, 4, 6, 8].includes(_jupDiff);
    const _manglikRelief = [];
    if (_marsOwnOrExalted) _manglikRelief.push(`মংগল নিজৰ বা উচ্চ ৰাশি (${pMars.rName})ত থকা`);
    if (_jupHelps) _manglikRelief.push(`গুৰু বৃহস্পতিৰ সংযোগ বা দৃষ্টি মংগলৰ ওপৰত পৰা`);
    const manglikAnalysis = isManglik
        ? `আপোনাৰ জন্ম কুণ্ডলীত মংগল গ্ৰহ <strong>${toAsDigits(marsHouse)} নং ঘৰত (${pMars.rName} ৰাশিত)</strong> থকাৰ বাবে <strong>মাংগলিক প্ৰভাৱ</strong> পৰিলক্ষিত হৈছে। ইয়াৰ ফলত কেতিয়াবা তাৎক্ষণিক খং বা মতানৈক্য হ'ব পাৰে। ${_manglikRelief.length ? `কিন্তু <strong>${_manglikRelief.join(' আৰু ')}</strong> বাবে এই দোষ বহুলাংশে প্ৰশমিত হৈছে।` : 'কুণ্ডলীত এই দোষ প্ৰশমিত কৰা কোনো বিশেষ যোগ (স্বক্ষেত্ৰ/উচ্চ মংগল বা গুৰুৰ দৃষ্টি) পোৱা যোৱা নাই; সেয়ে বিবাহৰ পূৰ্বে দুয়োজনৰ কুণ্ডলী মিলান কৰি লোৱা উচিত।'} মঙলবাৰে হনুমান চালিছা পাঠ কৰাটো মংগলজনক।`
        : `আপোনাৰ জন্ম কুণ্ডলীত মংগল গ্ৰহ <strong>${toAsDigits(marsHouse)} নং ঘৰত (${pMars.rName} ৰাশিত)</strong> অৱস্থিত। বৈদিক গণনা অনুসৰি (লগ্নৰ পৰা মংগল ১, ৪, ৭, ৮, ১২ নং ঘৰত থাকিলে মাংগলিক) আপোনাৰ কুণ্ডলীত <strong>মাংগলিক দোষ নাই</strong>। সপ্তম ভাৱত ${seventhRashiAs} ৰাশিৰ প্ৰভাৱত দাম্পত্য জীৱন শান্তিপূৰ্ণ আৰু সুদৃঢ় থাকিব।`;

    const page12Love = `
    <div class="page page-break">
        <h2 class="section-title">❁ প্ৰেম, ৰোমান্স আৰু আৱেগিক মানসিকতা ❁</h2>

        <div class="sub-heading">১. পঞ্চম ভাৱ (${rashiAsMap[fifthHouseRashi]} ৰাশি) আৰু আপোনাৰ প্ৰেমৰ স্বভাৱ</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ কুণ্ডলীৰ পঞ্চম ভাৱত (প্ৰেম আৰু অনুভূতি স্থানত) <strong>${rashiAsMap[fifthHouseRashi]}</strong> ৰাশি উদিত হৈছে আৰু পঞ্চম পতি <strong>${planetNames[fifthLordKey]}</strong> কুণ্ডলীৰ <strong>${toAsDigits(fifthLordHouse)} নং ঘৰত</strong> অৱস্থিত।<br><br>
                • <strong>প্ৰেমৰ স্বকীয় প্ৰকৃতি:</strong> ${romanceByFifthRashi[fifthHouseRashi] || romanceByFifthRashi["Aries"]}<br>
                • <strong>পঞ্চম পতিৰ ফল:</strong> পঞ্চম পতি ${toAsDigits(fifthLordHouse)} নং ঘৰত থকাৰ ফলত আপোনাৰ আৱেগিক জীৱন ${lordPlacedInHouseMeaningsAs[fifthLordHouse]}।
            </div>
        </div>

        <div class="sub-heading">২. প্ৰেম বিবাহ নে সম্বন্ধভিত্তিক বিবাহৰ যোগ</div>
        <div class="info-card">
            <div class="card-content">
                ${marriageTypeAssessment}
            </div>
        </div>

        <div class="sub-heading">৩. চন্দ্ৰ (${pMoon.rName}) আৰু শুক্ৰ (${pVen.rName}) ৰ সংমিশ্ৰণত ৰোমান্টিক গুণ</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ চন্দ্ৰ ৰাশি <strong>${pMoon.rName} (${toAsDigits(moonHouse)} নং ঘৰ)</strong> আৰু প্ৰেম-কাৰক শুক্ৰ গ্ৰহ <strong>${pVen.rName} ৰাশিত (${toAsDigits(venusHouse)} নং ঘৰত, ${pVen.pObj.nakshatra} নক্ষত্ৰত)</strong> অৱস্থিত। এই সংমিশ্ৰণে আপোনাৰ ব্যক্তিত্বত এক বিশেষ আকৰ্ষণ, কলাত্মক অনুভূতি আৰু সংগীৰ মন বুজি পোৱাৰ ক্ষমতা দিছে। সংগীৰ সৈতে খোলাখুলি আলোচনা আৰু পাৰস্পৰিক বিশ্বাসে আপোনাৰ সম্পৰ্কক চিৰদিন সতেজ কৰি ৰাখিব।
            </div>
        </div>
    </div>`;

    const page13Spouse = `
    <div class="page page-break">
        <h2 class="section-title">❁ জীৱনসংগীৰ স্বভাৱ, ৰূপৰেখা আৰু যোটক বিচাৰ ❁</h2>

        <div class="sub-heading">৪. সপ্তম ভাৱ (${seventhRashiAs} ৰাশি) আৰু ভৱিষ্যত জীৱনসংগীৰ ৰূপৰেখা</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ কুণ্ডলীৰ সপ্তম ভাৱত (বিবাহ স্থানত) <strong>${seventhRashiAs}</strong> ৰাশি বিৰাজমান আৰু সপ্তম পতি <strong>${planetNames[seventhLordKey]}</strong> কুণ্ডলীৰ <strong>${toAsDigits(seventhLordHouse)} নং ঘৰত</strong> অৱস্থিত। এই সংযোগৰ আধাৰত আপোনাৰ জীৱনসংগীৰ বৈশিষ্ট্য:<br><br>
                • <strong>শাৰীৰিক চেহেৰা আৰু ব্যক্তিত্ব:</strong> ${pInfo.look}।<br>
                • <strong>স্বভাৱ আৰু মানসিকতা:</strong> ${pInfo.nature}। সপ্তম পতি ${toAsDigits(seventhLordHouse)} নং ঘৰত থকাৰ বাবে সংগীৰ আগমনে আপোনাৰ ${houseDomainNamesAs[seventhLordHouse - 1]}ত বিশেষ সৌভাগ্য যোগাব।<br>
                • <strong>সম্ভাব্য কৰ্মক্ষেত্ৰ:</strong> ${pInfo.career}।<br>
                • <strong>বিবাহৰ শুভ দিশ:</strong> সপ্তম ভাৱৰ ${seventhRashiAs} ৰাশি আৰু সপ্তম পতিৰ তত্ত্ব অনুসৰি আপোনাৰ জন্মস্থানৰ পৰা <strong>${pInfo.dir}</strong> সংগীৰ ঘৰ বা সংযোগ হোৱাৰ সম্ভাৱনা সৰ্বাধিক।
            </div>
        </div>

        <div class="sub-heading">৫. আপোনাৰ ${moonRashiName} ৰাশি অনুসৰি যোটক বিচাৰ আৰু শুভ মৈত্ৰী ৰাশি</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ চন্দ্ৰ ৰাশি <strong>${moonRashiName} (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু <strong>${ascRashiName} লগ্ন</strong>ৰ তত্ত্ব অনুসৰি তলত দিয়া ৰাশিৰ সংগীৰ সৈতে আপোনাৰ অষ্টকূট গুণ মিলান আৰু মানসিক সামঞ্জস্য আটাইতকৈ মধুৰ হ'ব:<br><br>
                • <strong>সৰ্বাধিক সামঞ্জস্যপূৰ্ণ শুভ ৰাশিসমূহ:</strong> <strong style="color:#8b0000;">${compatibleRashisAs}</strong>।<br>
                • এই ৰাশিৰ ব্যক্তিৰ সৈতে বৈবাহিক সম্বন্ধ বা অংশীদাৰীত্ব স্থাপন হ'লে আজীৱন পাৰস্পৰিক সন্মান, সমৃদ্ধি আৰু মানসিক শান্তি অক্ষুণ্ণ থাকে।
            </div>
        </div>
    </div>`;

    const planetRemediesLocal = {
        "Sun": { asName: "সূৰ্য", mantra: "ওঁ হ্ৰাং হ্ৰীং হ্ৰৌং সঃ সূৰ্যায় নমঃ", dan: "দেওবাৰে তামৰ পাত্ৰত সূৰ্য দেৱতাক জল অৰ্পণ কৰক আৰু ঘেঁহু বা গুড় দান কৰক।" },
        "Moon": { asName: "চন্দ্ৰ", mantra: "ওঁ শ্ৰাং শ্ৰীং শ্ৰৌং সঃ চন্দ্ৰমসে নমঃ", dan: "সোমবাৰে শিৱলিংগত জলাভিষেক কৰক আৰু বগা চাউল বা গাখীৰ দান কৰক।" },
        "Mars": { asName: "মংগল", mantra: "ওঁ ক্ৰাং ক্ৰীং ক্ৰৌং সঃ ভৌমায় নমঃ", dan: "মঙলবাৰে হনুমান চালিছা পাঠ কৰক আৰু ৰঙা মচুৰ দাইল দান কৰক।" },
        "Mercury": { asName: "বুধ", mantra: "ওঁ ব্ৰাং ব্ৰীং ব্ৰৌং সঃ বুধায় নমঃ", dan: "বুধবাৰে গো-মাতাক সেউজীয়া ঘাঁহ খুৱাওক আৰু সেউজীয়া মগু দাইল দান কৰক।" },
        "Jupiter": { asName: "বৃহস্পতি", mantra: "ওঁ গ্ৰাং গ্ৰীং গ্ৰৌং সঃ গুৰৱে নমঃ", dan: "বৃহস্পতিবাৰে হালধীয়া বস্তু, বুটৰ দাইল বা ধৰ্মীয় গ্ৰন্থ দান কৰক।" },
        "Venus": { asName: "শুক্ৰ", mantra: "ওঁ দ্ৰাং দ্ৰীং দ্ৰৌং সঃ শুক্ৰায় নমঃ", dan: "শুক্ৰবাৰে বগা মিঠাই, দৈ বা সুগন্ধি দ্ৰব্য দান কৰক।" },
        "Saturn": { asName: "শনি", mantra: "ওঁ প্ৰাং প্ৰীং প্ৰৌং সঃ শনৈশ্চৰায় নমঃ", dan: "শনিবাৰে সন্ধিয়া আঁহত গছৰ তলত মিঠাতেলৰ চাকি জ্বলাওক আৰু দৰিদ্ৰক ভোজন কৰাওক।" }
    };
    const seventhLordRemedy = planetRemediesLocal[seventhLordKey] || { asName: planetNames[seventhLordKey], mantra: "ওঁ নমঃ শিৱায়", dan: "শুক্ৰবাৰে বগা মিঠাই দান কৰক।" };

    const page14MarriageTiming = `
    <div class="page page-break">
        <h2 class="section-title">❁ বৈবাহিক সময়সীমা, মাংগলিক বিচাৰ আৰু দাম্পত্য সুখ ❁</h2>

        <div class="sub-heading">৬. মাংগলিক দোষ আৰু দাম্পত্য জীৱনৰ বিশ্লেষণ</div>
        <div class="info-card">
            <div class="card-content">
                ${manglikAnalysis}<br><br>
                • <strong>দাম্পত্য সুখৰ সূত্ৰ:</strong> সপ্তম পতি <strong>${planetNames[seventhLordKey]}</strong> আৰু বৃহস্পতি (${toAsDigits(jupiterHouse)} নং ঘৰ) ৰ প্ৰভাৱত দাম্পত্য জীৱনত সৰু-সুৰা মতানৈক্য হ'লেও পাৰস্পৰিক শ্ৰদ্ধা আৰু বুজাবুজিৰ বলত সংসাৰ সুৰক্ষিত আৰু আনন্দময় হৈ থাকিব।
            </div>
        </div>

        <div class="sub-heading">৭. কুণ্ডলী আৰু দশা অনুসৰি বিবাহ/সম্পৰ্কৰ শুভ সময়সীমা</div>
        <div class="info-card">
            <div class="card-content">
                সপ্তম ভাৱাধিপতি <strong>${planetNames[seventhLordKey]}</strong>, শুক্ৰ (${toAsDigits(venusHouse)} নং ঘৰ) আৰু চলিত <strong>${currentDashaAs} মহাদশা • ${chart.activeAntardashaAs || "বৃহস্পতি"} অন্তৰ্দশা</strong>ৰ ভিত্তিত শুভ সময়সীমা:<br><br>
                ${_marW1 ? `• <strong>প্ৰথম অনুকূল দশা-সময় (${rtWinWhen(_marW1)}):</strong> ${rtWinLabel(_marW1)} — ${_marW1.level === 2 ? 'মহাদশা আৰু অন্তৰ্দশা দুয়োটাই বিবাহ-সম্বন্ধীয় গ্ৰহৰ লগত জড়িত হোৱাৰ বাবে এইটো অতি শক্তিশালী সময়; বিবাহ বা বাগদানৰ সম্ভাৱনা বেছি।' : 'অন্তৰ্দশাপতি বিবাহ-সম্বন্ধীয় গ্ৰহ হোৱাৰ বাবে সম্বন্ধৰ আলোচনা আৰু বিবাহৰ সম্ভাৱনা বঢ়ে।'}<br><br>` : `• ${rtNoWin}।<br><br>`}
                ${_marW2 ? `• <strong>আন এক অনুকূল দশা-সময় (${rtWinWhen(_marW2)}):</strong> ${rtWinLabel(_marW2)} — ${_marW2.level === 2 ? 'এই সময়তো মহাদশা-অন্তৰ্দশা দুয়োটাই অনুকূল।' : 'অন্তৰ্দশাপতিৰ সহায়ত সম্পৰ্ক বা বিবাহৰ সুযোগ আহিব পাৰে।'}<br><br>` : ''}
                <em style="font-size:12.5px;">টোকা: ইয়াত দশা-অন্তৰ্দশাৰ ভিত্তিত সম্ভাৱ্য সময়ছোৱা দিয়া হৈছে। প্ৰকৃত সময় গোচৰ, দুয়োজনৰ কুণ্ডলী মিলান আৰু ব্যক্তিগত সিদ্ধান্তৰ ওপৰতো নিৰ্ভৰ কৰে।</em>
            </div>
        </div>

        <div class="sub-heading">৮. আপোনাৰ কুণ্ডলীৰ বিশেষ বৈবাহিক প্ৰতিকাৰ</div>
        <div class="info-card">
            <div class="card-content">
                • আপোনাৰ সপ্তম পতি <strong>${planetNames[seventhLordKey]}</strong> ৰ শুভত্ব বৃদ্ধিৰ বাবে: ${seventhLordRemedy.dan}<br>
                • প্ৰতিদিনে পুৱা স্নানৰ পিছত <em>"${seventhLordRemedy.mantra}"</em> মন্ত্ৰ ২৭ বাৰ জপ কৰিলে দাম্পত্য আৰু সম্পৰ্কৰ সকলো বাধা দূৰ হয়।
            </div>
        </div>
    </div>`;

    // 12 Distinct Health & Tridosha Profiles based on Lagna, Moon Sign & 6th House
    const healthByRashiMap = {
        "Aries": { dosha: "পিত্ত প্ৰধান (অগ্নি তত্ত্ব)", areas: "মূৰৰ বিষ, মাইগ্ৰেইন, উচ্চ ৰক্তচাপ, চকুৰ ক্লান্তি আৰু অম্লতা (Acidity)", food: "অতিৰিক্ত জ্বলা, গৰম মচলা আৰু ভজা খাদ্য কমাই তিয়ঁহ, ডাবৰ পানী, মিঠা ফল আৰু সেউজীয়া শাক-পাচলি গ্ৰহণ কৰক।" },
        "Taurus": { dosha: "কফ আৰু বায়ু মিশ্ৰিত (পৃথিৱী তত্ত্ব)", areas: "ডিঙি, টনচিল, থাইৰয়ড, চৰ্দি-কাহ আৰু ওজন বৃদ্ধি বা মেদবহুলতা", food: "অতিৰিক্ত মিঠা, ঠাণ্ডা পানীয় আৰু গধুৰ তেলীয়া আহাৰ এৰাই চলি কুহুমীয়া পানী, আদা-তুলসী আৰু আঁহযুক্ত খাদ্য খাওক।" },
        "Gemini": { dosha: "বায়ু প্ৰধান (বায়ু তত্ত্ব)", areas: "স্নায়ৱিক ভাগৰ, অনিদ্ৰা, কান্ধ বা হাতৰ বিষ, শ্বাস-প্ৰশ্বাস আৰু ছালৰ এলাৰ্জি", food: "শুকান বা ফাষ্ট-ফুড এৰাই চলি সময়মতে গৰম সাত্ত্বিক আহাৰ, বাদাম, ঘিউ আৰু পর্যাপ্ত পানী গ্ৰহণ কৰক।" },
        "Cancer": { dosha: "কফ আৰু জলীয় প্ৰকৃতি (জল তত্ত্ব)", areas: "পেটৰ হজম শক্তি, গেছ, বুকুৰ কফ, চৰ্দি আৰু আৱেগিক মানসিক চাপ", food: "ৰাতি ঠাণ্ডা বা বাহী খাদ্য পৰিহাৰ কৰি সহজে হজম হোৱা উষ্ণ আহাৰ, জালুক-আদা আৰু বিশুদ্ধ পানী গ্ৰহণ কৰক।" },
        "Leo": { dosha: "পিত্ত প্ৰধান (অগ্নি তত্ত্ব)", areas: "হৃদযন্ত্ৰ, ৰক্তচাপ, পিঠি বা মেৰুদণ্ডৰ বিষ, চকু আৰু পেটৰ উষ্ণতা", food: "অতিৰিক্ত নিমখ, তেল-মচলা আৰু ক্ৰোধ এৰাই চলি ফল-মূল, চালাড, নেমুপানী আৰু সাত্ত্বিক আহাৰ গ্ৰহণ কৰক।" },
        "Virgo": { dosha: "বায়ু আৰু পৃথিৱী তত্ত্ব", areas: "অন্ত্ৰ বা হজম তন্ত্ৰ, গেছ/কোষ্ঠকাঠিন্য, স্নায়ৱিক দুশ্চিন্তা আৰু ছালৰ সংবেদনশীলতা", food: "অনিয়মীয়া খাদ্যাভ্যাস ত্যাগ কৰি শাক-পাচলি, ফল, দৈ আৰু সহজে হজম হোৱা সুষম আহাৰ নির্দিষ্ট সময়ত গ্ৰহণ কৰক।" },
        "Libra": { dosha: "বায়ু আৰু কফ মিশ্ৰিত", areas: "কঁকালৰ বিষ, বৃক্ক (Kidney) বা মূত্ৰনলীৰ সংবেদনশীলতা, শৰ্কৰা আৰু ছালৰ যত্ন", food: "প্ৰতিদিনে অন্ততঃ ৩–৪ লিটাৰ বিশুদ্ধ পানী পান কৰক আৰু অতিৰিক্ত মিঠা বা কৃত্ৰিম পানীয় পৰিহাৰ কৰক।" },
        "Scorpio": { dosha: "পিত্ত আৰু জলীয় মিশ্ৰণ", areas: "ৰক্তজনিত সমস্যা, অম্লতা, পাইলছ/পাকস্থলীৰ উষ্ণতা আৰু পেশীৰ টান", food: "মচলাযুক্ত আৰু উত্তেজক খাদ্য ত্যাগ কৰি ডালিম, সেউজীয়া শাক, আঁহযুক্ত আহাৰ আৰু পর্যাপ্ত পানী গ্ৰহণ কৰক।" },
        "Sagittarius": { dosha: "পিত্ত আৰু অগ্নি তত্ত্ব", areas: "যকৃত (Liver), উৰু বা আঁঠুৰ গাঁঠিৰ বিষ, ওজন বৃদ্ধি আৰু স্নায়ৱিক ক্লান্তি", food: "অতিৰিক্ত চৰ্বিযুক্ত বা তেলীয়া খাদ্য কমাই হালধি, আমলখি, সতেজ ফল আৰু সুষম নিৰামিষ/সাত্ত্বিক আহাৰ খাওক।" },
        "Capricorn": { dosha: "বায়ু প্ৰধান (পৃথিৱী তত্ত্ব)", areas: "আঁঠু আৰু গাঁঠিৰ বিষ (Joint pain), দাঁত, হাড়ৰ কেলচিয়াম আৰু শুকান ছাল", food: "ঠাণ্ডা আৰু বায়ুবৰ্ধক খাদ্য এৰাই চলি কেলচিয়ামযুক্ত আহাৰ, গাখীৰ, তিল, বাদাম আৰু উষ্ণ চুপ গ্ৰহণ কৰক।" },
        "Aquarius": { dosha: "বায়ু প্ৰধান (বায়ু তত্ত্ব)", areas: "ৰক্ত সঞ্চালন, ভৰিৰ পিণ্ডলীৰ বিষ, উচ্চ ৰক্তচাপ, অনিদ্ৰা আৰু মানসিক ক্লান্তি", food: "ৰাতি দেৰিকৈ শোৱা অভ্যাস ত্যাগ কৰক আৰু সতেজ ফল, খেজুৰ, শাক-পাচলি তথা কুহুমীয়া পানী গ্ৰহণ কৰক।" },
        "Pisces": { dosha: "কফ প্ৰধান (জল তত্ত্ব)", areas: "ভৰিৰ পতাৰ বিষ, চৰ্দি-কফ, লসিকা তন্ত্ৰ, এলাৰ্জি আৰু টোপনিৰ অস্থিৰতা", food: "অতিৰিক্ত ঠাণ্ডা বা মিঠা বস্তু কমাই তুলসী, মৌ, আদা আৰু উষ্ণ সাত্ত্বিক আহাৰ গ্ৰহণ কৰাটো অতি উপকাৰী।" }
    };
    const hProfile = healthByRashiMap[chart.ascendant.rashi] || healthByRashiMap[moonRashi] || healthByRashiMap["Aries"];
    const sixthLordKey = getHouseLordKey(6);
    const eighthLordKey = getHouseLordKey(8);

    const page15Health = `
    <div class="page page-break">
        <h2 class="section-title">❁ স্বাস্থ্য, মানসিক ভাৰসাম্য আৰু আয়ুস বিচাৰ ❁</h2>
        
        <div class="sub-heading">১. ৬ষ্ঠ ভাৱ (${rashiAsMap[sixthRashi]}) আৰু ৮ম ভাৱ (${rashiAsMap[eighthRashi]}) অনুসৰি আয়ুস বিচাৰ</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ কুণ্ডলীৰ ষষ্ঠ ভাৱত (ৰোগ স্থানত) <strong>${rashiAsMap[sixthRashi]}</strong> ৰাশি (অধিপতি <strong>${planetNames[sixthLordKey]}</strong>) আৰু অষ্টম ভাৱত (আয়ু স্থানত) <strong>${rashiAsMap[eighthRashi]}</strong> ৰাশি (অধিপতি <strong>${planetNames[eighthLordKey]}</strong>) অৱস্থিত।<br><br>
                • <strong>সামগ্ৰিক স্বাস্থ্য আৰু জীৱনীশক্তি:</strong> ${(() => {
                    const llKey = getHouseLordKey(1), llHouse = getHouseLordPlacedInHouse(1), l8House = getHouseLordPlacedInHouse(8);
                    let sc = 0;
                    if ([1, 4, 5, 7, 9, 10, 11].includes(llHouse)) sc += 1; else if ([6, 8, 12].includes(llHouse)) sc -= 1;
                    if (rtIsDebil(llKey)) sc -= 1;
                    if ([1, 2, 3, 4, 5, 7, 9, 10, 11, 12].includes(l8House) && ![6, 8].includes(l8House)) sc += 0; else sc -= 0;
                    const base = `লগ্নপতি <strong>${planetNames[llKey]}</strong> ${toAsDigits(llHouse)} নং ঘৰত${rtIsDebil(llKey) ? ' (নীচ ৰাশিত)' : ''} আৰু অষ্টম পতি <strong>${planetNames[eighthLordKey]}</strong> ${toAsDigits(l8House)} নং ঘৰত অৱস্থিত। `;
                    if (sc >= 1) return base + 'লগ্নপতিৰ এই স্থিতিয়ে সামগ্ৰিক জীৱনীশক্তি আৰু ৰোগ প্ৰতিৰোধ ক্ষমতাৰ বাবে সহায়ক; তথাপি নিয়মিত জীৱনশৈলী বজাই ৰখাটো প্ৰয়োজনীয়।';
                    if (sc === 0) return base + 'শাৰীৰিক শক্তি মোটামুটি স্থিৰ, কিন্তু লগ্নপতিৰ স্থিতিত কিছু দুৰ্বলতা থকাৰ বাবে নিয়মীয়া টোপনি, সুষম আহাৰ আৰু ব্যায়ামলৈ গুৰুত্ব দিয়ক।';
                    return base + 'লগ্নপতিৰ এই স্থিতিয়ে শাৰীৰিক শক্তিত উঠা-নমা আনিব পাৰে; স্বাস্থ্যৰ প্ৰতি অতিৰিক্ত যত্ন, নিয়মীয়া চেক-আপ আৰু বিশ্ৰামৰ প্ৰয়োজন।';
                })()}<br>
                • <strong>যত্ন ল'বলগীয়া শৰীৰৰ অংগসমূহ:</strong> আপোনাৰ <strong>${ascRashiName} লগ্ন</strong> আৰু <strong>${moonRashiName} ৰাশি</strong>ৰ গঠন অনুসৰি বিশেষকৈ <strong>${hProfile.areas}</strong>ৰ প্ৰতি সচেতন থকাটো বাঞ্ছনীয়।
            </div>
        </div>

        <div class="sub-heading">২. আয়ুৰ্বেদিক ত্ৰিদোষ বিচাৰ (${hProfile.dosha}) আৰু জীৱনশৈলী</div>
        <div class="info-card">
            <div class="card-content">
                আপোনাৰ জন্ম লগ্ন আৰু চন্দ্ৰ ৰাশিৰ তত্ত্ব অনুসৰি আপোনাৰ দেহ-প্ৰকৃতি হৈছে <strong>${hProfile.dosha}</strong>।<br><br>
                • <strong>খাদ্যাভ্যাসৰ বিশেষ পৰামৰ্শ:</strong> ${hProfile.food}<br>
                • <strong>যোগ আৰু মানসিক শক্তি:</strong> চন্দ্ৰ গ্ৰহ ${toAsDigits(moonHouse)} নং ঘৰত (${moonNakshatra} নক্ষত্ৰত) থকাৰ বাবে দৈনিক পুৱা ১৫ মিনিট অনুলোম-বিলোম প্ৰাণায়াম আৰু সূৰ্য নমস্কাৰ কৰিলে মানসিক একাগ্ৰতা আৰু শাৰীৰিক সতেজতা দুগুণ বৃদ্ধি পাব।
            </div>
        </div>
    </div>`;

    const curYear = new Date().getFullYear();
    const yArr = [curYear, curYear + 1, curYear + 2, curYear + 3, curYear + 4];

    const gemstoneGuide = {
        "Aries": { gem: "ৰক্ত প্ৰবাল (Red Coral)", alt: "মাণিক্য (Ruby)", metal: "সোণ বা তাম", finger: "অনামিকা (Ring Finger)", day: "মঙলবাৰে পুৱা", lord: "মংগল" },
        "Taurus": { gem: "বগা ওপাল (White Opal) বা হীৰা", alt: "নীলা (Blue Sapphire)", metal: "ৰূপ বা প্লেটিনাম", finger: "মাজু আঙুলি বা অনামিকা", day: "শুক্ৰবাৰে পুৱা", lord: "শুক্ৰ" },
        "Gemini": { gem: "পান্না (Emerald)", alt: "বগা ওপাল", metal: "সোণ বা ব্ৰঞ্জ", finger: "কনিষ্ঠা (Little Finger)", day: "বুধবাৰে পুৱা", lord: "বুধ" },
        "Cancer": { gem: "মুকুতা (Natural Pearl)", alt: "ৰক্ত প্ৰবাল", metal: "ৰূপ (Silver)", finger: "কনিষ্ঠা বা অনামিকা", day: "সোমবাৰে পুৱা", lord: "চন্দ্ৰ" },
        "Leo": { gem: "মাণিক্য (Ruby)", alt: "পীত পোখৰাজ", metal: "সোণ বা তাম", finger: "অনামিকা (Ring Finger)", day: "দেওবাৰে পুৱা", lord: "সূৰ্য" },
        "Virgo": { gem: "পান্না (Emerald)", alt: "বগা ওপাল", metal: "সোণ বা ৰূপ", finger: "কনিষ্ঠা (Little Finger)", day: "বুধবাৰে পুৱা", lord: "বুধ" },
        "Libra": { gem: "বগা ওপাল (White Opal) বা হীৰা", alt: "পান্না", metal: "ৰূপ (Silver)", finger: "মাজু আঙুলি বা অনামিকা", day: "শুক্ৰবাৰে পুৱা", lord: "শুক্ৰ" },
        "Scorpio": { gem: "ৰক্ত প্ৰবাল (Red Coral)", alt: "পীত পোখৰাজ", metal: "সোণ বা তাম", finger: "অনামিকা (Ring Finger)", day: "মঙলবাৰে পুৱা", lord: "মংগল" },
        "Sagittarius": { gem: "পীত পোখৰাজ (Yellow Sapphire)", alt: "মাণিক্য", metal: "সোণ বা পিতল", finger: "তৰ্জনী (Index Finger)", day: "বৃহস্পতিবাৰে পুৱা", lord: "বৃহস্পতি" },
        "Capricorn": { gem: "নীলা (Blue Sapphire)", alt: "পান্না বা জামুনিয়া", metal: "পঞ্চধাতু বা ৰূপ", finger: "মাজু আঙুলি (Middle Finger)", day: "শনিবাৰে সন্ধিয়া", lord: "শনি" },
        "Aquarius": { gem: "নীলা (Blue Sapphire)", alt: "বগা ওপাল", metal: "পঞ্চধাতু বা ৰূপ", finger: "মাজু আঙুলি (Middle Finger)", day: "শনিবাৰে পুৱা", lord: "শনি" },
        "Pisces": { gem: "পীত পোখৰাজ (Yellow Sapphire)", alt: "মুকুতা", metal: "সোণ (Gold)", finger: "তৰ্জনী (Index Finger)", day: "বৃহস্পতিবাৰে পুৱা", lord: "বৃহস্পতি" }
    };
    const gemInfo = gemstoneGuide[chart.ascendant.rashi] || gemstoneGuide["Aries"];

    const dashaRemedies = {
        "Sun": { asName: "সূৰ্য", mantra: "ওঁ হ্ৰাং হ্ৰীং হ্ৰৌং সঃ সূৰ্যায় নমঃ", dan: "দেওবাৰে তামৰ পাত্ৰত জল অৰ্পণ কৰক আৰু ঘেঁহু বা গুড় দান কৰক।" },
        "Moon": { asName: "চন্দ্ৰ", mantra: "ওঁ শ্ৰাং শ্ৰীং শ্ৰৌং সঃ চন্দ্ৰমসে নমঃ", dan: "সোমবাৰে শিৱলিংগত জলাভিষেক কৰক আৰু চাউল বা গাখীৰ দান কৰক।" },
        "Mars": { asName: "মংগল", mantra: "ওঁ ক্ৰাং ক্ৰীং ক্ৰৌং সঃ ভৌমায় নমঃ", dan: "মঙলবাৰে হনুমান চালিছা পাঠ কৰক আৰু মচুৰ দাইল দান কৰক।" },
        "Mercury": { asName: "বুধ", mantra: "ওঁ ব্ৰাং ব্ৰীং ব্ৰৌং সঃ বুধায় নমঃ", dan: "বুধবাৰে গো-মাতাক সেউজীয়া ঘাঁহ খুৱাওক আৰু মগু দাইল দান কৰক।" },
        "Jupiter": { asName: "বৃহস্পতি", mantra: "ওঁ গ্ৰাং গ্ৰীং গ্ৰৌং সঃ গুৰৱে নমঃ", dan: "বৃহস্পতিবাৰে হালধীয়া বস্তু, বুটৰ দাইল বা ধৰ্মীয় গ্ৰন্থ দান কৰক।" },
        "Venus": { asName: "শুক্ৰ", mantra: "ওঁ দ্ৰাং দ্ৰীং দ্ৰৌং সঃ শুক্ৰায় নমঃ", dan: "শুক্ৰবাৰে বগা মিঠাই, দৈ বা সুগন্ধি দ্ৰব্য দান কৰক।" },
        "Saturn": { asName: "শনি", mantra: "ওঁ প্ৰাং প্ৰীং প্ৰৌং সঃ শনৈশ্চৰায় নমঃ", dan: "শনিবাৰে সন্ধিয়া আঁহত গছৰ তলত মিঠাতেলৰ চাকি জ্বলাওক আৰু দৰিদ্ৰক ভোজন কৰাওক।" },
        "Rahu": { asName: "ৰাহু", mantra: "ওঁ ভ্ৰাং ভ্ৰীং ভ্ৰৌং সঃ ৰাহৱে নমঃ", dan: "শনিবাৰে চৰাই-চিৰিকটিক সাতবিধ শস্য দিয়ক আৰু ক'লা তিল দান কৰক।" },
        "Ketu": { asName: "কেতু", mantra: "ওঁ স্ত্ৰাং স্ত্ৰীং স্ত্ৰৌং সঃ কেতৱে নমঃ", dan: "মঙলবাৰে গণেশ দেৱতাক দূবৰি বন অৰ্পণ কৰক আৰু কুকুৰক খাদ্য খুৱাওক।" }
    };
    const dRemedy = dashaRemedies[currentDasha] || { asName: currentDasha, mantra: "ওঁ নমঃ শিৱায়", dan: "সপ্তাহত এদিন দৰিদ্ৰক সাধ্যানুসৰি অন্ন দান কৰক।" };


    const rashiLuckyMeta = {
        "Aries": { color: "সেন্দুৰীয়া ৰঙা আৰু সোণালী হালধীয়া", num: "১, ৯", day: "মঙলবাৰ আৰু দেওবাৰ", dir: "পূব আৰু উত্তৰ-পূব" },
        "Taurus": { color: "বগা, ক্ৰীম আৰু পাতল নীলা", num: "২, ৬", day: "শুক্ৰবাৰ আৰু বুধবাৰ", dir: "দক্ষিণ-পূব আৰু উত্তৰ" },
        "Gemini": { color: "পান্না সেউজীয়া আৰু পাতল হালধীয়া", num: "৩, ৫", day: "বুধবাৰ আৰু শুক্ৰবাৰ", dir: "উত্তৰ আৰু পূব" },
        "Cancer": { color: "মুকুতা বগা আৰু ৰূপালী", num: "২, ৭", day: "সোমবাৰ আৰু বৃহস্পতিবাৰ", dir: "উত্তৰ-পশ্চিম আৰু উত্তৰ-পূব" },
        "Leo": { color: "সোণালী, গেৰুৱা আৰু উজ্জ্বল ৰঙা", num: "১, ৫", day: "দেওবাৰ আৰু মঙলবাৰ", dir: "পূব আৰু ঈশান কোণ" },
        "Virgo": { color: "সেউজীয়া, বগা আৰু পাতল আকাশী", num: "৫, ৬", day: "বুধবাৰ আৰু শুক্ৰবাৰ", dir: "উত্তৰ আৰু দক্ষিণ-পূব" },
        "Libra": { color: "স্ফটিক বগা, গোলাপী আৰু আকাশী নীলা", num: "৬, ৯", day: "শুক্ৰবাৰ আৰু শনিবাৰ", dir: "পশ্চিম আৰু দক্ষিণ-পূব" },
        "Scorpio": { color: "গাঢ় ৰঙা, মেৰুন আৰু হালধীয়া", num: "৩, ৯", day: "মঙলবাৰ আৰু বৃহস্পতিবাৰ", dir: "উত্তৰ আৰু পূব" },
        "Sagittarius": { color: "হালধীয়া, কেশৰীয়া আৰু ক্ৰীম", num: "৩, ৯", day: "বৃহস্পতিবাৰ আৰু দেওবাৰ", dir: "উত্তৰ-পূব আৰু পূব" },
        "Capricorn": { color: "নীলা, আকাশী আৰু সেউজীয়া", num: "৬, ৮", day: "শনিবাৰ আৰু শুক্ৰবাৰ", dir: "পশ্চিম আৰু উত্তৰ" },
        "Aquarius": { color: "গাঢ় নীলা, বেঙুনীয়া আৰু বগা", num: "৪, ৮", day: "শনিবাৰ আৰু বুধবাৰ", dir: "পশ্চিম আৰু উত্তৰ-পূব" },
        "Pisces": { color: "হালধীয়া, বগা আৰু পাতল কমলা", num: "৩, ৭", day: "বৃহস্পতিবাৰ আৰু সোমবাৰ", dir: "উত্তৰ-পূব আৰু উত্তৰ" }
    };
    const lMeta = rashiLuckyMeta[moonRashi] || rashiLuckyMeta["Aries"];

    const page16PalmistryLines = `
    <div class="page page-break">
        <h2 class="section-title">❁ হস্তৰেখা আৰু সামুদ্ৰিক শাস্ত্ৰ বিচাৰ (প্ৰধান ৰেখাসমূহ) ❁</h2>
        <div class="shloka">"হস্তৰেখা মানৱস্য ভাগ্যস্য স্পষ্ট দৰ্পণম্।"</div>
        <div class="text-section">
            বৈদিক সামুদ্ৰিক শাস্ত্ৰ অনুসৰি <strong>${name}</strong>ৰ জন্ম কুণ্ডলীৰ <strong>${ascRashiName} লগ্ন</strong>, <strong>${moonRashiName} ৰাশি (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু গ্ৰহ বলৰ আধাৰত হাতৰ প্ৰধান ৰেখাসমূহৰ বিশদ বিশ্লেষণ:
        </div>
        <div class="sub-heading">১. তলুৱাৰ পঞ্চতত্ত্ব আৰু মূল প্ৰকৃতি (${ascRashiName} লগ্ন)</div>
        <div class="info-card"><div class="card-content">• আপোনাৰ <strong>${ascRashiName}</strong> লগ্ন (লগ্নেষ <strong>${gemInfo.lord}</strong>) আৰু <strong>${moonRashiName}</strong> ৰাশিৰ তত্ত্ব অনুসৰি তলুৱাৰ গঠনে মানসিক সুস্থিৰতা, গভীৰ চিন্তা আৰু লক্ষ্যত অটল থকাৰ আত্মবিশ্বাস প্ৰকাশ কৰে।</div></div>
        <div class="sub-heading">২. জীৱন ৰেখা (প্ৰাণশক্তি, স্বাস্থ্য আৰু আয়ুস)</div>
        <div class="info-card"><div class="card-content">• লগ্নেষ <strong>${gemInfo.lord}</strong> আৰু মংগল (${toAsDigits(marsHouse)} নং ভাৱ)ৰ প্ৰভাৱত শুক্ৰ পৰ্বতক আৱৰি থকা স্পষ্ট জীৱন ৰেখাই সু-স্বাস্থ্য, প্ৰচুৰ কৰ্মশক্তি আৰু সংকটৰ সময়ত দৈৱিক ৰক্ষাকৱচ সূচায়।</div></div>
        <div class="sub-heading">৩. মস্তিষ্ক ৰেখা (মেধা আৰু সিদ্ধান্ত গ্ৰহণ)</div>
        <div class="info-card"><div class="card-content">• বুধ (${toAsDigits(mercuryHouse)} নং ঘৰ) আৰু চন্দ্ৰ (${moonNakshatra} নক্ষত্ৰ, চৰণ ${toAsDigits(chart.panchanga?.pada || 1)})ৰ সংযোগত স্পষ্ট মস্তিষ্ক ৰেখাই বিশ্লেষণাত্মক মেধা, দূৰদৰ্শী পৰিকল্পনা আৰু বৌদ্ধিক পৰিপক্কতাৰ ইংগিত দিয়ে।</div></div>
        <div class="sub-heading">৪. হৃদয় ৰেখা (আৱেগ, সম্পৰ্ক আৰু পাৰিবাৰিক বন্ধন)</div>
        <div class="info-card"><div class="card-content">• শুক্ৰ (${toAsDigits(venusHouse)} নং ঘৰ) আৰু সপ্তমেশ <strong>${planetNames[getHouseLordKey(7)] || 'শুক্ৰ'}</strong>ৰ প্ৰভাৱত বৃহস্পতি পৰ্বতৰ দিশে ধাৱমান হৃদয় ৰেখাই উদাৰ হৃদয়, নিষ্ঠা আৰু সংসাৰত স্থায়ী সুখ-শান্তি বজাই ৰখাৰ ক্ষমতা দেখুৱায়।</div></div>
        <div class="sub-heading">৫. ভাগ্য ৰেখা (কৰ্মজীৱন আৰু স্বাৱলম্বনৰ গতিপথ)</div>
        <div class="info-card" style="border-left-color: #d97706; background: rgba(217, 119, 6, 0.08);"><div class="card-title" style="color: #b45309;">🌟 কৰ্মজীৱন আৰু স্বাৱলম্বনৰ গতিপথ (${dRemedy.asName} মহাদশা)</div><div class="card-content">• শনি (${toAsDigits(saturnHouse)} নং ঘৰ) আৰু দশম ভাবৰ অধিপতিৰ প্ৰভাৱত শনি পৰ্বতৰ দিশে বিস্তৃত ভাগ্য ৰেখাই স্ব-উদ্যোগ, নিজৰ শ্ৰম আৰু <strong>${dRemedy.asName} মহাদশা</strong>ৰ সময়ছোৱাত স্থায়ী আৰ্থিক সমৃদ্ধি সূচায়।</div></div>
    </div>`;

    const page17PalmistryMounts = `
    <div class="page page-break">
        <h2 class="section-title">❁ হস্তৰেখাৰ গ্ৰহ পৰ্বত আৰু শুভ মাংগলিক চিহ্ন (${name}) ❁</h2>
        <div class="shloka">"পৰ্বতাঃ কৰতলে স্থিতাঃ শুভাশুভ ফলপ্ৰদাঃ।"</div>
        <div class="sub-heading">১. বৃহস্পতি পৰ্বত (জ্ঞান আৰু নেতৃত্ব — কুণ্ডলীত ${toAsDigits(jupiterHouse)}ম ভাৱ)</div>
        <div class="info-card"><div class="card-content">• তৰ্জনী আঙুলিৰ তলৰ উন্নত বৃহস্পতি পৰ্বতে (জন্ম কুণ্ডলীৰ ${toAsDigits(jupiterHouse)} নং ভাৱত বৃহস্পতিৰ অৱস্থান অনুসৰি) আধ্যাত্মিক মেধা, সামাজিক মৰ্যাদা আৰু নেতৃত্বৰ গুণ সূচায়।</div></div>
        <div class="sub-heading">২. শুক্ৰ পৰ্বত (ভোগ, সৌন্দৰ্য আৰু বাহন — কুণ্ডলীত ${toAsDigits(venusHouse)}ম ভাৱ)</div>
        <div class="info-card"><div class="card-content">• বুঢ়া আঙুলিৰ গুৰিত অৱস্থিত উন্নত শুক্ৰ পৰ্বতে (${toAsDigits(venusHouse)} নং ভাৱৰ শুক্ৰ আৰু ৪ৰ্থ সুখ ভাবৰ সংযোগত) গৃহ সুখ, বাহন প্ৰাপ্তি আৰু পাৰিবাৰিক আনন্দ প্ৰদান কৰে।</div></div>
        <div class="sub-heading">৩. সূৰ্য পৰ্বত (যশ আৰু খ্যাতি — কুণ্ডলীত ${toAsDigits(sunHouse)}ম ভাৱ)</div>
        <div class="info-card"><div class="card-content">• অনামিকা আঙুলিৰ তলৰ সূৰ্য পৰ্বতে (${toAsDigits(sunHouse)} নং ভাৱত সূৰ্যৰ শক্তি অনুসৰি) কৰ্মক্ষেত্ৰত উচ্চ প্ৰশংসা, চৰকাৰী বা সামাজিক স্বীকৃতি আৰু গণ্যমান্য ব্যক্তিৰ সহযোগিতা পোৱাত সহায় কৰে।</div></div>
        <div class="sub-heading">৪. হস্ততলৰ বিশেষ শুভ মাংগলিক চিহ্নসমূহ (${ascRashiName} লগ্ন)</div>
        <div class="info-card" style="border-left-color: #059669; background: rgba(5, 150, 105, 0.08);"><div class="card-title" style="color: #047857;">🔱 দৈৱিক ৰক্ষাকৱচ আৰু ঐশ্বৰ্য যোগ (${moonNakshatra} নক্ষত্ৰ)</div><div class="card-content">• মস্তিষ্ক, স্বাস্থ্য আৰু ভাগ্য ৰেখাৰ সংযোগত গঠিত ধন ত্ৰিভুজে আপোনাৰ ২য় ধন ভাৱ (${rashiAsMap[secondRashi] || secondRashi}) আৰু ১১শ লাভ ভাৱ (${rashiAsMap[eleventhRashi] || eleventhRashi})ক সক্ৰিয় কৰি স্থায়ী সঞ্চয়, ভূমি-সম্পত্তি ক্ৰয় আৰু বিত্তীয় নিৰাপত্তা সুনিশ্চিত কৰে।</div></div>
    </div>`;

    // Dynamic 5-Year Forecast based on Jupiter & Saturn Transits from Customer's Moon Sign + Active Dasha
    const jupHouseThemes5Yr = {
        1: { title: "ব্যক্তিত্বৰ বিকাশ, নতুন দিশ সূচনা আৰু মানসিক আত্মবিশ্বাস বৃদ্ধি", body: "এই বছৰ দেৱগুৰু বৃহস্পতিয়ে আপোনাৰ চন্দ্ৰ ৰাশিৰ ওপৰেদি ভ্ৰমণ কৰি পঞ্চম, সপ্তম আৰু নৱম ভাৱত অমৃত দৃষ্টি দিব। মানসিক স্থিৰতা বাঢ়িব, বিবাহ বা সম্বন্ধৰ আলোচনা আগবাঢ়িব আৰু নতুন কামৰ সুদৃঢ় ভেটি স্থাপন হ'ব।" },
        2: { title: "প্ৰবল ধনযোগ, সঞ্চয় বৃদ্ধি আৰু পাৰিবাৰিক মাংগলিক আনন্দ", body: "বৃহস্পতি আপোনাৰ চন্দ্ৰ ৰাশিৰ পৰা ২য় ধন স্থানত ভ্ৰমণ কৰাত এই বছৰটো আৰ্থিকভাৱে অত্যন্ত শুভ হ'ব। বেংক সঞ্চয় বৃদ্ধি পাব, কুটুম্বত শুভ অনুষ্ঠান হ'ব আৰু আপোনাৰ কথাৰ মৰ্যাদা সমাজত বৃদ্ধি পাব।" },
        3: { title: "সাহসী পদক্ষেপ, নতুন যোগাযোগ, চুটি ভ্ৰমণ আৰু দক্ষতা বৃদ্ধি", body: "চন্দ্ৰ ৰাশিৰ পৰা ৩য় ভাৱত বৃহস্পতিৰ ভ্ৰমণে আপোনাৰ কর্মোদ্যম আৰু যোগাযোগ কৌশল বৃদ্ধি কৰিব। নিজৰ প্রচেষ্টাৰে নতুন ব্যৱসায়িক বা বৃত্তিগত সুযোগ আদায় কৰিব পাৰিব আৰু ভাতৃ-মিত্ৰৰ সহযোগ পাব।" },
        4: { title: "গৃহ নিৰ্মাণ, মাটি-বাৰী বা বাহন ক্ৰয় আৰু ঘৰুৱা সুখ-শান্তি", body: "চন্দ্ৰ ৰাশিৰ পৰা ৪ৰ্থ সুখ স্থানত বৃহস্পতিৰ ভ্ৰমণ আৰু দশম ভাৱত দৃষ্টিয়ে এই বছৰ গৃহ সংস্কাৰ, মাটি ক্ৰয় বা নতুন বাহন লাভৰ যোগ প্রবল কৰিব। কর্মক্ষেত্ৰতো স্থায়িত্ব আৰু সন্মান বৃদ্ধি পাব।" },
        5: { title: "সৌভাগ্যৰ চমৎকাৰী উত্থান, পদোন্নতি, শিক্ষা আৰু সন্তান সুখ", body: "পঞ্চম ত্ৰিকোণত বৃহস্পতিৰ শুভ গোচৰে এই বছৰটোক অন্যতম শ্ৰেষ্ঠ বছৰ কৰি তুলিব। কেৰিয়াৰত পদোন্নতি, ব্যৱসায়ত লাভ, বিদ্যাৰ্থীৰ বিশেষ সাফল্য আৰু সন্তান বা প্ৰেমৰ ক্ষেত্ৰত পৰম আনন্দ লাভ হ'ব।" },
        6: { title: "কৰ্মক্ষেত্ৰত কঠোৰ শৃংখলা, প্ৰতিযোগিতাত জয় আৰু শত্ৰু দমন", body: "ষষ্ঠ ভাৱত বৃহস্পতিৰ ভ্ৰমণে চাকৰি আৰু সেৱামূলক ক্ষেত্ৰত আপোনাৰ দায়িত্ব বৃদ্ধি কৰিব। পুৰণি ঋণ বা বিবাদ নিষ্পত্তি হ'ব; অৱশ্যে স্বাস্থ্য আৰু খাদ্যাভ্যাসত সংযম বজাই ৰখাটো প্ৰয়োজনীয় হ'ব।" },
        7: { title: "বিবাহ যোগ, ব্যৱসায়িক অংশীদাৰীত্বত উন্নতি আৰু সামাজিক খ্যাতি", body: "সপ্তম ভাৱত বৃহস্পতিৰ ভ্ৰমণ আৰু লগ্নত পোনপটীয়া শুভ দৃষ্টিয়ে এই বছৰ অবিবাহিতৰ বিবাহ যোগ আৰু বিবাহিতৰ দাম্পত্য সমৃদ্ধি নিশ্চিত কৰিব। ব্যৱসায়-বাণিজ্য আৰু সামাজিক পদমৰ্যাদা বিশেষভাৱে বৃদ্ধি পাব।" },
        8: { title: "ধৈৰ্য, আধ্যাত্মিক সাধনা, গৱেষণা আৰু সুপৰিকল্পিত বিত্তীয় স্থিতি", body: "অষ্টম ভাৱত গোচৰৰ বাবে এই বছৰ খৰখেদাকৈ কোনো ডাঙৰ আৰ্থিক ৰিস্ক নলৈ ধৈৰ্যৰে কাম কৰাটো শ্ৰেয়। আধ্যাত্মিক সাধনা, বীমা বা পৈতৃক সম্পত্তিৰ ক্ষেত্ৰত ইতিবাচক ফল লাভ কৰিব।" },
        9: { title: "প্ৰবল ভাগ্যোদয়, তীৰ্থভ্ৰমণ, উচ্চ সন্মান আৰু সৰ্বতোমুখী সমৃদ্ধি", body: "নৱম ভাগ্য স্থানত বৃহস্পতিৰ ভ্ৰমণে আপোনাৰ জীৱনত সোণালী সুযোগ কঢ়িয়াই আনিব। পিতৃ-গুৰুৰ আশীৰ্বাদত দীর্ঘদিনীয়া বাধা আঁতৰিব, ধন আগমন বাঢ়িব আৰু সমাজত বিশেষ সন্মান লাভ কৰিব।" },
        10: { title: "বৃত্তিগত পৰিৱৰ্তন, কৰ্মক্ষেত্ৰত উচ্চ দায়িত্ব আৰু নতুন প্ৰতিষ্ঠা", body: "দশম কৰ্ম স্থানত বৃহস্পতিৰ গোচৰে চাকৰি বা ব্যৱসায়ত নতুন পদবী, স্থানান্তৰ বা কর্মক্ষেত্ৰৰ সম্প্ৰসাৰণ ঘটাব। নিজৰ কর্মদক্ষতাৰ বলত আৰ্থিক আৰু সামাজিক স্থিতি সুদৃঢ় হ'ব।" },
        11: { title: "সৰ্বাধিক আৰ্থিক লাভ, মনোবাঞ্ছা পূৰণ আৰু সাফল্যৰ শিখৰ", body: "একাদশ লাভ স্থানত বৃহস্পতিৰ ভ্ৰমণে এই বছৰ একাধিক উৎসৰ পৰা ধন আগমন ঘটাব। পূৰ্বৰ পৰিশ্ৰমৰ সম্পূৰ্ণ সুফল পাব, নতুন সম্পদ গঢ়িব পাৰিব আৰু দীর্ঘদিনীয়া সপোন পূৰণ হ'ব।" },
        12: { title: "শুভ মাংগলিক ব্যয়, দূৰ ভ্ৰমণ, মানসিক শান্তি আৰু ভৱিষ্যত প্ৰস্তুতি", body: "দ্বাদশ ভাৱত বৃহস্পতিৰ ভ্ৰমণে ঘৰত মাংগলিক কাৰ্য, তীৰ্থযাত্ৰা বা ভৱিষ্যতৰ স্থায়ী আঁচনিত শুভ ব্যয় সূচায়। ঈশ্বৰ ভক্তি আৰু সংযত বাজেটেৰে বছৰটো অত্যন্ত শান্তিপূৰ্ণভাৱে অতিবাহিত হ'ব।" }
    };

    const buildFiveYearCardsHtml = () => {
        return yArr.map((yrVal, idx) => {
            // real sidereal positions: today for the current year, otherwise 1 July of that year
            const firstYear = idx === 0 && yrVal === new Date().getFullYear();
            const midMs = firstYear ? Date.now() : Date.UTC(yrVal, 6, 1, 6, 30);
            const startMs = firstYear ? Date.now() : Date.UTC(yrVal, 0, 1, 6, 30);
            const endMs = Date.UTC(yrVal, 11, 31, 6, 30);
            const trMid = chart.transitAt(midMs), trStart = chart.transitAt(startMs), trEnd = chart.transitAt(endMs);
            const jupRashiForYr = trMid.Jupiter.rashi_no;
            const satRashiForYr = trMid.Saturn.rashi_no;
            const jupHFromMoon = ((jupRashiForYr - moonRashiNo + 12) % 12) + 1;
            const satHFromMoon = ((satRashiForYr - moonRashiNo + 12) % 12) + 1;
            const signChanges = [['Jupiter', 'বৃহস্পতি'], ['Saturn', 'শনি']]
                .filter(([k]) => trStart[k].rashi_no !== trEnd[k].rashi_no)
                .map(([k, nm]) => `${nm} ${rashiAsMap[trStart[k].rashi]} ৰাশিৰ পৰা ${rashiAsMap[trEnd[k].rashi]} ৰাশিলৈ`);
            const changeNote = signChanges.length ? ` (এই বছৰত ${signChanges.join(' আৰু ')} ৰাশি সলাব; তলৰ ফল বছৰটোৰ মধ্যভাগৰ স্থিতিৰ ভিত্তিত)` : '';
            const yrDashaLord = getDashaLordForYear(yrVal);
            const yrDashaAs = planetNames[yrDashaLord] || yrDashaLord;
            const tInfo = jupHouseThemes5Yr[jupHFromMoon] || jupHouseThemes5Yr[1];

            return `
        <div class="info-card" style="margin: 6px 0; padding: 9px 12px;">
            <div class="card-title" style="font-size: 15px; margin-bottom: 3px; color: #8b0000;">
                🗓️ ${toAsDigits(yrVal)} চন (${yrDashaAs} মহাদশা • চন্দ্ৰৰ পৰা গুৰু ${toAsDigits(jupHFromMoon)}ম আৰু শনি ${toAsDigits(satHFromMoon)}ম ভাবত): ${tInfo.title}
            </div>
            <div class="card-content" style="font-size: 13.2px; line-height: 1.45;">
                ${tInfo.body} লগতে ${yrDashaAs} মহাদশা আৰু শনিৰ ${toAsDigits(satHFromMoon)} নং ভাবৰ গোচৰ প্ৰভাৱত আপোনাৰ ${houseDomainNamesAs[(jupHFromMoon - 1) % 12]}ৰ দিশটো বিশেষভাৱে সক্ৰিয় হৈ থাকিব।${changeNote}
            </div>
        </div>`;
        }).join("");
    };

    const page18FiveYearForecast = `
    <div class="page page-break">
        <h2 class="section-title">❁ অহা ৫ বছৰৰ বাৰ্ষিক মহাচক্ৰ আৰু ভৱিষ্যদ্বাণী (${toAsDigits(yArr[0])}–${toAsDigits(yArr[4])}) ❁</h2>
        <div class="text-section">
            আপোনাৰ জন্ম চন্দ্ৰ ৰাশি <strong>${moonRashiName}</strong>, লগ্ন <strong>${ascRashiName}</strong> আৰু চলিত মহাদশাৰ সাপেক্ষে অহা ৫টা বছৰত দেৱগুৰু বৃহস্পতি আৰু শনি দেৱতাৰ ৰাশি পৰিৱৰ্তন অনুসৰি ব্যক্তিগতকৃত বাৰ্ষিক পূৰ্বাভাস:
        </div>
        ${buildFiveYearCardsHtml()}
    </div>`;

    const page19Remedies = `
    <div class="page page-break">
        <h2 class="section-title">❁ বৈদিক নিদান, মহা প্ৰতিকাৰ আৰু ৰত্ন ধাৰণ বিধি ❁</h2>
        <div class="text-section">
            বৈদিক জ্যোতিষত প্ৰতিকাৰসমূহ ভয়ৰ আধাৰত নহয়, বৰঞ্চ কুণ্ডলীৰ শুভ গ্ৰহৰ শক্তি বৃদ্ধি কৰিবলৈ আৰু অশুভ প্ৰভাৱ হ্ৰাস কৰিবলৈ ব্যৱহাৰ কৰা হয়।
        </div>

        <div class="info-card remedy-card">
            <div class="card-title">💎 শুভ ৰত্ন আৰু ধাৰণ বিধি (Lucky Gemstone Guide)</div>
            <div class="card-content">
                আপোনাৰ <strong>${ascRashiName}</strong> লগ্নৰ অধিপতি গ্ৰহ (${gemInfo.lord}) ৰ শক্তি বৃদ্ধিৰ বাবে সৰ্বোত্তম ৰত্ন হৈছে <strong>${gemInfo.gem}</strong>।<br><br>
                • <strong>বিকল্প ৰত্ন (সহায়কাৰী):</strong> ${gemInfo.alt} &nbsp;|&nbsp; <strong>ধাতু:</strong> ${gemInfo.metal}<br>
                • <strong>ধাৰণৰ আঙুলি:</strong> সোঁহাতৰ ${gemInfo.finger} &nbsp;|&nbsp; <strong>শুভ সময়:</strong> ${gemInfo.day}<br>
                <em>(বি.দ্ৰ.: ৰত্নটো কেঁচা গাখীৰ আৰু গংগাজলেৰে শুদ্ধ কৰি ইষ্ট দেৱতাক স্মৰণ কৰি ধাৰণ কৰিব)।</em>
            </div>
        </div>

        <div class="info-card remedy-card">
            <div class="card-title">🕉️ বৰ্তমান মহাদশাৰ বিশেষ নিদান (${dRemedy.asName} মহাদশা)</div>
            <div class="card-content">
                বৰ্তমান আপোনাৰ জীৱনত চলি থকা <strong>${dRemedy.asName} মহাদশা</strong>ৰ সৰ্বোচ্চ শুভ ফল লাভ কৰিবলৈ তলৰ বিধি পালন কৰক:<br><br>
                • <strong>বৈদিক বীজ মন্ত্ৰ:</strong> <em>"${dRemedy.mantra}"</em> (দৈনিক পুৱা ১০৮ বাৰ বা অন্ততঃ ২৭ বাৰ জপ কৰিব)।<br>
                • <strong>দশা শান্তি দান:</strong> ${dRemedy.dan}
            </div>
        </div>
    </div>`;

    const page20SpiritualSeal = `
    <div class="page last-page">
        <h2 class="section-title">❁ প্ৰাত্যহিক আধ্যাত্মিক সাধনা আৰু জীৱনৰ মূল মন্ত্ৰ (${name}) ❁</h2>

        <div class="info-card remedy-card">
            <div class="card-title">🌿 ${name}ৰ (${ascRashiName} লগ্ন • ${moonRashiName} ৰাশি) দৈনন্দিন জীৱনশৈলী আৰু সাধনা বিধি</div>
            <div class="card-content">
                <ul>
                    <li><strong>লগ্নেষ আৰু মহাদশা সাধনা (${gemInfo.lord} আৰু ${dRemedy.asName}):</strong> আত্মবিশ্বাস, সুস্বাস্থ্য আৰু ভাগ্য উদয়ৰ বাবে প্ৰতিদিনে পুৱা সূৰ্য অৰ্ঘ্য প্ৰদান কৰক আৰু আপোনাৰ চলিত <strong>${dRemedy.asName} মহাদশা</strong>ৰ বীজ মন্ত্ৰ <em>"${dRemedy.mantra}"</em> কমেও ২৭ বাৰ জপ কৰক।</li>
                    <li><strong>চন্দ্ৰ ৰাশি আৰু নক্ষত্ৰিক মানসিক প্ৰশান্তি (${moonRashiName} • ${moonNakshatra}):</strong> মানসিক চাপ হ্ৰাস আৰু সঠিক সিদ্ধান্ত গ্ৰহণৰ বাবে দৈনিক ১০ মিনিট ধ্যান কৰক আৰু আপোনাৰ শুভ বাৰ <strong>${lMeta.day}</strong>ত বিশেষ সাত্ত্বিক নিয়ম পালন কৰক।</li>
                    <li><strong>নৱম ভাগ্য ভাবৰ শক্তি বৃদ্ধি (${rashiAsMap[ninthRashi] || ninthRashi}):</strong> পিতৃ-মাতৃ, গুৰু আৰু জ্যেষ্ঠজনক নিতৌ শ্ৰদ্ধা কৰক আৰু <strong>${gemInfo.gem}</strong> বা শুভ ৰং <strong>${lMeta.color}</strong> ব্যৱহাৰ কৰক।</li>
                    <li><strong>ব্যক্তিগতকৃত বাস্তু পৰামৰ্শ (শুভ দিশ: ${lMeta.dir}):</strong> অধ্যয়ন, গুৰুত্বপূৰ্ণ আলোচনা বা ব্যৱসায়িক কাম কৰোঁতে আপোনাৰ লগ্নৰ সৰ্বোচ্চ শুভ দিশ <strong>${lMeta.dir}</strong> বা উত্তৰ-পূব (ঈশান কোণ) দিশলৈ মুখ কৰি বহিব। শুভ সংখ্যা <strong>${lMeta.num}</strong> গুৰুত্বপূৰ্ণ কাৰ্যত ব্যৱহাৰ কৰিব পাৰে।</li>
                </ul>
            </div>
        </div>

        <div class="disclaimer">
            <strong>⚠️ অস্বীকাৰকৰণ (Disclaimer):</strong><br>
            এই ৰিপোৰ্টখন <strong>${name}</strong>ৰ জন্ম তথ্য (${toAsDigits(dob)}, সময়: ${toAsDigits(tob)}, স্থান: ${place}) অনুসৰি লাহিৰী অয়নাংশ আৰু প্ৰাচীন বৈদিক জ্যোতিষ শাস্ত্ৰৰ গাণিতিক সূত্ৰৰ আধাৰত ব্যক্তিগতভাৱে প্ৰস্তুত কৰা হৈছে। ইয়াক জীৱনৰ পথ প্ৰদৰ্শক হিচাপে ব্যৱহাৰ কৰক। জীৱনৰ চূড়ান্ত সফলতা আপোনাৰ সৎ কৰ্ম, নিষ্ঠা আৰু নিৰন্তৰ প্ৰচেষ্টাৰ ওপৰত নিৰ্ভৰশীল।
        </div>

        <div class="footer-seal">
            ॥ ইতি জ্যোতিষ অসম ॥<br>
            <strong>"আপোনাৰ জন্ম-কুণ্ডলী • আপোনাৰ সময় • আপোনাৰ সম্ভাৱনা"</strong>
        </div>
    </div>`;

    const plaqueTitleMap = {
        'birth': 'জন্মকুণ্ডলী প্ৰতিবেদন',
        'love': 'প্ৰেম আৰু সম্পৰ্ক প্ৰতিবেদন',
        'career': 'কেৰিয়াৰ পূৰ্বাভাস প্ৰতিবেদন',
        'monthly': 'মাহেকীয়া ৰাশিফল প্ৰতিবেদন',
        'yearly': 'বাৰ্ষিক ৰাশিফল প্ৰতিবেদন',
        'palmistry': 'হস্তৰেখা বিশদ প্ৰতিবেদন'
    };
    const plaqueSubMap = {
        'birth': 'ASTROLOGY REPORT',
        'love': 'LOVE & RELATIONSHIP',
        'career': 'CAREER FORECAST',
        'monthly': 'MONTHLY HOROSCOPE',
        'yearly': 'YEARLY HOROSCOPE',
        'palmistry': 'PALMISTRY REPORT'
    };
    const plaqueTitleAs = plaqueTitleMap[service] || 'জন্মকুণ্ডলী প্ৰতিবেদন';
    const plaqueSubEn = plaqueSubMap[service] || 'ASTROLOGY REPORT';

    const buildFinalDocumentHtml = (bodyPagesHtml) => applyWhiteLabelBranding(`
    <!DOCTYPE html>
    <html lang="as">
    <head>
        <meta charset="UTF-8">
        <title>${name} - ${plaqueTitleAs} | জ্যোতিষ অসম</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Assamese:wght@400;600;700&display=swap" rel="stylesheet">
        <style>
            body { font-family: 'Noto Sans Assamese', Georgia, serif; line-height: 1.75; color: #3e2723; background: #e8dcc4; margin: 0; padding: 20px; }
            .page { max-width: 850px; margin: 0 auto 30px; background: #fdf5e6; padding: 42px 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); border: 8px double #8b0000; position: relative; box-sizing: border-box; }
            .page::before { content: ''; position: absolute; top: 10px; left: 10px; right: 10px; bottom: 10px; border: 2px solid #8b0000; pointer-events: none; }
            .cover { text-align: center; display: flex; flex-direction: column; justify-content: center; min-height: 80vh; }
            .om-symbol { font-size: 80px; color: #8b0000; margin-bottom: 20px; }
            .cover-brand { font-size: 45px; font-weight: 700; color: #5c3a21; margin-bottom: 10px; border-bottom: 2px solid #8b0000; display: inline-block; padding-bottom: 10px;}
            .cover-subtitle { font-size: 24px; color: #8b0000; margin-bottom: 40px; font-weight: 600; }
            .cover-details { margin-top: 40px; text-align: left; background: rgba(219, 190, 146, 0.2); padding: 30px; border: 1px solid #c9a961; border-radius: 4px; }
            .detail-row { font-size: 18px; margin-bottom: 12px; border-bottom: 1px dashed #c9a961; padding-bottom: 5px; }
            .detail-label { font-weight: 600; color: #8b0000; display: inline-block; width: 150px; }
            .section-title { font-size: 24px; font-weight: 700; color: #8b0000; text-align: center; margin-bottom: 22px; border-bottom: 2px solid #8b0000; padding-bottom: 8px; }
            .sub-heading { font-size: 18px; color: #5c3a21; margin-top: 18px; margin-bottom: 10px; border-left: 4px solid #8b0000; padding-left: 10px; font-weight: bold;}
            .shloka { text-align: center; font-size: 17px; color: #8b0000; font-style: italic; margin: 14px 0 22px; padding: 12px; background: rgba(139,0,0,0.05); border-radius: 5px; }
            .text-section { font-size: 15.5px; margin-bottom: 16px; text-align: justify; }
            .info-card { background: rgba(219, 190, 146, 0.15); border: 1px solid #d4b483; border-left: 5px solid #8b0000; padding: 15px; margin: 12px 0; border-radius: 3px; }
            .remedy-card { border-left-color: #5c3a21; background: rgba(92, 58, 33, 0.05); }
            .card-title { font-weight: 700; color: #8b0000; margin-bottom: 8px; font-size: 17px; }
            .card-content { font-size: 15px; color: #3e2723; text-align: justify; line-height: 1.65; }
            .vedic-table { width: 100%; border-collapse: collapse; margin: 14px 0; border: 2px solid #8b0000; }
            .vedic-table th { background: #8b0000; color: #fdf5e6; padding: 8px 10px; text-align: center; font-size: 14px; border: 1px solid #5c3a21; }
            .vedic-table td { padding: 7px 10px; border: 1px solid #a67b5b; text-align: center; color: #3e2723; font-size: 14px; }
            .vedic-table tr:nth-child(even) { background: rgba(219, 190, 146, 0.2); }
            .kundali-wrapper { display: flex; flex-direction: column; align-items: center; margin: 18px 0; }
            .disclaimer { background: rgba(139, 0, 0, 0.05); padding: 14px; margin-top: 24px; font-size: 13.5px; border: 1px solid #8b0000; text-align: justify; }
            .footer-seal { text-align: center; margin-top: 24px; color: #8b0000; font-size: 17px; font-weight: bold; border-top: 2px dashed #8b0000; padding-top: 14px; }
            .print-btn-wrapper { text-align: center; margin-top: 15px; padding-bottom: 30px; }
            .print-btn { background: #8b0000; color: #fdf5e6; border: 2px solid #5c3a21; padding: 14px 32px; font-size: 18px; cursor: pointer; font-weight: bold; border-radius: 6px; }
            ul { margin: 8px 0 8px 20px; }
            li { margin-bottom: 6px; }
            
            .page.royal-cover-page {
                padding: 0 !important;
                border: none !important;
                max-width: 820px !important;
                width: 100% !important;
                aspect-ratio: 2 / 3 !important;
                position: relative !important;
                overflow: hidden !important;
                background: #fdf5e6 !important;
                box-shadow: 0 15px 40px rgba(0,0,0,0.35) !important;
                margin: 0 auto 30px !important;
                display: block !important;
                min-height: unset !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }
            .page.royal-cover-page::before { display: none !important; }
            .royal-cover-bg-img {
                width: 100% !important; height: 100% !important; object-fit: cover !important;
                display: block !important; position: absolute !important; top: 0 !important; left: 0 !important;
                z-index: 1 !important; pointer-events: none !important;
            }
            .royal-plaque-overlay {
                position: absolute !important; top: 41.6% !important; left: 21.5% !important;
                width: 57% !important; height: 6.4% !important; display: flex !important;
                align-items: center !important; justify-content: center !important;
                text-align: center !important; z-index: 2 !important;
            }
            .royal-plaque-title {
                font-family: 'Noto Sans Assamese', Georgia, serif !important;
                font-size: clamp(20px, 3.5vw, 31px) !important; font-weight: 700 !important;
                color: #fde047 !important;
                background: linear-gradient(180deg, #fffbeb 0%, #fde047 55%, #f59e0b 100%);
                -webkit-background-clip: text; -webkit-text-fill-color: transparent;
                filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.85));
                letter-spacing: 0.5px !important; line-height: 1.2 !important; white-space: nowrap !important;
            }
            .royal-sub-overlay {
                position: absolute !important; top: 49.0% !important; left: 28% !important;
                width: 44% !important; height: 3.0% !important; display: flex !important;
                align-items: center !important; justify-content: center !important;
                text-align: center !important; z-index: 2 !important;
            }
            .royal-sub-text {
                font-family: Georgia, 'Times New Roman', serif !important;
                font-size: clamp(11px, 1.8vw, 16px) !important; font-weight: 700 !important;
                color: #0f172a !important; letter-spacing: 2.5px !important;
                text-transform: uppercase !important; white-space: nowrap !important;
            }
            .royal-details-overlay {
                position: absolute !important; top: 53.7% !important; left: 33.4% !important;
                width: 57.5% !important; height: 14.5% !important; display: flex !important;
                flex-direction: column !important; justify-content: space-evenly !important;
                z-index: 2 !important; padding: 4px 8px !important; box-sizing: border-box !important;
            }
            .royal-detail-item {
                display: flex !important; align-items: center !important; gap: 10px !important;
                color: #0f172a !important; font-size: clamp(12px, 1.95vw, 17px) !important;
                font-weight: 700 !important; line-height: 1.25 !important;
            }
            .royal-detail-icon {
                width: clamp(18px, 2.4vw, 23px) !important; height: clamp(18px, 2.4vw, 23px) !important;
                flex-shrink: 0 !important; display: inline-flex !important;
                align-items: center !important; justify-content: center !important;
            }
            .royal-detail-label {
                width: clamp(78px, 11vw, 102px) !important; flex-shrink: 0 !important;
                text-align: left !important; color: #1e293b !important;
            }
            .royal-detail-colon {
                width: 12px !important; flex-shrink: 0 !important;
                text-align: center !important; color: #1e293b !important;
            }
            .royal-detail-val {
                flex: 1 !important; text-align: left !important; color: #0f172a !important;
                white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;
            }
            @media print {
                @page { size: A4 portrait; margin: 8mm; }
                html, body {
                    background: #fdf5e6 !important; padding: 0 !important; margin: 0 !important;
                    -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
                }
                header, main, #statusCard, #support-widget-btn, #support-chat-window, .no-print, .print-btn-wrapper, .report-nav-bar {
                    display: none !important; visibility: hidden !important;
                }
                .page {
                    box-shadow: none !important; margin: 0 auto !important;
                    border: 3px double #8b0000 !important; width: 100% !important; max-width: 100% !important;
                    padding: 20px 24px !important; box-sizing: border-box !important;
                    page-break-after: always !important; break-after: page !important;
                }
                .page.last-page, .page:last-of-type {
                    page-break-after: auto !important; break-after: auto !important;
                }
                .page.royal-cover-page {
                    width: 100% !important; max-width: 100% !important;
                    height: 275mm !important; max-height: 275mm !important;
                    aspect-ratio: 2 / 3 !important; margin: 0 auto !important; padding: 0 !important;
                    border: none !important; box-shadow: none !important;
                    page-break-after: always !important; break-after: page !important;
                    page-break-inside: avoid !important; break-inside: avoid !important;
                }
                .royal-plaque-title {
                    color: #fde047 !important; -webkit-text-fill-color: #fde047 !important;
                    background: none !important; text-shadow: 0 2px 4px rgba(0,0,0,0.9) !important;
                }
                .page-break {
                    page-break-after: always !important; break-after: page !important;
                }
                .info-card, .vedic-table, .remedy-card, .kundali-wrapper, .disclaimer, .footer-seal {
                    page-break-inside: avoid !important; break-inside: avoid !important;
                    margin: 6px 0 !important; padding: 9px 13px !important;
                }
                .house-card {
                    page-break-inside: avoid !important; break-inside: avoid !important;
                    margin: 4px 0 !important; padding: 6px 10px !important;
                }
                .card-title { font-size: 15px !important; margin-bottom: 4px !important; }
                .card-content { font-size: 13px !important; line-height: 1.48 !important; }
                .sub-heading {
                    page-break-after: avoid !important; break-after: avoid !important;
                    margin-top: 11px !important; margin-bottom: 4px !important; font-size: 15.5px !important;
                }
                .section-title { font-size: 18.5px !important; margin-bottom: 10px !important; padding-bottom: 4px !important; }
                .shloka { margin: 6px 0 12px !important; padding: 7px 10px !important; font-size: 14.5px !important; }
                .text-section { font-size: 13px !important; margin-bottom: 8px !important; line-height: 1.45 !important; }
                .vedic-table th, .vedic-table td { padding: 5px 8px !important; font-size: 12.5px !important; }
            }
        </style>
    </head>
    <body>
        <div class="print-btn-wrapper no-print">
            <button class="print-btn" onclick="window.print()">📥 ৰিপোৰ্ট প্ৰিন্ট বা PDF ছেভ কৰক</button>
        </div>
        
        <!-- PAGE 1: COVER -->
        <div class="page page-break cover royal-cover-page">
            <img src="${coverBgDataUri}" alt="জ্যোতিষ অসম কভাৰ" class="royal-cover-bg-img">
            <div class="royal-plaque-overlay">
                <div class="royal-plaque-title">${plaqueTitleAs}</div>
            </div>
            <div class="royal-sub-overlay">
                <div class="royal-sub-text">${plaqueSubEn}</div>
            </div>
            <div class="royal-details-overlay">
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M12 12c2.7 0 5-2.3 5-5s-2.3-5-5-5-5 2.3-5 5 2.3 5 5 5zm0 2c-3.3 0-10 1.7-10 5v3h20v-3c0-3.3-6.7-5-10-5z"/></svg></span>
                    <span class="royal-detail-label">গ্ৰাহকৰ নাম</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${name}</span>
                </div>
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zM7 12h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm-8 4h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z"/></svg></span>
                    <span class="royal-detail-label">জন্ম তাৰিখ</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${dobAsFormatted}</span>
                </div>
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.4 0-8-3.6-8-8s3.6-8 8-8 8 3.6 8 8-3.6 8-8 8zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z"/></svg></span>
                    <span class="royal-detail-label">জন্ম সময়</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${tobAsFormatted}</span>
                </div>
                <div class="royal-detail-item">
                    <span class="royal-detail-icon"><svg viewBox="0 0 24 24" width="100%" height="100%" fill="#8b0000"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5c-1.4 0-2.5-1.1-2.5-2.5s1.1-2.5 2.5-2.5 2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5z"/></svg></span>
                    <span class="royal-detail-label">জন্ম স্থান</span>
                    <span class="royal-detail-colon">:</span>
                    <span class="royal-detail-val">${place}</span>
                </div>
            </div>
        </div>
        ${bodyPagesHtml}
        <div class="print-btn-wrapper no-print">
            <button class="print-btn" onclick="window.print()">📥 ৰিপোৰ্ট প্ৰিন্ট বা PDF ছেভ কৰক</button>
            <p style="margin-top: 12px; font-size: 14px; color: #5c3a21;">💡 মোবাইলত PDF সংৰক্ষণ কৰিবলৈ: প্ৰিন্ট বুটামত ক্লিক কৰি 'Save as PDF' বাছি লওক।</p>
        </div>
    </body>
    </html>
    `, order);

    // =========================================================================
    // 🌙 100% PERSONALIZED MONTHLY HOROSCOPE REPORT (service === 'monthly')
    // &  ☀️ 100% PERSONALIZED YEARLY HOROSCOPE REPORT (service === 'yearly')
    // (Every section, Gochar effect, Career/Wealth/Love/Health block,
    //  4 Weekly cards, 12 Monthly cards & Remedies are dynamically computed
    //  from the customer's exact Lagna, Moon Rashi, Nakshatra, Natal Lords & Dasha)
    // =========================================================================
    const nowIst = new Date(Date.now() + 5.5 * 3600 * 1000);
    const curGregMonthIdx = nowIst.getUTCMonth(); // 0..11
    const curGregYear = nowIst.getUTCFullYear();
    const curGregDay = nowIst.getUTCDate();

    const gregMonthsAs = [
        "জানুৱাৰী", "ফেব্ৰুৱাৰী", "মাৰ্চ", "এপ্ৰিল", "মে’", "জুন",
        "জুলাই", "আগষ্ট", "ছেপ্টেম্বৰ", "অক্টোবৰ", "নৱেম্বৰ", "ডিচেম্বৰ"
    ];
    const assameseLunarMonths = [
        "পুহ–মাঘ", "মাঘ–ফাগুন", "ফাগুন–চ’ত", "চ’ত–ব’হাগ", "ব’হাগ–জেঠ", "জেঠ–আহাৰ",
        "আহাৰ–শাওণ", "শাওণ–ভাদ", "ভাদ–আহিন", "আহিন–কাতি", "কাতি–আঘোণ", "আঘোণ–পুহ"
    ];

    const nextGregMonthIdx = (curGregMonthIdx + 1) % 12;
    const reportMonthLabelAs = curGregDay >= 20
        ? `${gregMonthsAs[curGregMonthIdx]}–${gregMonthsAs[nextGregMonthIdx]} ${toAsDigits(curGregYear)} (${assameseLunarMonths[curGregMonthIdx]} মাহ)`
        : `${gregMonthsAs[curGregMonthIdx]} ${toAsDigits(curGregYear)} (${assameseLunarMonths[curGregMonthIdx]} মাহ)`;

    const activeAntardashaLordKey = chart.activeAntardashaLord || "Jupiter";
    const activeAntardashaAs = chart.activeAntardashaAs || planetNames[activeAntardashaLordKey] || "বৃহস্পতি";
    const activeAntardashaEnd = chart.activeAntardashaEnd || "";
    const transits = chart.currentTransits || chart.planets;

    const getHouseFromMoon = (tRashiNo) => ((tRashiNo - moonRashiNo + 12) % 12) + 1;
    const getHouseFromLagna = (tRashiNo) => ((tRashiNo - ascRashi + 12) % 12) + 1;

    const getGocharStatus = (pKey, hFromMoon) => {
        const beneficMap = {
            Sun: [3, 6, 10, 11],
            Moon: [1, 3, 6, 7, 10, 11],
            Mars: [3, 6, 11],
            Mercury: [2, 4, 6, 8, 10, 11],
            Jupiter: [2, 5, 7, 9, 11],
            Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
            Saturn: [3, 6, 11],
            Rahu: [3, 6, 10, 11],
            Ketu: [3, 6, 9, 11]
        };
        const goodHouses = beneficMap[pKey] || [3, 6, 10, 11];
        if (goodHouses.includes(hFromMoon)) {
            return { badge: "শুভ গোচৰ ফল", color: "#047857", desc: "অনুকূল শক্তি, কৰ্মত অগ্ৰগতি আৰু ইতিবাচক সমৰ্থন" };
        }
        if ([1, 4, 5, 7, 9].includes(hFromMoon)) {
            return { badge: "মিশ্ৰিত ফলদায়ক", color: "#b45309", desc: "ধৈৰ্য আৰু সুপৰিকল্পিত প্ৰচেষ্টাৰে শুভ ফল লাভ" };
        }
        return { badge: "সতৰ্কতামূলক গোচৰ", color: "#8b0000", desc: "খৰখেদা সিদ্ধান্ত পৰিহাৰ আৰু বৈদিক নিদান পালন বাঞ্ছনীয়" };
    };

    let gocharTableHtml = `<table class="vedic-table"><thead><tr><th>গ্ৰহ</th><th>চলিত গোচৰ ৰাশি</th><th>চন্দ্ৰ ৰাশি (${moonRashiName}) ৰ পৰা ভাব</th><th>লগ্ন (${ascRashiName}) ৰ পৰা ভাব</th><th>মাহেকীয়া গোচৰ স্থিতি</th></tr></thead><tbody>`;
    for (const pKey of ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]) {
        const tObj = transits[pKey] || chart.planets[pKey];
        const hMoon = getHouseFromMoon(tObj.rashi_no);
        const hLag = getHouseFromLagna(tObj.rashi_no);
        const st = getGocharStatus(pKey, hMoon);
        gocharTableHtml += `<tr>
            <td><strong>${planetNames[pKey]}</strong></td>
            <td>${rashiAsMap[tObj.rashi] || tObj.rashi} (${toAsDigits(tObj.degree || 12)}°)</td>
            <td>${toAsDigits(hMoon)} নং ঘৰ</td>
            <td>${toAsDigits(hLag)} নং ঘৰ</td>
            <td><span style="color:${st.color};font-weight:700;">${st.badge}</span></td>
        </tr>`;
    }
    gocharTableHtml += `</tbody></table>`;

    const tSunH = getHouseFromMoon(transits.Sun.rashi_no);
    const tMercH = getHouseFromMoon(transits.Mercury.rashi_no);
    const tVenH = getHouseFromMoon(transits.Venus.rashi_no);
    const tMarsH = getHouseFromMoon(transits.Mars.rashi_no);
    const tJupH = getHouseFromMoon(transits.Jupiter.rashi_no);
    const tSatH = getHouseFromMoon(transits.Saturn.rashi_no);
    const tRahH = getHouseFromMoon(transits.Rahu.rashi_no);
    const tKetH = getHouseFromMoon(transits.Ketu.rashi_no);

    const tSunLagH = getHouseFromLagna(transits.Sun.rashi_no);
    const tJupLagH = getHouseFromLagna(transits.Jupiter.rashi_no);
    const tSatLagH = getHouseFromLagna(transits.Saturn.rashi_no);

    const thirdRashi = getHouseRashiEn(3);
    const twelfthRashi = getHouseRashiEn(12);
    const thirdLordKey = getHouseLordKey(3);
    const thirdLordHouse = getHouseLordPlacedInHouse(3);
    const sixthLordHouse = getHouseLordPlacedInHouse(6);
    const ninthLordKey = getHouseLordKey(9);
    const ninthLordHouse = getHouseLordPlacedInHouse(9);



    // --- Dynamic Gochar Interpretation Dictionaries (12 Houses from Moon) ---
    const sunGocharByHouseAs = {
        1: "চন্দ্ৰ ৰাশিৰ ১ম ভাবত সূৰ্যৰ ভ্ৰমণে আপোনাৰ আত্মসন্মান আৰু নেতৃত্বৰ ইচ্ছা প্ৰবল কৰিব, কিন্তু খৰখেদা বা পিত্তজনিত ক্লান্তিৰ পৰা বাচিবলৈ শান্ত মনেৰে কাম কৰাটো বাঞ্ছনীয়।",
        2: "চন্দ্ৰৰ পৰা ২য় ধন ভাবত সূৰ্যই পৈতৃক বা চৰকাৰী দিশৰ পৰা আৰ্থিক আলোচনা সক্ৰিয় কৰিব; কথনশৈলীত মধুৰতা বজাই ৰাখিলে পাৰিবাৰিক আৰু ব্যৱসায়িক কামত অধিক লাভ হ'ব।",
        3: "চন্দ্ৰৰ পৰা ৩য় পৰাক্ৰম ভাবত সূৰ্যৰ অতি শুভ গোচৰে আপোনাক অদম্য সাহস, নতুন যোগাযোগত সাফল্য, চুটি ভ্ৰমণৰ পৰা লাভ আৰু বিৰোধীৰ ওপৰত নিশ্চিত বিজয় প্ৰদান কৰিব।",
        4: "চন্দ্ৰৰ পৰা ৪ৰ্থ ভাবত সূৰ্যৰ অৱস্থানে গৃহ নিৰ্মাণ, মাটি-বাৰী বা অফিচিয়েল দায়িত্বত ব্যস্ততা বঢ়াব; ঘৰুৱা শান্তি আৰু মাতৃৰ স্বাস্থ্যৰ প্ৰতি বিশেষ যত্নশীল থাকিব।",
        5: "চন্দ্ৰৰ পৰা ৫ম ভাবত সূৰ্যই বৌদ্ধিক চিন্তা, প্ৰশাসনিক পৰিকল্পনা আৰু সন্তান সম্পৰ্কীয় দায়িত্ব সক্ৰিয় কৰিব; অতিৰিক্ত মানসিক চাপ নলৈ ধৈৰ্যৰে সিদ্ধান্ত লওক।",
        6: "চন্দ্ৰৰ পৰা ৬ষ্ঠ ৰিপু ভাবত সূৰ্যৰ পবিত্ৰ গোচৰে আপোনাক শত্ৰু বিজয়, চৰকাৰী বা আইনী কামত সফলতা, চাকৰিত প্ৰশংসা আৰু পুৰণি বাধাৰ পৰা মুক্তি প্ৰদান কৰিব।",
        7: "চন্দ্ৰৰ পৰা ৭ম ভাবত সূৰ্যই ব্যৱসায়িক অংশীদাৰীত্ব আৰু দাম্পত্যত স্বাভিমান বঢ়াব পাৰে; জীৱনসংগী বা অংশীদাৰৰ সৈতে আলোচনাৰ মাধ্যমেৰে আগবাঢ়িলে সুফল পাব।",
        8: "চন্দ্ৰৰ পৰা ৮ম ভাবত সূৰ্যৰ গোচৰ কালত চৰকাৰী নথি-পত্ৰ, স্বাস্থ্য আৰু খাদ্যগ্ৰহণত সতৰ্ক থাকিব; গৱেষণামূলক বা আধ্যাত্মিক কামত অৱশ্যেই অন্তৰ্দৃষ্টি লাভ হ'ব।",
        9: "চন্দ্ৰৰ পৰা ৯ম ভাগ্য ভাবত সূৰ্যই ধৰ্মীয় নিষ্ঠা, উৰ্ধতন বিষয়া বা গুৰুজনৰ সান্নিধ্য আৰু দূৰ ভ্ৰমণৰ যোগ সূচাইছে; সৎ পথেৰে কৰা প্ৰচেষ্টাই ভাগ্য উজ্জ্বল কৰিব।",
        10: "চন্দ্ৰৰ পৰা ১০ম কৰ্ম ভাবত সূৰ্যৰ সৰ্বশ্ৰেষ্ঠ গোচৰে আপোনাক কৰ্মক্ষেত্ৰত উচ্চ সন্মান, নতুন দায়িত্ব, পদোন্নতিৰ সুযোগ আৰু চৰকাৰী কামত আশানুৰূপ সাফল্য আনি দিব।",
        11: "চন্দ্ৰৰ পৰা ১১তম লাভ ভাবত সূৰ্যৰ অতি শুভ অৱস্থানে একাধিক উৎসৰ পৰা ধন আগমন, প্ৰভাৱশালী ব্যক্তিৰ সহযোগিতা আৰু মনোবাঞ্ছা পূৰণৰ প্ৰৱল যোগ সৃষ্টি কৰিছে।",
        12: "চন্দ্ৰৰ পৰা ১২তম ভাবত সূৰ্যৰ গোচৰে দূৰ স্থানৰ কাম বা বাহিৰৰ সংযোগত অগ্ৰগতি দিব, কিন্তু অপ্ৰয়োজনীয় ব্যয় আৰু চকু/টোপনিৰ ক্লান্তিৰ প্ৰতি সচেতন থাকিব।"
    };

    const jupiterGocharByHouseAs = {
        1: "চন্দ্ৰ ৰাশিৰ ওপচয়/১ম ভাবত দেৱগুৰু বৃহস্পতিৰ ভ্ৰমণে আপোনাৰ ব্যক্তিত্বত সাত্ত্বিক তেজ, ধৰ্মীয় প্রজ্ঞা আৰু সমাজত সন্মান বৃদ্ধি কৰিব; নতুন দায়িত্ব নিষ্ঠাৰে পালন কৰক।",
        2: "চন্দ্ৰৰ পৰা ২য় ধন ভাবত বৃহস্পতিৰ অমৃতময় গোচৰে আপোনাৰ বেংক বেলেঞ্চ বৃদ্ধি, কুটুম্বত মাংগলিক অনুষ্ঠান আৰু মিঠা বাণীৰ দ্বাৰা ডাঙৰ কাম আদায় হোৱাৰ যোগ দিছে।",
        3: "চন্দ্ৰৰ পৰা ৩য় ভাবত বৃহস্পতিয়ে নতুন কৌশল শিকা, ভ্ৰমণ আৰু ভাতৃ-মিত্ৰৰ সৈতে সমন্বয়ৰ জৰিয়তে ক্ৰমান্বয়ে উন্নতিৰ বাট মুকলি কৰিব।",
        4: "চন্দ্ৰৰ পৰা ৪ৰ্থ সুখ ভাবত বৃহস্পতিয়ে ঘৰুৱা শান্তি, গৃহ সংস্কাৰ, বাহন বা স্থায়ী সম্পত্তি সম্পৰ্কীয় আলোচনাত ইতিবাচক অগ্রগতি প্ৰদান কৰিব।",
        5: "চন্দ্ৰৰ পৰা ৫ম ত্ৰিকোণত বৃহস্পতিৰ মহাশুভ গোচৰে আপোনাৰ বুদ্ধিমত্তা, শিক্ষা, সন্তান সুখ, প্ৰেমৰ পবিত্ৰতা আৰু আৰ্থিক বিনিয়োগত চমৎকাৰ সফলতা কঢ়িয়াই আনিব।",
        6: "চন্দ্ৰৰ পৰা ৬ষ্ঠ ভাবত বৃহস্পতিয়ে সেৱামূলক কাম আৰু বৃত্তিগত শৃংখলা বঢ়াব; স্বাস্থ্য আৰু খাদ্যাভ্যাসত সংযম ৰাখিলে সকলো প্ৰতিযোগিতাত আপুনি জয়ী হ'ব।",
        7: "চন্দ্ৰৰ পৰা ৭ম ভাবত বৃহস্পতিৰ পূৰ্ণ শুভ দৃষ্টিয়ে দাম্পত্য সুখ বৃদ্ধি, অবিবাহিতৰ বিবাহৰ শুভ যোগ আৰু ব্যৱসায়-বাণিজ্যত উল্লেখযোগ্য লাভ নিশ্চিত কৰিছে।",
        8: "চন্দ্ৰৰ পৰা ৮ম ভাবত বৃহস্পতিয়ে আধ্যাত্মিক সুৰক্ষা, গুপ্ত জ্ঞান আৰু পৈতৃক বা বীমা সম্পৰ্কীয় ক্ষেত্ৰত সহযোগ দিব; ডাঙৰ বিত্তীয় সিদ্ধান্ত জ্যেষ্ঠজনৰ পৰামৰ্শ লৈ ল'ব।",
        9: "চন্দ্ৰৰ পৰা ৯ম ভাগ্য স্থানত বৃহস্পতিৰ সৰ্বোচ্চ শুভ গোচৰে আপোনাৰ ভাগ্যোদয়, তীৰ্থভ্ৰমণ, পদোন্নতি আৰু ঈশ্বৰীয় কৃপাত দীৰ্ঘদিনীয়া ইচ্ছাপূৰণ ঘটাব।",
        10: "চন্দ্ৰৰ পৰা ১০ম কৰ্ম ভাবত বৃহস্পতিয়ে বৃত্তিগত জীৱনত স্থায়িত্ব, নতুন কর্ম-পৰিকল্পনা আৰু সমাজত এজন নিষ্ঠাবান ব্যক্তি হিচাপে প্ৰতিষ্ঠা লাভ কৰাব।",
        11: "চন্দ্ৰৰ পৰা ১১তম লাভ স্থানত বৃহস্পতিৰ অমৃত গোচৰে সৰ্বাধিক ধনলাভ, সঞ্চয় বৃদ্ধি, জ্যেষ্ঠজনৰ আশীৰ্বাদ আৰু সকলো স্তব্ধ কামত ক্ষিপ্ৰ গতি আনি দিব।",
        12: "চন্দ্ৰৰ পৰা ১২তম ভাবত বৃহস্পতিয়ে ধৰ্মীয় বা মাংগলিক কাৰ্যত শুভ ব্যয়, মানসিক উদাৰতা আৰু দূৰ স্থানৰ সংযোগৰ পৰা কল্যাণ কঢ়িয়াই আনিব।"
    };

    const saturnGocharByHouseAs = {
        1: "চন্দ্ৰ ৰাশিত শনি দেৱতাৰ অৱস্থানে আপোনাক গভীৰ দায়িত্ববোধ আৰু কঠোৰ শৃংখলা শিকাইছে; ধৈৰ্যৰে কাম কৰিলে এই সময়ছোৱাত কৰা পৰিশ্ৰমে ভৱিষ্যতৰ স্থায়ী ভেটি গঢ়িব।",
        2: "চন্দ্ৰৰ পৰা ২য় ভাবত শনিয়ে ধন সঞ্চয় আৰু পাৰিবাৰিক কথাত মিতব্যয়ী তথা সংযত হ'বলৈ সংকেত দিছে; কাকো অযথা ধন ধাৰলৈ নিদিব।",
        3: "চন্দ্ৰৰ পৰা ৩য় ভাবত শনি দেৱতাৰ অতি শক্তিশালী শুভ গোচৰে আপোনাক অসীম ধৈৰ্য, সাহসী পদক্ষেপত সফলতা, শত্রু দমন আৰু কৰ্মক্ষেত্ৰত স্থায়ী বিজয় প্ৰদান কৰিব।",
        4: "চন্দ্ৰৰ পৰা ৪ৰ্থ ভাবত শনিৰ ঢাইয়া প্ৰভাৱে ঘৰুৱা দায়িত্ব আৰু কৰ্মক্ষেত্ৰত ব্যস্ততা বঢ়াব; শান্ত চিত্তে কাম কৰিলে ভূমি বা নিৰ্মাণ মূলক কামত স্থায়ী ফল পাব।",
        5: "চন্দ্ৰৰ পৰা ৫ম ভাবত শনিয়ে গভীৰ চিন্তাশীলতা আৰু দীর্ঘম্যাদী বিনিয়োগৰ প্ৰতি আগ্ৰহ বঢ়াব; ফটকা বজাৰ এৰাই সুপৰিকল্পিতভাৱে অধ্যয়ন আৰু কামত আগবাঢ়ক।",
        6: "চন্দ্ৰৰ পৰা ৬ষ্ঠ ৰিপু ভাবত শনিৰ মহাশুভ গোচৰে সকলো বিৰোধী, ঋণ আৰু পুৰণি বাধাক সমূলঞ্চে নাশ কৰি চাকৰি তথা প্ৰতিযোগিতাত আপোনাক অজেয় স্থিতি দিব।",
        7: "চন্দ্ৰৰ পৰা ৭ম ভাবত শনিয়ে ব্যৱসায়িক অংশীদাৰীত্ব আৰু দাম্পত্যত বাস্তৱবাদী দৃষ্টিভংগী আনিব; পাৰস্পৰিক সন্মান আৰু বিশ্বাস বজাই ৰাখিলে স্থায়ী লাভ হ'ব।",
        8: "চন্দ্ৰৰ পৰা ৮ম ভাবত শনিৰ ঢাইয়া অৱস্থানে খৰখেদা সিদ্ধান্তৰ পৰিৱৰ্তে ধৈৰ্য আৰু সতৰ্কতা দাবী কৰে; নিয়মিত শনিবাৰে তেলৰ চাকি জ্বলালে সকলো বিঘিনি আঁতৰিব।",
        9: "চন্দ্ৰৰ পৰা ৯ম ভাবত শনিয়ে কৰ্মপ্রধান ভাগ্যোন্নতি সূচায়— অৰ্থাৎ আপুনি যিমানেই নিয়মীয়া আৰু নৈতিকভাৱে পৰিশ্ৰম কৰিব, সিমানেই স্থায়ী সৌভাগ্য লাভ কৰিব।",
        10: "চন্দ্ৰৰ পৰা ১০ম কৰ্ম ভাবত শনিয়ে বৃত্তিগত জীৱনত গধুৰ দায়িত্ব আৰু কঠোৰ কর্মনিষ্ঠা আনিব, যাৰ ফলত আপোনাৰ কেৰিয়াৰৰ আসন অধিক সুদৃঢ় হ'ব।",
        11: "চন্দ্ৰৰ পৰা ১১তম লাভ স্থানত শনি দেৱতাৰ সৰ্বশ্ৰেষ্ঠ গোচৰে আপোনাক বহুদিনীয়া পৰিশ্ৰমৰ পূৰ্ণ ফল, স্থায়ী ধন আগমন, পদোন্নতি আৰু সামাজিক প্ৰতিপত্তি প্ৰদান কৰিব।",
        12: "চন্দ্ৰৰ পৰা ১২তম ভাবত শনিৰ ভ্ৰমণে অপ্ৰয়োজনীয় খৰচ নিয়ন্ত্ৰণ কৰিবলৈ আৰু নিশা পৰ্যাপ্ত বিশ্ৰাম ল'বলৈ সংকেত দিছে; দূৰ স্থানৰ কামত ধৈৰ্যৰে আগবাঢ়ক।"
    };

    const mercMarsVenComboCareerAs = {
        1: "কৰ্মক্ষেত্ৰত আপোনাৰ নিজস্ব উপস্থিতি, নতুন চিন্তা আৰু আত্মবিশ্বাসে উৰ্ধতন বিষয়াৰ দৃষ্টি আকৰ্ষণ কৰিব।",
        2: "বাকপটুতা, বিত্তীয় হিচাপ-নিকাচ আৰু পাৰিবাৰিক বা চিনাকি বৃত্তৰ সহযোগত বৃত্তিগত কামসমূহ সহজেই সমাধা হ'ব।",
        3: "চুটি ভ্ৰমণ, অনলাইন যোগাযোগ, বিপণন (Marketing) আৰু নতুন চুক্তি স্বাক্ষৰৰ জৰিয়তে কৰ্মক্ষেত্ৰত বিশেষ গতি আহিব।",
        4: "কাৰ্যালয়ৰ আন্তঃগাঁথনি, ঘৰৰ পৰা কৰা কাম, কৃষি বা স্থাৱৰ সম্পত্তি সংযুক্ত বৃত্তিত সুন্দৰ স্থিৰতা লাভ কৰিব।",
        5: "আপোনাৰ বৌদ্ধিক কৌশল, নতুন পৰিকল্পনা আৰু সৃজনশীল দক্ষতাই সহকৰ্মীসকলৰ মাজত আপোনাক আগুৱাই ৰাখিব।",
        6: "প্ৰতিযোগিতামূলক পৰীক্ষা, সাক্ষাৎকাৰ, আইনী বা সেৱামূলক কামত আপোনাৰ কঠোৰ পৰিশ্ৰমে নিশ্চিত সাফল্য আনিব।",
        7: "ব্যৱসায়িক লেনদেন, গ্ৰাহক সেৱা আৰু অংশীদাৰীত্বৰ কামত পাৰস্পৰিক বুজাবুজিৰে সুন্দৰ লাভ অৰ্জন কৰিব।",
        8: "গোপনীয় প্রজেক্ট, অডিট, গৱেষণা বা কাৰিকৰী সমস্যা সমাধানত আপোনাৰ তীক্ষ্ণ দৃষ্টিয়ে ডাঙৰ ভুলৰ পৰা ৰক্ষা কৰিব।",
        9: "জ্যেষ্ঠ বিষয়া বা অভিজ্ঞ গুৰুজনৰ মাৰ্গদৰ্শনত কৰ্মক্ষেত্ৰৰ পুৰণি জটিলতা আঁতৰি নতুন সুযোগৰ দুৱাৰ খোল খাব।",
        10: "বৃত্তিগত ক্ষেত্ৰত আপোনাৰ কৰ্তৃত্ব, পদমৰ্যাদা আৰু লক্ষ্য পূৰণৰ হাৰ এই সময়ছোৱাত অত্যন্ত উচ্চ স্তৰত থাকিব।",
        11: "কৰ্মৰ জৰিয়তে পোনপটীয়া আৰ্থিক লাভ, বোনাছ/ইনচেণ্টিভ বা নতুন লাভজনক আঁচনিত যুক্ত হোৱাৰ প্ৰৱল যোগ আছে।",
        12: "বাহিৰা সংযোগ, এক্সপোৰ্ট/অনলাইন খণ্ড বা দূৰ স্থানৰ প্ৰতিষ্ঠানৰ সৈতে জড়িত কামত বিশেষ অগ্ৰগতি দেখিবলৈ পাব।"
    };

    const antardashaMonthlyFlavorAs = {
        Sun: "উৰ্ধতন মহলৰ সমৰ্থন, চৰকাৰী কামত গতি আৰু আত্মবল বৃদ্ধি কৰিব",
        Moon: "মনত সৃজনশীল উৎসাহ, ঘৰুৱা শান্তি আৰু জনসংযোগৰ পৰা সুফল আনিব",
        Mars: "সাহসী সিদ্ধান্ত গ্ৰহণ, স্থগিত কামত ক্ষিপ্ৰতা আৰু মাটি/কাৰিকৰী কামত অগ্ৰগতি দিব",
        Mercury: "ব্যৱসায়িক চাতুৰ্য, শিক্ষা-লেখনিত উন্নতি আৰু নতুন যোগাযোগৰ দ্বাৰা অৰ্থলাভ ঘটাব",
        Jupiter: "ধৰ্মীয় আশীৰ্বাদ, বিত্তীয় স্থিৰতা, শুভ পৰামৰ্শ আৰু পাৰিবাৰিক মংগল সুনিশ্চিত কৰিব",
        Venus: "দাম্পত্য আৰু প্ৰেমত মধুৰতা, শিল্প-সৌন্দৰ্যৰ প্ৰতি আকৰ্ষণ আৰু আৰ্থিক স্বাচ্ছন্দ্য বঢ়াব",
        Saturn: "গভীৰ ধৈৰ্য, শৃংখলাবদ্ধ পৰিশ্ৰম আৰু দীর্ঘম্যাদী স্থায়ী কামত সফলতা প্ৰদান কৰিব",
        Rahu: "নতুন প্ৰযুক্তি, আধুনিক ব্যৱসায়িক কৌশল আৰু অপ্ৰত্যাশিত সুযোগৰ বাট মুকলি কৰিব",
        Ketu: "আধ্যাত্মিক অন্তৰ্দৃষ্টি, গুপ্ত বাধা নিবাৰণ আৰু নিখুঁত বিশ্লেষণ ক্ষমতা বৃদ্ধি কৰিব"
    };

    // =========================================================================
    // 🛰️ REAL DATE-BASED TRANSIT DATA (replaces the old pseudo-random / Gregorian-month guesses)
    //  - Moon's true daily position -> Chandra-gochar houses, Tara-bala, Chandrashtama days
    //  - True planet positions in the middle of each of the next 12 months
    // =========================================================================
    const rtIST = 5.5 * 3600 * 1000;
    const rtDayMs = 86400000;
    const rtTodayMidnight = (() => { const n = new Date(Date.now() + rtIST); return Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()) - rtIST; })();
    const rtNaks = ["অশ্বিনী", "ভৰণী", "কৃত্তিকা", "ৰোহিণী", "মৃগশিৰা", "আৰ্দ্ৰা", "পুনৰ্বসু", "পুষ্যা", "অশ্লেষা", "মঘা", "পূৰ্বফাল্গুনী", "উত্তৰফাল্গুনী", "হস্তা", "চিত্ৰা", "স্বাতী", "বিশাখা", "অনুৰাধা", "জ্যেষ্ঠা", "মূলা", "পূৰ্বাষাঢ়া", "উত্তৰাষাঢ়া", "শ্ৰৱণা", "ধনিষ্ঠা", "শতভিষা", "পূৰ্বভাদ্ৰপদ", "উত্তৰভাদ্ৰপদ", "ৰেৱতী"];
    const rtNatalMoonLon = (chart.planets.Moon && chart.planets.Moon.longitude) || 0;
    const rtNatalNakIdx = Math.floor(rtNatalMoonLon / (360 / 27)) % 27;
    const rtMoonAt = (ms) => {
        const jd = ms / rtDayMs + 2440587.5;
        const T = (jd - 2451545.0) / 36525.0;
        const lon = ((jaMoonTropLon(jd) - (23.853 + 1.39604 * T)) % 360 + 360) % 360;
        const no = Math.floor(lon / 30) + 1;
        const nakIdx = Math.floor(lon / (360 / 27)) % 27;
        return { lon: lon, no: no, nakIdx: nakIdx, nak: rtNaks[nakIdx], hMoon: getHouseFromMoon(no), hLag: getHouseFromLagna(no), tara: ((nakIdx - rtNatalNakIdx + 27) % 9) + 1 };
    };
    const rtFmtDM = (ms) => { const d = new Date(ms + rtIST); return `${toAsDigits(d.getUTCDate())} ${gregMonthsAs[d.getUTCMonth()]}`; };
    const rtFmtRange = (ms1, ms2) => {
        const a = new Date(ms1 + rtIST), b = new Date(ms2 + rtIST);
        if (ms1 === ms2) return rtFmtDM(ms1);
        if (a.getUTCMonth() === b.getUTCMonth()) return `${toAsDigits(a.getUTCDate())}–${toAsDigits(b.getUTCDate())} ${gregMonthsAs[a.getUTCMonth()]}`;
        return `${rtFmtDM(ms1)}–${rtFmtDM(ms2)}`;
    };
    const rtGroupDays = (arr) => { const g = []; arr.forEach(ms => { const last = g[g.length - 1]; if (last && ms - last[last.length - 1] === rtDayMs) last.push(ms); else g.push([ms]); }); return g; };
    // Tara-bala: 2,4,6,8,9 auspicious | 3,5,7 inauspicious | 1 = Janma (neutral)
    const rtGoodTara = [2, 4, 6, 8, 9];
    const rtDayInfo = (dayMidnightMs) => { const m = rtMoonAt(dayMidnightMs + 12 * 3600 * 1000); return { ms: dayMidnightMs, m: m, lucky: [3, 6, 10, 11].includes(m.hMoon) && rtGoodTara.includes(m.tara), caution: m.hMoon === 8 || m.tara === 7 }; };
    const rtScan = (startMs, nDays) => { const out = []; for (let i = 0; i < nDays; i++) out.push(rtDayInfo(startMs + i * rtDayMs)); return out; };
    const rtRangesStr = (days, maxGroups, fallback) => {
        const groups = rtGroupDays(days.map(d => d.ms)).slice(0, maxGroups);
        return groups.length ? groups.map(g => rtFmtRange(g[0], g[g.length - 1])).join(", ") : fallback;
    };
    const rtNext30 = rtScan(rtTodayMidnight, 30);
    const luckyDatesStr = rtRangesStr(rtNext30.filter(d => d.lucky), 5, "এই সময়ছোৱাত বিশেষ শুভ দিন কম");
    const cautionDatesStr = rtRangesStr(rtNext30.filter(d => d.caution), 4, "এই সময়ছোৱাত বিশেষ সতৰ্ক দিন নাই");
    const bDayNum = parseInt(String(dob).split(/[-/]/)[2] || "15", 10) || 15;

    // --- Mars / Venus / Mercury gochar (house counted from natal Moon) ---
    const marsGocharByHouseAs = {
        1: "মংগল চন্দ্ৰ ৰাশিৰ ১ম ভাবত থকা কালত শাৰীৰিক শক্তি আৰু সাহস প্ৰবল হ'ব, কিন্তু খং আৰু খৰখেদাৰ বাবে তৰ্ক বা সৰু আঘাতৰ পৰা সাৱধান থাকিব।",
        2: "২য় ভাবত মংগলে কথাত কঠোৰতা আনিব পাৰে আৰু অপ্ৰত্যাশিত ব্যয়ৰ যোগ দিয়ে; পাৰিবাৰিক আলোচনাত মিঠা ভাষা ব্যৱহাৰ কৰক।",
        3: "৩য় ভাবত মংগলৰ শুভ গোচৰে সাহস, উদ্যম আৰু প্ৰতিযোগিতাত জয়ৰ শক্তি দিব; নতুন কাম আৰম্ভ কৰিবলৈ উত্তম সময়।",
        4: "৪ৰ্থ ভাবত মংগলে ঘৰুৱা অশান্তি বা সম্পত্তি-সংক্ৰান্ত তৰ্কৰ আশংকা বঢ়ায়; বাহন চলাওঁতে আৰু মাটি-বাৰীৰ কথাত ধৈৰ্য ৰাখিব।",
        5: "৫ম ভাবত মংগলে প্ৰেম আৰু সন্তানৰ ক্ষেত্ৰত আৱেগিক উত্তেজনা বঢ়াব পাৰে; ফটকা বিনিয়োগৰ পৰা আঁতৰি বুদ্ধিমত্তাৰে সিদ্ধান্ত লওক।",
        6: "৬ষ্ঠ ভাবত মংগলৰ অতি শুভ গোচৰে শত্ৰু, ঋণ আৰু ৰোগৰ ওপৰত জয় দিব; কৰ্মক্ষেত্ৰত আপোনাৰ পৰাক্ৰম স্পষ্ট হ'ব।",
        7: "৭ম ভাবত মংগলে দাম্পত্য আৰু অংশীদাৰীত্বত তৰ্ক-বিতৰ্কৰ সম্ভাৱনা বঢ়ায়; জীৱনসংগীৰ সৈতে শান্তভাৱে আলোচনা কৰিব।",
        8: "৮ম ভাবত মংগলে আঘাত, অস্ত্ৰোপচাৰ বা আকস্মিক ব্যয়ৰ আশংকা দিয়ে; যান-বাহন আৰু ধাৰালো সঁজুলিৰ ক্ষেত্ৰত অতিৰিক্ত সতৰ্কতা লওক।",
        9: "৯ম ভাবত মংগলে ভাগ্যৰ গতি কিছু মন্থৰ কৰিব পাৰে আৰু গুৰুজনৰ সৈতে মতভেদৰ আশংকা আছে; ধৈৰ্য আৰু নম্ৰতাই সহায় কৰিব।",
        10: "১০ম ভাবত মংগলৰ গোচৰে কৰ্মক্ষেত্ৰত উদ্যম, নতুন দায়িত্ব আৰু সাফল্য আনিব; উৰ্ধতনৰ সৈতে বিবাদ নকৰিলে পদোন্নতিৰ সুযোগ আছে।",
        11: "১১তম ভাবত মংগলৰ শুভ গোচৰে আয় বৃদ্ধি, বন্ধু-বান্ধৱৰ সহায় আৰু বহুদিনীয়া ইচ্ছা পূৰণৰ শক্তি দিব।",
        12: "১২তম ভাবত মংগলে অপ্ৰয়োজনীয় খৰচ, টোপনিৰ অভাৱ আৰু গোপন বিৰোধীৰ আশংকা বঢ়ায়; আবেগত কোনো ডাঙৰ সিদ্ধান্ত নল'ব।"
    };
    const venusGocharByHouseAs = {
        1: "শুক্ৰ চন্দ্ৰৰ ১ম ভাবত থকাত আপোনাৰ আকৰ্ষণ, সাজ-পাৰ আৰু সামাজিক জনপ্ৰিয়তা বাঢ়িব; আনন্দ-বিলাসত পৰিমিত ব্যয় কৰিব।",
        2: "২য় ভাবত শুক্ৰৰ গোচৰে ধন আগমন, মিঠা বাণী আৰু পাৰিবাৰিক সুখ বঢ়াব; ভাল খাদ্য আৰু বস্ত্ৰ-অলংকাৰৰ যোগ আছে।",
        3: "৩য় ভাবত শুক্ৰৰ শুভ গোচৰে ভাতৃ-মিত্ৰৰ সহযোগ, সৃজনশীল কাম আৰু চুটি ভ্ৰমণৰ পৰা আনন্দ দিব।",
        4: "৪ৰ্থ ভাবত শুক্ৰই ঘৰ-সংসাৰত সুখ, বাহন বা গৃহ সজ্জাৰ যোগ আৰু মাতৃৰ স্নেহ আনিব।",
        5: "৫ম ভাবত শুক্ৰৰ গোচৰে প্ৰেমৰ সম্পৰ্কত মধুৰতা, সন্তানৰ পৰা সুখ আৰু শিল্প-সৃজনশীলতাত সাফল্য আনিব।",
        6: "৬ষ্ঠ ভাবত শুক্ৰই সম্পৰ্কত অযথা বিতৰ্ক আৰু মিঠা-চৰ্বিযুক্ত খাদ্যৰ পৰা স্বাস্থ্য সমস্যাৰ আশংকা দিয়ে; খাদ্যাভ্যাসত সংযম ৰাখিব।",
        7: "৭ম ভাবত শুক্ৰই সম্পৰ্কত আবেগৰ আধিক্য আৰু অংশীদাৰীত্বত ভুল বুজাবুজি আনিব পাৰে; সংগীৰ লগত খোলাখুলি কথা পাতিব।",
        8: "৮ম ভাবত শুক্ৰই হঠাৎ ধনলাভ বা জীৱনসংগীৰ ফালৰ পৰা সহায়ৰ যোগ দিয়ে; গোপনীয় সম্পৰ্কত সংযম ৰাখিব।",
        9: "৯ম ভাবত শুক্ৰৰ শুভ গোচৰে ভাগ্যৰ সহযোগ, ধৰ্ম-সংস্কৃতিৰ প্ৰতি আগ্ৰহ আৰু দূৰ ভ্ৰমণৰ সুযোগ আনিব।",
        10: "১০ম ভাবত শুক্ৰই কৰ্মক্ষেত্ৰত আৰাম-প্ৰিয়তা আৰু মনোযোগ বিক্ষিপ্ততাৰ আশংকা দিয়ে; দায়িত্বত শৃংখলা বজাই ৰাখিব।",
        11: "১১তম ভাবত শুক্ৰৰ অতি শুভ গোচৰে আয় বৃদ্ধি, বন্ধুৰ সহযোগ আৰু মনোবাঞ্ছা পূৰণ কৰিব।",
        12: "১২তম ভাবত শুক্ৰই শয্যাসুখ, দূৰ স্থানৰ ভ্ৰমণ আৰু শুভ কামত ব্যয়ৰ যোগ দিয়ে; বিলাসী খৰচ নিয়ন্ত্ৰণত ৰাখিব।"
    };
    const mercuryGocharByHouseAs = {
        1: "বুধ ১ম ভাবত থকাত চিন্তা অতি সক্ৰিয়, কথা-বতৰাত চতুৰতা বঢ়িব; মনৰ অস্থিৰতা আৰু অতিৰিক্ত চিন্তাৰ পৰা সাৱধান থাকিব।",
        2: "২য় ভাবত বুধৰ শুভ গোচৰে হিচাপ-নিকাচ, ব্যৱসায়িক কথাবাৰ্তা আৰু বুদ্ধিৰ বলত ধন আয়ৰ যোগ দিয়ে।",
        3: "৩য় ভাবত বুধই যোগাযোগৰ ভুল বুজাবুজি বা চুক্তিত খৰখেদাৰ আশংকা দিয়ে; লিখিত নথি ভালদৰে পঢ়ি স্বাক্ষৰ কৰিব।",
        4: "৪ৰ্থ ভাবত বুধৰ শুভ গোচৰে শিক্ষা, গৃহ-পৰিৱেশ আৰু মাতৃ-পক্ষৰ সৈতে মধুৰ সংযোগ আনিব।",
        5: "৫ম ভাবত বুধই পঢ়াশুনাত মনোযোগৰ বিক্ষেপ আৰু সন্তান সম্পৰ্কীয় চিন্তা বঢ়াব পাৰে; নতুন পৰিকল্পনা লিখি ৰাখিলে সুফল পাব।",
        6: "৬ষ্ঠ ভাবত বুধৰ শুভ গোচৰে বিশ্লেষণ, আইনী বা হিচাপ-সংক্ৰান্ত কাম আৰু প্ৰতিযোগিতামূলক পৰীক্ষাত সফলতা দিব।",
        7: "৭ম ভাবত বুধই ব্যৱসায়িক অংশীদাৰীত্বত ভুল বুজাবুজি বা দাম্পত্যত কথা-কটাকটিৰ আশংকা দিয়ে; স্পষ্ট ভাষাত কথা কওক।",
        8: "৮ম ভাবত বুধৰ শুভ গোচৰে গৱেষণা, গুপ্ত তথ্য আৰু আকস্মিক জ্ঞান লাভৰ যোগ দিয়ে; ইণ্টাৰনেট বা বিত্তীয় প্ৰৱঞ্চনাৰ পৰা সাৱধান।",
        9: "৯ম ভাবত বুধই উচ্চ শিক্ষা, ভ্ৰমণ বা গুৰুজনৰ সৈতে আলোচনাত বিলম্ব বা মতভেদ আনিব পাৰে; ধৈৰ্য ৰাখিব।",
        10: "১০ম ভাবত বুধৰ শুভ গোচৰে কৰ্মক্ষেত্ৰত যোগাযোগ-দক্ষতা, নতুন চুক্তি আৰু ব্যৱসায়িক সাফল্য আনিব।",
        11: "১১তম ভাবত বুধৰ শুভ গোচৰে বুদ্ধিৰ বলত একাধিক উৎসৰ পৰা আয় আৰু শিক্ষিত বন্ধুৰ সহায় দিব।",
        12: "১২তম ভাবত বুধই অযথা ভ্ৰমণ-ব্যয় আৰু নথি-পত্ৰৰ ভুলৰ আশংকা দিয়ে; লেনদেনৰ হিচাব সঠিকভাৱে ৰাখিব।"
    };

    // -------------------------------------------------------------------------
    // 🌙 IF SERVICE === 'monthly': RETURN DEDICATED 8-PAGE PERSONALIZED MONTHLY REPORT
    // -------------------------------------------------------------------------
    if (service === 'monthly') {
        const mPage2Identity = `
        <div class="page page-break">
            <h2 class="section-title">❁ মাহেকীয়া জ্যোতিষিক পৰিচয় আৰু জন্ম কুণ্ডলী ❁</h2>
            <div class="shloka">"যথা শিখা ময়ূৰাণাং নাগানাং মণয়ো যথা।<br>তদ্বদ্ বেদাঙ্গশাস্ত্ৰাণাং জ্যোতিষং মূৰ্ধনি স্থিতম্॥"</div>
            <div class="info-card">
                <div class="card-title" style="margin-bottom: 6px;">গণনাৰ মাহ আৰু সময়কাল: <strong>${reportMonthLabelAs}</strong></div>
                <div class="card-title" style="margin-bottom: 6px;">জন্ম লগ্ন (Ascendant): <strong>${ascRashiName} লগ্ন (লগ্নপতি: ${planetNames[getHouseLordKey(1)]}, কুণ্ডলীৰ ${toAsDigits(getHouseLordPlacedInHouse(1))} নং ঘৰত)</strong></div>
                <div class="card-title" style="margin-bottom: 6px;">জন্ম ৰাশি (Moon Sign): <strong>${moonRashiName} ৰাশি (${moonNakshatra} নক্ষত্ৰ, পদ ${toAsDigits(chart.planets.Moon.pada || 1)})</strong></div>
                <div class="card-title" style="margin-bottom: 0;">চলিত দশা-অন্তৰ্দশা: <strong>${currentDashaAs} মহাদশা • ${activeAntardashaAs} অন্তৰ্দশা</strong> ${activeAntardashaEnd ? `(অন্ত: ${toAsDigits(activeAntardashaEnd)})` : ''}</div>
            </div>
            ${placeNoteHtml}
            <h2 class="section-title" style="margin-top:20px;">❁ আপোনাৰ মূল জন্ম কুণ্ডলী চক্ৰ ❁</h2>
            ${svgHtml}
            <div class="text-section" style="margin-top: 10px; font-size: 14px;">
                এই মাহেকীয়া ৰাশিফলখন কেৱল সাধাৰণ নামৰ আধাৰত নহয়, বৰঞ্চ আপোনাৰ জন্ম তাৰিখ (${dobAsFormatted}), জন্ম সময় (${tobAsFormatted}) আৰু জন্মস্থান (${place})-ৰ সূক্ষ্ম গ্ৰহ অৱস্থান (${ascRashiName} লগ্ন, ${moonRashiName} ৰাশি, ${moonNakshatra} নক্ষত্ৰ) ৰ সৈতে এই মাহৰ চলিত নৱগ্ৰহ গোচৰৰ তুলনামূলক বৈদিক গণনাৰ দ্বাৰা বিশেষভাৱে প্ৰস্তুত কৰা হৈছে।
            </div>
        </div>`;

        const mPage3PlanetsAndGochar = `
        <div class="page page-break">
            <h2 class="section-title">❁ জন্মকালীন গ্ৰহ স্থিতি আৰু এই মাহৰ গ্ৰহ গোচৰ ❁</h2>
            <h3 class="sub-heading" style="margin-top: 6px;">১. জন্ম কুণ্ডলীত নৱগ্ৰহৰ স্পষ্ট অৱস্থান</h3>
            ${planetsHtml}
            <h3 class="sub-heading" style="margin-top: 14px;">২. এই মাহৰ নৱগ্ৰহ গোচৰ চক্ৰ (${reportMonthLabelAs})</h3>
            ${gocharTableHtml}
        </div>`;

        const dashaLordNatalH = getPlanetHouse(chart?.planets?.[currentDasha]?.rashi_no);
        const adLordNatalH = getPlanetHouse(chart?.planets?.[activeAntardashaLordKey]?.rashi_no);

        const mPage4Overview = `
        <div class="page page-break">
            <h2 class="section-title">❁ মাহটোৰ সামগ্ৰিক গ্ৰহীয় প্ৰভাৱ আৰু মূল গতিপথ ❁</h2>
            <div class="text-section">
                বৈদিক গোচৰ শাস্ত্ৰ অনুসৰি আপোনাৰ চন্দ্ৰ ৰাশি <strong>${moonRashiName} (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু জন্ম লগ্ন <strong>${ascRashiName}</strong> ৰ সাপেক্ষে এই মাহত নৱগ্ৰহৰ গোচৰ অৱস্থানে আপোনাৰ জীৱনৰ বিভিন্ন ক্ষেত্ৰত তলত দিয়া ধৰণে বিশেষ প্ৰভাৱ পেলাব:
            </div>

            <div class="sub-heading">১. চলিত ${currentDashaAs} মহাদশা আৰু ${activeAntardashaAs} অন্তৰ্দশাৰ মাহেকীয়া সংযোগ</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>মহাদশাপতি ${currentDashaAs} ৰ প্ৰভাৱ (জন্ম কুণ্ডলীৰ ${toAsDigits(dashaLordNatalH)} নং ঘৰত স্থিত):</strong> আপোনাৰ জন্ম কুণ্ডলীত মহাদশাপতি ${currentDashaAs} ${toAsDigits(dashaLordNatalH)} নং ভাবত অৱস্থিত হোৱাৰ বাবে এই মাহত আপোনাৰ মূল মনোযোগ থাকিব— ${dashaFocusFlavorAs[currentDasha] || "কৰ্ম আৰু স্থায়িত্ব বৃদ্ধি"}ৰ ওপৰত।<br><br>
                    • <strong>অন্তৰ্দশাপতি ${activeAntardashaAs} ৰ মাহেকীয়া ফল (জন্ম কুণ্ডলীৰ ${toAsDigits(adLordNatalH)} নং ঘৰত স্থিত):</strong> ${currentDashaAs} মহাদশাৰ ভিতৰত চলি থকা ${activeAntardashaAs} অন্তৰ্দশাই এই মাহত ${antardashaMonthlyFlavorAs[activeAntardashaLordKey] || "ইতিবাচক সুযোগ আনিব"}। বিশেষকৈ আপোনাৰ জন্ম নক্ষত্ৰ <strong>${moonNakshatra}</strong> ৰ অধিপতি গ্ৰহৰ সৈতে চলিত গোচৰৰ সমন্বয়ে আপোনাৰ সিদ্ধান্তসমূহক অধিক বাস্তৱসন্মত কৰি তুলিব।
                </div>
            </div>

            <div class="sub-heading">২. সূৰ্য, বৃহস্পতি আৰু শনিৰ মাহেকীয়া গোচৰ ফল (${moonRashiName} ৰাশিৰ সাপেক্ষে)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>সূৰ্য দেৱতাৰ গোচৰ (${rashiAsMap[transits.Sun.rashi]} ৰাশিত — চন্দ্ৰৰ পৰা ${toAsDigits(tSunH)} নং আৰু লগ্নৰ পৰা ${toAsDigits(tSunLagH)} নং ভাবত):</strong> ${sunGocharByHouseAs[tSunH]}<br><br>
                    • <strong>দেৱগুৰু বৃহস্পতিৰ দৃষ্টি (${rashiAsMap[transits.Jupiter.rashi]} ৰাশিত — চন্দ্ৰৰ পৰা ${toAsDigits(tJupH)} নং আৰু লগ্নৰ পৰা ${toAsDigits(tJupLagH)} নং ভাবত):</strong> ${jupiterGocharByHouseAs[tJupH]}<br><br>
                    • <strong>শনি দেৱতাৰ স্থিতি (${rashiAsMap[transits.Saturn.rashi]} ৰাশিত — চন্দ্ৰৰ পৰা ${toAsDigits(tSatH)} নং আৰু লগ্নৰ পৰা ${toAsDigits(tSatLagH)} নং ভাবত):</strong> ${saturnGocharByHouseAs[tSatH]}
                </div>
            </div>
        </div>`;

        const isCareerGocharStrong = [3, 6, 10, 11].includes(tSunH) || [2, 4, 6, 8, 10, 11].includes(tMercH);
        const isWealthGocharStrong = [2, 5, 7, 9, 11].includes(tJupH) || [1, 2, 3, 4, 5, 9, 11].includes(tVenH);

        const mPage5CareerFinance = `
        <div class="page page-break">
            <h2 class="section-title">❁ মাহেকীয়া কৰ্মজীৱন, ব্যৱসায় আৰু আৰ্থিক বিশ্লেষণ ❁</h2>

            <div class="sub-heading">১. চাকৰি আৰু কৰ্মস্থলীৰ মাহেকীয়া পূৰ্বাভাস (${cInfo.asName} দশম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>দশম পতি আৰু গোচৰ সংযোগ:</strong> আপোনাৰ জন্ম কুণ্ডলীৰ দশম ভাবত <strong>${cInfo.asName}</strong> ৰাশি উদিত হৈছে আৰু দশম পতি <strong>${planetNames[tenthLordKey]}</strong> জন্ম কুণ্ডলীৰ <strong>${toAsDigits(tenthLordHouse)} নং ঘৰত</strong> অৱস্থিত। এই মাহত বুধ গ্ৰহ চন্দ্ৰৰ পৰা <strong>${toAsDigits(tMercH)} নং ভাবত</strong> আৰু মংগল <strong>${toAsDigits(tMarsH)} নং ভাবত</strong> ভ্ৰমণ কৰাত— ${mercMarsVenComboCareerAs[tMercH]}<br><br>
                    • <strong>মাহেকীয়া বৃত্তিগত সুযোগ:</strong> ${isCareerGocharStrong
                        ? `চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা সূৰ্য (${toAsDigits(tSunH)} নং ভাব) আৰু বুধৰ অনুকূল গোচৰৰ বাবে এই মাহটো চাকৰি, পদোন্নতিৰ আলোচনা আৰু চৰকাৰী/বেচৰকাৰী কাৰ্যালয়ত আপোনাৰ দক্ষতা প্ৰদৰ্শনৰ বাবে অতিশয় শুভ। মাহটোৰ শুভ তাৰিখসমূহত (${luckyDatesStr}) উৰ্ধতন বিষয়াৰ ওচৰত নিজৰ প্ৰস্তাৱ দাঙি ধৰিব পাৰে।`
                        : `এই মাহত চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা গ্ৰহৰ মিশ্ৰিত গোচৰ চলি থকাত কৰ্মক্ষেত্ৰত কোনো খৰখেদা সিদ্ধান্ত নলৈ নিষ্ঠাৰে নিজৰ দায়িত্ব পালন কৰক। সহকৰ্মীৰ সৈতে তৰ্ক এৰাই চলিলে মাহটোৰ দ্বিতীয়াৰ্ধত স্থগিত কামসমূহ সুন্দৰভাৱে সমাধা হ'ব।`}<br><br>
                    • <strong>কৰ্মক্ষেত্ৰৰ ক্ষেত্ৰবিশেষ ফল:</strong> বিশেষকৈ ${cInfo.fields}ৰ সৈতে জড়িতসকলে এই মাহত নতুন অভিজ্ঞতা আৰু কর্ম-স্বীকৃতি লাভ কৰিব।
                </div>
            </div>

            <div class="sub-heading">২. ব্যৱসায়, বাণিজ্য আৰু স্ব-উদ্যোগ (${rashiAsMap[getHouseRashiEn(7)]} সপ্তম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>বাণিজ্যিক গতিপথ:</strong> আপোনাৰ কুণ্ডলীৰ সপ্তম ভাবত <strong>${rashiAsMap[getHouseRashiEn(7)]}</strong> ৰাশি আৰু সপ্তম পতি <strong>${planetNames[seventhLordKey]}</strong> ${toAsDigits(seventhLordHouse)} নং ঘৰত স্থিত। এই মাহত বাণিজ্য কাৰক বুধ (${toAsDigits(tMercH)} নং গোচৰ ভাব) আৰু শুক্ৰ (${toAsDigits(tVenH)} নং গোচৰ ভাব) ৰ প্ৰভাৱত ${[2, 4, 6, 10, 11].includes(tMercH) ? "গ্ৰাহকৰ সংখ্যা বৃদ্ধি পাব আৰু নতুন ব্যৱসায়িক চুক্তি বা যোগানৰ কামত উল্লেখযোগ্য লাভ অৰ্জন হ'ব" : "নিয়মীয়া ব্যৱসায়িক লেনদেন স্থিৰ থাকিব, তবে নতুনকৈ ডাঙৰ মূলধন বিনিয়োগ কৰাৰ পূৰ্বে বজাৰৰ স্থিতি ভালদৰে পৰীক্ষা কৰি ল'ব"}।<br><br>
                    • <strong>ব্যৱসায়িক সতৰ্কতা:</strong> আগন্তুক ৩০ দিনৰ ভিতৰত ${cautionDatesStr} দিনকেইটাত ডাঙৰ অংকৰ বাকী লেনদেন বা অপৰিচিত ব্যক্তিৰ সৈতে বিত্তীয় চুক্তি এৰাই চলাটো শ্ৰেয়।
                </div>
            </div>

            <div class="sub-heading">৩. মাহেকীয়া আয়, সঞ্চয় আৰু আৰ্থিক প্রবাহ (${rashiAsMap[secondRashi]} ধন ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>ধন আগমন আৰু সঞ্চয়:</strong> আপোনাৰ জন্ম কুণ্ডলীৰ ২য় ধন ভাবত <strong>${rashiAsMap[secondRashi]}</strong> (অধিপতি ${planetNames[secondLordKey]} ${toAsDigits(secondLordHouse)} নং ঘৰত) আৰু ১১তম লাভ ভাবত <strong>${rashiAsMap[eleventhRashi]}</strong> (অধিপতি ${planetNames[eleventhLordKey]} ${toAsDigits(eleventhLordHouse)} নং ঘৰত) অৱস্থিত। ${isWealthGocharStrong
                        ? `চলিত মাহত বৃহস্পতি (${toAsDigits(tJupH)} নং ভাব) আৰু শুক্ৰ (${toAsDigits(tVenH)} নং ভাব) ৰ শুভ দৃষ্টিৰ ফলত ধন আগমনৰ গতি সবল থাকিব, সঞ্চয় বৃদ্ধি পাব আৰু পূৰ্বতে আবদ্ধ হৈ থকা ধন ঘূৰি অহাৰ যোগ প্ৰৱল।`
                        : `চলিত মাহত নিয়মীয়া আয় অব্যাহত থাকিব যদিও ঘৰুৱা বা ব্যক্তিগত প্ৰয়োজনত কিছু অপ্ৰত্যাশিত ব্যয় হ'ব পাৰে; সেয়ে মাহটোৰ আৰম্ভণিতেই সঞ্চয়ৰ অংশটো পৃথককৈ ৰখাটো বুদ্ধিমানৰ কাম হ'ব।`}
                </div>
            </div>
        </div>`;

        const fifthHouseRashi = getHouseRashiEn(5);
        const seventhRashi = getHouseRashiEn(7);
        const seventhRashiAs = rashiAsMap[seventhRashi] || seventhRashi;

        const mPage6LoveFamilyHealth = `
        <div class="page page-break">
            <h2 class="section-title">❁ মাহেকীয়া প্ৰেম, দাম্পত্য, শিক্ষা আৰু স্বাস্থ্য বিচাৰ ❁</h2>

            <div class="sub-heading">১. প্ৰেম, বিবাহ আৰু দাম্পত্য জীৱন (${rashiAsMap[fifthHouseRashi]} ৫ম ভাব • ${seventhRashiAs} ৭ম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>প্ৰেম আৰু আৱেগিক সম্পৰ্ক:</strong> আপোনাৰ কুণ্ডলীৰ ৫ম প্ৰেম ভাবত <strong>${rashiAsMap[fifthHouseRashi]}</strong> ৰাশি (অধিপতি ${planetNames[fifthLordKey]} ${toAsDigits(fifthLordHouse)} নং ঘৰত) আৰু এই মাহত প্ৰেমৰ কাৰক শুক্ৰ গ্ৰহ চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা <strong>${toAsDigits(tVenH)} নং ভাবত</strong> ভ্ৰমণৰত। ইয়াৰ ফলত ${[1, 2, 3, 4, 5, 7, 9, 11, 12].includes(tVenH) ? "প্ৰেমৰ সম্পৰ্কত মধুৰতা, পাৰস্পৰিক সন্মান আৰু আৱেগিক ঘনিষ্ঠতা বৃদ্ধি পাব; সংগীৰ সৈতে ভৱিষ্যত পৰিকল্পনা কৰাৰ বাবে মাহটো উত্তম" : "সম্পৰ্কত সৰু-সুৰা কথাত যাতে ভুল বুজাবুজি নহয় তাৰ বাবে ধৈৰ্য আৰু খোলাখুলি আলোচনা বজাই ৰখাটো প্ৰয়োজনীয়"}।<br><br>
                    • <strong>দাম্পত্য আৰু বিবাহ প্রস্তাৱ:</strong> ৭ম ভাবত <strong>${seventhRashiAs}</strong> ৰাশি আৰু মংগল চন্দ্ৰৰ পৰা ${toAsDigits(tMarsH)} নং ভাবত থকাত বিবাহিতসকলে ঘৰুৱা সিদ্ধান্তসমূহ যুটীয়াভাৱে ল'লে সংসাৰত সুখ-শান্তি বিৰাজ কৰিব। অবিবাহিতসকলৰ বাবে এই মাহৰ ${luckyDatesStr} তাৰিখৰ আশে-পাশে বিবাহৰ নতুন কথা-বতৰা আগবঢ়াৰ যোগ আছে।
                </div>
            </div>

            <div class="sub-heading">২. পাৰিবাৰিক সুখ আৰু সামাজিক সম্পৰ্ক (${rashiAsMap[fourthRashi]} চতুৰ্থ ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • আপোনাৰ কুণ্ডলীৰ ৪ৰ্থ সুখ স্থানত <strong>${rashiAsMap[fourthRashi]}</strong> ৰাশি (অধিপতি ${planetNames[fourthLordKey]} ${toAsDigits(fourthLordHouse)} নং ঘৰত) অৱস্থিত। এই মাহত পিতৃ-মাতৃ আৰু জ্যেষ্ঠজনৰ আশীৰ্বাদে আপোনাক মানসিক শক্তি দিব। ঘৰত ধৰ্মীয় বা শুভ আলোচনাৰ পৰিৱেশ গঢ়ি উঠিব আৰু আত্মীয়-স্বজনৰ সৈতে সম্পৰ্ক সুদৃঢ় হ'ব।
                </div>
            </div>

            <div class="sub-heading">৩. শিক্ষা, বিদ্যাৰ্থী আৰু প্ৰতিযোগিতামূলক পৰীক্ষা</div>
            <div class="info-card">
                <div class="card-content">
                    • বিদ্যা ভাবাধিপতি <strong>${planetNames[fifthLordKey]}</strong> কুণ্ডলীৰ ${toAsDigits(fifthLordHouse)} নং ঘৰত আৰু এই মাহত বুধ গ্ৰহ চন্দ্ৰৰ পৰা ${toAsDigits(tMercH)} নং ভাবত থকাৰ বাবে বিদ্যাৰ্থীসকলে অধ্যয়নত বিশেষ মনোযোগ দিলে সুন্দৰ ফল লাভ কৰিব। বিশেষকৈ বিজ্ঞান, বাণিজ্য, কাৰিকৰী শিক্ষা আৰু চৰকাৰী প্ৰতিযোগিতামূলক পৰীক্ষাৰ প্ৰস্তুতিৰ বাবে এই মাহটো অনুকূল।
                </div>
            </div>

            <div class="sub-heading">৪. মাহেকীয়া স্বাস্থ্য আৰু জীৱনীশক্তি (${ascRashiName} লগ্ন • ${rashiAsMap[sixthRashi]} ষষ্ঠ ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • আপোনাৰ <strong>${ascRashiName} লগ্ন</strong> আৰু ৬ষ্ঠ ভাবত <strong>${rashiAsMap[sixthRashi]}</strong> ৰাশিৰ লগতে এই মাহত সূৰ্য (${toAsDigits(tSunH)} নং গোচৰ ভাব) আৰু শনি (${toAsDigits(tSatH)} নং গোচৰ ভাব) ৰ অৱস্থান অনুসৰি শাৰীৰিক শক্তি সামগ্ৰিকভাৱে ভালে থাকিব। তথাপিও ${[1, 4, 8, 12].includes(tMarsH) || [1, 8, 12].includes(tSunH) ? "পিত্তজনিত সমস্যা, অম্লতা/গেছ, চকু বা মূৰৰ সামান্য ক্লান্তিৰ পৰা বাচিবলৈ সময়মতে বিশুদ্ধ জল আৰু সাত্ত্বিক আহাৰ গ্ৰহণ কৰিব" : "কৰ্মব্যস্ততাৰ মাজতো নিশা পৰ্যাপ্ত টোপনি আৰু পুৱা লঘু ব্যায়াম বা প্ৰাণায়াম অভ্যাস কৰিলে শৰীৰ আৰু মন দুয়োটাই সতেজ থাকিব"}।
                </div>
            </div>
        </div>`;

        // Dynamic 4 Weekly Forecasts driven by Moon's weekly transit houses for this customer's Moon Rashi & Lagna
        const weeklyThemesPool = [
            { title: "নতুন উদ্যম, আত্মবিশ্বাস আৰু কৰ্ম-পৰিকল্পনা", body: `চন্দ্ৰই আপোনাৰ ${moonRashiName} ৰাশিৰ সাপেক্ষে সক্ৰিয় কেন্দ্র/উপচয় ভাব ভ্ৰমণ কৰাত সপ্তাহটোৰ আৰম্ভণিতে নতুন কামৰ দায়িত্ব আৰু মানসিক সতেজতা বৃদ্ধি পাব। অফিচিয়েল বা চৰকাৰী কামত অগ্ৰগতি হ'ব আৰু নিজৰ দক্ষতাৰে জ্যেষ্ঠজনৰ আস্থা লাভ কৰিব।` },
            { title: "ধন প্রবাহ, পাৰিবাৰিক সমন্বয় আৰু বাণীৰ প্ৰভাৱ", body: `এই সপ্তাহত ধন ভাব (${rashiAsMap[secondRashi]}) আৰু কুটুম্ব স্থান সক্ৰিয় হোৱাত আৰ্থিক লেনদেন আৰু পাৰিবাৰিক আলোচনাত সুফল পাব। পূৰ্বতে আবদ্ধ ধন আদায়ৰ চেষ্টা ফলপ্ৰসূ হ'ব পাৰে আৰু ঘৰত শান্তিপূৰ্ণ পৰিৱেশ থাকিব।` },
            { title: "সাহসী পদক্ষেপ, নতুন যোগাযোগ আৰু চুটি ভ্ৰমণ", body: `পৰাক্ৰম ভাব (${rashiAsMap[thirdRashi]}) আৰু বুধ-মংগলৰ সংযোগে এই সপ্তাহত ব্যৱসায়িক যোগাযোগ, ইণ্টাৰভিউ বা চুটি ভ্ৰমণৰ জৰিয়তে বিশেষ লাভ আনি দিব। ভাতৃ-ভগ্নী বা ঘনিষ্ঠ মিত্ৰৰ পৰা সময়োপযোগী সহযোগিতা লাভ কৰিব।` },
            { title: "গৃহ সুখ, স্থাৱৰ সম্পত্তিৰ চিন্তা আৰু মানসিক স্থিৰতা", body: `চতুৰ্থ সুখ ভাব (${rashiAsMap[fourthRashi]}) ৰ প্ৰভাৱত এই সপ্তাহত ঘৰুৱা কাম-কাজ, মাটি-বাৰী বা বাহন সম্পৰ্কীয় চিন্তাত অগ্ৰগতি হ'ব। মাতৃৰ আশীৰ্বাদত মনত শান্তি থাকিব; অৱশ্যে কৰ্মস্থলীত ধৈৰ্য বজাই ৰাখিব।` },
            { title: "বৌদ্ধিক সাফল্য, শিক্ষা, প্ৰেম আৰু সৃজনশীলতা", body: `পঞ্চম ত্ৰিকোণ (${rashiAsMap[fifthHouseRashi]}) সক্ৰিয় হোৱাত বিদ্যাৰ্থী, শিক্ষক আৰু বৌদ্ধিক কৰ্মীসকলৰ বাবে সপ্তাহটো অতি শুভ। প্ৰেমৰ সম্পৰ্কত আন্তৰিকতা বাঢ়িব আৰু সন্তানৰ দিশৰ পৰা আনন্দদায়ক বাতৰি পাব।` },
            { title: "কঠোৰ শৃংখলা, প্ৰতিযোগিতাত বিজয় আৰু স্বাস্থ্য সচেতনতা", body: `ষষ্ঠ ভাব (${rashiAsMap[sixthRashi]}) ৰ প্ৰভাৱত এই সপ্তাহত আপোনাৰ কর্মনিষ্ঠাই বিৰোধীক নিষ্ক্ৰিয় কৰিব আৰু পুৰণি আধৰুৱা কামসমূহ সম্পূৰ্ণ হ'ব। খাদ্যাভ্যাস আৰু টোপনিৰ সময়সূচী নিয়মিত ৰাখিব।` },
            { title: "দাম্পত্য আনন্দ, ব্যৱসায়িক গতি আৰু সামাজিক সন্মান", body: `সপ্তম ভাব (${seventhRashiAs}) ৰ শুভ সংযোগে এই সপ্তাহত দৈনিক ব্যৱসায়-বাণিজ্য, গ্ৰাহক সংযোগ আৰু দাম্পত্য জীৱনত সুন্দৰ বুজাবুজি আনিব। নতুন চুক্তি বা মাংগলিক আলোচনাৰ বাবে সময়ছোৱা অনুকূল।` },
            { title: "ধৈৰ্য, বিচক্ষণতা আৰু ব্যয় নিয়ন্ত্ৰণ", body: `এই সপ্তাহত কোনো কামতে খৰখেদা নকৰি শান্ত মনেৰে আগবাঢ়িব। কাকো ডাঙৰ অংকৰ ধন ধাৰলৈ নিদিব আৰু গোপন ব্যৱসায়িক পৰিকল্পনা আনৰ আগত প্ৰকাশ নকৰিব। ইষ্ট দেৱতাৰ স্মৰণে মানসিক বল দিব।` },
            { title: "ভাগ্যৰ সহযোগিতা, ধৰ্মীয় নিষ্ঠা আৰু উৰ্ধতনৰ কৃপা", body: `নৱম ভাগ্য ভাব (${rashiAsMap[ninthRashi]}) জাগ্ৰত হোৱাত এই সপ্তাহত পূৰ্বৰ পৰিশ্ৰমৰ সুফল ওলাই পৰিব। পিতৃ বা গুৰুজনৰ পৰামৰ্শই জটিল সমস্যা সমাধান কৰিব আৰু দূৰ স্থানৰ পৰা শুভ সংবাদ আহিব।` },
            { title: "কৰ্মক্ষেত্ৰত প্ৰতিষ্ঠা, পদোন্নতি যোগ আৰু নেতৃত্ব", body: `দশম কৰ্ম স্থান (${cInfo.asName}) বিশেষভাৱে বলশালী হোৱাত চাকৰি আৰু বৃত্তিত আপোনাৰ কৰ্তৃত্ব বৃদ্ধি পাব। উৰ্ধতন বিষয়াৰ সৈতে আলোচনা সফল হ'ব আৰু সামাজিক মান-মৰ্যাদা ওপৰলৈ উঠিব।` },
            { title: "মনোবাঞ্ছা পূৰণ, সৰ্বাধিক ধনলাভ আৰু নতুন সুযোগ", body: `একাদশ লাভ ভাব (${rashiAsMap[eleventhRashi]}) ৰ শুভ প্ৰভাৱত এই সপ্তাহটো আৰ্থিক আয়, সঞ্চয় বৃদ্ধি আৰু নতুন উন্নতিৰ সুযোগ লাভৰ বাবে মাহটোৰ অন্যতম শ্ৰেষ্ঠ সময়। মিত্ৰবৰ্গৰ পূৰ্ণ সহযোগিতা থাকিব।` },
            { title: "আত্মসমীক্ষা, শুভ ব্যয় আৰু পৰৱৰ্তী মাহৰ সুপৰিকল্পনা", body: `সপ্তাহটোত ঘৰুৱা বা ধৰ্মীয় কামত কিছু সুপৰিকল্পিত ব্যয় হ'ব পাৰে। মানসিক শান্তি বজাই ৰাখি চলিত মাহৰ কামসমূহৰ সমীক্ষা কৰক আৰু অনাগত মাহৰ বাবে নতুন লক্ষ্য স্থিৰ কৰক।` }
        ];

        // 4 weeks starting TODAY. Each week is themed by where the real Moon stands on that week's best day
        const rtWeekRanges = [[0, 6], [7, 13], [14, 20], [21, 29]];
        const rtWeeks = rtWeekRanges.map(([i0, i1]) => {
            const days = rtNext30.slice(i0, i1 + 1);
            const key = days.find(d => d.lucky) || days.find(d => [3, 6, 10, 11].includes(d.m.hMoon)) || days[0];
            const st = getGocharStatus("Moon", key.m.hMoon);
            const extra = `<br><strong>🌙 সপ্তাহৰ মূল দিন ${rtFmtDM(key.ms)}:</strong> চন্দ্ৰ ${rashiAsMap[orderedRashis[key.m.no - 1]]} ৰাশিৰ ${key.m.nak} নক্ষত্ৰত — আপোনাৰ জন্ম চন্দ্ৰৰ পৰা <strong>${toAsDigits(key.m.hMoon)} নং ভাব</strong>, লগ্নৰ পৰা <strong>${toAsDigits(key.m.hLag)} নং ভাব</strong> সক্ৰিয় (<span style="color:${st.color};font-weight:700;">${st.badge}</span>)।`;
            return { label: rtFmtRange(days[0].ms, days[days.length - 1].ms), theme: weeklyThemesPool[key.m.hLag - 1], extra: extra };
        });
        const w1 = rtWeeks[0].theme, w2 = rtWeeks[1].theme, w3 = rtWeeks[2].theme, w4 = rtWeeks[3].theme;

        const mPage7WeeklyAndDates = `
        <div class="page page-break">
            <h2 class="section-title">❁ মাহটোৰ ৪টা সপ্তাহৰ বিস্তৃত সাপ্তাহিক ফলাফল ❁</h2>
            <div class="text-section" style="margin-bottom: 10px;">
                আপোনাৰ জন্ম ৰাশি <strong>${moonRashiName} (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু লগ্ন <strong>${ascRashiName}</strong> ৰ সাপেক্ষে এই মাহটোত চন্দ্ৰৰ সাপ্তাহিক ৰাশি ভ্ৰমণ অনুসৰি ৪টা সপ্তাহৰ ক্ৰমান্বয় ফলাফল আৰু মাহেকীয়া শুভ পঞ্জিকা তলত দিয়া হ'ল:
            </div>

            <div class="info-card" style="margin: 6px 0; padding: 9px 13px;">
                <div class="card-title" style="font-size: 15.5px; margin-bottom: 3px; color: #8b0000;">🗓️ ১ম সপ্তাহ (${rtWeeks[0].label}): ${w1.title}</div>
                <div class="card-content" style="font-size: 13.5px; line-height: 1.48;">
                    ${w1.body}${rtWeeks[0].extra}
                </div>
            </div>

            <div class="info-card" style="margin: 6px 0; padding: 9px 13px;">
                <div class="card-title" style="font-size: 15.5px; margin-bottom: 3px; color: #1d4ed8;">🗓️ ২য় সপ্তাহ (${rtWeeks[1].label}): ${w2.title}</div>
                <div class="card-content" style="font-size: 13.5px; line-height: 1.48;">
                    ${w2.body}${rtWeeks[1].extra}
                </div>
            </div>

            <div class="info-card" style="margin: 6px 0; padding: 9px 13px;">
                <div class="card-title" style="font-size: 15.5px; margin-bottom: 3px; color: #b45309;">🗓️ ৩য় সপ্তাহ (${rtWeeks[2].label}): ${w3.title}</div>
                <div class="card-content" style="font-size: 13.5px; line-height: 1.48;">
                    ${w3.body}${rtWeeks[2].extra}
                </div>
            </div>

            <div class="info-card" style="margin: 6px 0; padding: 9px 13px;">
                <div class="card-title" style="font-size: 15.5px; margin-bottom: 3px; color: #047857;">🗓️ ৪ৰ্থ সপ্তাহ (${rtWeeks[3].label}): ${w4.title}</div>
                <div class="card-content" style="font-size: 13.5px; line-height: 1.48;">
                    ${w4.body}${rtWeeks[3].extra}
                </div>
            </div>

            <table class="vedic-table" style="margin-top: 10px;">
                <thead>
                    <tr><th colspan="2">✨ এই মাহৰ বিশেষ শুভ পঞ্জিকা আৰু সংকেত (${moonRashiName} ৰাশি • ${ascRashiName} লগ্ন) ✨</th></tr>
                </thead>
                <tbody>
                    <tr><td><strong>মাহটোৰ অতি শুভ তাৰিখসমূহ</strong></td><td><strong style="color:#047857;">${luckyDatesStr}</strong> (নতুন কাম, চুক্তি আৰু ধন বিনিয়োগৰ বাবে উত্তম — চন্দ্ৰৰ প্ৰকৃত গোচৰ আৰু তাৰা-বলৰ আধাৰত)</td></tr>
                    <tr><td><strong>সতৰ্ক থাকিবলগীয়া তাৰিখসমূহ</strong></td><td><strong style="color:#8b0000;">${cautionDatesStr}</strong> (চন্দ্ৰাষ্টম বা প্ৰতিকূল তাৰা — তৰ্ক-বিতৰ্ক আৰু ডাঙৰ আৰ্থিক ৰিস্ক এৰাই চলিব)</td></tr>
                    <tr><td><strong>মাহটোৰ শুভ ৰং আৰু শুভ সংখ্যা</strong></td><td><strong>ৰং:</strong> ${lMeta.color} &nbsp;|&nbsp; <strong>শুভ সংখ্যা:</strong> ${lMeta.num}</td></tr>
                    <tr><td><strong>মাহটোৰ শুভ বাৰ আৰু শুভ দিশ</strong></td><td><strong>শুভ বাৰ:</strong> ${lMeta.day} &nbsp;|&nbsp; <strong>শুভ দিশ:</strong> ${lMeta.dir}</td></tr>
                </tbody>
            </table>
        </div>`;

        const adRemedy = planetRemediesLocal[activeAntardashaLordKey] || dRemedy;
        const lagnaLordKey = getHouseLordKey(1);
        const lagnaRemedy = planetRemediesLocal[lagnaLordKey] || dRemedy;

        const mPage8RemediesSeal = `
        <div class="page last-page">
            <h2 class="section-title">❁ এই মাহৰ বিশেষ বৈদিক নিদান আৰু আধ্যাত্মিক মাৰ্গদৰ্শন ❁</h2>
            <div class="text-section">
                আপোনাৰ <strong>${ascRashiName} লগ্ন</strong>, <strong>${moonRashiName} ৰাশি</strong> আৰু চলিত <strong>${currentDashaAs}–${activeAntardashaAs}</strong> দশা কালত এই মাহৰ গ্ৰহ গোচৰৰ অশুভ ছাঁ দূৰ কৰি শুভ ফল পূৰ্ণৰূপে লাভ কৰিবলৈ তলত দিয়া ব্যক্তিগতকৃত বৈদিক নিদানসমূহ ভক্তিভাৱে পালন কৰক:
            </div>

            <div class="info-card remedy-card">
                <div class="card-title">🕉️ ১. চলিত মহাদশা (${currentDashaAs}) আৰু অন্তৰ্দশা (${activeAntardashaAs}) ৰ মাহেকীয়া বীজ মন্ত্ৰ</div>
                <div class="card-content">
                    • <strong>মহাদশাপতি ${currentDashaAs} ৰ মন্ত্ৰ:</strong> <em>"${dRemedy.mantra}"</em> — প্ৰতিদিনে পুৱা গা ধুই ১০৮ বাৰ বা ২৭ বাৰ জপ কৰিব।<br>
                    • <strong>অন্তৰ্দশাপতি ${activeAntardashaAs} ৰ মন্ত্ৰ:</strong> <em>"${adRemedy.mantra}"</em> — সন্ধিয়া চাকি জ্বলাই ২৭ বাৰ জপ কৰিব।<br>
                    • <strong>মাহেকীয়া দান বিধি:</strong> ${dRemedy.dan} লগতে ${adRemedy.dan}
                </div>
            </div>

            <div class="info-card remedy-card">
                <div class="card-title">🪔 ২. ${ascRashiName} লগ্ন আৰু ${moonRashiName} ৰাশিৰ এই মাহৰ বিশেষ গোচৰ শান্তি উপায়</div>
                <div class="card-content">
                    <ul>
                        <li><strong>লগ্নপতি ${planetNames[lagnaLordKey]} ৰ বল বৃদ্ধি:</strong> ${(lagnaRemedy.puja || lagnaRemedy.dan)} লগতে আপোনাৰ লগ্নৰ শুভ ৰত্ন <strong>${gemInfo.gem}</strong> (${gemInfo.day}) বিধি অনুসৰি ধাৰণ কৰিব পাৰে।</li>
                        <li><strong>চন্দ্ৰ ৰাশিৰ পৰা শনি (${toAsDigits(tSatH)} নং ভাব) আৰু ৰাহু (${toAsDigits(tRahH)} নং ভাব) ৰ গোচৰ শান্তি:</strong> এই মাহৰ প্রতিটো শনিবাৰে সন্ধিয়া নামঘৰ/মন্দিৰত বা আঁহত গছৰ তলত মিঠাতেলৰ চাকি জ্বলাওক আৰু চৰাই-চিৰিকটি বা নিৰীহ প্ৰাণীক খাদ্য দিয়ক।</li>
                        <li><strong>ধন ভাব (${rashiAsMap[secondRashi]}) আৰু কৰ্ম ভাব (${cInfo.asName}) ৰ সমৃদ্ধিৰ বাবে:</strong> মাহটোৰ শুভ বাৰসমূহত (${lMeta.day}) বগা বা হালধীয়া পুষ্প ইষ্ট দেৱতাৰ চৰণত অৰ্পণ কৰক আৰু নিজৰ কৰ্মস্থলীত সদায় বিশুদ্ধতা বজাই ৰাখক।</li>
                    </ul>
                </div>
            </div>

            <div class="disclaimer">
                <strong>⚠️ বৈদিক নিৰ্দেশনা:</strong><br>
                এই মাহেকীয়া ৰাশিফল প্ৰতিবেদনখন লাহিৰী অয়নাংশ, আপোনাৰ জন্ম কুণ্ডলী (${ascRashiName} লগ্ন, ${moonRashiName} ৰাশি) আৰু চলিত মাহৰ নৱগ্ৰহ গোচৰ গণনাৰ আধাৰত প্ৰস্তুত কৰা হৈছে। ইয়াক মাহটোৰ সঠিক পৰিকল্পনা আৰু সচেতনতাৰ পথ প্ৰদৰ্শক হিচাপে গ্ৰহণ কৰক।
            </div>

            <div class="footer-seal">
                ॥ ইতি জ্যোতিষ অসম — মাহেকীয়া ৰাশিফল প্ৰতিবেদন ॥<br>
                <strong>"আপোনাৰ কুণ্ডলী • এই মাহৰ গোচৰ • আপোনাৰ সফলতা"</strong>
            </div>
        </div>`;

        return buildFinalDocumentHtml(mPage2Identity + mPage3PlanetsAndGochar + mPage4Overview + mPage5CareerFinance + mPage6LoveFamilyHealth + mPage7WeeklyAndDates + mPage8RemediesSeal);
    }

    // -------------------------------------------------------------------------
    // ☀️ IF SERVICE === 'yearly': RETURN DEDICATED 12-PAGE PERSONALIZED YEARLY REPORT
    // -------------------------------------------------------------------------
    if (service === 'yearly') {
        const startYearNum = curGregYear;
        const endYearNum = curGregMonthIdx === 0 ? curGregYear : curGregYear + 1;
        const yearlySpanLabelAs = `${gregMonthsAs[curGregMonthIdx]} ${toAsDigits(startYearNum)} ৰ পৰা ${gregMonthsAs[(curGregMonthIdx + 11) % 12]} ${toAsDigits(endYearNum)} লৈ (সম্পূৰ্ণ ১২ মাহ)`;

        // Sade Sati / Dhaiya + 12-house Saturn transit analysis relative to Moon Sign
        let shaniStatusTitle = `শনিৰ বাৰ্ষিক গোচৰ স্থিতি — চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা ${toAsDigits(tSatH)} নং ভাবত (কোনো সাঢ়ে সাতী বা ঢাইয়া নাই)`;
        let shaniStatusDesc = `${saturnGocharByHouseAs[tSatH]} আপোনাৰ ওপৰত বৰ্তমান সাঢ়ে সাতী বা ঢাইয়াৰ কোনো নেতিবাচক ছাঁ নাই।`;
        if ([12, 1, 2].includes(tSatH)) {
            const phaseName = tSatH === 12 ? "প্ৰথম পৰ্যায় (উদয় চৰণ)" : (tSatH === 1 ? "দ্বিতীয় পৰ্যায় (মধ্য চৰণ)" : "তৃতীয় পৰ্যায় (অস্ত চৰণ)");
            shaniStatusTitle = `শনিৰ সাঢ়ে সাতী চলি আছে — ${phaseName} (${moonRashiName} ৰাশিৰ পৰা ${toAsDigits(tSatH)} নং ভাবত)`;
            shaniStatusDesc = `${saturnGocharByHouseAs[tSatH]} সাঢ়ে সাতীৰ এই ${phaseName} কালত শনি দেৱতাই সৎ, নীতিপৰায়ণ আৰু ধৈৰ্যশীল ব্যক্তিক পৰীক্ষাৰ অন্তত স্থায়ী সম্পদ আৰু জীৱনৰ সৰ্বোচ্চ অভিজ্ঞতা প্ৰদান কৰে।`;
        } else if ([4, 8].includes(tSatH)) {
            shaniStatusTitle = `শনিৰ ঢাইয়া (${toAsDigits(tSatH)}ম কণ্টক শনি) চলি আছে (${moonRashiName} ৰাশিৰ সাপেক্ষে)`;
            shaniStatusDesc = `${saturnGocharByHouseAs[tSatH]} ঢাইয়া চলি থকা বাবে খৰখেদাকৈ কোনো ডাঙৰ আৰ্থিক বা বৃত্তিগত ৰিস্ক নল'ব আৰু শনিবাৰে নিয়মীয়াকৈ তেলৰ চাকি জ্বলাব।`;
        }

        const rahuKetuAxisByHouseAs = {
            1: "চন্দ্ৰ ৰাশিৰ ১ম ভাবত ৰাহু আৰু ৭ম ভাবত কেতুৰ অৱস্থানে আপোনাৰ উচ্চাকাংক্ষা আৰু স্বতন্ত্ৰ ব্যক্তিত্ব বঢ়াব; দাম্পত্য আৰু অংশীদাৰীত্বত সংগীৰ মতামতক সন্মান জনাই আগবাঢ়িলে বিশেষ সফলতা পাব।",
            2: "চন্দ্ৰৰ পৰা ২য় ভাবত ৰাহু আৰু ৮ম ভাবত কেতুৱে আকস্মিক ধন আগমন বা নতুন ব্যৱসায়িক কৌশলৰ সুযোগ দিব, কিন্তু কথা-বতৰাত নম্ৰতা আৰু সঞ্চয়ত সতৰ্কতা ৰখাটো প্ৰয়োজনীয়।",
            3: "চন্দ্ৰৰ পৰা ৩য় ভাবত ৰাহু আৰু ৯ম ভাবত কেতুৰ অতি শুভ অৱস্থানে আপোনাক অসীম সাহস, আধুনিক প্ৰযুক্তি বা যোগাযোগত ডাঙৰ সাফল্য, শত্রু বিজয় আৰু তীৰ্থযাত্ৰাৰ যোগ প্ৰদান কৰিব।",
            4: "চন্দ্ৰৰ পৰা ৪ৰ্থ ভাবত ৰাহু আৰু ১০ম ভাবত কেতুৱে কৰ্মক্ষেত্ৰত সূক্ষ্ম বিশেষজ্ঞতা আৰু স্থান পৰিৱৰ্তন বা গৃহ সংস্কাৰৰ চিন্তা সক্ৰিয় কৰিব; ঘৰুৱা শান্তি বজাই ৰাখিব।",
            5: "চন্দ্ৰৰ পৰা ৫ম ভাবত ৰাহু আৰু ১১তম ভাবত কেতুৱে কৌশলগত বুদ্ধি আৰু একাদশ স্থানৰ কেতুৰ ফলত স্থায়ী ধনলাভ ঘটাব; ফটকা বজাৰ এৰাই চলিলে আৰ্থিক উন্নতি নিশ্চিত।",
            6: "চন্দ্ৰৰ পৰা ৬ষ্ঠ ভাবত ৰাহু আৰু ১২তম ভাবত কেতুৰ রাজযোগসুলভ অৱস্থানে সকলো বিৰোধী আৰু বাধাক পৰাস্ত কৰি চাকৰি, আইনী কাম আৰু আধ্যাত্মিক চিন্তাত চমৎকাৰ সুফল দিব।",
            7: "চন্দ্ৰৰ পৰা ৭ম ভাবত ৰাহু আৰু ১ম ভাবত কেতুৱে আন্তঃৰাষ্ট্ৰীয় বা আধুনিক বাণিজ্যিক সংযোগ বঢ়াব আৰু আপোনাক আধ্যাত্মিকভাৱে অন্তৰ্দৃষ্টিসম্পন্ন কৰি তুলিব।",
            8: "চন্দ্ৰৰ পৰা ৮ম ভাবত ৰাহু আৰু ২য় ভাবত কেতুৱে গৱেষণা বা গুপ্ত বিদ্যাত অগ্ৰগতি দিব; স্বাস্থ্য আৰু বিত্তীয় লেনদেনত খৰখেদা নকৰি সাৱধানতা অৱলম্বন কৰিব।",
            9: "চন্দ্ৰৰ পৰা ৯ম ভাবত ৰাহু আৰু ৩য় ভাবত কেতুৱে কেতুৰ ৩য় স্থানৰ বলত প্রচুৰ সাহস, ভাতৃ-মিত্ৰৰ সহযোগ আৰু দূৰ ভ্ৰমণৰ জৰিয়তে ভাগ্য উন্নতিৰ সুযোগ আনিব।",
            10: "চন্দ্ৰৰ পৰা ১০ম কৰ্ম ভাবত ৰাহু আৰু ৪ৰ্থ ভাবত কেতুৱে বৃত্তিগত জীৱনত হঠাতে উচ্চ উত্থান, ৰাজনৈতিক বা সামাজিক প্ৰভাৱ আৰু আধুনিক কৰ্মক্ষেত্ৰত বিশেষ খ্যাতি প্ৰদান কৰিব।",
            11: "চন্দ্ৰৰ পৰা ১১তম লাভ স্থানত ৰাহু আৰু ৫ম ভাবত কেতুৰ অতি শুভ সংযোগে একাধিক উৎসৰ পৰা প্রচুৰ ধন আগমন, নতুন আঁচনি সফল হোৱা আৰু সামাজিক প্ৰতিপত্তি বৃদ্ধি ঘটাব।",
            12: "চন্দ্ৰৰ পৰা ১২তম ভাবত ৰাহু আৰু ৬ষ্ঠ ভাবত কেতুৱে ৬ষ্ঠ স্থানৰ কেতুৰ বলত শত্ৰু দমন আৰু দূৰ স্থান বা বাহিৰা সংযোগৰ পৰা উন্নতি ঘটাব; অযথা ব্যয় নিয়ন্ত্ৰণত ৰাখিব।"
        };

        // 12 Personalized Month-by-Month Forecasts driven by customer's natal houses & Sun's monthly transit from Moon & Lagna
        const monthlySunGocharFocusAs = {
            1: { focus: "আত্মবল বৃদ্ধি, নতুন দায়িত্ব গ্ৰহণ আৰু ব্যক্তিগত লক্ষ্য নিৰ্ধাৰণ", fin: "নিজা প্রচেষ্টাৰে আয়ৰ পথ সুগম হ'ব; স্বাস্থ্য আৰু ব্যক্তিগত প্ৰয়োজনত কিছু ব্যয় হ'ব পাৰে।", rel: "স্বাভিমান ত্যাগ কৰি নম্ৰতা ৰাখিলে দাম্পত্য আৰু পাৰিবাৰিক সম্পৰ্ক মধুৰ থাকিব।", hlth: "শৰীৰত উদ্যম থাকিব; পিত্ত বা মূৰৰ বিষৰ পৰা বাচিবলৈ পৰ্যাপ্ত পানী পান কৰিব।" },
            2: { focus: "বিত্তীয় পৰিকল্পনা, ধন সঞ্চয় আৰু কুটুম্বৰ সৈতে গুৰুত্বপূৰ্ণ আলোচনা", fin: "পূৰ্বতে আবদ্ধ ধন ঘূৰি অহাৰ যোগ; পাৰিবাৰিক ব্যৱসায় আৰু সঞ্চয়ত ইতিবাচক বৃদ্ধি।", rel: "মিঠা কথা-বতৰাই ঘৰুৱা ঐক্য বঢ়াব; আত্মীয়ৰ ঘৰত মাংগলিক অনুষ্ঠানত যোগদান।", hlth: "চকু, দাঁত বা ডিঙিৰ সামান্য যতন ল'ব; সামগ্ৰিক স্বাস্থ্য ভালে থাকিব।" },
            3: { focus: "অদম্য সাহস, নতুন যোগাযোগ, চুটি ভ্ৰমণ আৰু চুক্তি সম্পাদনত বিশেষ সাফল্য", fin: "স্ব-উদ্যোগ, অনলাইন বা বাণিজ্যিক যোগাযোগৰ পৰা অতিৰিক্ত উপাৰ্জন আৰু লাভ বৃদ্ধি।", rel: "ভাতৃ-ভগ্নী আৰু মিত্ৰৰ পূৰ্ণ সহযোগিতা লাভ; অবিবাহিতৰ বাবে শুভ বিবাহ প্রস্তাবৰ যোগ।", hlth: "শাৰীৰিক আৰু মানসিক শক্তি উচ্চ স্তৰত থাকিব; ভ্ৰমণকালত সময়মতে আহাৰ গ্ৰহণ কৰক।" },
            4: { focus: "গৃহ সুখ, মাটি-বাৰী বা বাহন সম্পৰ্কীয় কাম আৰু ঘৰুৱা দায়িত্ব পালন", fin: "স্থায়ী সম্পদ, ঘৰ মেৰামতি বা গৃহ সজ্জাৰ নামত সুপৰিকল্পিত ব্যয় হোৱাৰ যোগ।", rel: "মাতৃৰ আশীৰ্বাদ আৰু পাৰিবাৰিক সহযোগিতাই মানসিক স্থিৰতা প্ৰদান কৰিব।", hlth: "বুকু বা চৰ্দি-কফজনিত সৰু সমস্যাৰ পৰা বাচিবলৈ ঠাণ্ডা বস্তু এৰাই চলক।" },
            5: { focus: "বৌদ্ধিক বিকাশ, শিক্ষা, সন্তানৰ উন্নতি আৰু নতুন কৌশলগত পৰিকল্পনা", fin: "পূৰ্বৰ সুপৰিকল্পিত বিনিয়োগৰ পৰা লাভ; বৌদ্ধিক বা সৃজনশীল কামত অৰ্থপ্রাপ্তি।", rel: "প্ৰেমৰ সম্পৰ্কত আন্তৰিকতা বাঢ়িব আৰু সন্তানৰ সাফল্যই পৰিয়াললৈ আনন্দ আনিব।", hlth: "পাকস্থলী আৰু হজম শক্তিৰ বাবে লঘু সাত্ত্বিক আহাৰ আৰু প্ৰাণায়াম উপকাৰী।" },
            6: { focus: "প্ৰতিযোগিতামূলক কামত নিশ্চিত বিজয়, শত্ৰু দমন আৰু পুৰণি বাধাৰ অৱসান", fin: "চাকৰি, চৰকাৰী কাম বা সেৱামূলক ক্ষেত্ৰত বকেয়া ধন আৰু ইনচেণ্টিভ লাভৰ প্ৰৱল যোগ।", rel: "কৰ্মব্যস্ততাৰ মাজতো সংগীক সময় দিলে দাম্পত্য জীৱন আনন্দময় হৈ থাকিব।", hlth: "পুৰণি শাৰীৰিক অসুস্থতাৰ পৰা উপশম পাব আৰু ৰোগ প্ৰতিৰোধ ক্ষমতা বৃদ্ধি পাব।" },
            7: { focus: "ব্যৱসায়িক অংশীদাৰীত্ব, গ্ৰাহক সংযোগ আৰু সামাজিক ক্ষেত্ৰত সক্ৰিয়তা", fin: "দৈনিক ব্যৱসায় আৰু বাণিজ্যিক লেনদেনত ধন প্রবাহ সন্তোষজনক থাকিব।", rel: "দাম্পত্যত পাৰস্পৰিক সন্মান আৰু ধৈৰ্য বজাই ৰাখিলে ভুল বুজাবুজি সহজেই আঁতৰিব।", hlth: "কঁকাল বা তলপেটৰ যত্ন লওক; পুৱা খোজ কঢ়াৰ অভ্যাস বজাই ৰাখক।" },
            8: { focus: "ধৈৰ্য, গৱেষণামূলক প্রজ্ঞা, আধ্যাত্মিক সাধনা আৰু বিচক্ষণতাৰে কাম সম্পাদন", fin: "এই মাহত ডাঙৰ আৰ্থিক ৰিস্ক, ফটকা বজাৰ বা ধন ধাৰলৈ দিয়াৰ পৰা বিৰত থকাটো শ্ৰেয়।", rel: "কথা কওঁতে সংযম ৰাখিলে পাৰিবাৰিক শান্তি অটুট থাকিব; গোপন কথা আনক নক'ব।", hlth: "যান-বাহন চলাওঁতে আৰু বাহিৰা খাদ্যাভ্যাসত বিশেষ সচেতনতা অৱলম্বন কৰক।" },
            9: { focus: "ভাগ্যোদয়, তীৰ্থভ্ৰমণ, উচ্চ শিক্ষা আৰু গুৰুজনৰ আশীৰ্বাদত ডাঙৰ কাম সিদ্ধি", fin: "ভাগ্যৰ সহযোগত নতুন উপাৰ্জনৰ পথ মুকলি হ'ব আৰু দীর্ঘম্যাদী সঞ্চয় বৃদ্ধি পাব।", rel: "পিতৃ আৰু জ্যেষ্ঠজনৰ পৰা বিশেষ মাৰ্গদৰ্শন; পৰিয়ালত ধৰ্মীয় বা মাংগলিক আনন্দ।", hlth: "মানসিক প্ৰশান্তি আৰু শাৰীৰিক সক্ষমতা দুয়োটা অতি উত্তম স্তৰত থাকিব।" },
            10: { focus: "কৰ্মক্ষেত্ৰত উচ্চ সন্মান, পদোন্নতি যোগ আৰু ব্যৱসায়ৰ ব্যাপক সম্প্ৰসাৰণ", fin: "বৃত্তিগত ক্ষেত্ৰত উল্লেখযোগ্য ধনলাভ, চৰকাৰী সুবিধা আৰু আৰ্থিক স্থিতি সুদৃঢ়কৰণ।", rel: "আপোনাৰ বৃত্তিগত সাফল্যই পৰিয়াললৈ গৌৰৱ আৰু সুখ কঢ়িয়াই আনিব।", hlth: "কৰ্মোদ্যম প্রবল থাকিব; আঁঠু বা পিঠিৰ সামান্য ভাগৰ দূর কৰিবলৈ বিশ্ৰাম লওক।" },
            11: { focus: "মনোবাঞ্ছা পূৰণ, সৰ্বাধিক আৰ্থিক লাভ আৰু প্ৰভাৱশালী ব্যক্তিৰ সান্নিধ্য", fin: "একাধিক উৎসৰ পৰা ধন আগমন; বছৰটোৰ অন্যতম শ্ৰেষ্ঠ আৰ্থিক সমৃদ্ধিৰ মাহ।", rel: "মিত্ৰ, জ্যেষ্ঠ ভাতৃ-ভগ্নী আৰু জীৱনসংগীৰ সৈতে অত্যন্ত আনন্দময় সময় অতিবাহিত হ'ব।", hlth: "স্বাস্থ্য সম্পূর্ণ সবল থাকিব আৰু মন প্রফুল্লিত তথা উৎসাহী হৈ থাকিব।" },
            12: { focus: "আধ্যাত্মিক তৃপ্তি, দূৰ সংযোগৰ পৰা লাভ আৰু ভৱিষ্যতৰ নতুন আঁচনি প্ৰস্তুতকৰণ", fin: "মাংগলিক বা ঘৰুৱা উন্নতিমূলক কামত সুপৰিকল্পিত ব্যয়; বাজেট সুষম ৰাখক।", rel: "দাম্পত্য সুখ আৰু মানসিক শান্তি বজাই থাকিব; তীৰ্থ বা দূৰ ভ্ৰমণৰ যোগ।", hlth: "চকু আৰু টোপনিৰ যত্ন লওক; নিশা শুবলৈ যোৱাৰ পূৰ্বে ইষ্ট দেৱতাক স্মৰণ কৰক।" }
        };

        // ---- Real planetary positions in the middle of each of the next 12 months ----
        const rtSnaps = [];
        for (let mOff = 0; mOff < 12; mOff++) {
            const mIdx = (curGregMonthIdx + mOff) % 12;
            const yrVal = curGregYear + Math.floor((curGregMonthIdx + mOff) / 12);
            const ms = mOff === 0 ? Date.now() : Date.UTC(yrVal, mIdx, 15, 6, 30);
            const tr = chart.transitAt(ms);
            const hm = {}, hl = {};
            for (const k of ['Sun', 'Mars', 'Mercury', 'Venus', 'Jupiter', 'Saturn', 'Rahu', 'Ketu']) { hm[k] = getHouseFromMoon(tr[k].rashi_no); hl[k] = getHouseFromLagna(tr[k].rashi_no); }
            const wts = { Sun: 1, Mars: 1, Mercury: 1, Venus: 1, Jupiter: 2, Saturn: 2 };
            let score = 0;
            for (const k in wts) { const b = getGocharStatus(k, hm[k]).badge; if (b === "শুভ গোচৰ ফল") score += wts[k]; else if (b === "সতৰ্কতামূলক গোচৰ") score -= wts[k]; }
            rtSnaps.push({ mOff: mOff, mIdx: mIdx, yrVal: yrVal, ms: ms, tr: tr, hm: hm, hl: hl, score: score });
        }
        // exact (day-level) date when a slow planet changes sign between two snapshots
        const rtFindIngress = (planet, ms0, ms1) => {
            let lo = ms0, hi = ms1;
            const r0 = chart.transitAt(lo)[planet].rashi_no;
            for (let i = 0; i < 12 && hi - lo > 6 * 3600 * 1000; i++) { const mid = Math.floor((lo + hi) / 2); if (chart.transitAt(mid)[planet].rashi_no === r0) lo = mid; else hi = mid; }
            return hi;
        };
        const rtIngress = { Jupiter: [], Saturn: [], Rahu: [] };
        for (let i = 1; i < rtSnaps.length; i++) {
            for (const k of ['Jupiter', 'Saturn', 'Rahu']) {
                if (rtSnaps[i].tr[k].rashi_no !== rtSnaps[i - 1].tr[k].rashi_no) {
                    const when = rtFindIngress(k, rtSnaps[i - 1].ms, rtSnaps[i].ms);
                    rtIngress[k].push({ snapIdx: i, when: when, rashiNo: rtSnaps[i].tr[k].rashi_no, hMoon: rtSnaps[i].hm[k], hLag: rtSnaps[i].hl[k] });
                }
            }
        }
        const rtIngressHtml = (k, dict) => (rtIngress[k] || []).map(ev => {
            const rn = rashiAsMap[orderedRashis[ev.rashiNo - 1]];
            return `<br>• <strong>🔄 ${rtFmtDM(ev.when)} ৰ ওচৰে-পাঁজৰে ${planetNames[k]} ${rn} ৰাশিলৈ প্ৰৱেশ কৰিব (চন্দ্ৰৰ পৰা ${toAsDigits(ev.hMoon)} নং ভাব):</strong> ${dict[ev.hMoon] || ""}`;
        }).join("");

        const rtSorted = rtSnaps.slice().sort((a, b) => b.score - a.score);
        const rtBest = rtSorted.filter(x => x.score > 0).slice(0, 4).sort((a, b) => a.mOff - b.mOff);
        const rtWorst = rtSorted.slice().reverse().filter(x => x.score < 0).slice(0, 2).sort((a, b) => a.mOff - b.mOff);
        const auspiciousMonthNames = rtBest.map(x => gregMonthsAs[x.mIdx]);
        const cautionMonthNames = rtWorst.map(x => gregMonthsAs[x.mIdx]);
        const bestMonthsStr = auspiciousMonthNames.join(", ") || "বছৰটোৰ মধ্যভাগ";
        const cautionMonthsStr = cautionMonthNames.join(", ") || "কোনো বিশেষ প্ৰতিকূল মাহ নাই";
        const bestPropMonthsStr = auspiciousMonthNames.slice(0, 3).join(", ") || bestMonthsStr;
        // months when Venus+Mars+Jupiter (karakas of home / vehicle / property) transit favourably from the Moon
        const rtGood = (k, sn) => getGocharStatus(k, sn.hm[k]).badge === "শুভ গোচৰ ফল";
        const propMonthsList = rtSnaps.filter(sn => (rtGood('Venus', sn) ? 1 : 0) + (rtGood('Mars', sn) ? 1 : 0) + (rtGood('Jupiter', sn) ? 1 : 0) >= 2).map(sn => gregMonthsAs[sn.mIdx]);
        const propMonthsStr = propMonthsList.length ? propMonthsList.slice(0, 4).join(", ") : "";
        // months when transit Jupiter (marriage / expansion karaka) is in a favourable house from the Moon
        const jupGoodMonthsList = rtSnaps.filter(sn => rtGood('Jupiter', sn)).map(sn => gregMonthsAs[sn.mIdx]);
        const jupGoodMonthsStr = jupGoodMonthsList.join(", ");
        // current dasha connection with marriage (7th lord, Venus)
        const _curMaha = chart.activeMahadashaLord, _curAntar = chart.activeAntardashaLord;
        const _marSig = [seventhLordKey, 'Venus'];
        const marriageDashaNote = _marSig.includes(_curAntar)
            ? `; তদুপৰি চলিত <strong>${planetNames[_curMaha]} মহাদশা • ${planetNames[_curAntar]} অন্তৰ্দশা</strong> (${toAsDigits(chart.activeAntardashaEnd)} লৈ) বিবাহ-সম্বন্ধীয় গ্ৰহৰ দশা হোৱাৰ বাবে এইটো অনুকূল সময়`
            : `; কিন্তু চলিত অন্তৰ্দশাপতি ${planetNames[_curAntar]} বিবাহৰ প্ৰত্যক্ষ কাৰক নহয়, গতিকে সময় মূলতঃ গোচৰৰ ওপৰত নিৰ্ভৰ কৰিব`;

        const rtHouseTopicAs = { 1: "ব্যক্তিত্ব আৰু স্বাস্থ্য", 2: "ধন আৰু পৰিয়াল", 3: "পৰাক্ৰম আৰু যোগাযোগ", 4: "গৃহ আৰু মাতৃ", 5: "বিদ্যা, প্ৰেম আৰু সন্তান", 6: "ৰোগ, ঋণ আৰু শত্ৰু", 7: "দাম্পত্য আৰু অংশীদাৰী", 8: "আকস্মিক পৰিৱৰ্তন আৰু গুপ্ত বিষয়", 9: "ভাগ্য আৰু ধৰ্ম", 10: "কৰ্ম আৰু প্ৰতিষ্ঠা", 11: "আয় আৰু মনোবাঞ্ছা", 12: "ব্যয় আৰু বিদেশ" };
        const buildMonthCardsHtml = (startOffset, endOffset) => {
            let html = "";
            for (let mOff = startOffset; mOff <= endOffset; mOff++) {
                const sn = rtSnaps[mOff];
                const mSunHFromMoon = sn.hm.Sun;
                const mSunHFromLag = sn.hl.Sun;
                const activeHouseRashiAs = rashiAsMap[getHouseRashiEn(mSunHFromLag)] || ascRashiName;
                const th = monthlySunGocharFocusAs[mSunHFromMoon] || monthlySunGocharFocusAs[1];
                const planetLine = (k, label, dict) => {
                    const t = sn.tr[k];
                    const st = getGocharStatus(k, sn.hm[k]);
                    return `• <strong>${label} (${rashiAsMap[t.rashi]} ৰাশি • চন্দ্ৰৰ পৰা ${toAsDigits(sn.hm[k])} নং ভাব) <span style="color:${st.color};">[${st.badge}]</span>:</strong> ${dict[sn.hm[k]]}<br>`;
                };
                // real good / caution days of this month (Moon transit + Tara-bala), scanned day by day
                const monthStart = Date.UTC(sn.yrVal, sn.mIdx, 1) - rtIST;
                const dim = new Date(Date.UTC(sn.yrVal, sn.mIdx + 1, 0)).getUTCDate();
                const mDays = rtScan(monthStart, dim);
                const mLucky = rtRangesStr(mDays.filter(d => d.lucky), 3, "—");
                const mCaution = rtRangesStr(mDays.filter(d => d.caution), 2, "—");
                const slowNotes = ['Jupiter', 'Saturn', 'Rahu'].map(k => {
                    const ev = (rtIngress[k] || []).find(e => e.snapIdx === mOff);
                    if (!ev) return "";
                    const dict = k === 'Jupiter' ? jupiterGocharByHouseAs : (k === 'Saturn' ? saturnGocharByHouseAs : rahuKetuAxisByHouseAs);
                    return `• <strong>🔄 ${planetNames[k]} ৰ ৰাশি পৰিৱৰ্তন (${rtFmtDM(ev.when)} ৰ ওচৰে-পাঁজৰে ${rashiAsMap[orderedRashis[ev.rashiNo - 1]]} ৰাশিলৈ, চন্দ্ৰৰ পৰা ${toAsDigits(ev.hMoon)} নং ভাব):</strong> ${dict[ev.hMoon] || ""}<br>`;
                }).join("");

                html += `
                <div class="info-card" style="margin: 7px 0; padding: 10px 14px;">
                    <div class="card-title" style="font-size: 15.2px; margin-bottom: 4px; color: #8b0000;">
                        🗓️ ${toAsDigits(mOff + 1)}ম মাহ — ${gregMonthsAs[sn.mIdx]} ${toAsDigits(sn.yrVal)} (${assameseLunarMonths[sn.mIdx]}): ${th.focus}
                    </div>
                    <div class="card-content" style="font-size: 13.1px; line-height: 1.46;">
                        • <strong>সূৰ্য (${rashiAsMap[sn.tr.Sun.rashi]} ৰাশি • চন্দ্ৰৰ পৰা ${toAsDigits(mSunHFromMoon)} নং ভাব • লগ্নৰ ${toAsDigits(mSunHFromLag)} নং ${activeHouseRashiAs} ভাব সক্ৰিয়):</strong> ${th.fin}<br>
                        ${planetLine('Mars', 'মংগল', marsGocharByHouseAs)}
                        ${planetLine('Venus', 'শুক্ৰ', venusGocharByHouseAs)}
                        ${planetLine('Mercury', 'বুধ', mercuryGocharByHouseAs)}
                        ${slowNotes}
                        • <strong>${ascRashiName} লগ্নৰ সাপেক্ষে সক্ৰিয় ভাব:</strong> সূৰ্য ${toAsDigits(sn.hl.Sun)} নং (${rtHouseTopicAs[sn.hl.Sun]}), মংগল ${toAsDigits(sn.hl.Mars)} নং (${rtHouseTopicAs[sn.hl.Mars]}), শুক্ৰ ${toAsDigits(sn.hl.Venus)} নং (${rtHouseTopicAs[sn.hl.Venus]}), বুধ ${toAsDigits(sn.hl.Mercury)} নং (${rtHouseTopicAs[sn.hl.Mercury]}) — এই মাহত বিশেষকৈ <strong>${rtHouseTopicAs[sn.hl.Sun]}</strong> আৰু <strong>${rtHouseTopicAs[sn.hl.Venus]}</strong> সম্পৰ্কীয় বিষয়ত মনোযোগ দিয়ক।<br>
                        • <strong>স্বাস্থ্য:</strong> ${th.hlth}<br>
                        • <strong style="color:#047857;">শুভ দিন: ${mLucky}</strong> &nbsp;|&nbsp; <strong style="color:#8b0000;">সতৰ্ক দিন: ${mCaution}</strong>
                    </div>
                </div>`;
            }
            return html;
        };

        const dashaLordNatalH = getPlanetHouse(chart?.planets?.[currentDasha]?.rashi_no);
        const adLordNatalH = getPlanetHouse(chart?.planets?.[activeAntardashaLordKey]?.rashi_no);
        const fifthHouseRashi = getHouseRashiEn(5);
        const seventhRashi = getHouseRashiEn(7);
        const seventhRashiAs = rashiAsMap[seventhRashi] || seventhRashi;

        const yPage2Identity = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক জ্যোতিষিক পৰিচয় আৰু জন্ম কুণ্ডলী ❁</h2>
            <div class="shloka">"যথা শিখা ময়ূৰাণাং নাগানাং মণয়ো যথা।<br>তদ্বদ্ বেদাঙ্গশাস্ত্ৰাণাং জ্যোতিষং মূৰ্ধনি স্থিতম্॥"</div>
            <div class="info-card">
                <div class="card-title" style="margin-bottom: 6px;">বাৰ্ষিক গণনাৰ সময়কাল: <strong>${yearlySpanLabelAs}</strong></div>
                <div class="card-title" style="margin-bottom: 6px;">জন্ম লগ্ন (Ascendant): <strong>${ascRashiName} লগ্ন (লগ্নপতি: ${planetNames[getHouseLordKey(1)]}, কুণ্ডলীৰ ${toAsDigits(getHouseLordPlacedInHouse(1))} নং ঘৰত)</strong></div>
                <div class="card-title" style="margin-bottom: 6px;">জন্ম ৰাশি (Moon Sign): <strong>${moonRashiName} ৰাশি (${moonNakshatra} নক্ষত্ৰ, পদ ${toAsDigits(chart.planets.Moon.pada || 1)})</strong></div>
                <div class="card-title" style="margin-bottom: 0;">চলিত দশা-অন্তৰ্দশা: <strong>${currentDashaAs} মহাদশা • ${activeAntardashaAs} অন্তৰ্দশা</strong> ${activeAntardashaEnd ? `(অন্ত: ${toAsDigits(activeAntardashaEnd)})` : ''}</div>
            </div>
            ${placeNoteHtml}
            <h2 class="section-title" style="margin-top:20px;">❁ আপোনাৰ মূল জন্ম কুণ্ডলী চক্ৰ ❁</h2>
            ${svgHtml}
            <div class="text-section" style="margin-top: 10px; font-size: 14px;">
                এই বাৰ্ষিক ৰাশিফল প্ৰতিবেদনখন আপোনাৰ জন্ম তাৰিখ (${dobAsFormatted}), জন্ম সময় (${tobAsFormatted}), জন্মস্থান (${place})-ৰ মূল কুণ্ডলী (${ascRashiName} লগ্ন, ${moonRashiName} ৰাশি), বিংশোত্তৰী মহাদশা-অন্তৰ্দশা আৰু এই বছৰৰ প্ৰধান গ্ৰহ গোচৰ (গুৰু বৃহস্পতি, শনি দেৱতা, ৰাহু আৰু কেতু) ৰ সূক্ষ্ম বৈদিক গণনাৰ আধাৰত আগন্তুক ১২ মাহৰ বাবে বিশেষভাৱে প্ৰস্তুত কৰা হৈছে।
            </div>
        </div>`;

        const yPage3PlanetsAndDasha = `
        <div class="page page-break">
            <h2 class="section-title">❁ জন্মকালীন গ্ৰহ স্থিতি আৰু বিংশোত্তৰী দশা চক্ৰ ❁</h2>
            <h3 class="sub-heading" style="margin-top: 6px;">১. জন্ম কুণ্ডলীত নৱগ্ৰহৰ স্পষ্ট অৱস্থান</h3>
            ${planetsHtml}
            <h3 class="sub-heading" style="margin-top: 14px;">২. বিংশোত্তৰী মহাদশা চক্ৰ (ভোগ্য দশাৰ সৈতে স্পষ্ট সময়সীমা)</h3>
            ${dashaHtml}
        </div>`;

        const yPage4MajorTransits = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক মহাজাগতিক গ্ৰহ গোচৰ বিশ্লেষণ (গুৰু, শনি, ৰাহু-কেতু) ❁</h2>
            <div class="text-section">
                আপোনাৰ চন্দ্ৰ ৰাশি <strong>${moonRashiName} (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু জন্ম লগ্ন <strong>${ascRashiName}</strong> ৰ সাপেক্ষে এই বছৰৰ চাৰিটা দীর্ঘম্যাদী গ্ৰহ— <strong>বৃহস্পতি, শনি, ৰাহু আৰু কেতু</strong>ৰ বাৰ্ষিক গোচৰ অৱস্থানৰ ব্যক্তিগতকৃত ফলাফল তলত বিশ্লেষণ কৰা হ'ল:
            </div>

            <div class="sub-heading">১. দেৱগুৰু বৃহস্পতিৰ বাৰ্ষিক গোচৰ ফল (${moonRashiName} ৰাশিৰ পৰা ${toAsDigits(tJupH)} নং ভাবত)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>গোচৰ অৱস্থান:</strong> চলিত বৰ্ষত বৃহস্পতি গ্ৰহ <strong>${rashiAsMap[transits.Jupiter.rashi]}</strong> ৰাশিত (আপোনাৰ চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা <strong>${toAsDigits(tJupH)} নং ভাবত</strong> আৰু ${ascRashiName} লগ্নৰ পৰা <strong>${toAsDigits(tJupLagH)} নং ভাবত</strong>) ভ্ৰমণৰত, লগতে আপোনাৰ মূল জন্ম কুণ্ডলীত বৃহস্পতি <strong>${toAsDigits(jupiterHouse)} নং ঘৰত</strong> অৱস্থিত।<br><br>
                    • <strong>আপোনাৰ বাবে বাৰ্ষিক ফল:</strong> ${jupiterGocharByHouseAs[tJupH]}${rtIngressHtml('Jupiter', jupiterGocharByHouseAs)}
                </div>
            </div>

            <div class="sub-heading">২. কৰ্মফলদাতা শনি দেৱতাৰ বাৰ্ষিক গোচৰ আৰু সাঢ়ে সাতী বিচাৰ</div>
            <div class="info-card">
                <div class="card-title" style="color:#8b0000; font-size:15.5px;">🪐 ${shaniStatusTitle}</div>
                <div class="card-content">
                    • ${shaniStatusDesc}${rtIngressHtml('Saturn', saturnGocharByHouseAs)}
                </div>
            </div>

            <div class="sub-heading">৩. ৰাহু আৰু কেতুৰ বাৰ্ষিক অক্ষ বিচাৰ (${toAsDigits(tRahH)} নং আৰু ${toAsDigits(tKetH)} নং ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>গোচৰ অৱস্থান:</strong> চলিত বৰ্ষত ৰাহু গ্ৰহ আপোনাৰ চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা <strong>${toAsDigits(tRahH)} নং ভাবত (${rashiAsMap[transits.Rahu.rashi]})</strong> আৰু কেতু গ্ৰহ <strong>${toAsDigits(tKetH)} নং ভাবত (${rashiAsMap[transits.Ketu.rashi]})</strong> অৱস্থিত।<br><br>
                    • <strong>আপোনাৰ বাবে বাৰ্ষিক ফল:</strong> ${rahuKetuAxisByHouseAs[tRahH] || rahuKetuAxisByHouseAs[1]}${rtIngressHtml('Rahu', rahuKetuAxisByHouseAs)}
                </div>
            </div>
        </div>`;

        const yPage5YearlyCareer = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক কৰ্মজীৱন, চাকৰি, পদোন্নতি আৰু ব্যৱসায় বিচাৰ ❁</h2>

            <div class="sub-heading">১. চাকৰি, পদোন্নতি আৰু বৃত্তিগত উত্থান (${cInfo.asName} দশম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>জন্ম কুণ্ডলী আৰু দশা সংযোগ:</strong> আপোনাৰ জন্ম কুণ্ডলীৰ ১০ম কৰ্ম ভাবত <strong>${cInfo.asName}</strong> ৰাশি উদিত হৈছে আৰু দশম পতি <strong>${planetNames[tenthLordKey]}</strong> কুণ্ডলীৰ <strong>${toAsDigits(tenthLordHouse)} নং ঘৰত</strong> স্থিত। বৰ্তমান চলিত <strong>${currentDashaAs} মহাদশা (${toAsDigits(dashaLordNatalH)} নং ঘৰ) • ${activeAntardashaAs} অন্তৰ্দশা (${toAsDigits(adLordNatalH)} নং ঘৰ)</strong> ৰ ফলত আপোনাৰ কৰ্মজীৱন এই বছৰ ${lordPlacedInHouseMeaningsAs[tenthLordHouse]}।<br><br>
                    • <strong>বছৰটোৰ প্ৰথমাৰ্ধ বনাম দ্বিতীয়াৰ্ধ:</strong> বছৰটোৰ প্ৰথম ভাগত ${antardashaMonthlyFlavorAs[activeAntardashaLordKey] || "কৰ্মক্ষেত্ৰত নতুন দায়িত্ব আহিব"}, আনহাতে বিশেষকৈ <strong>${bestMonthsStr}</strong> মাহকেইটাত গ্ৰহবোৰৰ সামগ্ৰিক শুভ গোচৰৰ ফলত চাকৰিত পদোন্নতি, দৰমহা বৃদ্ধি বা পচন্দৰ স্থানলৈ বদলিৰ সুযোগ বেছি থাকিব।
                </div>
            </div>

            <div class="sub-heading">২. নিজা ব্যৱসায়, বাণিজ্য আৰু নতুন উদ্যোগ (${seventhRashiAs} সপ্তম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>ব্যৱসায়িক যোগ:</strong> আপোনাৰ কুণ্ডলীত বুধ গ্ৰহ <strong>${toAsDigits(mercuryHouse)} নং ঘৰত (${pMerc.rName} ৰাশিত)</strong>, সূৰ্য <strong>${toAsDigits(sunHouse)} নং ঘৰত</strong> আৰু ৭ম পতি <strong>${planetNames[seventhLordKey]}</strong> <strong>${toAsDigits(seventhLordHouse)} নং ঘৰত</strong> অৱস্থিত। ইয়াৰ ফলত ${[1, 2, 3, 7, 10, 11].includes(mercuryHouse) ? "এই বছৰ স্বতন্ত্ৰ ব্যৱসায়, নতুন শাখা খোলা, চৰকাৰী নিবিদা/ঠিকা বা বাণিজ্যিক চুক্তিৰ জৰিয়তে বিশেষ উন্নতিৰ যোগ আছে" : "সুপৰিকল্পিত কৌশল আৰু অভিজ্ঞ ব্যক্তিৰ পৰামৰ্শ লৈ আগবাঢ়িলে ব্যৱসায়ত স্থায়ী লাভ অৰ্জন কৰিব পাৰিব"}।<br><br>
                    • <strong>সৰ্বাধিক অনুকূল ক্ষেত্ৰ:</strong> ${cInfo.fields}<br><br>
                    • <strong>বাৰ্ষিক সাৱধানতা:</strong> বিশেষকৈ <strong>${cautionMonthsStr}</strong> মাহত নতুন অংশীদাৰী চুক্তি বা অপৰিচিত ক্ষেত্ৰত ডাঙৰ বিনিয়োগ কৰোঁতে লিখিত নথি-পত্ৰ ভালদৰে পৰীক্ষা কৰি ল'ব।
                </div>
            </div>
        </div>`;

        const yPage6YearlyWealthProperty = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক ধনযোগ, সঞ্চয়, ভূমি-গৃহ আৰু বাহন যোগ ❁</h2>

            <div class="sub-heading">১. বাৰ্ষিক আয়-ব্যয় আৰু ধন সঞ্চয় (${rashiAsMap[secondRashi]} ২য় ভাব • ${rashiAsMap[eleventhRashi]} ১১তম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>ধন আৰু লাভ পতিৰ স্থিতি:</strong> আপোনাৰ কুণ্ডলীৰ ২য় ধন পতি <strong>${planetNames[secondLordKey]}</strong> <strong>${toAsDigits(secondLordHouse)} নং ঘৰত</strong> আৰু ১১তম লাভ পতি <strong>${planetNames[eleventhLordKey]}</strong> <strong>${toAsDigits(eleventhLordHouse)} নং ঘৰত</strong> অৱস্থিত। এই সংযোগৰ বাবে আপোনাৰ বাৰ্ষিক ধন সঞ্চয় ${lordPlacedInHouseMeaningsAs[secondLordHouse]} আৰু আয়ৰ উৎসসমূহ ${lordPlacedInHouseMeaningsAs[eleventhLordHouse]}।<br><br>
                    • <strong>বাৰ্ষিক বিত্তীয় বিশেষত্ব:</strong> চলিত বৰ্ষত বৃহস্পতি চন্দ্ৰৰ পৰা ${toAsDigits(tJupH)} নং ভাবত আৰু শনি ${toAsDigits(tSatH)} নং ভাবত থকাত বিশেষকৈ <strong>${bestMonthsStr}</strong> মাহসমূহত আৰ্থিক প্রবাহ সৰ্বাধিক সবল থাকিব আৰু সঞ্চয় বৃদ্ধি পাব।
                </div>
            </div>

            <div class="sub-heading">২. এই বছৰ ভূমি, গৃহ নিৰ্মাণ আৰু বাহন ক্ৰয়ৰ যোগ (${rashiAsMap[fourthRashi]} ৪ৰ্থ ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>গৃহ আৰু মাটি-বাৰী:</strong> আপোনাৰ কুণ্ডলীৰ ৪ৰ্থ সুখ স্থানত <strong>${rashiAsMap[fourthRashi]}</strong> ৰাশি, চতুৰ্থ পতি <strong>${planetNames[fourthLordKey]}</strong> <strong>${toAsDigits(fourthLordHouse)} নং ঘৰত</strong>, ভূমি কাৰক মংগল <strong>${toAsDigits(marsHouse)} নং ঘৰত</strong> আৰু বাহন কাৰক শুক্ৰ <strong>${toAsDigits(venusHouse)} নং ঘৰত</strong> অৱস্থিত। ইয়াৰ ফলত এই বছৰ আপোনাৰ ভূমি-গৃহ আৰু সম্পত্তিৰ যোগ ${lordPlacedInHouseMeaningsAs[fourthLordHouse]}।<br><br>
                    • <strong>গৃহ নিৰ্মাণ বা বাহন ক্ৰয়ৰ বাৰ্ষিক শুভ মাহ:</strong> আপোনাৰ জন্ম ৰাশি <strong>${moonRashiName}</strong> অনুসৰি ${propMonthsStr ? `এই বছৰ মাটি ক্ৰয়, ঘৰ নিৰ্মাণ আৰম্ভ বা বাহন ক্ৰয়ৰ বাবে (শুক্ৰ, মংগল আৰু বৃহস্পতিৰ গোচৰ অনুকূল হোৱা) <strong>${propMonthsStr}</strong> মাহকেইটা তুলনামূলকভাৱে ভাল` : 'এই বছৰ ভূমি-গৃহ বা বাহন ক্ৰয়ৰ বাবে গ্ৰহৰ বিশেষ অনুকূল মাহ পোৱা নগ\'ল; ডাঙৰ ক্ৰয়ৰ আগতে ভালদৰে পৰীক্ষা কৰি ল\'ব'}।
                </div>
            </div>
        </div>`;

        const yPage7YearlyLoveFamily = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক প্ৰেম, বিবাহ যোগ, দাম্পত্য আৰু পাৰিবাৰিক জীৱন ❁</h2>

            <div class="sub-heading">১. প্ৰেমৰ সম্পৰ্ক আৰু বিবাহৰ বাৰ্ষিক সম্ভাৱনা (${rashiAsMap[fifthHouseRashi]} ৫ম ভাব • ${seventhRashiAs} ৭ম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>প্ৰেম জীৱন:</strong> আপোনাৰ কুণ্ডলীৰ ৫ম ভাবত <strong>${rashiAsMap[fifthHouseRashi]}</strong> ৰাশি (অধিপতি ${planetNames[fifthLordKey]} ${toAsDigits(fifthLordHouse)} নং ঘৰত) আৰু শুক্ৰ <strong>${toAsDigits(venusHouse)} নং ঘৰত (${pVen.rName} ৰাশিত)</strong> স্থিত। ইয়াৰ ফলত এই বছৰ আপোনাৰ প্ৰেম আৰু আৱেগিক জীৱনত ${rashiDetails[fifthHouseRashi]?.trait || "গভীৰ আন্তৰিকতা"} প্রকাশ পাব।<br><br>
                    • <strong>অবিবাহিতৰ বিবাহ যোগ:</strong> ৭ম ভাবত <strong>${seventhRashiAs}</strong> ৰাশি (অধিপতি ${planetNames[seventhLordKey]} ${toAsDigits(seventhLordHouse)} নং ঘৰত) ${jupGoodMonthsStr ? `এই বছৰৰ <strong>${jupGoodMonthsStr}</strong> মাহত গোচৰৰ বৃহস্পতি চন্দ্ৰৰ পৰা শুভ ভাবত থাকে, সেয়ে সেই সময়ত বিবাহৰ কথা-বতৰা আগবঢ়াৰ সুযোগ বেছি` : `এই বছৰ বৃহস্পতিৰ গোচৰ বিবাহৰ বাবে বিশেষ অনুকূল নহয়`}${marriageDashaNote}।
                </div>
            </div>

            <div class="sub-heading">২. দাম্পত্য সুখ, সন্তান আৰু পাৰিবাৰিক সমৃদ্ধি</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>দাম্পত্য সমন্বয়:</strong> ৭ম পতি ${planetNames[seventhLordKey]} ${toAsDigits(seventhLordHouse)} নং ঘৰত থকাৰ বাবে বিবাহিত জীৱনত জীৱনসংগীৰ সৈতে পাৰস্পৰিক বুজাবুজি সুদৃঢ় হ'ব আৰু সংগীৰ ভাগ্যই আপোনাৰ কৰ্মক্ষেত্ৰতো সহায় কৰিব।<br><br>
                    • <strong>সন্তান আৰু কুটুম্ব:</strong> ৫ম পতি ${planetNames[fifthLordKey]} আৰু ২য় পতি ${planetNames[secondLordKey]} ৰ সংযোগে সন্তানৰ শিক্ষা, প্ৰতিভা বিকাশ আৰু কুটুম্বত মাংগলিক আনন্দ কঢ়িয়াই আনিব।
                </div>
            </div>
        </div>`;

        const yPage8YearlyHealthEduTravel = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক স্বাস্থ্য, শিক্ষা, পৰীক্ষা আৰু ভ্ৰমণ বিচাৰ ❁</h2>

            <div class="sub-heading">১. বাৰ্ষিক স্বাস্থ্য আৰু শাৰীৰিক ভাৰসাম্য (${ascRashiName} লগ্ন • ${rashiAsMap[sixthRashi]} ৬ষ্ঠ ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • <strong>দেহ আৰু জীৱনীশক্তি:</strong> আপোনাৰ <strong>${ascRashiName} লগ্ন</strong> (লগ্নপতি ${planetNames[getHouseLordKey(1)]} ${toAsDigits(getHouseLordPlacedInHouse(1))} নং ঘৰত) আৰু ৬ষ্ঠ পতি <strong>${planetNames[sixthLordKey]}</strong> <strong>${toAsDigits(sixthLordHouse)} নং ঘৰত</strong> অৱস্থিত। ${[6, 8, 12].includes(getHouseLordPlacedInHouse(1)) ? 'লগ্নপতি দুষ্ঠান (৬/৮/১২) ঘৰত থকাৰ বাবে শৰীৰৰ শক্তি ওঠৰ-নমা কৰিব পাৰে; নিয়মীয়া টোপনি, বিশ্ৰাম আৰু চেক-আপলৈ বিশেষ গুৰুত্ব দিয়ক।' : 'লগ্নপতি শুভ ঘৰত থকাৰ বাবে এই বছৰ সামগ্ৰিক ৰোগ প্ৰতিৰোধ ক্ষমতা ভাল থাকিব।'}<br><br>
                    • <strong>বিশেষ স্বাস্থ্য যত্ন:</strong> চন্দ্ৰ ৰাশি ${moonRashiName} ৰ পৰা শনি ${toAsDigits(tSatH)} নং ভাবত আৰু ৰাহু ${toAsDigits(tRahH)} নং ভাবত ভ্ৰমণ কৰাত বিশেষকৈ <strong>${cautionMonthsStr}</strong> মাহত হজম শক্তি, গেছ/অম্লতা বা স্নায়ৱিক ভাগৰৰ প্ৰতি সচেতন থাকিব। দৈনিক সূৰ্য নমস্কাৰ, প্ৰাণায়াম আৰু বিশুদ্ধ আহাৰ গ্ৰহণে আপোনাক গোটেই বছৰটো নিৰোগী কৰি ৰাখিব।
                </div>
            </div>

            <div class="sub-heading">২. শিক্ষা, উচ্চ অধ্যয়ন আৰু প্ৰতিযোগিতামূলক পৰীক্ষা (${rashiAsMap[fifthHouseRashi]} ৫ম • ${rashiAsMap[ninthRashi]} ৯ম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • কুণ্ডলীৰ ৫ম পতি <strong>${planetNames[fifthLordKey]}</strong> (${toAsDigits(fifthLordHouse)} নং ঘৰত), ৯ম ভাগ্য পতি <strong>${planetNames[ninthLordKey]}</strong> (${toAsDigits(ninthLordHouse)} নং ঘৰত) আৰু বুধ (${toAsDigits(mercuryHouse)} নং ঘৰত) ৰ স্থিতিয়ে সূচায় যে ${[6, 8, 12].includes(fifthLordHouse) ? 'বিদ্যাৰ্থীসকলৰ বাবে এই বছৰ অধ্যয়নত অতিৰিক্ত পৰিশ্ৰম আৰু মনোযোগ-সংযমৰ প্ৰয়োজন হ\'ব (পঞ্চম পতি দুষ্ঠান ঘৰত); দূৰ স্থান বা বিদেশত পঢ়াৰ সুযোগো আহিব পাৰে। নিয়মীয়া পঢ়া-পৰিকল্পনা কৰিলে সফলতা সম্ভৱ।' : 'বিদ্যাৰ্থীসকলৰ বাবে এই বছৰটো উচ্চ শিক্ষা, বৃত্তিমূলক পাঠ্যক্ৰম আৰু প্ৰতিযোগিতামূলক পৰীক্ষাত সফলতা লাভৰ এক অনুকূল সময়।'}
                </div>
            </div>

            <div class="sub-heading">৩. বাৰ্ষিক ভ্ৰমণ আৰু তীৰ্থযাত্ৰা যোগ (${rashiAsMap[thirdRashi]} ৩য় • ${rashiAsMap[twelfthRashi]} ১২তম ভাব)</div>
            <div class="info-card">
                <div class="card-content">
                    • ৩য় ভ্ৰমণ ভাবত <strong>${rashiAsMap[thirdRashi]}</strong> (অধিপতি ${planetNames[thirdLordKey]} ${toAsDigits(thirdLordHouse)} নং ঘৰত) আৰু ৯ম পুণ্য স্থানত <strong>${rashiAsMap[ninthRashi]}</strong> ৰাশিৰ সংযোগে এই বছৰ কৰ্মসূত্ৰে লাভজনক ভ্ৰমণৰ লগতে পৰিয়ালৰ সৈতে পবিত্ৰ তীৰ্থস্থান দৰ্শনৰ সম্ভাৱনা আছে।
                </div>
            </div>
        </div>`;

        const yPage9Months1to4 = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক ১২ মাহৰ বিস্তৃত মাহেকীয়া ফলাফল (১ম – ৪ৰ্থ মাহ) ❁</h2>
            <div class="text-section" style="margin-bottom: 8px;">
                আপোনাৰ জন্ম ৰাশি <strong>${moonRashiName} (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু জন্ম লগ্ন <strong>${ascRashiName}</strong> ৰ সাপেক্ষে আগন্তুক ১২টা মাহত গ্ৰহৰ ক্ৰমান্বয় ৰাশি পৰিৱৰ্তন অনুসৰি প্রতিটো মাহৰ কৰ্ম, অৰ্থ, সম্পৰ্ক, স্বাস্থ্য আৰু শুভ তাৰিখৰ বিস্তৃত পূৰ্বাভাস (১ম খণ্ড):
            </div>
            ${buildMonthCardsHtml(0, 3)}
        </div>`;

        const yPage10Months5to8 = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক ১২ মাহৰ বিস্তৃত মাহেকীয়া ফলাফল (৫ম – ৮ম মাহ) ❁</h2>
            ${buildMonthCardsHtml(4, 7)}
        </div>`;

        const yPage11Months9to12 = `
        <div class="page page-break">
            <h2 class="section-title">❁ বাৰ্ষিক ১২ মাহৰ বিস্তৃত মাহেকীয়া ফলাফল (৯ম – ১২তম মাহ) ❁</h2>
            ${buildMonthCardsHtml(8, 11)}
            <table class="vedic-table" style="margin-top: 8px;">
                <thead>
                    <tr><th colspan="2">🌟 বছৰটোৰ সামগ্ৰিক শুভ সংকেত আৰু পঞ্জিকা (${moonRashiName} ৰাশি • ${ascRashiName} লগ্ন) 🌟</th></tr>
                </thead>
                <tbody>
                    <tr><td><strong>বছৰটোৰ সৰ্বশ্ৰেষ্ঠ শুভ মাহসমূহ</strong></td><td><strong style="color:#047857;">${bestMonthsStr}</strong> (সূৰ্য, মংগল, বুধ, শুক্ৰ, বৃহস্পতি আৰু শনিৰ প্ৰকৃত গোচৰ চন্দ্ৰ ৰাশিৰ পৰা গণনা কৰি উলিওৱা)</td></tr>
                    <tr><td><strong>সতৰ্ক থাকিবলগীয়া মাহসমূহ</strong></td><td><strong style="color:#8b0000;">${cautionMonthsStr}</strong> (স্বাস্থ্য, বাহন আৰু ডাঙৰ বিত্তীয় ব্যয়ত সংযম ৰাখিব)</td></tr>
                    <tr><td><strong>বাৰ্ষিক শুভ ৰং, সংখ্যা আৰু দিশ</strong></td><td><strong>ৰং:</strong> ${lMeta.color} &nbsp;|&nbsp; <strong>সংখ্যা:</strong> ${lMeta.num} &nbsp;|&nbsp; <strong>দিশ:</strong> ${lMeta.dir}</td></tr>
                </tbody>
            </table>
        </div>`;

        const adRemedy = planetRemediesLocal[activeAntardashaLordKey] || dRemedy;
        const tenthRemedy = planetRemediesLocal[tenthLordKey] || dRemedy;

        const yPage12RemediesSeal = `
        <div class="page last-page">
            <h2 class="section-title">❁ বাৰ্ষিক বৈদিক মহা-প্ৰতিকাৰ, ৰত্ন বিধি আৰু আধ্যাত্মিক সাধনা ❁</h2>
            <div class="text-section">
                আপোনাৰ <strong>${ascRashiName} লগ্ন</strong>, <strong>${moonRashiName} ৰাশি (${moonNakshatra} নক্ষত্ৰ)</strong> আৰু চলিত <strong>${currentDashaAs}–${activeAntardashaAs}</strong> দশা কালত এই গোটেই বছৰটোত গ্ৰহ-নক্ষত্ৰৰ পূৰ্ণ আশীৰ্বাদ লাভ কৰিবলৈ তলৰ ব্যক্তিগতকৃত বৈদিক নিদানসমূহ পালন কৰক:
            </div>

            <div class="info-card remedy-card">
                <div class="card-title">💎 ১. আপোনাৰ ${ascRashiName} লগ্ন আৰু ${moonRashiName} ৰাশি অনুসৰি বাৰ্ষিক শুভ ৰত্ন বিধি</div>
                <div class="card-content">
                    আপোনাৰ <strong>${ascRashiName}</strong> লগ্নৰ অধিপতি গ্ৰহ (${gemInfo.lord}) ৰ শক্তি বৃদ্ধিৰ বাবে সৰ্বোত্তম জীৱন-ৰত্ন হৈছে <strong>${gemInfo.gem}</strong>।<br>
                    • <strong>সহায়কাৰী বিকল্প ৰত্ন:</strong> ${gemInfo.alt} &nbsp;|&nbsp; <strong>ধাতু:</strong> ${gemInfo.metal} &nbsp;|&nbsp; <strong>আঙুলি:</strong> সোঁহাতৰ ${gemInfo.finger} (${gemInfo.day})।
                </div>
            </div>

            <div class="info-card remedy-card">
                <div class="card-title">🕉️ ২. চলিত মহাদশা (${currentDashaAs}) আৰু অন্তৰ্দশা (${activeAntardashaAs}) ৰ বাৰ্ষিক নিদান</div>
                <div class="card-content">
                    • <strong>মহাদশাপতি ${currentDashaAs} ৰ বীজ মন্ত্ৰ:</strong> <em>"${dRemedy.mantra}"</em> (দৈনিক পুৱা ১০৮ বাৰ বা ২৭ বাৰ জপ কৰিব)।<br>
                    • <strong>অন্তৰ্দশাপতি ${activeAntardashaAs} ৰ বীজ মন্ত্ৰ:</strong> <em>"${adRemedy.mantra}"</em> (সন্ধিয়া ২৭ বাৰ জপ কৰিব)।<br>
                    • <strong>দশা শান্তি দান আৰু উপাসনা:</strong> ${dRemedy.dan} লগতে ${(adRemedy.puja || adRemedy.dan)}
                </div>
            </div>

            <div class="info-card remedy-card">
                <div class="card-title">🌿 ৩. বাৰ্ষিক গোচৰ শান্তি (শনি ${toAsDigits(tSatH)} নং ভাব • গুৰু ${toAsDigits(tJupH)} নং ভাব) আৰু সমৃদ্ধিৰ নিয়ম</div>
                <div class="card-content">
                    <ul>
                        <li><strong>কৰ্মপতি ${planetNames[tenthLordKey]} আৰু গুৰুৰ কৃপা লাভ:</strong> ${(tenthRemedy.puja || tenthRemedy.dan)} লগতে প্রতি বৃহস্পতিবাৰে কপালত হালধি বা চন্দনৰ ফোঁট লগাই পিতৃ-মাতৃ আৰু গুৰুজনৰ আশীৰ্বাদ লওক।</li>
                        <li><strong>শনি আৰু ৰাহু-কেতুৰ বাৰ্ষিক গোচৰ শান্তি:</strong> প্ৰতি শনিবাৰে সন্ধিয়া নামঘৰ/মন্দিৰত বা আঁহত গছৰ তলত মিঠাতেলৰ চাকি জ্বলাওক আৰু মাহত অন্ততঃ এদিন অসহায়জনক অন্ন বা বস্ত্ৰ দান কৰক।</li>
                    </ul>
                </div>
            </div>

            <div class="disclaimer">
                <strong>⚠️ বৈদিক নিৰ্দেশনা:</strong><br>
                এই বাৰ্ষিক ৰাশিফল প্ৰতিবেদনখন লাহিৰী অয়নাংশ, আপোনাৰ জন্ম কুণ্ডলী (${ascRashiName} লগ্ন, ${moonRashiName} ৰাশি), বিংশোত্তৰী দশা আৰু বাৰ্ষিক গ্ৰহ গোচৰৰ আধাৰত প্ৰস্তুত কৰা হৈছে। ইয়াক বছৰটোৰ সুপৰিকল্পিত পথ প্ৰদৰ্শক হিচাপে গ্ৰহণ কৰক।
            </div>

            <div class="footer-seal">
                ॥ ইতি জ্যোতিষ অসম — বাৰ্ষিক ৰাশিফল প্ৰতিবেদন ॥<br>
                <strong>"আপোনাৰ কুণ্ডলী • বাৰ্ষিক মহাচক্ৰ • আপোনাৰ সমৃদ্ধি"</strong>
            </div>
        </div>`;

        return buildFinalDocumentHtml(yPage2Identity + yPage3PlanetsAndDasha + yPage4MajorTransits + yPage5YearlyCareer + yPage6YearlyWealthProperty + yPage7YearlyLoveFamily + yPage8YearlyHealthEduTravel + yPage9Months1to4 + yPage10Months5to8 + yPage11Months9to12 + yPage12RemediesSeal);
    }

    const standardPage2And3 = `
        <!-- PAGE 2: CORE IDENTITY & KUNDALI CHART -->
        <div class="page page-break">
            <h2 class="section-title">❁ মূল জ্যোতিষিক পৰিচয় ❁</h2>
            <div class="shloka">"যথা শিখা ময়ূৰাণাং নাগানাং মণয়ো যথা।<br>তদ্বদ্ বেদাঙ্গশাস্ত্ৰাণাং জ্যোতিষং মূৰ্ধনি স্থিতম্॥"</div>
            <div class="info-card">
                <div class="card-title" style="margin-bottom: 8px;">লগ্ন (Ascendant): <strong>${ascRashiName} (${chart.ascendant.rashi})</strong></div>
                <div class="card-title" style="margin-bottom: 8px;">চন্দ্ৰ ৰাশি (Moon Sign): <strong>${moonRashiName} (${moonRashi} - ${moonNakshatra} নক্ষত্ৰ, পদ ${toAsDigits(chart.planets.Moon.pada || 1)})</strong></div>
                <div class="card-title" style="margin-bottom: 0;">বৰ্তমান দশা-অন্তৰ্দশা: <strong>${currentDashaAs} মহাদশা • ${activeAntardashaAs} অন্তৰ্দশা</strong></div>
            </div>
            ${placeNoteHtml}
            <h2 class="section-title" style="margin-top:25px;">❁ জন্ম কুণ্ডলী (Vedic Birth Chart) ❁</h2>
            ${svgHtml}
        </div>

        <!-- PAGE 3: PLANETARY POSITIONS & VIMSHOTTARI DASHA -->
        <div class="page page-break">
            <h2 class="section-title">❁ গ্ৰহৰ স্পষ্ট অৱস্থান আৰু বিংশোত্তৰী মহা দশা ❁</h2>
            <h3 class="sub-heading" style="margin-top: 10px;">গ্ৰহৰ স্পষ্ট অৱস্থান (Planetary Positions)</h3>
            ${planetsHtml}
            <h3 class="sub-heading" style="margin-top: 20px;">বিংশোত্তৰী মহা দশা চক্ৰ (Vimshottari Dasha Timeline)</h3>
            ${dashaHtml}
        </div>
    `;

    let assembledPages = "";
    if (service === 'career') {
        assembledPages = standardPage2And3 + page3Navagraha1 + page4Navagraha2 + page5Navagraha3 + page9LifetimeRoadmapPart1 + page9LifetimeRoadmapPart2 + page10Career + page11WealthProperty + page18FiveYearForecast + page19Remedies + page20SpiritualSeal;
    } else if (service === 'love') {
        assembledPages = standardPage2And3 + page3Navagraha1 + page4Navagraha2 + page5Navagraha3 + page12Love + page13Spouse + page14MarriageTiming + page18FiveYearForecast + page19Remedies + page20SpiritualSeal;
    } else if (service === 'palmistry') {
        assembledPages = standardPage2And3 + page3Navagraha1 + page4Navagraha2 + page5Navagraha3 + page6Houses1 + page7Houses2 + page8Houses3 + page9LifetimeRoadmapPart1 + page9LifetimeRoadmapPart2 + page10Career + page11WealthProperty + page12Love + page13Spouse + page14MarriageTiming + page15Health + page16PalmistryLines + page17PalmistryMounts + page18FiveYearForecast + page19Remedies + page20SpiritualSeal;
    } else {
        // Complete Grand Vedic Birth Chart Report
        assembledPages = standardPage2And3 + page3Navagraha1 + page4Navagraha2 + page5Navagraha3 + page6Houses1 + page7Houses2 + page8Houses3 + page9LifetimeRoadmapPart1 + page9LifetimeRoadmapPart2 + page10Career + page11WealthProperty + page12Love + page13Spouse + page14MarriageTiming + page15Health + page18FiveYearForecast + page19Remedies + page20SpiritualSeal;
    }

    return buildFinalDocumentHtml(assembledPages);
}

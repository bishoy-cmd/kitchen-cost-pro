/* المرحلة 6 | تكاليف التشغيل المركزية + نسب الفاقد + سجل الهدر والفاقد + إرشادات سلامة الغذاء */
const CERR = [
  ['A note is required for this reason', 'اكتب ملاحظة (السبب «أخرى» محتاج توضيح)', 'A note is required for this reason'],
  ['Invalid reason', 'السبب غير صحيح', 'Invalid reason'], ['Invalid date', 'التاريخ غير صحيح (اليوم أو آخر 31 يوم)', 'Invalid date (today or last 31 days)'],
  ['already cancelled', 'التسجيل ده اتلغى قبل كده', 'Already cancelled'], ['Choose an ingredient', 'اختار الخامة والوحدة', 'Choose an ingredient and unit'],
  ['Choose a meal', 'اختار الوجبة', 'Choose a meal'], ['Expected monthly servings', 'اكتب عدد الوجبات المتوقع شهريًا (أكبر من صفر)', 'Enter expected monthly servings'],
  ['Expected monthly food cost', 'اكتب تكلفة الخامات المتوقعة شهريًا (أكبر من صفر)', 'Enter expected monthly food cost'],
  ['Invalid weights', 'اكتب وزن قبل وبعد (أكبر من صفر)', 'Enter weights before and after'], ['Invalid method', 'طريقة التوزيع غير صحيحة', 'Invalid method'],
  ['Invalid value', 'قيمة غير صحيحة', 'Invalid value'], ['Item not found', 'مش لاقي الخامة', 'Item not found'], ['Record not found', 'مش لاقي التسجيل', 'Record not found'],
  ['must be corrected from its source document', 'الحركة دي بتتصحح من سجل الهدر مش من المخزون', 'Correct this from the waste log'],
  ['Quantity must be greater than zero', 'الكمية لازم تكون أكبر من صفر', 'Quantity must be greater than zero']];
function cErr(msg){
  msg = String(msg || '');
  const f = CERR.find(([k]) => msg.includes(k));
  return f ? (lang === 'ar' ? f[1] : f[2]) : oErr(msg);
}
async function crpc(name, args, ok){
  const {data, error} = await sb.rpc(name, args);
  if (error) { toast(cErr(error.message), true); return {error}; }
  toast(ok || t('saved')); return {data};
}
async function loadOvh(){
  if (!has('costs.view')) { OVH = null; return; }
  const {data, error} = await sb.rpc('overhead_rate');
  OVH = error ? null : data;
}

/* =================== إرشادات سلامة الغذاء (Cook & Chill + HACCP + النظافة + الحرارة + FIFO) =================== */
const FS_DEF = {cook_c: 75, hot_hold_c: 63, chill_c: 3, chill_min: 90, store_c: 3, fridge_c: 5, freezer_c: -18, reheat_c: 75, shelf_days: 3, transport_c: 5};
let FSAFE = null;
async function loadSafety(force){
  if (FSAFE && !force) return FSAFE;
  const {data} = await sb.from('app_settings').select('value').eq('key', 'food_safety').maybeSingle();
  FSAFE = {...FS_DEF, ...((data && data.value) || {})};
  return FSAFE;
}
const fsFill = (s, S) => s.replace(/\{(\w+)\}/g, (_, k) => S[k]);
function safetySections(S){
  const T = [
    ['🍳', 'الطهي والتبريد السريع (Cook & Chill)', 'Cook & Chill', [
      ['اطبخ لحد ما درجة الحرارة في قلب الأكلة توصل {cook_c}°م على الأقل، وقيسها بترمومتر مسبار (مش بالعين).', 'Cook until the core reaches at least {cook_c}°C. Check with a probe thermometer.'],
      ['برّد بسرعة بعد الطهي (Blast chiller أو حمام ثلج وأوعية ضحلة) لحد {chill_c}°م في القلب خلال {chill_min} دقيقة. ماتسيبش الأكل يبرد على الرف.', 'Chill fast (blast chiller or ice bath, shallow containers) to {chill_c}°C core within {chill_min} minutes. Never cool on the shelf.'],
      ['عبّي وهو بارد في أوعية نضيفة مقفولة، واكتب على كل وعاء: اسم الوجبة، تاريخ ووقت الإنتاج، وآخر ميعاد استخدام (بحد أقصى {shelf_days} أيام شاملة يوم الإنتاج).', 'Pack cold in clean sealed containers. Label: meal, production date/time and use-by (max {shelf_days} days including production day).'],
      ['خزّن على {store_c}°م أو أقل، والمطبوخ دايمًا فوق الخامات النية ومفصول عنها.', 'Store at {store_c}°C or below; cooked above raw, always separated.'],
      ['النقل للفروع: ماتعدّيش {transport_c}°م أثناء النقل (صندوق/عربية مبرّدة)، وسجّل الحرارة وقت التحميل ووقت الاستلام.', 'Transport to branches at {transport_c}°C or below. Record temperature at loading and receiving.'],
      ['إعادة التسخين: مرة واحدة بس، لحد {reheat_c}°م في القلب، وقدّم فورًا أو احفظه ساخن على {hot_hold_c}°م أو أكتر. ماترجّعش أكل اتسخّن للتلاجة تاني.', 'Reheat once only to {reheat_c}°C core, serve immediately or hold hot at {hot_hold_c}°C+. Never re-chill reheated food.']]],
    ['⚠️', 'نقاط التحكم الحرجة (HACCP)', 'HACCP critical control points', [
      ['نقاط الرقابة: الاستلام ← التخزين ← الطهي ← التبريد ← التسخين ← النقل ← التقديم.', 'Control points: receiving → storage → cooking → chilling → reheating → transport → serving.'],
      ['لكل نقطة: حد حرج + طريقة قياس + تكرار + إجراء تصحيحي. مثال: لو القلب ماوصلش {cook_c}°م كمّل طهي، ولو التبريد اتأخر عن {chill_min} دقيقة اعزل الدفعة وبلّغ المسؤول.', 'Each point needs a critical limit, how to measure, how often and a corrective action. E.g. core below {cook_c}°C: keep cooking; chilling later than {chill_min} min: isolate the batch and report.'],
      ['سجّل كل قراءة (التاريخ، الوقت، الدرجة، اسم المسؤول) واحتفظ بالسجلات.', 'Record every reading (date, time, temperature, who) and keep the records.'],
      ['أي أكل خرج عن الحدود الحرجة ماتقدّموش، وسجّله في «الفاقد والهدر» بسبب «خروج عن درجات الحرارة».', 'Food outside critical limits is not served. Log it in Waste & loss as "temperature breach".']]],
    ['🧼', 'النظافة الشخصية وتنظيف وتعقيم المطبخ والمعدات', 'Hygiene, cleaning & sanitising', [
      ['اغسل إيديك 20 ثانية بالصابون قبل الشغل وبعد الحمام ولمس اللحوم النية والزبالة والموبايل.', 'Wash hands 20 seconds with soap before work and after toilet, raw meat, waste and phones.'],
      ['ماتشتغلش لو عندك إسهال أو قيء أو التهاب حلق أو جرح مكشوف، وبلّغ المسؤول.', 'Do not work with diarrhoea, vomiting, sore throat or open wounds. Tell your manager.'],
      ['زي نضيف وغطا شعر وجوانتي نضيفة بتتغيّر بين المهام.', 'Clean uniform, hair cover, gloves changed between tasks.'],
      ['ألواح وسكاكين النيّ منفصلة عن المطبوخ (ألوان مختلفة) لمنع التلوث التبادلي.', 'Separate raw and cooked boards and knives (colour-coded) to prevent cross-contamination.'],
      ['نظّف ثم عقّم الأسطح والمعدات بعد كل استخدام وفي آخر اليوم بمطهّر معتمد حسب تعليمات المنتج، وسجّل جدول التنظيف.', 'Clean then sanitise surfaces and equipment after use and at day end with an approved sanitiser as directed. Keep a cleaning log.']]],
    ['🌡️', 'معايير الجودة والرقابة على درجات الحرارة', 'Quality & temperature control', [
      ['تلاجة الخامات {fridge_c}°م أو أقل، والفريزر {freezer_c}°م أو أقل، وسجّل القراءة مرتين يوميًا على الأقل.', 'Fridge {fridge_c}°C or below, freezer {freezer_c}°C or below. Log readings at least twice a day.'],
      ['اضبط الترمومترات دوريًا ونضّف المسبار بين كل قياس.', 'Calibrate thermometers regularly and clean the probe between uses.'],
      ['منطقة الخطر من {fridge_c}°م لـ {hot_hold_c}°م: قلّل وقت الأكل فيها لأقصى حد (ساعتين إجمالًا).', 'Danger zone {fridge_c}–{hot_hold_c}°C: keep time in it to a minimum (2 hours total).'],
      ['افحص كل استلام: الشكل والريحة والتغليف وتاريخ الصلاحية والحرارة (مبرّد {fridge_c}°م أو أقل، مجمّد {freezer_c}°م أو أقل) وارفض المخالف.', 'Check every delivery: appearance, smell, packaging, expiry, temperature. Reject non-conforming goods.']]],
    ['📦', 'نظام الأولوية FIFO — الأقدم أولًا', 'FIFO — first in, first out', [
      ['اكتب تاريخ الاستلام والصلاحية على كل عبوة، ورتّب الأقدم قدّام والأحدث ورا.', 'Label every pack with received and expiry dates. Oldest at the front.'],
      ['استخدم الأقرب انتهاءً أولًا. النظام بيخصم من المخزون بنفس الترتيب (FEFO)، فالتزم بنفس الترتيب على الرف.', 'Use the earliest expiry first. The system deducts stock in the same order (FEFO); keep the shelf in the same order.'],
      ['راجع الصلاحيات أسبوعيًا (تنبيهات المخزون). أي صنف منتهي ماتستخدمهوش وسجّله هدر بسبب «منتهي الصلاحية».', 'Check expiry weekly (stock alerts). Never use expired items; log them as waste "expired".'],
      ['ماتفتحش عبوة جديدة والقديمة من نفس الصنف مفتوحة.', 'Do not open a new pack while an older one of the same item is open.']]]
  ];
  return T.map(([i, a, e, its]) => ({i, title: L(a, e), items: its.map(([x, y]) => fsFill(L(x, y), S))}));
}
function safetyPanel(S, rec){
  const sec = safetySections(S);
  const chk = [L('الخامات اتفحصت واتخزّنت صح (FIFO)', 'Ingredients checked and stored (FIFO)'), L('الإيدين والزي والأدوات نضيفة ومعقّمة', 'Hands, uniform and tools clean/sanitised'),
    L(`الطهي لحد ${S.cook_c}°م في القلب (مقاس بترمومتر)`, `Cooked to ${S.cook_c}°C core (measured)`), L(`التبريد لحد ${S.chill_c}°م خلال ${S.chill_min} دقيقة`, `Chilled to ${S.chill_c}°C within ${S.chill_min} min`),
    L('التعبئة والتسمية (تاريخ الإنتاج وآخر استخدام)', 'Packed and labelled (production and use-by dates)'), L(`النقل/التخزين على ${S.transport_c}°م أو أقل`, `Transport/storage at ${S.transport_c}°C or below`)];
  return `<details class="card fsafe" style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">✅ ${L('إرشادات سلامة الغذاء', 'Food safety reminders')}${rec ? ' — ' + esc(nm(rec)) : ''}</summary>
    <p style="color:var(--mu);margin:8px 0">${L('قيم إرشادية عامة. راجع اشتراطات الجهة الرقابية عندك ومسؤول الجودة، وتقدر تعدّل الأرقام من «الفاقد والهدر ← سلامة الغذاء».', 'General guidance values. Confirm with your food authority/quality officer; numbers can be edited under Waste & loss → Food safety.')}</p>
    <div class="card" style="background:var(--bg);margin:0 0 10px"><b>${L('قائمة مراجعة سريعة قبل الإنتاج', 'Quick pre-production checklist')}</b>
      ${chk.map(c => `<label style="display:flex;gap:8px;align-items:center;margin-top:6px"><input type="checkbox"> <span>${esc(c)}</span></label>`).join('')}</div>
    ${sec.map((s, ix) => `<details ${ix === 0 ? 'open' : ''} style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">${s.i} ${esc(s.title)}</summary>
      <ul style="margin:6px 0 0;padding-inline-start:20px;line-height:1.9">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}</details>`;
}
function safetyMini(S, kind){
  const rows = kind === 'transfer'
    ? [L(`النقل مبرّد: ${S.transport_c}°م أو أقل، وسجّل الحرارة وقت التحميل والاستلام.`, `Keep cold in transit: ${S.transport_c}°C or below. Record temperature at loading and receiving.`),
       L('كل وعاء عليه: اسم الوجبة، تاريخ الإنتاج، وآخر ميعاد استخدام. الأقدم يتصرف الأول (FIFO).', 'Every container labelled: meal, production date, use-by. Oldest first (FIFO).'),
       L(`إعادة التسخين في الفرع مرة واحدة لحد ${S.reheat_c}°م في القلب.`, `Reheat once at the branch to ${S.reheat_c}°C core.`)]
    : [L(`الطهي لحد ${S.cook_c}°م في القلب، والتبريد لحد ${S.chill_c}°م خلال ${S.chill_min} دقيقة.`, `Cook to ${S.cook_c}°C core; chill to ${S.chill_c}°C within ${S.chill_min} min.`),
       L(`التخزين على ${S.store_c}°م أو أقل، وصلاحية لحد ${S.shelf_days} أيام شاملة يوم الإنتاج.`, `Store at ${S.store_c}°C or below; ${S.shelf_days} days max including production day.`),
       L('النظافة والتعقيم قبل البدء، والخامات بالأقدم أولًا (FIFO). أي دفعة خارج الحدود تتسجّل هدر.', 'Clean/sanitise first, use oldest stock first (FIFO). Any batch outside limits is logged as waste.')];
  return `<div class="card" style="background:var(--bg);margin:10px 0;font-size:13px"><b>✅ ${L('تذكير سلامة الغذاء', 'Food safety reminder')}</b>
    <ul style="margin:6px 0 0;padding-inline-start:18px;line-height:1.8">${rows.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>`;
}

/* =================== تكاليف التشغيل =================== */
async function pageOverhead(){
  const can = has('overhead.manage');
  const [it, st, rate] = await Promise.all([sb.from('overhead_items').select('*').order('sort_order'),
    sb.from('app_settings').select('value').eq('key', 'overhead').maybeSingle(), sb.rpc('overhead_rate')]);
  if (it.error) return $('#content').innerHTML = `<div class="card">${esc(it.error.message)}</div>`;
  const rows = it.data || [], S = (st.data && st.data.value) || {};
  const total = rows.filter(r => r.is_active).reduce((s, r) => s + Number(r.amount), 0);
  const st0 = {enabled: !!S.enabled, method: S.method || 'per_serving', servings: Number(S.servings_month) || 0, food: Number(S.food_cost_month) || 0};
  OVH = rate.data || OVH;
  const dis = can ? '' : 'disabled';
  $('#content').innerHTML = `<div class="bar"><h1>🏢 ${L('تكاليف التشغيل', 'Operating costs')}</h1>${can ? `<button class="btn" id="ohNew">+ ${L('بند جديد', 'New line')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('اكتب المبلغ الشهري لكل بند (مرتبات، إيجار، كهرباء، ...) في مكان واحد. لما رقم يتغيّر عدّله هنا وتكلفة كل الوجبات بتتحدّث لوحدها.', 'Enter the monthly amount of every cost here, in one place. Change a number and all dish costs update automatically.')}</p>
    <div class="card tw"><table><thead><tr><th></th><th>${L('البند', 'Line')}</th><th>${L('المبلغ الشهري', 'Monthly amount')}</th><th>${L('محسوب؟', 'Counted?')}</th><th>${L('آخر تعديل', 'Last change')}</th>${can ? '<th></th>' : ''}</tr></thead><tbody>
    ${rows.map(r => `<tr style="${r.is_active ? '' : 'opacity:.55'}"><td style="font-size:20px">${esc(r.icon || '•')}</td><td><b>${esc(lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar))}</b>${r.notes ? `<div style="color:var(--mu);font-size:12px">${esc(r.notes)}</div>` : ''}</td>
      <td><input type="number" min="0" step="any" value="${r.amount}" data-a="${r.id}" style="width:130px" ${dis}></td>
      <td><input type="checkbox" data-on="${r.id}" ${r.is_active ? 'checked' : ''} ${dis}></td>
      <td style="color:var(--mu);font-size:12px">${esc(r.updated_by_name || '—')}<br>${df(r.updated_at)}</td>
      ${can ? `<td><button class="btn s g" data-e="${r.id}">✎</button> <button class="btn s g" data-d="${r.id}">✕</button></td>` : ''}</tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}
    <tr><td></td><td><b>${L('الإجمالي الشهري', 'Monthly total')}</b></td><td colspan="4"><b id="ohTot" style="font-size:18px">${money(total)}</b></td></tr></tbody></table></div>

    <div class="card" style="margin-top:12px"><h3 style="margin-top:0">📐 ${L('توزيع التكلفة على الوجبات', 'Spreading the cost over dishes')}</h3>
      <label style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><input type="checkbox" id="ohOn" ${st0.enabled ? 'checked' : ''} ${dis}> <b>${L('طبّق تكاليف التشغيل دي على تكلفة كل وجبة', 'Apply these operating costs to every dish')}</b></label>
      <div class="fl"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:600"><input type="radio" name="ohM" value="per_serving" style="margin-top:4px" ${st0.method === 'per_serving' ? 'checked' : ''} ${dis}> <span>${L('مبلغ ثابت على كل وجبة = الإجمالي ÷ عدد الوجبات المتوقع شهريًا', 'Fixed amount per dish = total ÷ expected monthly dishes')}</span></label>
        <input id="ohS" type="number" min="0" step="any" value="${st0.servings || ''}" placeholder="${L('عدد الوجبات المتوقع في الشهر', 'Expected dishes per month')}" style="max-width:260px;margin-top:6px" ${dis}></div>
      <div class="fl"><label style="display:flex;gap:8px;align-items:flex-start;font-weight:600"><input type="radio" name="ohM" value="pct_food" style="margin-top:4px" ${st0.method === 'pct_food' ? 'checked' : ''} ${dis}> <span>${L('نسبة % من تكلفة خامات الوجبة = الإجمالي ÷ تكلفة الخامات المتوقعة شهريًا', 'Percent of dish ingredient cost = total ÷ expected monthly ingredient cost')}</span></label>
        <input id="ohF" type="number" min="0" step="any" value="${st0.food || ''}" placeholder="${L('تكلفة الخامات المتوقعة في الشهر', 'Expected ingredient cost per month')}" style="max-width:260px;margin-top:6px" ${dis}></div>
      <div class="card" style="background:var(--bg);margin:10px 0"><span style="color:var(--mu)">${L('النتيجة', 'Result')}:</span> <b id="ohRes" style="font-size:18px"></b></div>
      ${can ? `<div class="bar"><button class="btn g" id="ohSug">💡 ${L('اقترح الأرقام من مبيعات آخر 30 يوم', 'Suggest from the last 30 days of sales')}</button><button class="btn" id="ohSave">${t('save')}</button></div>` : ''}
      <p style="color:var(--mu);font-size:13px;margin-bottom:0">${L('لما التوزيع يتفعّل، خانة «تكاليف التشغيل» اللي جوه كل وصفة بتتجاهل ويتحسب بدالها النصيب المركزي ده. التكاليف الفعلية بتتسجّل في «المصروفات» زي ما هي.', 'When enabled, each recipe\'s own operating-cost field is ignored and this central share is used instead. Actual spending is still recorded under Expenses.')}</p></div>`;
  const cur = () => ({method: (document.querySelector('[name=ohM]:checked') || {}).value || 'per_serving', s: Number($('#ohS').value) || 0, f: Number($('#ohF').value) || 0});
  const calc = () => { const c = cur();
    $('#ohRes').textContent = c.method === 'per_serving' ? (c.s > 0 ? money(total / c.s) + ' ' + L('على كل وجبة', 'per dish') : '—') : (c.f > 0 ? nf(total / c.f * 100) + '% ' + L('فوق تكلفة خامات كل وجبة', 'on top of each dish\'s ingredients') : '—'); };
  document.querySelectorAll('#ohS,#ohF,[name=ohM]').forEach(e => { e.oninput = calc; e.onchange = calc; }); calc();
  if (!can) return;
  const save = async r => { const {error} = await crpc('overhead_item_save', r); if (!error) { await loadOvh(); pageOverhead(); } };
  const byId = id => rows.find(r => r.id === id);
  const full = (r, o) => ({p_id: r.id, p_name_ar: r.name_ar, p_name_en: r.name_en, p_icon: r.icon, p_amount: Number(r.amount), p_active: r.is_active, p_notes: r.notes, ...o});
  document.querySelectorAll('[data-a]').forEach(e => e.onchange = () => { const v = Number(e.value); if (!(v >= 0)) return toast(t('amount') + ' ≥ 0', true); save(full(byId(e.dataset.a), {p_amount: v})); });
  document.querySelectorAll('[data-on]').forEach(e => e.onchange = () => save(full(byId(e.dataset.on), {p_active: e.checked})));
  document.querySelectorAll('[data-d]').forEach(e => e.onclick = async () => { if (!confirm(t('confirm_archive'))) return; const {error} = await crpc('overhead_item_delete', {p_id: e.dataset.d}); if (!error) { await loadOvh(); pageOverhead(); } });
  const edit = r => {
    const o = openModal(`<h3>${r ? L('تعديل بند', 'Edit line') : L('بند جديد', 'New line')}</h3>
      <div class="fl"><label>${L('الاسم بالعربي *', 'Name (Arabic) *')}</label><input id="nA" value="${esc(r ? r.name_ar : '')}"></div>
      <div class="fl"><label>${L('الاسم بالإنجليزي', 'Name (English)')}</label><input id="nE" value="${esc(r ? r.name_en || '' : '')}"></div>
      <div class="fl"><label>${L('رمز (إيموجي)', 'Icon (emoji)')}</label><input id="nI" value="${esc(r ? r.icon || '' : '')}" style="max-width:90px"></div>
      <div class="fl"><label>${L('المبلغ الشهري', 'Monthly amount')}</label><input id="nM" type="number" min="0" step="any" value="${r ? r.amount : 0}"></div>
      <div class="fl"><label>${t('notes')}</label><input id="nN" value="${esc(r ? r.notes || '' : '')}"></div>
      <div class="bar"><button class="btn" id="nS">${t('save')}</button><button class="btn g" id="nX">${t('cancel')}</button></div>`);
    o.querySelector('#nX').onclick = () => o.remove();
    o.querySelector('#nS').onclick = async () => {
      const {error} = await crpc('overhead_item_save', {p_id: r ? r.id : null, p_name_ar: o.querySelector('#nA').value, p_name_en: o.querySelector('#nE').value, p_icon: o.querySelector('#nI').value,
        p_amount: Number(o.querySelector('#nM').value) || 0, p_active: r ? r.is_active : true, p_notes: o.querySelector('#nN').value});
      if (!error) { o.remove(); await loadOvh(); pageOverhead(); } };
  };
  $('#ohNew').onclick = () => edit(null);
  document.querySelectorAll('[data-e]').forEach(e => e.onclick = () => edit(byId(e.dataset.e)));
  $('#ohSug').onclick = async () => { const {data, error} = await sb.rpc('overhead_suggest'); if (error) return toast(cErr(error.message), true);
    if (!data.servings) return toast(L('مفيش مبيعات كفاية في آخر 30 يوم للاقتراح', 'Not enough sales in the last 30 days to suggest'), true);
    $('#ohS').value = data.servings; $('#ohF').value = data.food_cost; calc(); toast(L('اتعبّت الأرقام من آخر 30 يوم. راجعها وعدّلها لو الشهر الجاي مختلف.', 'Filled from the last 30 days. Adjust if next month differs.')); };
  $('#ohSave').onclick = async () => { const c = cur();
    const {error} = await crpc('overhead_settings_save', {p_enabled: $('#ohOn').checked, p_method: c.method, p_servings: c.s, p_food: c.f});
    if (!error) { await loadOvh(); pageOverhead(); } };
}

/* =================== الفاقد والهدر =================== */
const WREASON = () => ({expired: ['منتهي الصلاحية', 'Expired'], spoiled: ['تالف / فاسد', 'Spoiled'], damaged: ['وقع / كُسر / تلف أثناء الشغل', 'Dropped / damaged'],
  overproduction: ['إنتاج زائد / متبقي', 'Overproduction / leftover'], temp_breach: ['خروج عن درجات الحرارة', 'Temperature breach'], contamination: ['تلوث / عدم مطابقة', 'Contamination'],
  customer_return: ['مرتجع / شكوى عميل', 'Customer return / complaint'], quality: ['جودة غير مقبولة', 'Unacceptable quality'], other: ['أخرى (اكتب ملاحظة)', 'Other (add a note)']});
const rsn = k => { const r = WREASON()[k]; return r ? L(r[0], r[1]) : k; };
let wBranch = '', wTab = 'log', wYq = '', wYonly = true; const wPer = {k: 'month', from: '', to: ''};
async function pageWaste(){
  const brs = myBrs(); if (!brs.length) return $('#content').innerHTML = `<div class="card">${t('no_branch')}</div>`;
  if (!brs.some(b => b.id === wBranch)) wBranch = brs[0].id;
  const tabs = [['log', '🗑️', L('سجل الهدر', 'Waste log')], ['yield', '🥔', L('نسب الفاقد', 'Yield / trim loss')], ['rep', '📊', L('تقرير', 'Report')], ['safe', '🧊', L('سلامة الغذاء', 'Food safety')]];
  $('#content').innerHTML = `<div class="bar"><h1>🗑️ ${L('الفاقد والهدر', 'Waste & loss')}</h1>
    ${brs.length > 1 ? `<select id="wB" style="max-width:200px">${brs.map(b => `<option value="${b.id}" ${b.id === wBranch ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select>` : ''}</div>
    <div class="tabs">${tabs.map(([k, i, l]) => `<button class="${wTab === k ? 'on' : ''}" data-t="${k}">${i} ${l}</button>`).join('')}</div><div id="wBody"></div>`;
  if ($('#wB')) $('#wB').onchange = e => { wBranch = e.target.value; pageWaste(); };
  document.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { wTab = b.dataset.t; pageWaste(); });
  ({log: wLog, yield: wYield, rep: wReport, safe: wSafe}[wTab])();
}

async function wLog(){
  const d = perDates(wPer); const can = has('waste.record');
  const {data, error} = await sb.rpc('waste_list', {p_branch: wBranch, p_from: d.from, p_to: d.to});
  if (error) return $('#wBody').innerHTML = `<div class="card">${esc(cErr(error.message))}</div>`;
  const rows = data || []; const showCost = rows.some(r => r.cost !== null && r.cost !== undefined);
  const act = rows.filter(r => r.status === 'active'); const tot = act.reduce((s, r) => s + Number(r.cost || 0), 0);
  $('#wBody').innerHTML = `<div class="bar">${periodSel(wPer, 'wp')}${exportBtns('wlx')}${can ? `<button class="btn" id="wNew">+ ${L('تسجيل هدر', 'Record waste')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('سجّل أي خامة أو أكل مطبوخ اتهدر (منتهي، تالف، زيادة إنتاج، خروج عن الحرارة...). الكمية بتتخصم من المخزون وتتسجّل بتكلفتها وبالسبب والمسؤول. نسبة الفاقد العادي في التنظيف والطبخ بتتحسب تلقائي من «نسب الفاقد»، فمش محتاج تسجّلها هنا.', 'Record any ingredient or cooked food that was wasted. Stock is deducted and logged with cost, reason and user. Normal trimming/cooking loss is handled by Yield, so do not log it here.')}</p>
    ${showCost ? `<div class="grid"><div class="card stat"><b style="font-size:20px">${money(tot)}</b><span>${L('إجمالي تكلفة الهدر في الفترة', 'Total waste cost in period')}</span></div><div class="card stat"><b style="font-size:20px">${act.length}</b><span>${L('عدد التسجيلات', 'Records')}</span></div></div>` : ''}
    <div class="card tw"><table><thead><tr><th>${t('date')}</th><th>#</th><th>${L('النوع', 'Type')}</th><th>${L('الصنف', 'Item')}</th><th>${t('qty')}</th><th>${L('السبب', 'Reason')}</th>${showCost ? `<th>${L('التكلفة', 'Cost')}</th>` : ''}<th>${L('المسؤول', 'By')}</th><th></th></tr></thead><tbody>
    ${rows.map(r => `<tr style="${r.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${dOnly(r.date)}</td><td>${esc(r.waste_no)}</td><td>${r.kind === 'raw' ? '🥔 ' + L('خامة', 'Raw') : '🍲 ' + L('مطبوخ', 'Cooked')}</td>
      <td>${esc(((r.emoji || '') + ' ' + (lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar))).trim())}</td>
      <td>${nq(r.qty)} ${r.kind === 'raw' ? esc(lang === 'ar' ? r.unit_ar : r.unit_en) : L('وجبة', 'dish')}</td>
      <td>${esc(rsn(r.reason))}${r.note ? `<div style="color:var(--mu);font-size:12px">${esc(r.note)}</div>` : ''}${r.status === 'void' ? `<div style="font-size:12px">❌ ${esc(r.void_reason || '')}</div>` : ''}</td>
      ${showCost ? `<td>${money(r.cost)}</td>` : ''}<td>${esc(r.user_name || '')}</td>
      <td>${can && r.status === 'active' ? `<button class="btn s g" data-v="${r.id}">✕</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="9">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  bindPer(wPer, 'wp', wLog);
  bindExport('wlx', () => ({name: 'waste', title: L('سجل الهدر', 'Waste log'), head: [t('date'), '#', L('النوع', 'Type'), L('الصنف', 'Item'), t('qty'), L('السبب', 'Reason'), L('ملاحظة', 'Note'), ...(showCost ? [L('التكلفة', 'Cost')] : []), L('المسؤول', 'By'), L('الحالة', 'Status')],
    rows: rows.map(r => [r.date, r.waste_no, r.kind === 'raw' ? L('خامة', 'Raw') : L('مطبوخ', 'Cooked'), lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar), r.qty + ' ' + (r.kind === 'raw' ? (lang === 'ar' ? r.unit_ar : r.unit_en) : L('وجبة', 'dish')),
      rsn(r.reason), r.note || '', ...(showCost ? [r.cost] : []), r.user_name || '', r.status === 'void' ? L('ملغي', 'Void') : L('فعّال', 'Active')])}));
  if (!can) return;
  $('#wNew').onclick = () => wAdd();
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    const o = openModal(`<h3>${L('إلغاء تسجيل الهدر', 'Cancel waste record')}</h3><p style="color:var(--mu)">${L('الكمية هترجع للمخزن. اكتب سبب الإلغاء.', 'The quantity returns to stock. Enter a reason.')}</p>
      <div class="fl"><input id="vR" placeholder="${L('سبب الإلغاء *', 'Reason *')}"></div><div class="bar"><button class="btn" id="vS">${t('save')}</button><button class="btn g" id="vX">${t('cancel')}</button></div>`);
    o.querySelector('#vX').onclick = () => o.remove();
    o.querySelector('#vS').onclick = async () => { const {error} = await crpc('waste_void', {p_id: b.dataset.v, p_reason: o.querySelector('#vR').value.trim()}); if (!error) { o.remove(); wLog(); } };
  });
}

async function wAdd(){
  const [items, rc, S] = await Promise.all([loadItemsLite(), sb.from('recipes').select('id,code,name_ar,name_en,emoji,is_active').order('name_ar'), loadSafety()]);
  const its = items.filter(i => i.is_active), recs = (rc.data || []).filter(r => r.is_active);
  const o = openModal(`<h3>🗑️ ${L('تسجيل هدر / فاقد', 'Record waste / loss')}</h3>
    <div class="tabs" style="margin-bottom:8px"><button class="on" data-k="raw">🥔 ${L('خامة', 'Raw ingredient')}</button><button data-k="cooked">🍲 ${L('أكل مطبوخ / وجبة', 'Cooked food / dish')}</button></div>
    <div id="wRaw"><div class="fl"><label>${L('الخامة', 'Ingredient')}</label><select id="wI">${its.map(i => `<option value="${i.id}">${esc(iNm(i))}</option>`).join('')}</select></div>
      <div class="bar"><div class="fl"><label>${t('qty')}</label><input id="wQ" type="number" min="0" step="any" style="max-width:130px"></div>
      <div class="fl"><label>${t('unit')}</label><select id="wU"></select></div></div></div>
    <div id="wCk" style="display:none"><div class="fl"><label>${L('الوجبة', 'Dish')}</label><select id="wR">${recs.map(r => `<option value="${r.id}">${esc(iNm(r))}</option>`).join('')}</select></div>
      <div class="fl"><label>${L('عدد الوجبات المهدرة', 'Number of dishes wasted')}</label><input id="wN" type="number" min="0" step="any" value="1" style="max-width:130px"></div>
      <p style="color:var(--mu);font-size:13px;margin:0 0 8px">${L('هيتخصم من المخزن خامات الوجبات دي بنفس تكلفتها.', 'Ingredients of these dishes are deducted at cost.')}</p></div>
    <div class="fl"><label>${L('السبب *', 'Reason *')}</label><select id="wS">${Object.keys(WREASON()).map(k => `<option value="${k}">${esc(rsn(k))}</option>`).join('')}</select></div>
    <div class="fl"><label>${t('notes')}</label><input id="wT" placeholder="${L('اختياري (إجباري لو السبب «أخرى»)', 'Optional (required for "Other")')}"></div>
    <div class="fl"><label>${t('date')}</label><input id="wD" type="date" value="${lcl(new Date())}" max="${lcl(new Date())}" style="max-width:170px"></div>
    <div id="wWarn" style="color:var(--bad);font-size:13px;margin-bottom:6px"></div>
    <div class="bar"><button class="btn" id="wSv">${t('save')}</button><button class="btn g" id="wX">${t('cancel')}</button></div>`);
  let kind = 'raw';
  const fillUnits = () => { const it = its.find(i => i.id === o.querySelector('#wI').value); if (!it) return;
    o.querySelector('#wU').innerHTML = unitsFor(it).map(u => `<option value="${u.id}" ${u.id === it.base_unit_id ? 'selected' : ''}>${esc(nm(u))}</option>`).join(''); };
  o.querySelector('#wI').onchange = fillUnits; fillUnits();
  const hint = () => { const k = o.querySelector('#wS').value;
    o.querySelector('#wWarn').textContent = (k === 'temp_breach' || k === 'contamination') ? L(`⚠️ لازم يتبلّغ المسؤول عنها وتتراجع نقاط التحكم الحرجة (الحدود: طهي ${S.cook_c}°م، تبريد ${S.chill_c}°م خلال ${S.chill_min} د).`, `⚠️ Report to the responsible person and review the critical limits (cook ${S.cook_c}°C, chill ${S.chill_c}°C in ${S.chill_min} min).`) : ''; };
  o.querySelector('#wS').onchange = hint;
  o.querySelectorAll('.tabs [data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k;
    o.querySelectorAll('.tabs [data-k]').forEach(x => x.classList.toggle('on', x === b));
    o.querySelector('#wRaw').style.display = kind === 'raw' ? '' : 'none'; o.querySelector('#wCk').style.display = kind === 'cooked' ? '' : 'none'; });
  o.querySelector('#wX').onclick = () => o.remove();
  o.querySelector('#wSv').onclick = async () => {
    const p = {branch_id: wBranch, kind, reason: o.querySelector('#wS').value, note: o.querySelector('#wT').value.trim(), waste_date: o.querySelector('#wD').value};
    if (kind === 'raw') { p.item_id = o.querySelector('#wI').value; p.unit_id = o.querySelector('#wU').value; p.qty = Number(o.querySelector('#wQ').value); }
    else { p.recipe_id = o.querySelector('#wR').value; p.qty = Number(o.querySelector('#wN').value); }
    if (!(p.qty > 0)) return toast(t('qty') + ' > 0', true);
    const {error} = await crpc('waste_add', {p});
    if (!error) { o.remove(); wLog(); }
  };
}

/* ---------- نسب الفاقد (الناتج بعد التنظيف/الطبخ) ---------- */
async function wYield(){
  const can = has('yield.manage') || has('items.manage'), cost = has('costs.view');
  const cols = 'id,code,name_ar,name_en,emoji,base_unit_id,yield_pct,is_active' + (cost ? ',last_price' : '');
  const [it, lg] = await Promise.all([sb.from('items').select(cols).eq('is_active', true).order('name_ar'),
    sb.from('yield_log').select('item_id,old_yield,new_yield,created_at,user_name').order('created_at', {ascending: false}).limit(1000)]);
  if (it.error) return $('#wBody').innerHTML = `<div class="card">${esc(it.error.message)}</div>`;
  const last = {}; (lg.data || []).forEach(r => { if (!last[r.item_id]) last[r.item_id] = r; });
  const U = Object.fromEntries(REF.units.map(u => [u.id, u]));
  const ref = i => { const b = U[i.base_unit_id]; if (!b) return null;
    if (b.kind === 'weight') return {f: Number(b.to_base) ? 1000 / Number(b.to_base) : 1, rq: 1, un: L('كجم', 'kg'), sm: L('جم', 'g'), mult: 1000};
    if (b.kind === 'volume') return {f: Number(b.to_base) ? 1000 / Number(b.to_base) : 1, rq: 1, un: L('لتر', 'L'), sm: L('مل', 'ml'), mult: 1000};
    return {f: 1, rq: 1, un: nm(b), sm: nm(b), mult: 1}; };
  const info = i => { const y = Number(i.yield_pct) || 100, r = ref(i); if (!r) return {y, w: null};
    const wasteFrac = Math.max(0, 1 - y / 100); const price = cost ? Number(i.last_price) || 0 : null;
    return {y, r, wasteFrac, wq: wasteFrac * r.mult, val: price === null ? null : wasteFrac * price * r.f, price}; };
  const list = () => (it.data || []).filter(i => (!wYq || (nm(i) + ' ' + i.code).toLowerCase().includes(wYq.toLowerCase())) && (!wYonly || Number(i.yield_pct) !== 100));
  $('#wBody').innerHTML = `<div class="bar"><input id="yq" placeholder="${t('search')}" value="${esc(wYq)}" style="max-width:220px">
      <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="yo" ${wYonly ? 'checked' : ''}> ${L('اللي ليها فاقد/تغيّر ناتج بس', 'Only items with trim loss / yield change')}</label>${exportBtns('wyx')}</div>
    <p style="color:var(--mu);margin-top:0">${L('نسبة الناتج = الكمية الصالحة للاستخدام ÷ الكمية الخام. مثلًا بطاطس بتطلع 80% معناها كل 1 كجم خام يطلع منه 800 جم صالح و200 جم قشر. غيّر الرقم أو اعمل «وزن» (وزن قبل وبعد) وهتتحدّث تكلفة كل الوجبات والخصم من المخزون على طول، والتعديلات كلها بتتسجّل.', 'Yield = usable ÷ raw. E.g. potatoes at 80% means 1 kg raw gives 800 g usable and 200 g peel. Change the number, or use "Weigh" (before/after). Dish costs and stock deductions update immediately, and every change is logged.')}</p>
    <div class="card tw"><table><thead><tr><th>${L('الخامة', 'Ingredient')}</th>${cost ? `<th>${L('السعر', 'Price')}</th>` : ''}<th>${L('نسبة الناتج %', 'Yield %')}</th><th>${L('نسبة الفاقد', 'Loss')}</th><th>${L('في كل 1 وحدة خام', 'Per 1 raw unit')}</th><th>${L('آخر تغيير', 'Last change')}</th>${can ? '<th></th>' : ''}</tr></thead><tbody id="yb"></tbody></table></div>`;
  const draw = () => {
    const rows = list();
    $('#yb').innerHTML = rows.map(i => { const x = info(i), lc = last[i.id];
      const pu = U[i.base_unit_id];
      return `<tr><td>${esc(iNm(i))}</td>${cost ? `<td>${money(i.last_price)} / ${esc(nm(pu))}</td>` : ''}
        <td>${can ? `<input type="number" min="1" max="500" step="any" value="${x.y}" data-y="${i.id}" style="width:90px">` : nf(x.y) + '%'}</td>
        <td>${x.y > 100 ? `<span style="color:var(--mu)">+${nf(x.y - 100)}% ${L('زيادة', 'gain')}</span>` : nf(100 - x.y) + '%'}</td>
        <td>${!x.r ? '—' : x.y > 100 ? '—' : `${nq(x.wq)} ${esc(x.r.sm)}${x.val !== null && x.val !== undefined ? ` ≈ <b>${money(x.val)}</b>` : ''} <span style="color:var(--mu);font-size:12px">${L('من كل 1', 'of 1')} ${esc(x.r.un)}</span>`}</td>
        <td style="font-size:12px;color:var(--mu)">${lc ? `${df(lc.created_at)}<br>${nf(lc.old_yield ?? 0)}% ← ${nf(lc.new_yield)}%<br>${esc(lc.user_name || '')}` : '—'}</td>
        ${can ? `<td style="white-space:nowrap"><button class="btn s" data-sv="${i.id}" style="display:none">💾</button> <button class="btn s g" data-w="${i.id}">⚖️ ${L('وزن', 'Weigh')}</button> <button class="btn s g" data-h="${i.id}">🕘</button></td>` : ''}</tr>`; }).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`;
    if (!can) return;
    document.querySelectorAll('[data-y]').forEach(e => { const id = e.dataset.y, b = document.querySelector(`[data-sv="${id}"]`);
      e.oninput = () => { b.style.display = ''; };
      e.onkeydown = ev => { if (ev.key === 'Enter') b.click(); };
      b.onclick = async () => { const {error} = await crpc('yield_set', {p_item: id, p_yield: Number(e.value), p_note: null}); if (!error) wYield(); }; });
    document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => wWeigh(it.data.find(i => i.id === b.dataset.w), info, ref));
    document.querySelectorAll('[data-h]').forEach(b => b.onclick = () => wHist(it.data.find(i => i.id === b.dataset.h)));
  };
  draw();
  $('#yq').oninput = e => { wYq = e.target.value; draw(); }; $('#yo').onchange = e => { wYonly = e.target.checked; draw(); };
  bindExport('wyx', () => ({name: 'yield', title: L('نسب الفاقد', 'Yield / trim loss'), head: [L('الخامة', 'Ingredient'), ...(cost ? [L('السعر', 'Price')] : []), L('الناتج %', 'Yield %'), L('الفاقد %', 'Loss %')],
    rows: list().map(i => [nm(i), ...(cost ? [Number(i.last_price)] : []), Number(i.yield_pct), Math.max(0, 100 - Number(i.yield_pct))])}));
}
function wWeigh(i, info, ref){
  const x = info(i), cost = has('costs.view');
  const o = openModal(`<h3>⚖️ ${esc(iNm(i))}</h3>
    <p style="color:var(--mu);margin-top:0">${L('وزّن كمية خام، ثم وزّن الصالح للاستخدام بعد التنظيف/الطبخ (بنفس الوحدة، مثلًا بالجرام).', 'Weigh the raw amount, then the usable amount after trimming/cooking (same unit, e.g. grams).')}</p>
    <div class="bar"><div class="fl"><label>${L('وزن الخام قبل', 'Raw weight before')}</label><input id="zR" type="number" min="0" step="any" value="1000" style="max-width:140px"></div>
    <div class="fl"><label>${L('الصالح بعد', 'Usable after')}</label><input id="zU" type="number" min="0" step="any" style="max-width:140px"></div></div>
    <div class="card" style="background:var(--bg)"><div>${L('نسبة الناتج', 'Yield')}: <b id="zY">—</b></div><div>${L('الفاقد', 'Loss')}: <b id="zL">—</b></div>${cost && x.price ? `<div>${L('قيمة الفاقد من كل 1', 'Loss value per 1')} ${esc(x.r ? x.r.un : '')}: <b id="zV">—</b></div>` : ''}
      <div style="color:var(--mu);font-size:12px">${L('النسبة الحالية', 'Current')}: ${nf(x.y)}%</div></div>
    <div class="fl"><label>${t('notes')}</label><input id="zN" placeholder="${L('مثلًا: دفعة النهاردة / مورد جديد', 'e.g. today\'s batch / new supplier')}"></div>
    <div class="bar"><button class="btn" id="zS">${t('save')}</button><button class="btn g" id="zX">${t('cancel')}</button></div>`);
  const calc = () => { const r = Number(o.querySelector('#zR').value), u = Number(o.querySelector('#zU').value);
    if (!(r > 0) || !(u > 0)) { ['zY', 'zL', 'zV'].forEach(k => { const e = o.querySelector('#' + k); if (e) e.textContent = '—'; }); return null; }
    const y = u / r * 100; o.querySelector('#zY').textContent = nf(y) + '%'; o.querySelector('#zL').textContent = nf(Math.max(0, r - u)) + ' (' + nf(Math.max(0, 100 - y)) + '%)';
    const v = o.querySelector('#zV'); if (v && x.r) v.textContent = money(Math.max(0, 1 - y / 100) * x.price * x.r.f); return y; };
  o.querySelector('#zR').oninput = calc; o.querySelector('#zU').oninput = calc;
  o.querySelector('#zX').onclick = () => o.remove();
  o.querySelector('#zS').onclick = async () => { if (calc() === null) return toast(L('اكتب الوزنين', 'Enter both weights'), true);
    const {error} = await crpc('yield_set', {p_item: i.id, p_raw: Number(o.querySelector('#zR').value), p_usable: Number(o.querySelector('#zU').value), p_note: o.querySelector('#zN').value.trim() || null});
    if (!error) { o.remove(); wYield(); } };
}
async function wHist(i){
  const {data} = await sb.from('yield_log').select('*').eq('item_id', i.id).order('created_at', {ascending: false}).limit(60);
  openModal(`<h3>🕘 ${esc(iNm(i))}</h3><div class="tw"><table><thead><tr><th>${t('date')}</th><th>${L('من ← إلى', 'From → to')}</th><th>${L('الوزن (قبل/بعد)', 'Weights')}</th><th>${L('المسؤول', 'By')}</th><th>${t('notes')}</th></tr></thead><tbody>
    ${(data || []).map(r => `<tr><td>${df(r.created_at)}</td><td>${nf(r.old_yield ?? 0)}% ← <b>${nf(r.new_yield)}%</b></td><td>${r.raw_qty ? nq(r.raw_qty) + ' / ' + nq(r.usable_qty) : '—'}</td><td>${esc(r.user_name || '')}</td><td>${esc(r.note || '')}</td></tr>`).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table></div>`);
}

/* ---------- التقرير ---------- */
async function wReport(){
  const d = perDates(wPer);
  const {data, error} = await sb.rpc('waste_report', {p_branch: wBranch, p_from: d.from, p_to: d.to});
  if (error) return $('#wBody').innerHTML = `<div class="card">${esc(cErr(error.message))}</div>`;
  const R = data, cost = R.total_cost !== null && R.total_cost !== undefined;
  const tile = (l, v) => `<div class="card stat"><b style="font-size:20px">${v}</b><span>${l}</span></div>`;
  const pc = R.pct_of_cogs, pcCol = pc === null || pc === undefined ? '' : pc > 8 ? 'var(--bad)' : pc > 4 ? 'var(--warn,#b45309)' : 'var(--ok,#15803d)';
  const nmx = r => lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar);
  $('#wBody').innerHTML = `<div class="bar">${periodSel(wPer, 'wp')}${exportBtns('wrx')}</div>
    ${cost ? `<div class="grid">${tile(L('إجمالي الهدر', 'Total waste'), money(R.total_cost))}${tile(L('هدر خامات', 'Raw waste'), money(R.raw_cost))}${tile(L('هدر أكل مطبوخ', 'Cooked waste'), money(R.cooked_cost))}${tile(L('هالك الإنتاج', 'Production waste'), money(R.production_cost))}
      ${pc !== null && pc !== undefined ? `<div class="card stat"><b style="font-size:20px;color:${pcCol}">${nf(pc)}%</b><span>${L('من تكلفة المبيعات', 'of cost of sales')}</span></div>` : ''}${tile(L('عدد التسجيلات', 'Records'), R.count)}</div>` : `<div class="grid">${tile(L('عدد التسجيلات', 'Records'), R.count)}</div>`}
    <div class="card tw"><h3 style="margin-top:0">${L('حسب السبب', 'By reason')}</h3><table><thead><tr><th>${L('السبب', 'Reason')}</th><th>${L('العدد', 'Count')}</th>${cost ? `<th>${L('التكلفة', 'Cost')}</th>` : ''}</tr></thead><tbody>
      ${(R.by_reason || []).map(r => `<tr><td>${esc(rsn(r.reason))}</td><td>${r.count}</td>${cost ? `<td>${money(r.cost)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="3">${t('no_data')}</td></tr>`}</tbody></table></div>
    <div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">${L('أكتر الأصناف هدرًا', 'Top wasted items')}</h3><table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('النوع', 'Type')}</th><th>${L('الكمية', 'Qty')}</th><th>${L('مرات', 'Times')}</th>${cost ? `<th>${L('التكلفة', 'Cost')}</th>` : ''}</tr></thead><tbody>
      ${(R.top || []).map(r => `<tr><td>${esc(nmx(r))}</td><td>${r.kind === 'raw' ? L('خامة', 'Raw') : L('مطبوخ', 'Cooked')}</td><td>${nq(r.qty)} ${r.kind === 'raw' ? esc(lang === 'ar' ? r.unit_ar : r.unit_en) : L('وجبة', 'dish')}</td><td>${r.count}</td>${cost ? `<td>${money(r.cost)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table></div>
    <div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">🥔 ${L('فاقد التنظيف والطبخ المتوقع من المبيعات', 'Expected trim/cooking loss from sales')}</h3>
      <p style="color:var(--mu);margin-top:0">${L('ده الفاقد العادي (قشر/عضم/تنظيف) اللي اتخصم من المخزون مع المبيعات حسب «نسب الفاقد». القيمة بسعر الخامة الحالي، وهي جزء من تكلفة المبيعات مش إضافة عليها.', 'Normal trimming loss already deducted with sales, based on Yield rates. Valued at current price; it is part of cost of sales, not on top of it.')}</p>
      <table><thead><tr><th>${L('الخامة', 'Ingredient')}</th><th>${L('الناتج %', 'Yield %')}</th><th>${L('الخام المستهلك', 'Raw used')}</th><th>${L('الفاقد', 'Loss')}</th>${cost ? `<th>${L('قيمة الفاقد', 'Loss value')}</th>` : ''}</tr></thead><tbody>
      ${(R.trim || []).map(r => `<tr><td>${esc(((r.emoji || '') + ' ' + nmx(r)).trim())}</td><td>${nf(r.yield_pct)}%</td><td>${nq(r.raw_qty)} ${esc(lang === 'ar' ? r.unit_ar : r.unit_en)}</td><td>${nq(r.trim_qty)} ${esc(lang === 'ar' ? r.unit_ar : r.unit_en)}</td>${cost ? `<td>${money(r.trim_value)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  bindPer(wPer, 'wp', wReport);
  bindExport('wrx', () => ({name: 'waste_report', title: L('تقرير الفاقد والهدر', 'Waste & loss report'), head: [L('القسم', 'Section'), L('البند', 'Line'), L('الكمية/العدد', 'Qty/Count'), ...(cost ? [L('التكلفة/القيمة', 'Cost/Value')] : [])],
    rows: [...(R.by_reason || []).map(r => [L('السبب', 'Reason'), rsn(r.reason), r.count, ...(cost ? [r.cost] : [])]),
      ...(R.top || []).map(r => [L('أكتر هدرًا', 'Top wasted'), nmx(r), r.qty, ...(cost ? [r.cost] : [])]),
      ...(R.trim || []).map(r => [L('فاقد التنظيف المتوقع', 'Expected trim loss'), nmx(r), r.trim_qty, ...(cost ? [r.trim_value] : [])])]}));
}

/* ---------- سلامة الغذاء ---------- */
async function wSafe(){
  const S = await loadSafety(); const can = has('settings.manage');
  $('#wBody').innerHTML = `${can ? `<div class="bar"><button class="btn g" id="fsEdit">✎ ${L('تعديل الأرقام', 'Edit numbers')}</button></div>` : ''}${safetyPanel(S, null)}`;
  $('#wBody').querySelector('details.fsafe').open = true;
  if (!can) return;
  const F = [['cook_c', 'درجة الطهي في القلب °م', 'Cooking core temp °C'], ['hot_hold_c', 'الحفظ الساخن °م أو أكتر', 'Hot holding °C or above'], ['chill_c', 'درجة التبريد المستهدفة °م', 'Chill target °C'],
    ['chill_min', 'مدة التبريد (دقيقة)', 'Chill time (minutes)'], ['store_c', 'تخزين المطبوخ المبرّد °م أو أقل', 'Chilled cooked storage °C or below'], ['fridge_c', 'تلاجة الخامات °م أو أقل', 'Fridge °C or below'],
    ['freezer_c', 'الفريزر °م أو أقل', 'Freezer °C or below'], ['reheat_c', 'إعادة التسخين °م', 'Reheating °C'], ['shelf_days', 'أقصى مدة صلاحية (أيام)', 'Max shelf life (days)'], ['transport_c', 'النقل المبرّد °م أو أقل', 'Chilled transport °C or below']];
  $('#fsEdit').onclick = () => {
    const o = openModal(`<h3>${L('أرقام سلامة الغذاء', 'Food safety numbers')}</h3><p style="color:var(--mu);margin-top:0">${L('اضبطها حسب اشتراطات الجهة الرقابية ومسؤول الجودة عندك.', 'Set them to your authority\'s requirements.')}</p>
      ${F.map(([k, a, e]) => `<div class="fl"><label>${L(a, e)}</label><input type="number" step="any" data-k="${k}" value="${S[k]}" style="max-width:140px"></div>`).join('')}
      <div class="bar"><button class="btn" id="fS">${t('save')}</button><button class="btn g" id="fR">${L('الأرقام الافتراضية', 'Defaults')}</button><button class="btn g" id="fX">${t('cancel')}</button></div>`);
    o.querySelector('#fX').onclick = () => o.remove();
    o.querySelector('#fR').onclick = () => o.querySelectorAll('[data-k]').forEach(e => e.value = FS_DEF[e.dataset.k]);
    o.querySelector('#fS').onclick = async () => { const p = {}; o.querySelectorAll('[data-k]').forEach(e => p[e.dataset.k] = Number(e.value));
      const {error} = await crpc('safety_save', {p}); if (!error) { o.remove(); await loadSafety(true); wSafe(); } };
  };
}

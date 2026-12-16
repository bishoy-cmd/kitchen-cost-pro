/* المرحلة 5 | معالج "طبق جديد": بيانات الطبق + خاماته وأوزانه في شاشة واحدة، والخامات الجديدة تظهر تلقائيًا في صفحة المكونات */
const unitsForBase = bid => { const b = REF.units.find(u => u.id === bid); if (!b) return REF.units;
  return b.kind === 'count' ? [b] : REF.units.filter(u => u.kind === b.kind); };
const unitCodeOf = id => (REF.units.find(u => u.id === id) || {}).code;
const catOptions = () => REF.ingredient_categories.map(c => `<option value="${esc(c.name_ar)}">`).join('');
const blankNew = () => { const kg = REF.units.find(u => u.code === 'kg') || REF.units[0]; return {name_ar: '', base: kg ? kg.id : '', price: '', yield: 100, cat: ''}; };

async function dishWizard(){
  const {data: items, error} = await sb.from('items').select('*').eq('is_active', true).order('name_ar');
  if (error) return toast(oErr(error.message), true);
  const unitsById = Object.fromEntries(REF.units.map(u => [u.id, u]));
  const canPrice = has('items.price'), canMenu = has('sales.menu');
  const rcats = [...new Set([L('وجبات رئيسية', 'Main dishes')].concat((await sb.from('recipes').select('category')).data?.map(r => r.category).filter(Boolean) || []))];
  let rows = [{mode: 'ex', item: '', qty: '', unit: '', nw: blankNew()}];
  const o = openModal(`<h3>🍽️ ${L('طبق جديد', 'New dish')}</h3>
    <div class="grid" style="margin:0">
      <div class="fl"><label>${t('name_ar')} *</label><input id="wA"></div><div class="fl"><label>${t('name_en')}</label><input id="wE"></div>
      <div class="fl"><label>${L('التصنيف', 'Category')}</label><input id="wC" list="wCl" value="${esc(rcats[0])}"><datalist id="wCl">${rcats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
      <div class="fl"><label>Emoji</label><input id="wM" value="🍽️" style="max-width:90px"></div>
      <div class="fl"><label>${L('الوصفة دي بتطلع كام وجبة؟', 'Portions per batch')} *</label><input id="wS" type="number" min="1" step="any" value="4"></div>
      <div class="fl"><label>${L('سعر بيع الوجبة', 'Selling price / portion')}</label><input id="wP" type="number" min="0" step="any" value="0"></div></div>
    <div class="bar" style="margin-top:6px"><b>${L('الخامات والأوزان (للوصفة كلها)', 'Ingredients & weights (whole batch)')}</b></div>
    <datalist id="wCat">${catOptions()}</datalist>
    <div id="wRows"></div><div class="bar"><button class="btn g s" id="wAdd">+ ${L('خامة موجودة', 'Existing ingredient')}</button><button class="btn g s" id="wNew">+ ${L('خامة جديدة', 'New ingredient')}</button></div>
    <div class="card" id="wCost" style="margin:8px 0"></div>
    <details><summary style="cursor:pointer;color:var(--mu)">${L('تفاصيل إضافية (تكاليف، وقت، طريقة التحضير)', 'More details (costs, time, method)')}</summary><div class="grid" style="margin-top:8px">
      <div class="fl"><label>${t('operating_cost')}${OVH && OVH.enabled ? ' — ' + L('بتتجاهل: محسوبة مركزيًا', 'ignored: central') : ''}</label><input id="wO" type="number" min="0" step="any" value="0"></div><div class="fl"><label>${t('packaging_cost')}</label><input id="wK" type="number" min="0" step="any" value="0"></div>
      <div class="fl"><label>${t('other_cost')}</label><input id="wH" type="number" min="0" step="any" value="0"></div><div class="fl"><label>${t('prep_minutes')}</label><input id="wPr" type="number" min="0"></div>
      <div class="fl"><label>${t('cook_minutes')}</label><input id="wCk" type="number" min="0"></div></div><div class="fl"><label>${t('instructions')}</label><textarea id="wI" rows="3"></textarea></div></details>
    ${canMenu ? `<div class="fl" style="margin-top:8px"><label>${L('إضافته لقائمة فرع (الكاشير)؟', 'Add to a branch menu (POS)?')}</label><select id="wB"><option value="">${L('— لا، بعدين —', '— not now —')}</option>${myBrs().map(b => `<option value="${b.id}" ${myBrs().length === 1 ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>` : ''}
    <div class="bar" style="margin-top:10px"><button class="btn" id="wS2">${L('حفظ الطبق', 'Save dish')}</button><button class="btn g" id="wX">${t('cancel')}</button></div>`);
  const q = s => o.querySelector(s);
  const rowItem = r => r.mode === 'new' ? {last_price: Number(r.nw.price) || 0, yield_pct: Number(r.nw.yield) || 100, base_unit_id: r.nw.base} : items.find(i => i.id === r.item);
  const drawCost = () => {
    let ing = 0, miss = 0;
    rows.forEach(r => { const it = rowItem(r); if (!it || !(Number(r.qty) > 0)) return; const c = calcLine({qty: r.qty, unit_id: r.unit || it.base_unit_id}, it, unitsById); if (c.mismatch) miss++; ing += c.cost; });
    const sv = Math.max(Number(q('#wS').value) || 1, 0.0001), batch = ing + (Number(q('#wO').value) || 0) + (Number(q('#wK').value) || 0) + (Number(q('#wH').value) || 0);
    const per = batch / sv, price = Number(q('#wP').value) || 0;
    q('#wCost').innerHTML = `<div class="kv" style="margin:0"><span>${L('تكلفة الخامات', 'Ingredients cost')}</span><b>${money(ing)}</b></div>
      <div class="kv"><span>${L('تكلفة الوجبة الواحدة', 'Cost per portion')}</span><b>${money(per)}</b></div>
      ${price > 0 ? `<div class="kv"><span>${L('هامش الربح', 'Margin')}</span><b>${pct((price - per) / price * 100)}</b></div>` : ''}
      ${miss ? `<div style="color:var(--bad);font-size:12px">⚠ ${t('unit_warn')}</div>` : ''}
      ${!canPrice ? `<div style="color:var(--mu);font-size:12px">${L('أسعار الخامات الجديدة بتتحدد بعدين من صفحة المكونات.', 'Prices of new ingredients are set later in Ingredients.')}</div>` : ''}`;
  };
  const drawRows = () => {
    q('#wRows').innerHTML = rows.map((r, ix) => {
      const it = rowItem(r); const us = it ? unitsForBase(it.base_unit_id) : [];
      const unitSel = `<select data-u="${ix}" style="flex:1;min-width:90px">${us.map(u => `<option value="${u.id}" ${(r.unit || (it && it.base_unit_id)) === u.id ? 'selected' : ''}>${esc(nm(u))}</option>`).join('')}</select>`;
      if (r.mode === 'ex') {
        const used = new Set(rows.filter((x, j) => j !== ix && x.mode === 'ex').map(x => x.item));
        return `<div class="bar" style="margin-bottom:6px"><select data-i="${ix}" style="flex:3;min-width:160px"><option value="">${L('اختار الخامة', 'Choose ingredient')}</option>${items.filter(i => !used.has(i.id)).map(i => `<option value="${i.id}" ${i.id === r.item ? 'selected' : ''}>${esc(iNm(i))}</option>`).join('')}</select>
          <input data-q="${ix}" type="number" step="any" min="0" placeholder="${t('qty')}" value="${esc(r.qty)}" style="flex:1;min-width:80px">${unitSel}<button class="btn g s" data-r="${ix}">✕</button></div>`;
      }
      const n = r.nw;
      return `<div class="card" style="margin-bottom:8px;padding:10px;border-style:dashed"><div class="bar" style="margin-bottom:6px"><span class="tag demo">${L('خامة جديدة', 'New')}</span><input data-n="${ix}.name_ar" placeholder="${L('اسم الخامة *', 'Ingredient name *')}" value="${esc(n.name_ar)}" style="flex:2;min-width:140px"><button class="btn g s" data-r="${ix}">✕</button></div>
        <div class="bar" style="margin:0;align-items:flex-end"><div style="flex:1;min-width:110px"><small class="mu">${t('base_unit_id')}</small><select data-n="${ix}.base">${REF.units.map(u => `<option value="${u.id}" ${n.base === u.id ? 'selected' : ''}>${esc(nm(u))}</option>`).join('')}</select></div>
        ${canPrice ? `<div style="flex:1;min-width:110px"><small class="mu">${L('سعر الوحدة الأساسية', 'Price / base unit')}</small><input data-n="${ix}.price" type="number" step="any" min="0" value="${esc(n.price)}"></div>` : ''}
        <div style="flex:1;min-width:80px"><small class="mu">${t('yield')} %</small><input data-n="${ix}.yield" type="number" step="any" min="1" max="500" value="${esc(n.yield)}"></div>
        <div style="flex:1;min-width:110px"><small class="mu">${L('تصنيف الخامة', 'Category')}</small><input data-n="${ix}.cat" list="wCat" value="${esc(n.cat)}"></div></div>
        <div class="bar" style="margin:6px 0 0"><span style="color:var(--mu)">${L('الكمية في الوصفة:', 'Quantity in recipe:')}</span><input data-q="${ix}" type="number" step="any" min="0" placeholder="${t('qty')}" value="${esc(r.qty)}" style="flex:1;min-width:80px">${unitSel}</div></div>`;
    }).join('');
    q('#wRows').querySelectorAll('[data-i]').forEach(e => e.onchange = () => { const r = rows[e.dataset.i]; r.item = e.value; const it = items.find(i => i.id === e.value); r.unit = it ? it.base_unit_id : ''; drawRows(); });
    q('#wRows').querySelectorAll('[data-q]').forEach(e => e.oninput = () => { rows[e.dataset.q].qty = e.value; drawCost(); });
    q('#wRows').querySelectorAll('[data-u]').forEach(e => e.onchange = () => { rows[e.dataset.u].unit = e.value; drawCost(); });
    q('#wRows').querySelectorAll('[data-r]').forEach(e => e.onclick = () => { rows.splice(e.dataset.r, 1); if (!rows.length) rows = [{mode: 'ex', item: '', qty: '', unit: '', nw: blankNew()}]; drawRows(); });
    q('#wRows').querySelectorAll('[data-n]').forEach(e => { const [ix, k] = e.dataset.n.split('.'); e.oninput = e.onchange = () => { rows[ix].nw[k] = e.value; if (k === 'base') { rows[ix].unit = e.value; drawRows(); } else drawCost(); }; });
    drawCost();
  };
  drawRows();
  ['#wS', '#wP', '#wO', '#wK', '#wH'].forEach(s => q(s).oninput = drawCost);
  q('#wAdd').onclick = () => { rows.push({mode: 'ex', item: '', qty: '', unit: '', nw: blankNew()}); drawRows(); };
  q('#wNew').onclick = () => { rows.push({mode: 'new', item: '', qty: '', unit: '', nw: blankNew()}); rows[rows.length - 1].unit = rows[rows.length - 1].nw.base; drawRows(); };
  q('#wX').onclick = () => o.remove();
  q('#wS2').onclick = async () => {
    if (!q('#wA').value.trim()) return toast(t('name_ar') + ' *', true);
    const lines = [];
    for (const r of rows) {
      if (r.mode === 'ex' && !r.item) continue;
      if (r.mode === 'new' && !r.nw.name_ar.trim() && !(Number(r.qty) > 0)) continue;
      if (!(Number(r.qty) > 0)) return toast(L('اكتب الكمية لكل خامة', 'Enter a quantity for every ingredient'), true);
      if (r.mode === 'ex') lines.push({item_id: r.item, qty: Number(r.qty), unit_id: r.unit || rowItem(r).base_unit_id});
      else { if (!r.nw.name_ar.trim()) return toast(L('اكتب اسم الخامة الجديدة', 'Enter the new ingredient name'), true);
        lines.push({new_item: {name_ar: r.nw.name_ar.trim(), unit: unitCodeOf(r.nw.base), price: canPrice ? Number(r.nw.price) || 0 : 0, yield_pct: Number(r.nw.yield) || 100, category_name: r.nw.cat.trim()}, qty: Number(r.qty), unit_id: r.unit || r.nw.base}); }
    }
    if (!lines.length) return toast(L('ضيف خامة واحدة على الأقل', 'Add at least one ingredient'), true);
    const recipe = {name_ar: q('#wA').value.trim(), name_en: q('#wE').value.trim(), category: q('#wC').value.trim(), emoji: q('#wM').value.trim(), servings: Number(q('#wS').value) || 1,
      selling_price: Number(q('#wP').value) || 0, operating_cost: Number(q('#wO').value) || 0, packaging_cost: Number(q('#wK').value) || 0, other_cost: Number(q('#wH').value) || 0,
      prep_minutes: q('#wPr').value, cook_minutes: q('#wCk').value, instructions: q('#wI').value.trim(), menu_branch: q('#wB') ? q('#wB').value : ''};
    const b = q('#wS2'); b.disabled = true;
    const {data, error} = await sb.rpc('recipe_save_full', {p_recipe: recipe, p_lines: lines});
    if (error) { b.disabled = false; return toast(oErr(error.message), true); }
    o.remove(); await loadRefs(); recipeView = data.recipe_id;
    const ni = data.new_items || [];
    if (ni.length) {
      const m = openModal(`<h3>✅ ${L('تم حفظ الطبق', 'Dish saved')}</h3><p>${L('الخامات الجديدة اتضافت تلقائيًا في صفحة المكونات:', 'New ingredients were added to the Ingredients page:')}</p>
        <ul>${ni.map(x => `<li>${esc(x.name_ar)} <span style="color:var(--mu)" dir="ltr">(${esc(x.code)})</span></li>`).join('')}</ul>
        ${canPrice ? '' : `<p style="color:var(--mu)">${L('اطلب من مسؤول الأسعار تحديد سعر الشراء بتاعها.', 'Ask a price manager to set their purchase prices.')}</p>`}
        <div class="bar"><button class="btn" id="mR">${L('افتح الطبق', 'Open dish')}</button>${has('page.items') ? `<button class="btn g" id="mI">🧂 ${L('صفحة المكونات', 'Ingredients page')}</button>` : ''}</div>`);
      m.querySelector('#mR').onclick = () => { m.remove(); pageRecipes(); };
      if (m.querySelector('#mI')) m.querySelector('#mI').onclick = () => { m.remove(); page = 'items'; recipeView = null; render(); };
    } else { toast(L('تم حفظ الطبق', 'Dish saved')); pageRecipes(); }
  };
}

/* خامة جديدة سريعة جوّه شاشة الوصفة (بتتضاف للمكونات وللوصفة مع بعض) */
function quickIngredient(rec, sortNo){
  const kg = REF.units.find(u => u.code === 'kg') || REF.units[0]; const canPrice = has('items.price');
  const o = openModal(`<h3>🧂 ${L('خامة جديدة للوصفة', 'New ingredient for this recipe')}</h3><datalist id="qCat">${catOptions()}</datalist>
    <div class="fl"><label>${L('اسم الخامة', 'Name')} *</label><input id="qN"></div>
    <div class="grid" style="margin:0"><div class="fl"><label>${t('base_unit_id')}</label><select id="qB">${REF.units.map(u => `<option value="${u.id}" ${u.id === kg.id ? 'selected' : ''}>${esc(nm(u))}</option>`).join('')}</select></div>
      ${canPrice ? `<div class="fl"><label>${L('سعر الوحدة الأساسية', 'Price per base unit')}</label><input id="qP" type="number" min="0" step="any" value="0"></div>` : ''}
      <div class="fl"><label>${t('yield')} %</label><input id="qY" type="number" min="1" max="500" step="any" value="100"></div>
      <div class="fl"><label>${t('category')}</label><input id="qC" list="qCat"></div></div>
    <div class="bar"><span style="color:var(--mu)">${L('الكمية في الوصفة:', 'Quantity in recipe:')}</span><input id="qQ" type="number" min="0" step="any" style="max-width:110px"><select id="qU" style="max-width:130px"></select></div>
    <div class="bar" style="margin-top:10px"><button class="btn" id="qS">${t('save')}</button><button class="btn g" id="qX">${t('cancel')}</button></div>`);
  const fillU = () => { const bid = o.querySelector('#qB').value; o.querySelector('#qU').innerHTML = unitsForBase(bid).map(u => `<option value="${u.id}" ${u.id === bid ? 'selected' : ''}>${esc(nm(u))}</option>`).join(''); };
  fillU(); o.querySelector('#qB').onchange = fillU;
  o.querySelector('#qX').onclick = () => o.remove();
  o.querySelector('#qS').onclick = async () => {
    const qty = Number(o.querySelector('#qQ').value); if (!o.querySelector('#qN').value.trim()) return toast(L('اكتب اسم الخامة', 'Enter name'), true); if (!(qty > 0)) return toast(t('qty') + ' > 0', true);
    const b = o.querySelector('#qS'); b.disabled = true;
    const {data, error} = await sb.rpc('item_quick_create', {p: {name_ar: o.querySelector('#qN').value.trim(), unit: unitCodeOf(o.querySelector('#qB').value), price: canPrice ? Number(o.querySelector('#qP').value) || 0 : 0,
      yield_pct: Number(o.querySelector('#qY').value) || 100, category_name: o.querySelector('#qC').value.trim()}});
    if (error) { b.disabled = false; return toast(oErr(error.message), true); }
    const {error: e2} = await sb.from('recipe_ingredients').insert({recipe_id: rec.id, item_id: data.id, qty, unit_id: o.querySelector('#qU').value, sort_order: sortNo});
    if (e2) { b.disabled = false; return toast(e2.message, true); }
    o.remove(); await loadRefs(); toast(L('اتضافت الخامة للوصفة ولصفحة المكونات', 'Added to the recipe and Ingredients')); pageRecipes();
  };
}

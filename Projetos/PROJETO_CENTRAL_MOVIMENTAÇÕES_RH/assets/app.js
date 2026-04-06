
(function(){
  const STORAGE_KEY = 'rh_movimentacoes_local_v8';
  const ORIGINAL = JSON.parse(JSON.stringify(window.RH_DATA || {}));

  let DATA = loadPersistedData() || JSON.parse(JSON.stringify(ORIGINAL));
  let currentSheet = Object.keys(DATA)[0];
  let page = 1;
  let pageSize = 20;
  let searchText = '';
  let filterColumn = 'Todas';
  let filterValue = 'Todos';
  let periodStart = '';
  let periodEnd = '';
  let editingId = null;
  let filteredRows = [];
  let sortColumn = null;
  let sortDirection = null;
  let historyStack = [];
  let nextRowId = 1;

  const els = {
    sheetButtons: document.getElementById('sheetButtons'),
    pageTitle: document.getElementById('pageTitle'),
    pageSubtitle: document.getElementById('pageSubtitle'),
    kpis: document.getElementById('kpis'),
    searchInput: document.getElementById('searchInput'),
    columnSelect: document.getElementById('columnSelect'),
    valueSelect: document.getElementById('valueSelect'),
    periodStart: document.getElementById('periodStart'),
    periodEnd: document.getElementById('periodEnd'),
    pageSizeSelect: document.getElementById('pageSizeSelect'),
    filterSummary: document.getElementById('filterSummary'),
    tableInfo: document.getElementById('tableInfo'),
    recordCountBadge: document.getElementById('recordCountBadge'),
    thead: document.getElementById('thead'),
    tbody: document.getElementById('tbody'),
    btnPrev: document.getElementById('btnPrev'),
    btnNext: document.getElementById('btnNext'),
    pageText: document.getElementById('pageText'),
    btnNovo: document.getElementById('btnNovo'),
    btnSalvar: document.getElementById('btnSalvar'),
    btnDesfazer: document.getElementById('btnDesfazer'),
    btnLimparFiltros: document.getElementById('btnLimparFiltros'),
    btnRecarregar: document.getElementById('btnRecarregar'),
    btnExportar: document.getElementById('btnExportar'),
    btnAplicarPadrao: document.getElementById('btnAplicarPadrao'),
    btnLimparTodos: document.getElementById('btnLimparTodos'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    formGrid: document.getElementById('formGrid'),
    modalTitle: document.getElementById('modalTitle'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    btnCancelarEdicao: document.getElementById('btnCancelarEdicao'),
    btnSalvarEdicao: document.getElementById('btnSalvarEdicao'),
    toast: document.getElementById('toast')
  };

  init();

  function init(){
    hydrateData();
    renderSheetButtons();
    bindEvents();
    resetFilters(true);
    render();
  }

  function hydrateData(){
    const used = [];
    Object.values(DATA).forEach(meta => {
      (meta.rows || []).forEach(row => {
        if(!row.__id) row.__id = `row_${nextRowId++}`;
        used.push(row.__id);
        const numeric = Number(String(row.__id).replace(/[^0-9]/g, ''));
        if(numeric && numeric >= nextRowId) nextRowId = numeric + 1;
      });
    });
  }

  function cloneRow(row){ return JSON.parse(JSON.stringify(row)); }

  function loadPersistedData(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return null;
      return JSON.parse(raw);
    }catch(e){
      return null;
    }
  }

  function persistData(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA));
    showToast('Movimentações salvas nesta sessão. Ao abrir novamente neste computador e navegador, suas alterações continuarão aqui.');
  }

  function resetToOriginal(){
    DATA = JSON.parse(JSON.stringify(ORIGINAL));
    localStorage.removeItem(STORAGE_KEY);
    historyStack = [];
    nextRowId = 1;
    hydrateData();
    resetFilters(true);
    render();
    showToast('Dados originais da planilha recarregados. Alterações locais foram descartadas.');
  }

  function resetFilters(keepSheet){
    if(!keepSheet) currentSheet = Object.keys(DATA)[0];
    searchText = '';
    filterColumn = 'Todas';
    filterValue = 'Todos';
    page = 1;
    pageSize = Number(els.pageSizeSelect?.value || 20);
    periodStart = '';
    periodEnd = '';
    sortColumn = null;
    sortDirection = null;
    if(els.searchInput) els.searchInput.value = '';
    if(els.periodStart) els.periodStart.value = '';
    if(els.periodEnd) els.periodEnd.value = '';
    populateColumnSelect();
    populateValueSelect();
  }

  function currentMeta(){ return DATA[currentSheet]; }

  function bindEvents(){
    els.searchInput.addEventListener('input', e => { searchText = e.target.value.trim().toLowerCase(); page = 1; render(); });
    els.columnSelect.addEventListener('change', e => { filterColumn = e.target.value; filterValue = 'Todos'; page = 1; populateValueSelect(); render(); });
    els.valueSelect.addEventListener('change', e => { filterValue = e.target.value; page = 1; render(); });
    els.periodStart.addEventListener('change', e => { periodStart = e.target.value; page = 1; render(); });
    els.periodEnd.addEventListener('change', e => { periodEnd = e.target.value; page = 1; render(); });
    els.pageSizeSelect.addEventListener('change', e => { pageSize = Number(e.target.value); page = 1; render(); });
    els.btnPrev.addEventListener('click', () => { if(page > 1){ page--; renderTable(); } });
    els.btnNext.addEventListener('click', () => { const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize)); if(page < totalPages){ page++; renderTable(); } });
    els.btnNovo.addEventListener('click', () => openEditor(null));
    els.btnSalvar.addEventListener('click', persistData);
    els.btnDesfazer?.addEventListener('click', undoLastAction);
    els.btnLimparFiltros.addEventListener('click', () => { resetFilters(true); render(); showToast('Filtros limpos. Você voltou para a visão padrão da aba atual.'); });
    els.btnRecarregar.addEventListener('click', () => { if(confirm('Deseja recarregar os dados originais da planilha? Isso vai descartar todas as alterações locais desta sessão.')) resetToOriginal(); });
    els.btnExportar.addEventListener('click', exportVisibleCSV);
    els.btnAplicarPadrao.addEventListener('click', () => { resetFilters(true); render(); });
    els.btnLimparTodos.addEventListener('click', () => { resetFilters(true); render(); showToast('Todos os filtros foram limpos.'); });
    els.btnCloseModal.addEventListener('click', closeEditor);
    els.btnCancelarEdicao.addEventListener('click', closeEditor);
    els.btnSalvarEdicao.addEventListener('click', saveEditor);
    els.modalBackdrop.addEventListener('click', e => { if(e.target === els.modalBackdrop) closeEditor(); });
  }

  function renderSheetButtons(){
    const names = Object.keys(DATA);
    els.sheetButtons.innerHTML = names.map(name => {
      const count = currentRows(name).length;
      return `<button class="sheet-btn ${name === currentSheet ? 'active' : ''}" data-sheet="${escapeHtml(name)}">${escapeHtml(name)} (${count})</button>`;
    }).join('');
    els.sheetButtons.querySelectorAll('[data-sheet]').forEach(btn => {
      btn.addEventListener('click', () => {
        currentSheet = btn.dataset.sheet;
        resetFilters(true);
        render();
      });
    });
  }

  function currentRows(sheetName){ return (DATA[sheetName] && DATA[sheetName].rows) || []; }

  function getDateColumn(sheetName){
    const cols = DATA[sheetName].columns;
    return cols.find(c => ['DATA', 'DATA INÍCIO', 'DATA INICIO', 'DATA FINAL'].includes(c.toUpperCase())) || null;
  }

  function parseBrazilDate(value){
    if(!value) return null;
    if(value instanceof Date && !isNaN(value)) return value;
    const str = String(value).trim();
    const m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if(m){
      const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
      return isNaN(d) ? null : d;
    }
    const iso = new Date(str);
    return isNaN(iso) ? null : iso;
  }

  function monthBoundary(type, value){
    if(!value) return null;
    const [y,m] = value.split('-').map(Number);
    if(!y || !m) return null;
    if(type === 'start') return new Date(y, m - 1, 1);
    return new Date(y, m, 0, 23, 59, 59, 999);
  }

  function matchesPeriod(row){
    const dateColumn = getDateColumn(currentSheet);
    if(!dateColumn || (!periodStart && !periodEnd)) return true;
    const date = parseBrazilDate(row[dateColumn]);
    if(!date) return false;
    const start = monthBoundary('start', periodStart);
    const end = monthBoundary('end', periodEnd);
    if(start && date < start) return false;
    if(end && date > end) return false;
    return true;
  }

  function populateColumnSelect(){
    const columns = ['Todas', ...currentMeta().columns];
    els.columnSelect.innerHTML = columns.map(col => `<option ${col === filterColumn ? 'selected' : ''}>${escapeHtml(col)}</option>`).join('');
  }

  function populateValueSelect(){
    const rows = currentMeta().rows || [];
    let options = ['Todos'];
    if(filterColumn !== 'Todas'){
      const values = [...new Set(rows.map(r => normalizeValue(r[filterColumn])).filter(Boolean))].sort((a,b)=> String(a).localeCompare(String(b), 'pt-BR', {numeric:true}));
      options = options.concat(values);
    }
    els.valueSelect.innerHTML = options.map(val => `<option ${val === filterValue ? 'selected' : ''}>${escapeHtml(String(val || ''))}</option>`).join('');
  }

  function normalizeValue(v){ return v == null ? '' : String(v).trim(); }

  function getFilteredRows(){
    const rows = currentMeta().rows.map((row) => ({...row}));
    return rows.filter(row => {
      if(searchText){
        const haystack = currentMeta().columns.map(c => normalizeValue(row[c])).join(' | ').toLowerCase();
        if(!haystack.includes(searchText)) return false;
      }
      if(filterColumn !== 'Todas' && filterValue !== 'Todos'){
        if(normalizeValue(row[filterColumn]) !== filterValue) return false;
      }
      if(!matchesPeriod(row)) return false;
      return true;
    });
  }

  function getSortedRows(rows){
    if(!sortColumn || !sortDirection) return rows;
    const arr = [...rows];
    arr.sort((a,b) => {
      const va = a[sortColumn];
      const vb = b[sortColumn];
      const da = parseBrazilDate(va);
      const db = parseBrazilDate(vb);
      let cmp = 0;
      if(da && db) cmp = da - db;
      else if(!isNaN(Number(String(va).replace(',','.'))) && !isNaN(Number(String(vb).replace(',','.')))) cmp = Number(String(va).replace(',','.')) - Number(String(vb).replace(',','.'));
      else cmp = String(va ?? '').localeCompare(String(vb ?? ''), 'pt-BR', {numeric:true, sensitivity:'base'});
      return sortDirection === 'asc' ? cmp : -cmp;
    });
    return arr;
  }

  function render(){
    renderSheetButtons();
    filteredRows = getSortedRows(getFilteredRows());
    renderHeaderTexts();
    renderKpis();
    renderTable();
    renderFilterSummary();
    populateValueSelect();
    syncUndoButton();
  }

  function syncUndoButton(){
    if(!els.btnDesfazer) return;
    els.btnDesfazer.disabled = historyStack.length === 0;
    els.btnDesfazer.textContent = historyStack.length ? 'Desfazer última ação' : 'Nada para desfazer';
    els.btnDesfazer.classList.toggle('disabled', historyStack.length === 0);
  }

  function getPeriodLabel(){
    if(periodStart && periodEnd) return `de ${formatMonthYear(periodStart)} até ${formatMonthYear(periodEnd)}`;
    if(periodStart) return `a partir de ${formatMonthYear(periodStart)}`;
    if(periodEnd) return `até ${formatMonthYear(periodEnd)}`;
    return 'de toda a base da aba atual';
  }

  function renderHeaderTexts(){
    els.pageTitle.textContent = `Central de Movimentação — ${currentSheet}`;
    if(currentSheet === 'Alterações Internas') els.pageSubtitle.textContent = `Indicadores do RH calculados ${getPeriodLabel()}. Use filtros e ordenação para leitura rápida.`;
    else els.pageSubtitle.textContent = `Acompanhamento de pausas e afastamentos ${getPeriodLabel()}.`;
  }

  function renderFilterSummary(){
    const parts = [];
    if(searchText) parts.push('busca geral');
    if(filterColumn !== 'Todas' && filterValue !== 'Todos') parts.push(`${filterColumn}: ${filterValue}`);
    if(periodStart || periodEnd) parts.push(`período ${getPeriodLabel()}`);
    if(sortColumn && sortDirection) parts.push(`ordenação em ${sortColumn} (${sortDirection === 'asc' ? 'crescente' : 'decrescente'})`);
    els.filterSummary.textContent = parts.length ? `Filtros ativos: ${parts.join(' | ')}` : 'Sem filtros aplicados';
  }

  function renderKpis(){
    const rows = filteredRows;
    const periodLabel = getPeriodLabel();
    let cards = [];
    if(currentSheet === 'Alterações Internas'){
      const total = rows.length;
      const uniqueEmployees = new Set(rows.map(r => normalizeValue(r['COLABORADOR']))).size;
      const admissions = rows.filter(r => normalizeValue(r['TIPO']).toUpperCase().includes('ADMISS')).length;
      const deslig = rows.filter(r => normalizeValue(r['TIPO']).toUpperCase().includes('DESLIG')).length;
      const alteracoes = rows.filter(r => normalizeValue(r['TIPO']).toUpperCase().includes('ALTER')).length;
      const saldo = admissions - deslig;
      const sectorCount = {};
      rows.forEach(r => {
        const sector = normalizeValue(r['SETOR NOVO'] || r['SETOR ANTERIOR'] || '-');
        sectorCount[sector] = (sectorCount[sector] || 0) + 1;
      });
      const topSector = Object.entries(sectorCount).sort((a,b)=>b[1]-a[1])[0] || ['-',0];
      const lastDate = rows.map(r => parseBrazilDate(r['DATA'])).filter(Boolean).sort((a,b)=>b-a)[0];
      cards = [
        ['Total de movimentações', total, `Quantidade de registros ${periodLabel}.`],
        ['Colaboradores movimentados', uniqueEmployees, `Pessoas únicas com alguma movimentação ${periodLabel}.`],
        ['Admissões', admissions, `Entradas registradas ${periodLabel}.`],
        ['Desligamentos', deslig, `Saídas registradas ${periodLabel}.`],
        ['Alterações internas', alteracoes, `Mudanças de setor, gestor, regime, BU ou estrutura ${periodLabel}.`],
        ['Saldo do período', (saldo>0?'+':'') + saldo, `Resultado de admissões menos desligamentos ${periodLabel}.`],
        ['Setor mais movimentado', topSector[0], `${topSector[1]} movimentação(ões) ${periodLabel}.`],
        ['Última movimentação', lastDate ? formatDate(lastDate) : '-', `Data mais recente encontrada dentro do recorte atual.`]
      ];
    } else {
      const total = rows.length;
      const pausas = rows.filter(r => normalizeValue(r['TIPO']).toUpperCase().includes('PAUSA')).length;
      const afast = rows.filter(r => normalizeValue(r['TIPO']).toUpperCase().includes('AFAST')).length;
      const uniqueEmails = new Set(rows.map(r => normalizeValue(r['E-MAIL']))).size;
      const lastDate = rows.map(r => parseBrazilDate(r['DATA FINAL'] || r['DATA INÍCIO'])).filter(Boolean).sort((a,b)=>b-a)[0];
      cards = [
        ['Total de registros', total, `Quantidade de pausas e afastamentos ${periodLabel}.`],
        ['E-mails únicos', uniqueEmails, `Pessoas únicas acompanhadas ${periodLabel}.`],
        ['Pausa nas atividades', pausas, `Registros classificados como pausa ${periodLabel}.`],
        ['Afastamentos', afast, `Registros classificados como afastamento ${periodLabel}.`],
        ['Saldo do período', '-', `Este card não se aplica à aba de Pausa PJ.`],
        ['Tipo mais frequente', pausas >= afast ? 'PAUSA' : 'AFASTAMENTO', `Classificação predominante dentro do recorte atual.`],
        ['Última data final', lastDate ? formatDate(lastDate) : '-', `Data final mais recente encontrada dentro do recorte.`],
        ['Período analisado', periodLabel, `Recorte usado para filtros e indicadores.`]
      ];
    }
    els.kpis.innerHTML = cards.map(([title, value, desc]) => `
      <article class="kpi">
        <h4>${escapeHtml(String(title))}</h4>
        <div class="value">${escapeHtml(String(value))}</div>
        <div class="desc">${escapeHtml(String(desc))}</div>
      </article>
    `).join('');
  }

  function renderTable(){
    const columns = currentMeta().columns;
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
    if(page > totalPages) page = totalPages;
    const start = (page - 1) * pageSize;
    const pageRows = filteredRows.slice(start, start + pageSize);

    const headers = columns.map(col => {
      const state = sortColumn === col ? (sortDirection === 'asc' ? ' ↑' : sortDirection === 'desc' ? ' ↓' : '') : '';
      return `<th class="sortable" data-col="${escapeHtml(col)}">${escapeHtml(col)}${state}</th>`;
    }).join('') + '<th>Ações</th>';
    els.thead.innerHTML = `<tr>${headers}</tr>`;
    els.thead.querySelectorAll('th.sortable').forEach(th => th.addEventListener('click', () => toggleSort(th.dataset.col)));

    els.tbody.innerHTML = pageRows.map(row => {
      const tds = columns.map(col => `<td>${formatCell(col, row[col])}</td>`).join('');
      return `<tr>${tds}<td><div class="row-actions"><button class="mini-btn edit" data-edit="${row.__id}">Editar</button><button class="mini-btn delete" data-delete="${row.__id}">Excluir</button></div></td></tr>`;
    }).join('') || `<tr><td colspan="${columns.length+1}">Nenhum registro encontrado com os filtros atuais.</td></tr>`;

    els.tbody.querySelectorAll('[data-edit]').forEach(btn => btn.addEventListener('click', () => openEditor(btn.dataset.edit)));
    els.tbody.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', () => deleteRow(btn.dataset.delete)));

    els.tableInfo.textContent = `Aba atual: ${currentSheet}. Exibindo ${pageRows.length} de ${filteredRows.length} registro(s) filtrados.`;
    els.recordCountBadge.textContent = `${filteredRows.length} registro(s)`;
    els.pageText.textContent = `Página ${page} de ${totalPages}`;
  }

  function toggleSort(column){
    if(sortColumn !== column){ sortColumn = column; sortDirection = 'asc'; }
    else if(sortDirection === 'asc') sortDirection = 'desc';
    else if(sortDirection === 'desc'){ sortColumn = null; sortDirection = null; }
    else sortDirection = 'asc';
    page = 1;
    render();
  }

  function formatCell(col, value){
    const text = escapeHtml(normalizeValue(value) || '-');
    if(col.toUpperCase() === 'TIPO'){
      const v = normalizeValue(value).toUpperCase();
      if(v.includes('ADMISS')) return `<span class="tag tag-green">${text}</span>`;
      if(v.includes('ALTER')) return `<span class="tag tag-blue">${text}</span>`;
      if(v.includes('DESLIG')) return `<span class="tag tag-red">${text}</span>`;
      if(v.includes('PAUSA')) return `<span class="tag tag-blue">${text}</span>`;
      if(v.includes('AFAST')) return `<span class="tag tag-amber">${text}</span>`;
      return `<span class="tag tag-blue">${text}</span>`;
    }
    return text;
  }

  function openEditor(rowId){
    editingId = rowId;
    const meta = currentMeta();
    const row = rowId == null ? Object.fromEntries(meta.columns.map(c => [c, ''])) : cloneRow(meta.rows.find(r => r.__id === rowId) || {});
    els.modalTitle.textContent = rowId == null ? 'Novo registro' : 'Editar registro';
    els.formGrid.innerHTML = meta.columns.map(col => buildField(meta, row, col)).join('');
    els.modalBackdrop.classList.add('open');
  }

  function buildField(meta, row, col){
    const value = normalizeValue(row[col]);
    const options = [...new Set(meta.rows.map(r => normalizeValue(r[col])).filter(Boolean))].sort((a,b)=>a.localeCompare(b, 'pt-BR', {numeric:true}));
    const manyOptions = options.length >= 2;
    const isDate = ['DATA', 'DATA INÍCIO', 'DATA INICIO', 'DATA FINAL'].includes(col.toUpperCase());
    let control = '';
    if(isDate) control = `<input class="input editor-field" data-col="${escapeHtml(col)}" value="${escapeHtml(value)}" placeholder="dd/mm/aaaa" />`;
    else if(manyOptions && options.length <= 500) control = `<select class="select editor-field" data-col="${escapeHtml(col)}"><option value=""></option>${options.map(op => `<option ${op === value ? 'selected' : ''}>${escapeHtml(op)}</option>`).join('')}</select>`;
    else control = `<input class="input editor-field" data-col="${escapeHtml(col)}" value="${escapeHtml(value)}" />`;
    return `<div class="field"><label>${escapeHtml(col)}</label>${control}<div class="field-note">${manyOptions ? `${options.length} opção(ões) conhecidas nesta coluna` : 'Campo livre para preenchimento'}</div></div>`;
  }

  function closeEditor(){ els.modalBackdrop.classList.remove('open'); editingId = null; }

  function saveEditor(){
    const meta = currentMeta();
    const payload = {};
    els.formGrid.querySelectorAll('.editor-field').forEach(el => payload[el.dataset.col] = el.value.trim());
    if(editingId == null){
      payload.__id = `row_${nextRowId++}`;
      meta.rows.unshift(payload);
      historyStack.push({type:'add', sheet: currentSheet, rowId: payload.__id});
    } else {
      const idx = meta.rows.findIndex(r => r.__id === editingId);
      if(idx === -1) return closeEditor();
      const before = cloneRow(meta.rows[idx]);
      payload.__id = editingId;
      meta.rows[idx] = payload;
      historyStack.push({type:'edit', sheet: currentSheet, rowId: editingId, before});
    }
    renderSheetButtons();
    populateColumnSelect();
    populateValueSelect();
    render();
    closeEditor();
    showToast(editingId == null ? 'Novo registro incluído na sessão atual.' : 'Registro atualizado na sessão atual. Você pode desfazer a última ação.');
  }

  function deleteRow(rowId){
    const meta = currentMeta();
    const idx = meta.rows.findIndex(r => r.__id === rowId);
    if(idx === -1) return;
    if(!confirm('Deseja realmente excluir este registro da sessão atual?')) return;
    historyStack.push({type:'delete', sheet: currentSheet, index: idx, row: cloneRow(meta.rows[idx])});
    meta.rows.splice(idx, 1);
    renderSheetButtons();
    populateColumnSelect();
    populateValueSelect();
    render();
    showToast('Registro excluído da sessão atual. Você pode desfazer a última ação.');
  }

  function undoLastAction(){
    const action = historyStack.pop();
    if(!action){ showToast('Não há ação para desfazer.'); syncUndoButton(); return; }
    const meta = DATA[action.sheet];
    if(!meta) return;
    if(action.type === 'add'){
      const idx = meta.rows.findIndex(r => r.__id === action.rowId);
      if(idx !== -1) meta.rows.splice(idx, 1);
    } else if(action.type === 'edit'){
      const idx = meta.rows.findIndex(r => r.__id === action.rowId);
      if(idx !== -1) meta.rows[idx] = cloneRow(action.before);
    } else if(action.type === 'delete'){
      const insertAt = Math.min(action.index, meta.rows.length);
      meta.rows.splice(insertAt, 0, cloneRow(action.row));
    }
    renderSheetButtons();
    populateColumnSelect();
    populateValueSelect();
    render();
    showToast('Última ação desfeita com sucesso.');
  }

  function exportVisibleCSV(){
    const columns = currentMeta().columns;
    const rows = filteredRows.map(r => columns.map(c => csvValue(r[c])));
    const csv = [columns.map(csvValue).join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob(['\ufeff' + csv], {type:'text/csv;charset=utf-8;'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${slugify(currentSheet)}_visao_atual.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(a.href);
  }

  function csvValue(value){
    const v = normalizeValue(value);
    if(/[;"\n]/.test(v)) return `"${v.replace(/"/g, '""')}"`;
    return v;
  }

  function slugify(text){ return String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'').toLowerCase(); }
  function formatDate(d){ const dd = String(d.getDate()).padStart(2,'0'); const mm = String(d.getMonth()+1).padStart(2,'0'); const yyyy = d.getFullYear(); return `${dd}/${mm}/${yyyy}`; }
  function formatMonthYear(value){ const [y,m] = value.split('-'); return `${m}/${y}`; }
  function escapeHtml(str){ return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;'); }

  let toastTimer = null;
  function showToast(message){
    els.toast.textContent = message;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 3400);
  }
})();

// ==========================================
// СИСТЕМА АВТОРИЗАЦИИ И СОТРУДНИКОВ (МОК-БД)
// ==========================================
function getUsersDB() {
    const saved = localStorage.getItem('tgt_users_db');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('tgt_users_db', JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
}

const DEFAULT_LOCATIONS = [
    { code: '701', region: '7', city: 'Минск', type: 'SC', legal: 'ЗАО «ТГТ»', name: 'Главный СЦ', address: 'г. Минск, пр-т Дзержинского, 90, пом. 417', status: 'Активна' },
    { code: '702', region: '7', city: 'Минск', type: 'PPV', legal: 'ЗАО «ТГТ»', name: 'ППВ Дзержинского', address: 'г. Минск, ул. Кульман, 1', status: 'Активна' },
    { code: '451', region: '4', city: 'Гродно', type: 'ASC', legal: 'ООО «Салби-Плюс»', name: 'АСЦ Салби-Плюс', address: 'г. Гродно, ул. Ленина, 10', status: 'Активна' }
];

function getLocationsDB() {
    const saved = localStorage.getItem('tgt_locations_db');
    if (saved) return JSON.parse(saved);
    localStorage.setItem('tgt_locations_db', JSON.stringify(DEFAULT_LOCATIONS));
    return DEFAULT_LOCATIONS;
}

function saveLocationsDB(locs) {
    localStorage.setItem('tgt_locations_db', JSON.stringify(locs));
}

function saveUsersDB(users) {
    localStorage.setItem('tgt_users_db', JSON.stringify(users));
}

function getCurrentUser() {
    const userId = parseInt(localStorage.getItem('tgt_current_user_id'), 10);
    if (!userId) return null;
    const users = getUsersDB();
    const user = users.find(u => u.id === userId);
    if (!user || user.status !== 'active') {
        localStorage.removeItem('tgt_current_user_id');
        return null;
    }
    return user;
}

(function checkAuthGuard() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    const currentUser = getCurrentUser();

    if (page === 'login.html') {
        if (currentUser) window.location.replace('index.html');
    } else {
        if (!currentUser) window.location.replace('login.html');
    }
})();

function fillDemoLogin(login, pass) {
    const u = document.getElementById('login-username');
    const p = document.getElementById('login-password');
    if (u) u.value = login;
    if (p) p.value = pass;
}

function handleLogin(e) {
    e.preventDefault();
    const login = document.getElementById('login-username').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;
    const errorBox = document.getElementById('login-error');
    const errorText = document.getElementById('login-error-text');

    const users = getUsersDB();
    const user = users.find(u => u.login.toLowerCase() === login);

    if (!user || user.passwordHash !== 'hash_' + password) {
        errorText.innerText = 'Неверный логин или пароль.';
        errorBox.classList.remove('hidden');
        return;
    }

    if (user.status === 'blocked') {
        errorText.innerText = 'Учётная запись заблокирована. Обратитесь к администратору.';
        errorBox.classList.remove('hidden');
        return;
    }

    localStorage.setItem('tgt_current_user_id', user.id);
    window.location.href = 'index.html';
}

function logoutUser() {
    localStorage.removeItem('tgt_current_user_id');
    window.location.href = 'login.html';
}

// ==========================================
// БАЗА ДАННЫХ ЗАПЧАСТЕЙ И ЗАКАЗОВ
// ==========================================
const TODAY = new Date(2026, 10, 15);
const statusMap = ['ОЖИДАНИЕ', 'ДИАГНОСТИКА', 'В РЕМОНТЕ', 'ТЕСТИРОВАНИЕ', 'СБОРКА', 'ЗАВЕРШЕНО'];

let parts = [
    { id: 1, applianceId: 'R101-200', article: 'R-101-32', name: 'Редуктор для кухонного комбайна', img: 'https://mns-basket-cdn-02.geobasket.net/vol10561/part1056176/1056176429/images/c516x688/1.webp', cell: 'A-12', stock: 2, required: 1, expectedQty: 3, expectedDate: '2026-11-20', desc: 'Металлический планетарный редуктор.', note: 'Смазывать литиевой смазкой.', dishwasherSafe: '', dimensions: '12x8x8 см', history: [{ date: '10.11.2026', user: 'Инженер Петров', order: '#2611001-701' }], waitlist: [{ order: '#2611005-701', user: 'Инженер Иванов', date: '13.11.2026' }] },
    { id: 2, applianceId: 'R101-200', article: 'R-101-1', name: 'Чаша блендера, 1500 мл', img: 'https://mns-basket-cdn-02.geobasket.net/vol2207/part220762/220762646/images/c516x688/1.webp', cell: 'B-03', stock: 0, required: 3, expectedQty: 0, expectedDate: '', desc: 'Пластиковая чаша 1.5 л.', note: 'Хрупкий пластик.', dishwasherSafe: 'Да', dimensions: '15x15x25 см', history: [], waitlist: [{ order: '#2611002-702', user: 'Инженер Смирнов', date: '12.11.2026' }] },
    { id: 3, applianceId: 'R101-200', article: 'R-101-8', name: 'Нож для мясорубки', img: 'https://mns-basket-cdn-03.geobasket.net/vol2640/part264083/264083793/images/c516x688/1.webp', cell: 'A-08', stock: 13, required: 2, expectedQty: 0, expectedDate: '', desc: 'Нержавеющая сталь.', note: 'Меняется в паре с решеткой.', dishwasherSafe: 'Да', dimensions: '', history: [{ date: '14.11.2026', user: 'Инженер Иванов', order: '#2611003-701' }], waitlist: [] },
    { id: 4, applianceId: 'R101-200', article: 'R-101-12', name: 'Насадка пресс 4 в 1', img: 'https://mns-basket-cdn-03.geobasket.net/vol2771/part277104/277104282/images/c516x688/1.webp', cell: 'C-05', stock: 11, required: 0, expectedQty: 0, expectedDate: '', desc: 'Для печенья.', note: '', dishwasherSafe: 'Да', dimensions: '', history: [], waitlist: [] },
    { id: 5, applianceId: 'R101-200', article: 'R-101-19', name: 'Основная плата управления', img: 'https://mns-basket-cdn-04.geobasket.net/vol10561/part1056176/1056176413/images/c516x688/1.webp', cell: 'D-01', stock: 1, required: 0, expectedQty: 0, expectedDate: '', desc: 'Электронная плата.', note: 'Не бросать!', dishwasherSafe: '', dimensions: '', history: [], waitlist: [] },
    { id: 6, applianceId: 'R101-200', article: 'R-101-25', name: 'Зубчатый ремень', img: 'https://mns-basket-cdn-03.geobasket.net/vol2821/part282117/282117717/images/c516x688/1.webp', cell: 'B-07', stock: 5, required: 0, expectedQty: 0, expectedDate: '', desc: 'Ремень привода.', note: '', dishwasherSafe: '', dimensions: '', history: [], waitlist: [] }
];

const orders = [
    { id: '2611001-701', client: 'Иванов И.И.', phone: '+375291112233', device: 'R101-200', sn: '123456789', type: 'warranty', currentStep: 0, dateIn: '15.11.2026', deadline: '29.11.2026', engineer: 'Не назначен', diagnosis: { symptom: '', defect: '', text: '', neededParts: [], usedParts: [] }, stepLogs: {}, history: [{ time: '15.11.2026 09:00', user: 'Приемщик', text: 'Заказ создан.' }] },
    { id: '2611002-701', client: 'Петров П.П.', phone: '+375292223344', device: 'R101-200', sn: '987654321', type: 'paid', currentStep: 1, dateIn: '15.11.2026', deadline: '25.11.2026', engineer: 'Инженер Смирнов', diagnosis: { symptom: '', defect: '', text: '', neededParts: [], usedParts: [] }, stepLogs: {}, history: [] },
    { id: '2611003-701', client: 'Сидоров С.С.', phone: '+375293334455', device: 'R101-200', sn: '555666777', type: 'paid', currentStep: 2, dateIn: '12.11.2026', deadline: '20.11.2026', engineer: 'Инженер Петров', diagnosis: { symptom: 'T1', defect: 'Сгорел двигатель', text: 'Замена двигателя', neededParts: [], usedParts: [] }, stepLogs: {}, history: [] },
    { id: '2611004-702', client: 'ООО Ромашка', phone: '+375294445566', device: 'R101-200', sn: '111222333', type: 'warranty', currentStep: 3, dateIn: '10.11.2026', deadline: '24.11.2026', engineer: 'Инженер Петров', diagnosis: { symptom: 'T2', defect: 'Износ редуктора', text: 'Замена редуктора', neededParts: [], usedParts: [] }, stepLogs: {}, history: [] },
    { id: '2610998-701', client: 'Смирнов А.А.', phone: '+375295556677', device: 'R101-200', sn: '333444555', type: 'warranty', currentStep: 1, dateIn: '01.11.2026', deadline: '10.11.2026', engineer: 'Инженер Иванов', diagnosis: { symptom: '', defect: '', text: '', neededParts: [], usedParts: [] }, stepLogs: {}, history: [] },
    { id: 'RX-001451', client: 'WB Return', phone: '-', device: 'R101-200', sn: '999888777', type: 'b2b', currentStep: 4, dateIn: '05.11.2026', deadline: 'Без срока', engineer: 'Инженер Петров', diagnosis: { symptom: 'A1', defect: 'Разбита чаша', text: 'Замена чаши', neededParts: [], usedParts: [] }, stepLogs: {}, history: [] },
    { id: 'RX-001452', client: 'Ozon Return', phone: '-', device: 'R101-200', sn: '112233445', type: 'b2b', currentStep: 5, dateIn: '01.11.2026', deadline: 'Без срока', engineer: 'Инженер Смирнов', diagnosis: { symptom: 'A1', defect: 'Разбита чаша', text: 'Замена чаши', neededParts: [], usedParts: [] }, stepLogs: {}, history: [] }
];

const engineerHistoryDB = {
    'Петров И.И.': [{ order: '2610991-701', device: 'R101-200', work: 'Замена двигателя', date: '14.11.2026' }, { order: '2610995-701', device: 'R101-200', work: 'Чистка редуктора', date: '13.11.2026' }, { order: 'RX-001441', device: 'R101-200', work: 'Замена чаши, тест', date: '12.11.2026' }],
    'Смирнов А.В.': [{ order: '2610988-701', device: 'R101-200', work: 'Замена редуктора', date: '14.11.2026' }, { order: '2610992-701', device: 'R101-200', work: 'Диагностика, замена двигателя', date: '13.11.2026' }, { order: 'RX-001440', device: 'R101-200', work: 'Уценка, замена корпуса', date: '11.11.2026' }],
    'Иванов С.С.': [{ order: '2610990-701', device: 'R101-200', work: 'Замена чаши блендера', date: '15.11.2026' }, { order: '2610985-702', device: 'R101-200', work: 'Профилактика, смазка', date: '12.11.2026' }]
};

let activeOrder = null;
let currentAppliance = null;
let currentPartId = null;

// ==========================================
// ИНИЦИАЛИЗАЦИЯ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    renderSidebar();

    if (document.getElementById('queue-list')) renderQueue();
    if (document.getElementById('appliance-grid')) renderCatalog();
    if (document.getElementById('parts-grid')) initPartsPage();
    if (document.getElementById('detail-name-view')) initPartDetailsPage();
    if (document.getElementById('repair-stepper')) initOrderPage();

    if (document.getElementById('modal-stats')) {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('modal') === 'active') openStatsModal('active');
        if (urlParams.get('modal') === 'overdue') openStatsModal('overdue');
    }

    if (document.getElementById('locations-table-body')) renderLocationsTable();
    if (document.getElementById('users-table-body')) renderUsersTable();
    if (document.getElementById('brands-table-body')) { renderBrandsTable(); renderModelsTable(); }
    if (document.getElementById('ref-screen-brands')) refRender();
});

// ==========================================
// АНАЛИТИКА (index.html)
// ==========================================
function openStatsModal(type) {
    const modal = document.getElementById('modal-stats');
    if (!modal) return;
    const list = document.getElementById('stats-list');
    list.innerHTML = '';
    let filtered = [];
    if (type === 'active') {
        filtered = orders.filter(o => o.currentStep < 5);
        document.getElementById('stats-title').innerText = 'Заказы в работе';
    } else if (type === 'overdue') {
        filtered = orders.filter(o => {
            if (o.deadline === 'Без срока') return false;
            const p = o.deadline.split('.');
            const dl = new Date(p[2], p[1] - 1, p[0]);
            return dl < TODAY && o.currentStep < 5;
        });
        document.getElementById('stats-title').innerText = 'Просроченные заказы';
    }
    filtered.forEach(o => {
        list.innerHTML += `<tr onclick="window.location.href='order.html?id=${o.id}'" class="cursor-pointer hover:bg-blue-50"><td class="p-2 text-blue-600 font-bold">${o.id}</td><td class="p-2">${o.engineer}</td><td class="p-2 text-red-600">${o.deadline}</td></tr>`;
    });
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeStatsModal() {
    const modal = document.getElementById('modal-stats');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function openEngineerModal(name, count, avg) {
    document.getElementById('eng-modal-name').innerText = name;
    document.getElementById('eng-modal-stats').innerText = `Закрыто: ${count} • Среднее время: ${avg}`;
    const tbody = document.getElementById('eng-modal-tbody');
    tbody.innerHTML = '';
    const history = engineerHistoryDB[name] || [];
    if (history.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-slate-400">Нет завершенных заказов</td></tr>`;
    } else {
        history.forEach(job => {
            tbody.innerHTML += `<tr class="hover:bg-slate-50"><td class="p-2 font-mono text-blue-600 font-medium">${job.order}</td><td class="p-2 text-slate-600">${job.device}</td><td class="p-2 font-medium text-slate-800">${job.work}</td><td class="p-2 text-right text-slate-500">${job.date}</td></tr>`;
        });
    }
    document.getElementById('modal-eng').classList.remove('hidden');
    document.getElementById('modal-eng').classList.add('flex');
}

function closeEngineerModal() {
    const modal = document.getElementById('modal-eng');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// ==========================================
// ОЧЕРЕДЬ (queue.html)
// ==========================================
function renderQueue() {
    const tbody = document.getElementById('queue-list');
    if (!tbody) return;
    const q = (document.getElementById('global-search')?.value || '').toLowerCase();
    const st = document.getElementById('status-filter')?.value || '';
    const tp = document.getElementById('type-filter')?.value || '';
    const filtered = orders.filter(o =>
        (o.id.toLowerCase().includes(q) || o.sn.includes(q) || o.client.toLowerCase().includes(q)) &&
        (st === '' || statusMap[o.currentStep] === st) &&
        (tp === '' || o.type === tp)
    );
    const counter = document.getElementById('queue-counter');
    if (counter) counter.innerText = `Найдено: ${filtered.length}`;
    tbody.innerHTML = '';
    filtered.forEach(o => {
        let bClass = 'st-wait';
        if (o.currentStep === 1) bClass = 'st-diag';
        if (o.currentStep === 2) bClass = 'st-repair';
        if (o.currentStep === 3 || o.currentStep === 4) bClass = 'st-test';
        if (o.currentStep >= 5) bClass = 'st-ready';
        tbody.innerHTML += `
            <tr onclick="window.location.href='order.html?id=${o.id}'" class="hover:bg-blue-50 cursor-pointer">
                <td class="p-3 font-bold text-blue-600 text-sm">${o.id}<br><span class="text-xs text-slate-400 font-normal">${o.type}</span></td>
                <td class="p-3 text-sm">${o.client}<br><span class="text-xs text-slate-500">S/N: ${o.sn}</span></td>
                <td class="p-3 text-sm">${o.engineer}</td>
                <td class="p-3 text-sm text-red-600 font-medium">${o.deadline}</td>
                <td class="p-3"><span class="status-badge ${bClass}">${statusMap[o.currentStep]}</span></td>
            </tr>`;
    });
}

// ==========================================
// НАСТРОЙКИ (settings.html)
// ==========================================
function switchSettingsTab(t) {
    document.getElementById('settings-content-loc').classList.toggle('hidden', t !== 'loc');
    document.getElementById('settings-content-users').classList.toggle('hidden', t !== 'users');
    document.getElementById('stab-btn-loc').className = t === 'loc' ? 'tab-btn py-2 active text-sm' : 'tab-btn py-2 text-slate-500 text-sm';
    document.getElementById('stab-btn-users').className = t === 'users' ? 'tab-btn py-2 active text-sm' : 'tab-btn py-2 text-slate-500 text-sm';

    if (t === 'loc') renderLocationsTable();
    if (t === 'users') renderUsersTable();
}

function calcDate() {
    const daysEl = document.getElementById('days-input');
    const outEl = document.getElementById('deadline-date');
    if (!daysEl || !outEl) return;
    const days = parseInt(daysEl.value, 10) || 0;
    const deadline = new Date(TODAY.getTime());
    deadline.setDate(deadline.getDate() + days);
    outEl.value = deadline.toLocaleDateString('ru-RU');
}

function calcTotal() {
    const work = parseFloat(document.getElementById('cost-work')?.value) || 0;
    const partsCost = parseFloat(document.getElementById('cost-parts')?.value) || 0;
    const totalEl = document.getElementById('cost-total');
    if (totalEl) totalEl.value = `${(work + partsCost).toFixed(2)} BYN`;
}

function toggleClientType() {
    const type = document.getElementById('client-type')?.value;
    const legal = document.getElementById('legal-fields');
    if (legal) legal.classList.toggle('hidden', type !== 'legal');
}

function formatPhone(input) {
    let numbers = input.value.replace(/\D/g, '');
    if (numbers.startsWith('375')) numbers = numbers.substring(3);
    let formatted = '+375';
    if (numbers.length > 0) formatted += ' (' + numbers.substring(0, 2);
    if (numbers.length >= 2) formatted += ') ' + numbers.substring(2, 5);
    if (numbers.length >= 5) formatted += '-' + numbers.substring(5, 7);
    if (numbers.length >= 7) formatted += '-' + numbers.substring(7, 9);
    input.value = formatted;
}

function submitB2BForm(e) {
    e.preventDefault();
    const qty = parseInt(document.getElementById('b2b-qty')?.value, 10) || 1;
    const source = document.getElementById('b2b-source')?.value || 'B2B';
    const modelRaw = document.getElementById('b2b-model')?.value || 'R101-200';
    const barcode = document.getElementById('b2b-barcode')?.value.trim() || '-';
    const note = document.getElementById('b2b-note')?.value.trim() || '';
    const is1C = document.getElementById('sync-1c')?.checked || false;
    const user = getCurrentUser();
    const listDiv = document.getElementById('label-list');
    if (!listDiv) return;

    const modelClean = modelRaw.split(' ')[0].replace(/[()]/g, '');
    const existingRxNums = orders
        .filter(o => o.id && o.id.startsWith('RX-'))
        .map(o => parseInt(o.id.replace('RX-', ''), 10))
        .filter(n => !isNaN(n));
    const maxNum = existingRxNums.length ? Math.max(...existingRxNums) : 1450;

    const newOrdersIds = [];
    const today = new Date();
    const dateStr = today.toLocaleDateString('ru-RU');

    for (let i = 0; i < qty; i++) {
        const num = String(maxNum + 1 + i).padStart(6, '0');
        const orderId = `RX-${num}`;
        newOrdersIds.push(orderId);

        orders.unshift({
            id: orderId,
            client: `Возврат ${source}${is1C ? ' [1С]' : ''}`,
            phone: '-',
            device: modelClean,
            sn: barcode,
            type: 'b2b',
            currentStep: 0,
            dateIn: dateStr,
            deadline: 'Без срока',
            engineer: 'Не назначен',
            diagnosis: { symptom: '', defect: '', text: note, neededParts: [], usedParts: [] },
            stepLogs: {},
            history: [{
                time: today.toLocaleString('ru-RU'),
                userId: user ? user.id : null,
                user: user ? `${user.fullName} (ID: ${user.id})` : 'Приёмщик',
                text: `Возврат из ${source}. Примечание: ${note || '—'}`
            }]
        });
    }

    listDiv.innerHTML = '';
    newOrdersIds.forEach(id => {
        listDiv.innerHTML += `
            <div class="flex justify-between items-center border-b border-slate-200 pb-1 mb-1 last:border-0">
                <span class="font-bold">${id}</span>
                <span class="text-xs text-slate-500 bg-white border px-2 py-0.5 rounded">||| |||| || |||</span>
            </div>
        `;
    });

    const modal = document.getElementById('modal-labels');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeModal() {
    const modal = document.getElementById('modal-labels');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    alert('Все этикетки созданы. Товары оприходованы.');
    window.location.href = 'queue.html';
}

// ==========================================
// СКЛАД (catalog.html, parts.html, part-details.html)
// ==========================================
function renderCatalog(filterQuery = '') {
    const grid = document.getElementById('appliance-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const filtered = appliances.filter(a => a.name.toLowerCase().includes(filterQuery.toLowerCase()) || a.id.toLowerCase().includes(filterQuery.toLowerCase()));
    filtered.forEach(app => {
        grid.innerHTML += `<a href="parts.html?id=${app.id}" class="appliance-card"><div class="img-wrapper"><img src="${app.img}"></div><div class="p-3"><div class="text-xs font-bold text-blue-600 mb-1">${app.id}</div><div class="text-sm font-semibold leading-tight">${app.name}</div></div></a>`;
    });
}

function initPartsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    currentAppliance = urlParams.get('id') || 'R101-200';
    document.getElementById('parts-title').innerText = `Запчасти ${currentAppliance}`;
    renderPartsGrid();
    switchPartsTab('grid');
}

function renderPartsGrid() {
    const grid = document.getElementById('parts-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const appParts = parts.filter(p => p.applianceId === currentAppliance);
    document.getElementById('parts-subtitle').innerText = `Найдено позиций: ${appParts.length}`;
    appParts.forEach(part => {
        const stockClass = part.stock === 0 ? 'text-red-600' : 'text-slate-800';
        const reqClass = part.required > 0 ? 'text-orange-600' : 'text-slate-400';
        const articleHtml = part.article ? `<div class="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded inline-block mb-1">${part.article}</div>` : '';
        let dateStr = '';
        if (part.expectedDate) {
            const d = new Date(part.expectedDate);
            dateStr = ` к ${d.getDate().toString().padStart(2, '0')}.${(d.getMonth() + 1).toString().padStart(2, '0')}`;
        }
        const expectedHtml = part.expectedQty > 0 ? `<div class="text-sm text-green-600 mt-1 font-bold flex items-center"><i class="fa-solid fa-truck-fast mr-1"></i>+${part.expectedQty}${dateStr}</div>` : '';
        grid.innerHTML += `
            <a href="part-details.html?id=${part.id}" class="part-card">
                <div class="img-wrapper"><img src="${part.img}"></div>
                <div class="p-2 flex-1 flex flex-col">
                    <div class="text-sm font-bold leading-tight mb-1">${part.name}</div>
                    ${articleHtml}
                    <div class="text-[10px] text-slate-400 font-mono mt-0.5">Ячейка: ${part.cell || '—'}</div>
                    ${expectedHtml}
                    <div class="part-stats mt-auto pt-2">
                        <div><div class="text-[9px] text-slate-500 uppercase font-bold">Склад</div><div class="text-base font-bold ${stockClass}">${part.stock}</div></div>
                        <div class="text-right"><div class="text-[9px] text-slate-500 uppercase font-bold">Нужно</div><div class="text-base font-bold ${reqClass}">${part.required > 0 ? part.required : '-'}</div></div>
                    </div>
                </div>
            </a>`;
    });
}

function switchPartsTab(tabId) {
    document.getElementById('parts-tab-content-grid').classList.add('hidden');
    document.getElementById('parts-tab-content-info').classList.add('hidden');
    document.getElementById('ptab-btn-grid').className = 'pb-2 text-lg font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent';
    document.getElementById('ptab-btn-info').className = 'pb-2 text-lg font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent';
    document.getElementById(`parts-tab-content-${tabId}`).classList.remove('hidden');
    document.getElementById(`ptab-btn-${tabId}`).className = 'pb-2 text-lg font-medium text-blue-600 border-b-2 border-blue-600';
    if (tabId === 'info') {
        renderSpecsView();
        renderNotesView();
        toggleSpecsEditMode(false);
    }
}

function renderSpecsView() {
    const container = document.getElementById('specs-view-mode');
    const specs = modelSpecs[currentAppliance] || [];
    container.innerHTML = specs.length === 0 ? `<div class="text-slate-400 italic py-4 text-center">Нет характеристик</div>` : '';
    specs.forEach(spec => {
        container.innerHTML += `<div class="grid grid-cols-[250px_1fr] py-3 items-center"><div class="text-slate-500 font-medium pr-4">${spec.key}</div><div class="text-slate-800 text-base">${spec.value}</div></div>`;
    });
}

function renderNotesView() {
    const container = document.getElementById('notes-view-mode');
    const notes = modelNotes[currentAppliance] || '';
    container.innerHTML = notes.trim() === '' ? `<span class="text-slate-400 italic">Нет заметок</span>` : notes;
}

function toggleSpecsEditMode(edit) {
    document.getElementById('specs-view-actions').classList.toggle('hidden', edit);
    document.getElementById('specs-edit-actions').classList.toggle('hidden', !edit);
    document.getElementById('specs-view-mode').classList.toggle('hidden', edit);
    document.getElementById('specs-edit-mode').classList.toggle('hidden', !edit);
    document.getElementById('notes-view-mode').classList.toggle('hidden', edit);
    document.getElementById('notes-edit-mode').classList.toggle('hidden', !edit);
    if (edit) {
        renderSpecsEdit();
        document.getElementById('notes-edit-textarea').value = modelNotes[currentAppliance] || '';
    }
}

function renderSpecsEdit() {
    const list = document.getElementById('specs-edit-list');
    const specs = modelSpecs[currentAppliance] || [];
    list.innerHTML = '';
    specs.forEach((spec, index) => {
        list.innerHTML += `<div class="flex space-x-3 items-center"><input type="text" value="${spec.key}" id="spec-key-${index}" class="w-1/3 border rounded p-2 text-sm"><input type="text" value="${spec.value}" id="spec-value-${index}" class="flex-1 border rounded p-2 text-sm"><button onclick="removeSpecRow(${index})" class="text-red-500 hover:text-red-700 p-2"><i class="fa-solid fa-trash-can"></i></button></div>`;
    });
}

function addSpecRow() {
    collectCurrentEditSpecs();
    if (!modelSpecs[currentAppliance]) modelSpecs[currentAppliance] = [];
    modelSpecs[currentAppliance].push({ key: '', value: '' });
    renderSpecsEdit();
}

function removeSpecRow(index) {
    collectCurrentEditSpecs();
    modelSpecs[currentAppliance].splice(index, 1);
    renderSpecsEdit();
}

function collectCurrentEditSpecs() {
    const rows = document.querySelectorAll('#specs-edit-list > div');
    if (rows.length === 0) return;
    const updatedSpecs = [];
    rows.forEach((row, index) => {
        const keyInput = document.getElementById(`spec-key-${index}`);
        const valInput = document.getElementById(`spec-value-${index}`);
        if (keyInput && valInput) updatedSpecs.push({ key: keyInput.value.trim(), value: valInput.value.trim() });
    });
    modelSpecs[currentAppliance] = updatedSpecs;
}

function saveSpecsAndNotes() {
    collectCurrentEditSpecs();
    modelSpecs[currentAppliance] = modelSpecs[currentAppliance].filter(spec => spec.key !== '' || spec.value !== '');
    modelNotes[currentAppliance] = document.getElementById('notes-edit-textarea').value;
    toggleSpecsEditMode(false);
    renderSpecsView();
    renderNotesView();
}

function initPartDetailsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = parseInt(urlParams.get('id'), 10);
    const part = parts.find(x => x.id === id) || parts[0];
    populatePartData(part);
}

function populatePartData(part) {
    currentPartId = part.id;
    document.getElementById('detail-img').src = part.img;
    document.getElementById('detail-article-view').innerText = part.article || 'Нет артикула';
    document.getElementById('detail-name-view').innerText = part.name;
    document.getElementById('detail-desc-view').innerText = part.desc || 'Описание отсутствует';
    document.getElementById('detail-note-view').innerText = part.note || 'Нет заметок';
    document.getElementById('detail-stock-view').innerText = part.stock;
    document.getElementById('detail-required').innerText = part.required;

    let cellView = document.getElementById('detail-cell-view');
    if (!cellView) {
        const parent = document.getElementById('detail-stock-view').closest('.divide-y');
        if (parent) {
            const newRow = document.createElement('div');
            newRow.className = 'p-3 flex justify-between items-center';
            newRow.innerHTML = `<span class="text-slate-500 font-medium">Ячейка</span><span id="detail-cell-view" class="text-base font-mono font-bold text-blue-700">—</span>`;
            parent.appendChild(newRow);
        }
    }
    document.getElementById('detail-cell-view').innerText = part.cell || '—';

    const expDiv = document.getElementById('detail-expected-view');
    if (part.expectedQty > 0) {
        const dateStr = part.expectedDate ? `<span class="text-[11px] text-slate-500 mt-0.5">${new Date(part.expectedDate).toLocaleDateString('ru-RU')}</span>` : '';
        expDiv.innerHTML = `<span class="text-base font-bold text-green-600">+${part.expectedQty} шт.</span>${dateStr}`;
    } else {
        expDiv.innerHTML = `<span class="text-base font-bold text-slate-400">Нет</span>`;
    }

    const extraView = document.getElementById('detail-extra-fields-view');
    const wrapperDish = document.getElementById('wrapper-dishwasher-view');
    const wrapperDim = document.getElementById('wrapper-dimensions-view');
    wrapperDish.classList.toggle('hidden', !part.dishwasherSafe);
    wrapperDim.classList.toggle('hidden', !part.dimensions);
    extraView.classList.toggle('hidden', !part.dishwasherSafe && !part.dimensions);
    document.getElementById('detail-dishwasher-view').innerText = part.dishwasherSafe;
    document.getElementById('detail-dimensions-view').innerText = part.dimensions;
    renderHistory(part.history);
    renderWaitlist(part.waitlist);
    switchDetailTab('history');
}

function toggleEditMode(edit) {
    document.getElementById('view-mode-actions').classList.toggle('hidden', edit);
    document.getElementById('edit-mode-actions').classList.toggle('hidden', !edit);
    document.getElementById('detail-article-view').classList.toggle('hidden', edit);
    document.getElementById('detail-article-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-name-view').classList.toggle('hidden', edit);
    document.getElementById('detail-name-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-desc-view').classList.toggle('hidden', edit);
    document.getElementById('detail-desc-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-note-view').classList.toggle('hidden', edit);
    document.getElementById('detail-note-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-stock-view').classList.toggle('hidden', edit);
    document.getElementById('detail-stock-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-expected-view-container').classList.toggle('hidden', edit);
    document.getElementById('detail-expected-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-extra-fields-edit').classList.toggle('hidden', !edit);
    document.getElementById('detail-extra-fields-view').classList.toggle('hidden', edit);
    if (edit) {
        const part = parts.find(p => p.id === currentPartId);
        document.getElementById('detail-article-edit').value = part.article || '';
        document.getElementById('detail-name-edit').value = part.name;
        document.getElementById('detail-desc-edit').value = part.desc || '';
        document.getElementById('detail-note-edit').value = part.note || '';
        document.getElementById('detail-stock-edit').value = part.stock;
        document.getElementById('edit-expected-qty').value = part.expectedQty || '';
        document.getElementById('edit-expected-date').value = part.expectedDate || '';
        document.getElementById('detail-dishwasher-edit').value = part.dishwasherSafe || '';
        document.getElementById('detail-dimensions-edit').value = part.dimensions || '';
        const cellEdit = document.getElementById('detail-cell-edit');
        if (cellEdit) cellEdit.value = part.cell || '';
    }
}

function savePartDetails() {
    const part = parts.find(p => p.id === currentPartId);
    if (!part) return;
    part.article = document.getElementById('detail-article-edit').value.trim();
    part.name = document.getElementById('detail-name-edit').value.trim();
    part.desc = document.getElementById('detail-desc-edit').value.trim();
    part.note = document.getElementById('detail-note-edit').value.trim();
    part.stock = parseInt(document.getElementById('detail-stock-edit').value, 10) || 0;
    part.expectedQty = parseInt(document.getElementById('edit-expected-qty').value, 10) || 0;
    part.expectedDate = document.getElementById('edit-expected-date').value;
    part.dishwasherSafe = document.getElementById('detail-dishwasher-edit').value;
    part.dimensions = document.getElementById('detail-dimensions-edit').value.trim();
    const cellField = document.getElementById('detail-cell-edit');
    if (cellField) part.cell = cellField.value.trim();
    populatePartData(part);
    toggleEditMode(false);
}

function renderHistory(history) {
    const tbody = document.getElementById('detail-history-body');
    tbody.innerHTML = '';
    if (history && history.length > 0) {
        history.forEach(h => {
            tbody.innerHTML += `<tr><td class="py-2 px-3 font-medium"><span class="text-blue-600 cursor-pointer" onclick="alert('Переход к заказу ${h.order}')">${h.order}</span></td><td class="py-2 px-3 text-slate-600">${h.date}</td><td class="py-2 px-3 text-slate-500">${h.user}</td></tr>`;
        });
    } else {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-slate-400">Нет записей</td></tr>`;
    }
}

function renderWaitlist(waitlist) {
    const tbody = document.getElementById('detail-waitlist-body');
    const noWait = document.getElementById('no-waitlist');
    tbody.innerHTML = '';
    if (waitlist && waitlist.length > 0) {
        noWait.classList.add('hidden');
        waitlist.forEach(w => {
            tbody.innerHTML += `<tr><td class="py-2 px-3 font-medium"><span class="text-blue-600 cursor-pointer" onclick="alert('Переход к заказу ${w.order}')">${w.order}</span></td><td class="py-2 px-3 text-slate-600">${w.date}</td><td class="py-2 px-3 text-slate-500">${w.user}</td></tr>`;
        });
    } else {
        noWait.classList.remove('hidden');
    }
}

function switchDetailTab(tab) {
    document.getElementById('dtab-content-history').classList.add('hidden');
    document.getElementById('dtab-content-waitlist').classList.add('hidden');
    document.getElementById('dtab-btn-history').className = 'pb-2 text-lg font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent';
    document.getElementById('dtab-btn-waitlist').className = 'pb-2 text-lg font-medium text-slate-500 hover:text-slate-800 border-b-2 border-transparent';
    document.getElementById(`dtab-content-${tab}`).classList.remove('hidden');
    document.getElementById(`dtab-btn-${tab}`).className = 'pb-2 text-lg font-medium text-blue-600 border-b-2 border-blue-600';
}

// ==========================================
// РЕМОНТ (order.html)
// ==========================================
function initOrderPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');
    activeOrder = orders.find(o => o.id === orderId) || orders[0];
    activeOrder.diagnosis = activeOrder.diagnosis || { symptom: '', defect: '', text: '', neededParts: [], usedParts: [] };
    activeOrder.diagnosis.neededParts = activeOrder.diagnosis.neededParts || [];
    activeOrder.diagnosis.usedParts = activeOrder.diagnosis.usedParts || [];

    document.getElementById('det-order-number').innerText = activeOrder.id;
    document.getElementById('det-device-info').innerText = `RageX ${activeOrder.device} • S/N: ${activeOrder.sn}`;
    document.getElementById('det-date').innerText = activeOrder.dateIn;
    document.getElementById('det-deadline').innerText = activeOrder.deadline;

    const remBadge = document.getElementById('det-remaining');
    if (activeOrder.deadline === 'Без срока') {
        remBadge.innerText = '-';
        remBadge.className = 'font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded';
    } else {
        const p = activeOrder.deadline.split('.');
        const dl = new Date(p[2], p[1] - 1, p[0]);
        const diff = Math.ceil((dl - TODAY) / (1000 * 60 * 60 * 24));
        remBadge.innerText = `${diff} дней`;
        remBadge.className = diff <= 3 ? 'font-bold text-white bg-red-500 px-2 py-0.5 rounded' : 'font-bold text-white bg-green-500 px-2 py-0.5 rounded';
    }

    renderStepper();
    switchMainTab('work');
    renderLogs();
    syncStaticTabs();
}

function renderStepper() {
    const container = document.getElementById('repair-stepper');
    if (!container) return;
    container.innerHTML = '';
    const steps = ['Ожидание', 'Диагностика', 'Ремонт', 'Тест', 'Сборка', 'Завершено'];

    const statusBadge = document.getElementById('header-status');
    statusBadge.innerText = statusMap[activeOrder.currentStep];
    let bClass = 'st-wait';
    if (activeOrder.currentStep === 1) bClass = 'st-diag';
    if (activeOrder.currentStep === 2) bClass = 'st-repair';
    if (activeOrder.currentStep === 3 || activeOrder.currentStep === 4) bClass = 'st-test';
    if (activeOrder.currentStep === 5) bClass = 'st-ready';
    statusBadge.className = `status-badge text-lg ${bClass}`;

    steps.forEach((title, index) => {
        let cls = 'pending';
        if (index < activeOrder.currentStep) cls = 'completed';
        if (index === activeOrder.currentStep) cls = 'active';

        const markerContent = index < activeOrder.currentStep ? '<i class="fa-solid fa-check"></i>' : '';
        const isClickable = index <= activeOrder.currentStep;
        const clickAttr = isClickable ? `onclick="showStepDetails(${index})"` : '';
        const cursorClass = isClickable ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default';

        container.innerHTML += `
            <div class="step-item ${cls} ${cursorClass}" ${clickAttr}>
                <div class="step-marker">${markerContent}</div>
                <div class="step-title">${title}</div>
            </div>
        `;
    });
}

function showStepDetails(index) {
    const log = activeOrder.stepLogs[index];
    const modal = document.getElementById('modal-step-info');
    const stepsTitle = ['Ожидание', 'Диагностика', 'Ремонт', 'Тестирование', 'Сборка', 'Завершено'];
    document.getElementById('step-modal-title').innerText = stepsTitle[index];
    if (log) {
        document.getElementById('step-modal-time').innerText = log.time;
        document.getElementById('step-modal-user').innerText = log.user;
        document.getElementById('step-modal-desc').innerText = log.desc;
    } else {
        document.getElementById('step-modal-time').innerText = 'Не завершен';
        document.getElementById('step-modal-user').innerText = '-';
        document.getElementById('step-modal-desc').innerText = 'Этап еще не пройден.';
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeStepModal() {
    const modal = document.getElementById('modal-step-info');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function switchMainTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.getElementById(`content-${tabId}`).classList.remove('hidden');
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.className = 'tab-btn px-5 py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 whitespace-nowrap';
    });
    document.getElementById(`tab-btn-${tabId}`).className = 'tab-btn px-5 py-3 text-sm font-bold border-b-2 border-blue-600 text-blue-600 whitespace-nowrap';
    if (tabId === 'work') renderWorkArea();
}

function renderWorkArea() {
    const container = document.getElementById('work-area');
    if (!container) return;
    const step = activeOrder.currentStep;
    const user = getCurrentUser();

    if (step === 0) {
        container.innerHTML = `
            <div class="text-center py-10">
                <i class="fa-solid fa-box text-6xl text-slate-300 mb-4"></i>
                <h3 class="text-xl font-bold text-slate-800 mb-2">Устройство ожидает</h3>
                <button onclick="takeToDiagnostics()" class="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-md transition">Взять в диагностику</button>
            </div>
        `;
        return;
    }

    if (step === 1) {
        const model = modelsDB.find(m => m.sku === activeOrder.device);
        const allParts = model ? model.parts : [];
        const needed = activeOrder.diagnosis.neededParts || [];
        const desk = user ? getDeskParts(user.id) : [];

        let neededRows = '';
        if (needed.length === 0) {
            neededRows = `<tr><td colspan="4" class="text-center text-slate-400 py-6 italic">Детали пока не выбраны</td></tr>`;
        } else {
            needed.forEach(p => {
                const onDesk = desk.some(d => d.article === p.article);
                const cell = onDesk
                    ? `<span class="text-emerald-600 font-bold">На вашем столе</span>`
                    : `<span class="text-slate-700 font-mono">${p.cell || '—'}</span>`;
                neededRows += `
                    <tr class="hover:bg-slate-50">
                        <td class="p-3 font-mono text-xs text-slate-600">${p.article}</td>
                        <td class="p-3 font-medium">${p.name}</td>
                        <td class="p-3">${cell}</td>
                        <td class="p-3 text-right">
                            <button type="button" onclick="removeNeededPart(${p.id})" class="text-red-500 hover:text-red-700 text-xs" title="Убрать"><i class="fa-solid fa-xmark"></i></button>
                        </td>
                    </tr>
                `;
            });
        }

        const datalistOptions = allParts
            .filter(p => !needed.some(n => n.id === p.id))
            .map(p => `<option value="${p.article} — ${p.name}">`).join('');

        container.innerHTML = `
            <h3 class="text-xl font-bold text-slate-800 mb-4">Результат диагностики</h3>
            <div class="space-y-5">
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <label class="block text-sm font-bold text-slate-700 mb-2">
                        <i class="fa-solid fa-list-check mr-2 text-blue-600"></i>Нужные детали для ремонта
                    </label>
                    <div class="flex gap-2 mb-3">
                        <input list="model-parts-list" id="needed-part-input"
                            placeholder="Начните вводить артикул или название детали..."
                            class="flex-1 border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 bg-white">
                        <datalist id="model-parts-list">${datalistOptions}</datalist>
                        <button type="button" onclick="addNeededPartFromInput()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition shrink-0">
                            <i class="fa-solid fa-plus mr-1"></i> Добавить
                        </button>
                    </div>
                    <table class="w-full text-sm bg-white rounded-lg border border-slate-200 overflow-hidden">
                        <thead class="bg-slate-50 text-slate-500 text-xs uppercase">
                            <tr>
                                <th class="p-2 text-left w-24">Артикул</th>
                                <th class="p-2 text-left">Наименование</th>
                                <th class="p-2 text-left w-32">Ячейка</th>
                                <th class="p-2 w-10"></th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">${neededRows}</tbody>
                    </table>
                    <p class="text-xs text-slate-500 mt-2">
                        <i class="fa-solid fa-info-circle mr-1"></i>
                        Возьмите детали с указанных ячеек и нажмите «Я взял детали, приступить к ремонту». Если деталь уже на вашем столе — программа это подскажет.
                    </p>
                </div>

                <div>
                    <label class="block text-sm font-bold text-slate-700 mb-1">Заключение инженера</label>
                    <textarea id="defect-text" class="w-full border border-slate-300 rounded-lg p-3 text-sm h-24 outline-none focus:border-blue-500" placeholder="Опишите выявленные проблемы...">${activeOrder.diagnosis.text || ''}</textarea>
                </div>

                <div class="pt-4 border-t flex justify-end">
                    <button type="button" onclick="confirmPartsTaken()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm shadow-sm transition">
                        <i class="fa-solid fa-hand-holding mr-2"></i> Я взял детали, приступить к ремонту
                    </button>
                </div>
            </div>
        `;
        return;
    }

    if (step === 2) {
        const needed = activeOrder.diagnosis.neededParts || [];
        const used = activeOrder.diagnosis.usedParts || [];
        const desk = user ? getDeskParts(user.id) : [];

        let rowsHtml = '';
        if (needed.length === 0) {
            rowsHtml = `<tr><td colspan="4" class="text-center text-slate-400 py-6 italic">Детали не выбирались — ремонт без замены ЗЧ</td></tr>`;
        } else {
            needed.forEach(p => {
                const isUsed = used.some(u => u.id === p.id);
                const onDesk = desk.some(d => d.article === p.article);
                const cellInfo = onDesk
                    ? `<span class="text-emerald-600 font-bold text-xs">На вашем столе</span>`
                    : `<span class="text-slate-500 font-mono text-xs">Ячейка ${p.cell || '—'}</span>`;
                rowsHtml += `
                    <tr class="hover:bg-slate-50">
                        <td class="p-3 font-mono text-xs">${p.article}</td>
                        <td class="p-3 font-medium">${p.name}</td>
                        <td class="p-3">${cellInfo}</td>
                        <td class="p-3 text-center">
                            <label class="inline-flex items-center cursor-pointer">
                                <input type="checkbox" class="w-5 h-5 text-blue-600 rounded" ${isUsed ? 'checked' : ''} onchange="togglePartUsed(${p.id}, this.checked)">
                                <span class="ml-2 text-xs">${isUsed ? 'Использована' : 'Не пригодилась'}</span>
                            </label>
                        </td>
                    </tr>
                `;
            });
        }

        container.innerHTML = `
            <h3 class="text-xl font-bold text-slate-800 mb-4">Выполнение ремонта</h3>
            <p class="text-sm text-slate-500 mb-4">Отметьте, какие детали вы <b>действительно использовали</b>. Если деталь не пригодилась — снимите галочку и выберите действие.</p>

            <div class="bg-white border border-slate-200 rounded-lg overflow-hidden mb-6">
                <table class="w-full text-sm">
                    <thead class="bg-slate-50 text-slate-500 text-xs uppercase">
                        <tr>
                            <th class="p-2 text-left w-24">Артикул</th>
                            <th class="p-2 text-left">Наименование</th>
                            <th class="p-2 text-left w-32">Ячейка</th>
                            <th class="p-2 text-center w-40">Статус</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">${rowsHtml}</tbody>
                </table>
            </div>

            <div class="flex justify-end">
                <button type="button" onclick="finishRepair()" class="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-bold shadow-md transition">
                    <i class="fa-solid fa-wrench mr-2"></i> Ремонт выполнен
                </button>
            </div>
        `;
        return;
    }

    if (step === 3) {
        container.innerHTML = `
            <h3 class="text-xl font-bold text-slate-800 mb-4">Тестирование</h3>
            <div class="flex space-x-4 mt-8">
                <button type="button" onclick="testFailed()" class="flex-1 bg-red-100 text-red-800 border border-red-300 py-4 rounded-lg font-bold">Проблема осталась</button>
                <button type="button" onclick="testPassed()" class="flex-1 bg-green-600 text-white py-4 rounded-lg font-bold shadow-md">Все работает</button>
            </div>
        `;
        return;
    }

    if (step === 4) {
        const kitItems = modelKit[activeOrder.device] || [];
        let checkboxes = '';
        kitItems.forEach(item => {
            checkboxes += `<label class="flex items-center p-3 border rounded-lg bg-white cursor-pointer hover:bg-slate-50 mb-2"><input type="checkbox" checked class="w-5 h-5 text-green-600 rounded kit-checkbox" onchange="checkKitStatus()"><span class="ml-3 text-base text-slate-700">${item}</span></label>`;
        });
        container.innerHTML = `
            <h3 class="text-xl font-bold text-slate-800 mb-4">Сборка и комплектация</h3>
            <div id="kit-list" class="space-y-2 mb-4">${checkboxes}</div>
            <div id="missing-part-alert" class="hidden bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                <div class="text-yellow-800 font-bold mb-2"><i class="fa-solid fa-triangle-exclamation mr-2"></i> В комплекте не хватает деталей!</div>
                <div class="flex space-x-3">
                    <button type="button" onclick="requestMissingPart()" class="bg-white border border-yellow-300 text-yellow-800 px-4 py-2 rounded text-sm font-bold hover:bg-yellow-100 transition">Запросить со склада</button>
                    <button type="button" onclick="sendAsIs()" id="btn-send-as-is" class="bg-yellow-500 text-white px-4 py-2 rounded text-sm font-bold hover:bg-yellow-600 transition">Отправить как есть</button>
                </div>
            </div>
            <div class="flex justify-end mt-6"><button type="button" id="btn-finish-repair" onclick="completeRepair()" class="bg-slate-800 text-white px-8 py-3 rounded-lg font-bold shadow-md">Завершить ремонт</button></div>
        `;
        const btnAsIs = document.getElementById('btn-send-as-is');
        if (activeOrder.type === 'b2b') {
            btnAsIs.innerText = 'Отправить на уценку';
            btnAsIs.className = 'bg-purple-600 text-white px-4 py-2 rounded text-sm font-bold hover:bg-purple-700 transition';
        } else {
            btnAsIs.innerText = 'Согласовать с клиентом (как есть)';
        }
        return;
    }

    if (step === 5) {
        container.innerHTML = `
            <div class="text-center py-10">
                <h3 class="text-2xl font-bold text-green-600 mb-2">Ремонт завершен!</h3>
                <p class="text-slate-500 mb-6">Перейдите на вкладку "Выдача" для закрытия заказа.</p>
                <button type="button" onclick="switchMainTab('issue')" class="bg-blue-600 text-white px-6 py-2 rounded-lg">К выдаче</button>
            </div>
        `;
    }
}

function takeToDiagnostics() {
    if (!activeOrder) return;
    const user = getCurrentUser();
    const authorLabel = user ? `${user.fullName} (ID: ${user.id})` : 'Инженер';

    if (user && (!activeOrder.engineer || activeOrder.engineer === 'Не назначен')) {
        activeOrder.engineer = user.fullName;
    }

    activeOrder.stepLogs = activeOrder.stepLogs || {};
    activeOrder.stepLogs[0] = {
        time: new Date().toLocaleString('ru-RU'),
        user: authorLabel,
        desc: 'Устройство взято со стеллажа и передано на диагностику.'
    };

    activeOrder.currentStep = 1;
    addLog('Взял устройство со стеллажа в диагностику.');
    updateUI();
}

function finishRepair() {
    const user = getCurrentUser();
    const authorName = user ? `${user.fullName} (ID: ${user.id})` : 'Инженер';
    const usedNames = (activeOrder.diagnosis.usedParts || []).map(p => p.name).join(', ') || '—';
    activeOrder.stepLogs[2] = {
        time: new Date().toLocaleString('ru-RU'),
        user: authorName,
        desc: `Использованы ЗЧ: ${usedNames}`
    };
    activeOrder.currentStep = 3;
    addLog(`Ремонт выполнен. Использовано: ${usedNames}.`);
    updateUI();
}

function testPassed() {
    activeOrder.stepLogs[3] = { time: new Date().toLocaleString('ru-RU'), user: 'Инженер', desc: 'Тест пройден.' };
    activeOrder.currentStep = 4;
    addLog('Тест пройден.');
    updateUI();
}

function testFailed() {
    activeOrder.currentStep = 1;
    addLog('Тест не пройден. Возврат на диагностику.');
    updateUI();
}

function checkKitStatus() {
    const checkboxes = document.querySelectorAll('.kit-checkbox');
    const allChecked = Array.from(checkboxes).every(cb => cb.checked);
    const alertBox = document.getElementById('missing-part-alert');
    const finishBtn = document.getElementById('btn-finish-repair');
    if (allChecked) {
        alertBox.classList.add('hidden');
        finishBtn.disabled = false;
        finishBtn.classList.remove('opacity-50', 'cursor-not-allowed');
    } else {
        alertBox.classList.remove('hidden');
        finishBtn.disabled = true;
        finishBtn.classList.add('opacity-50', 'cursor-not-allowed');
    }
}

function requestMissingPart() {
    alert('Запрос отправлен на склад.');
    document.querySelectorAll('.kit-checkbox').forEach(cb => { cb.checked = true; });
    checkKitStatus();
    addLog('Запрошена недостающая комплектация.');
}

function sendAsIs() {
    if (activeOrder.type === 'b2b') {
        const reason = prompt('Укажите причину уценки:', 'Неполная комплектация');
        if (reason !== null) {
            addLog(`Оформлена уценка B2B. Причина: ${reason}`);
            alert('Товар на уценку.');
            completeRepair();
        }
    } else {
        if (confirm('Клиент согласен забрать в неполной комплектации?')) {
            addLog('Согласие клиента получено.');
            completeRepair();
        }
    }
}

function completeRepair() {
    activeOrder.stepLogs[4] = { time: new Date().toLocaleString('ru-RU'), user: 'Инженер', desc: 'Сборка завершена.' };
    activeOrder.currentStep = 5;
    addLog('Ремонт завершен. Готов к выдаче.');
    updateUI();
    const locked = document.getElementById('issue-locked');
    const unlocked = document.getElementById('issue-unlocked');
    if (locked) locked.classList.add('hidden');
    if (unlocked) unlocked.classList.remove('hidden');
    setupIssueTab();
}

function setupIssueTab() {
    if (activeOrder.type === 'b2b') {
        document.getElementById('issue-client-block')?.classList.add('hidden');
        document.getElementById('issue-b2b-block')?.classList.remove('hidden');
    } else {
        document.getElementById('issue-client-block')?.classList.remove('hidden');
        document.getElementById('issue-b2b-block')?.classList.add('hidden');
    }
}

function toggleB2BDefects() {
    const isDiscount = document.querySelector('input[name="b2b_condition"][value="discount"]')?.checked;
    document.getElementById('b2b-defects-block')?.classList.toggle('hidden', !isDiscount);
}

function addLog(text) {
    if (!activeOrder) return;
    const user = getCurrentUser();
    const authorLabel = user ? `${user.fullName} (ID: ${user.id})` : 'Система';
    activeOrder.history.unshift({
        time: new Date().toLocaleString('ru-RU'),
        userId: user ? user.id : null,
        user: authorLabel,
        text
    });
}

function updateUI() {
    renderStepper();
    renderWorkArea();
    renderLogs();
    syncStaticTabs();
}

function renderLogs() {
    const list = document.getElementById('logs-list');
    if (!list || !activeOrder) return;
    list.innerHTML = '';
    activeOrder.history.forEach(log => {
        list.innerHTML += `
            <div class="flex border-b border-slate-200 pb-3 mb-3 last:border-0">
                <div class="w-36 text-xs text-slate-500 font-mono pt-1 shrink-0">${log.time}</div>
                <div class="flex-1">
                    <div class="text-sm font-bold text-slate-800 mb-0.5">${log.user}</div>
                    <div class="text-sm text-slate-600">${log.text}</div>
                </div>
            </div>
        `;
    });
}

function syncStaticTabs() {
    if (!activeOrder || !activeOrder.diagnosis) return;
    const symEl = document.getElementById('static-symptom');
    const defEl = document.getElementById('static-defect');
    const txtEl = document.getElementById('static-diag-text');
    if (symEl) symEl.value = activeOrder.diagnosis.symptom || '';
    if (defEl) defEl.value = activeOrder.diagnosis.defect || '';
    if (txtEl) txtEl.value = activeOrder.diagnosis.text || '';

    const partsTbody = document.getElementById('static-parts-table');
    if (!partsTbody) return;
    partsTbody.innerHTML = '';

    const list = activeOrder.diagnosis.usedParts?.length ? activeOrder.diagnosis.usedParts : (activeOrder.diagnosis.neededParts || []);
    if (list.length > 0) {
        list.forEach(part => {
            partsTbody.innerHTML += `
                <tr class="hover:bg-slate-50 transition border-b border-slate-100">
                    <td class="p-4 flex items-center">
                        <div class="w-24 h-24 bg-white border border-slate-200 rounded-lg flex items-center justify-center mr-4 shrink-0 p-2">
                            <img src="${part.img}" class="max-w-full max-h-full object-contain">
                        </div>
                        <span class="font-bold text-slate-800 text-base">${part.name}</span>
                    </td>
                    <td class="p-4 text-center font-bold text-lg">${part.qty || 1} шт.</td>
                    <td class="p-4">
                        <span class="text-sm font-bold text-green-700 bg-green-100 px-3 py-1.5 rounded border border-green-200 inline-block">
                            <i class="fa-solid fa-check mr-1"></i> Использовано
                        </span>
                    </td>
                </tr>
            `;
        });
    } else {
        partsTbody.innerHTML = `<tr><td colspan="3" class="p-6 text-center text-slate-400 italic">Запчасти не выбраны</td></tr>`;
    }
}

function renderSidebar() {
    const aside = document.querySelector('aside');
    if (!aside) return;

    aside.className = 'w-64 bg-slate-900 text-white flex flex-col shadow-lg z-20 shrink-0';
    aside.style.fontFamily = "'Inter', sans-serif";

    const path = window.location.pathname.split('/').pop() || 'index.html';
    const user = getCurrentUser();
    const userName = user ? user.fullName : 'Сотрудник';
    const userRole = user ? user.role : '—';

    aside.innerHTML = `
        <div class="h-16 flex items-center px-6 border-b border-slate-800 shrink-0">
            <span class="font-black tracking-widest uppercase text-white whitespace-nowrap" style="font-size: 13px !important;">TGT Service</span>
        </div>
        <nav class="flex-1 py-2 space-y-1 overflow-y-auto">
            <div class="px-6 py-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">Приемка</div>
            <a href="intake-repair.html" class="sidebar-link ${path === 'intake-repair.html' ? 'active' : ''} pl-8 py-2.5">
                <i class="fa-solid fa-file-arrow-down w-5 mr-2"></i> Прием в ремонт
            </a>
            <a href="intake-b2b.html" class="sidebar-link ${path === 'intake-b2b.html' ? 'active' : ''} pl-8 py-2.5">
                <i class="fa-solid fa-boxes-packing w-5 mr-2"></i> Возвраты и брак (B2B)
            </a>

            <div class="pt-3 pb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider px-6">Управление</div>
            <a href="queue.html" class="sidebar-link ${path === 'queue.html' ? 'active' : ''} py-2.5"><i class="fa-solid fa-clipboard-list w-5 mr-3"></i> Очередь ремонтов</a>
            <a href="catalog.html" class="sidebar-link ${path === 'catalog.html' || path === 'parts.html' || path === 'part-details.html' ? 'active' : ''} py-2.5"><i class="fa-solid fa-warehouse w-5 mr-3"></i> Склад (ЗЧ)</a>
            <a href="index.html" class="sidebar-link ${path === 'index.html' ? 'active' : ''} py-2.5"><i class="fa-solid fa-chart-pie w-5 mr-3"></i> Аналитика и KPI</a>

            <div class="pt-3 pb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider px-6">Спецификация</div>
            <a href="reference.html" class="sidebar-link ${path === 'reference.html' ? 'active' : ''} py-2.5"><i class="fa-solid fa-book w-5 mr-3"></i> Справочник (просмотр)</a>
            <a href="equipment.html" class="sidebar-link ${path === 'equipment.html' ? 'active' : ''} py-2.5"><i class="fa-solid fa-microchip w-5 mr-3"></i> Оборудование (админка)</a>
        </nav>

        <div class="p-3 border-t border-slate-800 shrink-0 space-y-2.5">
            <a href="settings.html" class="sidebar-link ${path === 'settings.html' ? 'active' : ''} py-2 !px-3 rounded-lg"><i class="fa-solid fa-gear w-5 mr-3"></i> Настройки</a>
            <button type="button" onclick="openDeskModal()" class="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition">
                <span><i class="fa-solid fa-toolbox mr-2 text-blue-400"></i>Мой стол</span>
                <span id="desk-counter" class="bg-blue-600 text-white px-2 py-0.5 rounded-full text-[10px]">0</span>
            </button>
            <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="text-xs font-bold text-white truncate" title="${userName}">${userName}</div>
                    <div class="text-[11px] text-blue-400 font-medium truncate">${userRole}</div>
                </div>
                <button type="button" onclick="logoutUser()" title="Выход из системы"
                    class="shrink-0 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-red-600 text-slate-300 hover:text-white text-xs font-bold transition flex items-center gap-1">
                    <i class="fa-solid fa-right-from-bracket"></i>
                    <span>Выход</span>
                </button>
            </div>
        </div>
    `;

    const deskBtn = document.getElementById('desk-counter');
    if (deskBtn && user) {
        const deskParts = getDeskParts(user.id);
        const total = deskParts.reduce((sum, p) => sum + (p.qty || 1), 0);
        deskBtn.textContent = total;
    }
}

// ==========================================
// СОТРУДНИКИ (settings.html)
// ==========================================
function renderUsersTable() {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    const users = getUsersDB();
    const currentUser = getCurrentUser();
    const locations = getLocationsDB();
    tbody.innerHTML = '';

    users.forEach(u => {
        const isBlocked = u.status === 'blocked';
        const isSelf = currentUser && currentUser.id === u.id;
        const loc = locations.find(l => l.code === u.locationCode);
        const tooltip = loc ? `${loc.code} — ${loc.name}, ${loc.city}` : 'Не указана';

        const statusBadge = isBlocked
            ? `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">Заблокирован</span>`
            : `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">Активен</span>`;

        const roles = ['Администратор', 'Руководитель', 'Приёмщик', 'Инженер'];
        const roleOptions = roles.map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('');

        tbody.innerHTML += `
            <tr class="hover:bg-slate-50 transition ${isBlocked ? 'opacity-65' : ''}">
                <td class="p-3 font-bold text-slate-800 text-sm">${u.fullName}${isSelf ? '<span class="ml-1.5 text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">Вы</span>' : ''}<br><span class="font-mono text-xs text-slate-400 font-normal">${u.login}</span></td>
                <td class="p-3"><select onchange="changeUserRole(${u.id}, this.value)" class="border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-medium bg-white outline-none focus:border-blue-500">${roleOptions}</select></td>
                <td class="p-3">
                    <select onchange="changeUserLocation(${u.id}, this.value)"
                        class="border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono font-bold text-blue-700 cursor-help bg-white"
                        title="${tooltip}">
                        ${locations.filter(l => l.status === 'Активна' || l.code === u.locationCode).map(l =>
                            `<option value="${l.code}" ${u.locationCode === l.code ? 'selected' : ''}>${l.code}</option>`
                        ).join('')}
                    </select>
                </td>
                <td class="p-3">${statusBadge}</td>
                <td class="p-3 text-right space-x-2 whitespace-nowrap">
                    <button type="button" onclick="resetUserPassword(${u.id})" class="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition"><i class="fa-solid fa-key mr-1 text-slate-400"></i> Пароль</button>
                    <button type="button" onclick="toggleUserStatus(${u.id})" ${isSelf ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${isSelf ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400' : (isBlocked ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200')}">${isBlocked ? 'Разблокировать' : 'Заблокировать'}</button>
                </td>
            </tr>
        `;
    });
}

function openAddUserModal() {
    const form = document.getElementById('form-add-user');
    if (form) form.reset();
    const select = document.getElementById('new-user-location');
    if (select) {
        select.innerHTML = '';
        const activeLocs = getLocationsDB().filter(l => l.status === 'Активна');
        if (activeLocs.length === 0) {
            select.innerHTML = '<option value="">Нет активных локаций</option>';
        } else {
            activeLocs.forEach(l => {
                select.innerHTML += `<option value="${l.code}">${l.code} — ${l.name} (${l.city})</option>`;
            });
        }
    }
    const modal = document.getElementById('modal-add-user');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function handleAddUser(e) {
    e.preventDefault();
    const fullName = document.getElementById('new-user-fullname').value.trim();
    const login = document.getElementById('new-user-login').value.trim().toLowerCase();
    const password = document.getElementById('new-user-password').value;
    const role = document.getElementById('new-user-role').value;
    const locationCode = document.getElementById('new-user-location').value;

    if (!fullName || !login || !password || !locationCode) {
        return alert('Заполните все обязательные поля (ФИО, Логин, Пароль, Локация).');
    }

    const users = getUsersDB();
    if (users.some(u => u.login.toLowerCase() === login)) {
        return alert('Пользователь с таким логином уже существует!');
    }

    const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    users.push({
        id: nextId,
        fullName,
        login,
        passwordHash: 'hash_' + password,
        role,
        locationCode,
        status: 'active'
    });

    saveUsersDB(users);
    closeAddUserModal();
    renderUsersTable();
}

function closeAddUserModal() {
    const modal = document.getElementById('modal-add-user');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    const form = document.getElementById('form-add-user');
    if (form) form.reset();
}

function changeUserRole(userId, newRole) {
    const users = getUsersDB();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    user.role = newRole;
    saveUsersDB(users);
    renderSidebar();
}

function changeUserLocation(userId, newCode) {
    const users = getUsersDB();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    user.locationCode = newCode;
    saveUsersDB(users);
    renderSidebar();
    renderUsersTable();
}

function resetUserPassword(userId) {
    const users = getUsersDB();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const newPass = prompt(`Введите новый пароль для сотрудника ${user.fullName} (${user.login}):`);
    if (newPass && newPass.trim().length >= 4) {
        user.passwordHash = 'hash_' + newPass.trim();
        saveUsersDB(users);
        alert(`Пароль для ${user.fullName} успешно обновлён.`);
    } else if (newPass !== null) {
        alert('Пароль должен содержать минимум 4 символа.');
    }
}

function toggleUserStatus(userId) {
    const users = getUsersDB();
    const user = users.find(u => u.id === userId);
    if (!user) return;
    user.status = user.status === 'active' ? 'blocked' : 'active';
    saveUsersDB(users);
    renderUsersTable();
}

// ==========================================
// ЛОКАЦИИ
// ==========================================
function renderLocationsTable() {
    const tbody = document.getElementById('locations-table-body');
    if (!tbody) return;
    const typeMap = { SC: 'СЦ', PPV: 'ППВ / ПВЗ', ASC: 'АСЦ (Партнер)' };
    const locations = getLocationsDB();

    tbody.innerHTML = '';
    locations.forEach(l => {
        const statusColor = l.status === 'Активна' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700';
        const typeLabel = typeMap[l.type] || l.type;
        tbody.innerHTML += `
            <tr class="hover:bg-slate-50 cursor-pointer" onclick="openEditLocationModal('${l.code}')">
                <td class="p-3 font-mono font-bold">${l.code}</td>
                <td class="p-3 font-medium">${l.name}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-600">${typeLabel}</span></td>
                <td class="p-3 text-xs text-slate-500">${l.address}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-bold ${statusColor}">${l.status}</span></td>
                <td class="p-3 text-right">
                    <button type="button" onclick="event.stopPropagation(); openEditLocationModal('${l.code}')" class="text-blue-600 hover:text-blue-800 text-xs font-bold">
                        <i class="fa-solid fa-pen mr-1"></i> Ред.
                    </button>
                </td>
            </tr>
        `;
    });
}

function openAddLocationModal() {
    document.getElementById('new-loc-name').value = '';
    document.getElementById('new-loc-city').value = '';
    document.getElementById('new-loc-address').value = '';
    document.getElementById('new-loc-region').value = '7';
    document.getElementById('new-loc-type').value = 'SC';
    document.getElementById('new-loc-legal').value = 'ЗАО «ТГТ»';
    generateLocationCode();
    const modal = document.getElementById('modal-add-location');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeAddLocationModal() {
    const modal = document.getElementById('modal-add-location');
    modal.classList.add('hidden');
    modal.classList.remove('flex');

    const codeInput = document.getElementById('new-loc-code');
    codeInput.readOnly = false;
    codeInput.classList.remove('bg-slate-200');

    const btn = modal.querySelector('button[onclick^="saveEditedLocation"]');
    if (btn) {
        btn.innerText = 'Создать локацию';
        btn.setAttribute('onclick', 'saveNewLocation()');
    }
    modal.querySelector('h3').innerText = 'Новая локация';
}

function generateLocationCode() {
    const region = document.getElementById('new-loc-region').value;
    const type = document.getElementById('new-loc-type').value;
    const isPartner = type === 'ASC';
    const min = isPartner ? 51 : 1;
    const max = isPartner ? 99 : 50;

    const existingCodes = getLocationsDB().filter(l => l.region === region).map(l => parseInt(l.code.substring(1), 10));
    let nextNum = min;
    while (existingCodes.includes(nextNum) && nextNum <= max) nextNum++;

    document.getElementById('new-loc-code').value = region + nextNum.toString().padStart(2, '0');

    const legalInput = document.getElementById('new-loc-legal');
    if (legalInput) {
        legalInput.value = isPartner ? '' : 'ЗАО «ТГТ»';
    }
}

function saveNewLocation() {
    const code = document.getElementById('new-loc-code').value;
    const name = document.getElementById('new-loc-name').value.trim();
    const city = document.getElementById('new-loc-city').value.trim();
    const legal = document.getElementById('new-loc-legal').value.trim();
    const address = document.getElementById('new-loc-address').value.trim();
    const region = document.getElementById('new-loc-region').value;
    const type = document.getElementById('new-loc-type').value;

    if (!name || !city || !address) return alert('Заполните Название, Город и Адрес.');
    if (type === 'ASC' && !legal) return alert('Для АСЦ обязательно укажите юридическое лицо.');

    const locations = getLocationsDB();
    if (locations.some(l => l.code === code)) return alert('Локация с таким кодом уже существует.');

    locations.push({ code, region, city, type, legal: legal || 'ЗАО «ТГТ»', name, address, status: 'Активна' });
    saveLocationsDB(locations);
    closeAddLocationModal();
    renderLocationsTable();
}

function openEditLocationModal(code) {
    const loc = getLocationsDB().find(l => l.code === code);
    if (!loc) return;

    document.getElementById('new-loc-region').value = loc.region;
    document.getElementById('new-loc-type').value = loc.type;
    document.getElementById('new-loc-code').value = loc.code;
    document.getElementById('new-loc-name').value = loc.name;
    document.getElementById('new-loc-city').value = loc.city;
    document.getElementById('new-loc-legal').value = loc.legal;
    document.getElementById('new-loc-address').value = loc.address;

    document.getElementById('new-loc-code').readOnly = true;
    document.getElementById('new-loc-code').classList.add('bg-slate-200');

    const modal = document.getElementById('modal-add-location');
    const btn = modal.querySelector('button[onclick="saveNewLocation()"]');
    if (btn) {
        btn.innerText = 'Сохранить изменения';
        btn.setAttribute('onclick', `saveEditedLocation('${code}')`);
    }
    modal.querySelector('h3').innerText = `Редактирование: ${loc.name}`;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function saveEditedLocation(code) {
    const locations = getLocationsDB();
    const loc = locations.find(l => l.code === code);
    if (!loc) return;

    const name = document.getElementById('new-loc-name').value.trim();
    const city = document.getElementById('new-loc-city').value.trim();
    const legal = document.getElementById('new-loc-legal').value.trim();
    const address = document.getElementById('new-loc-address').value.trim();
    const type = document.getElementById('new-loc-type').value;

    if (!name || !city || !address) return alert('Заполните Название, Город и Адрес.');
    if (type === 'ASC' && !legal) return alert('Для АСЦ обязательно укажите юридическое лицо.');

    loc.name = name;
    loc.city = city;
    loc.legal = legal || 'ЗАО «ТГТ»';
    loc.address = address;
    loc.type = type;

    saveLocationsDB(locations);
    closeAddLocationModal();
    renderLocationsTable();
}

// ==========================================
// ОБОРУДОВАНИЕ (equipment.html)
// ==========================================
// ==========================================
// АДМИНКА: СПРАВОЧНИК ОБОРУДОВАНИЯ (equipment.html)
// ==========================================
function switchEquipTab(tab) {
    ['brands', 'models', 'parts'].forEach(t => {
        document.getElementById('eq-content-' + t).classList.toggle('hidden', t !== tab);
        const btn = document.getElementById('eq-btn-' + t);
        btn.className = t === tab 
            ? "tab-btn py-3 text-lg font-bold text-blue-600 border-b-2 border-blue-600"
            : "tab-btn py-3 text-lg font-medium text-slate-500 hover:text-slate-800";
    });

    if (tab === 'brands') renderBrandsTable();
    if (tab === 'models') renderModelsTable();
    if (tab === 'parts') { updatePartFilters(); renderAdminPartsTable(); }
}

// --- Фильтры для деталей ---
function updatePartFilters() {
    const brandFilter = document.getElementById('part-brand-filter');
    const modelFilter = document.getElementById('part-model-filter');
    if (!brandFilter || !modelFilter) return;

    const currentBrand = brandFilter.value;
    const currentModel = modelFilter.value;

    brandFilter.innerHTML = '<option value="">Все бренды</option>';
    brandsDB.forEach(b => {
        brandFilter.innerHTML += `<option value="${b.id}" ${currentBrand == b.id ? 'selected' : ''}>${b.name}</option>`;
    });

    modelFilter.innerHTML = '<option value="">Все модели</option>';
    const filteredModels = currentBrand
        ? modelsDB.filter(m => m.brandId == currentBrand)
        : modelsDB;
    filteredModels.forEach(m => {
        modelFilter.innerHTML += `<option value="${m.id}" ${currentModel == m.id ? 'selected' : ''}>${m.sku} — ${m.name.substring(0, 30)}</option>`;
    });
}

function onPartBrandFilterChange() {
    // при смене бренда сбрасываем фильтр модели
    document.getElementById('part-model-filter').value = '';
    updatePartFilters();
    renderAdminPartsTable();
}

// --- Поиск локации детали (по id) ---
function findPartLocation(partId) {
    for (const m of modelsDB) {
        if (m.parts) {
            const p = m.parts.find(x => x.id === partId);
            if (p) return { model: m, part: p };
        }
    }
    return null;
}

// --- Таблица деталей ---
function renderAdminPartsTable() {
    const tbody = document.getElementById('parts-admin-table-body');
    if (!tbody) return;

    const q = (document.getElementById('part-search').value || '').toLowerCase();
    const brandId = document.getElementById('part-brand-filter').value;
    const modelId = document.getElementById('part-model-filter').value;
    const hideArchived = document.getElementById('hide-archived-parts').checked;

    tbody.innerHTML = '';

    // Собираем все детали со ссылкой на модель и бренд
    const allParts = [];
    modelsDB.forEach(m => {
        (m.parts || []).forEach(p => {
            allParts.push({ ...p, _model: m, _brandId: m.brandId });
        });
    });

    const filtered = allParts.filter(p => {
        const matchQ = !q || (p.name && p.name.toLowerCase().includes(q)) || (p.article && p.article.toLowerCase().includes(q));
        const matchBrand = !brandId || p._brandId == brandId;
        const matchModel = !modelId || p._model.id == modelId;
        const matchArchive = !hideArchived || !p.archived;
        return matchQ && matchBrand && matchModel && matchArchive;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-400 italic">Ничего не найдено</td></tr>`;
        return;
    }

    filtered.forEach(p => {
        const archiveBadge = p.archived
            ? `<span class="px-2 py-0.5 rounded text-xs font-bold bg-slate-200 text-slate-500">В архиве</span>`
            : `<span class="px-2 py-0.5 rounded text-xs font-bold bg-emerald-100 text-emerald-700">Активна</span>`;
        tbody.innerHTML += `
            <tr class="hover:bg-slate-50 ${p.archived ? 'opacity-60 bg-slate-50' : ''}">
                <td class="p-3 font-mono text-xs">${p.article || '—'}</td>
                <td class="p-3 font-medium">${p.name}</td>
                <td class="p-3 text-slate-600 text-xs">${p._model.sku}</td>
                <td class="p-3 font-mono text-xs text-blue-700">${p.cell || '—'}</td>
                <td class="p-3">${archiveBadge}</td>
                <td class="p-3 text-right space-x-2 whitespace-nowrap">
                    <button onclick="openEditPartAdminModal(${p.id})" class="text-xs text-blue-600 hover:underline"><i class="fa-solid fa-pen mr-1"></i>Ред.</button>
                    <button onclick="togglePartArchiveAdmin(${p.id})" class="text-xs text-slate-600 hover:underline">${p.archived ? 'Восстановить' : 'В архив'}</button>
                </td>
            </tr>
        `;
    });
}

// --- Добавление детали ---
function openAddPartAdminModal() {
    document.getElementById('modal-part-title').innerText = 'Новая деталь';
    document.getElementById('new-part-model').value = '';
    document.getElementById('new-part-article').value = '';
    document.getElementById('new-part-cell').value = '';
    document.getElementById('new-part-name').value = '';
    document.getElementById('new-part-img').value = '';
    document.getElementById('new-part-material').value = '';
    document.getElementById('new-part-dimensions').value = '';
    document.getElementById('new-part-desc').value = '';
    document.getElementById('new-part-note').value = '';
    document.getElementById('new-part-archive').checked = false;
    document.getElementById('modal-part-save').setAttribute('onclick', 'saveNewPartAdmin()');
    document.getElementById('modal-part-save').innerText = 'Сохранить';
    document.getElementById('modal-part').classList.remove('hidden');
    document.getElementById('modal-part').classList.add('flex');

    const select = document.getElementById('new-part-model');
    select.innerHTML = '';
    modelsDB.forEach(m => {
        const brand = brandsDB.find(b => b.id === m.brandId);
        select.innerHTML += `<option value="${m.id}">${brand ? brand.name : ''} — ${m.sku} — ${m.name.substring(0, 30)}</option>`;
    });
}

function saveNewPartAdmin() {
    const modelId = document.getElementById('new-part-model').value;
    const article = document.getElementById('new-part-article').value.trim();
    const cell = document.getElementById('new-part-cell').value.trim();
    const name = document.getElementById('new-part-name').value.trim();
    const img = document.getElementById('new-part-img').value.trim() || 'https://via.placeholder.com/200?text=No+Img';
    const material = document.getElementById('new-part-material').value.trim();
    const dimensions = document.getElementById('new-part-dimensions').value.trim();
    const desc = document.getElementById('new-part-desc').value.trim();
    const note = document.getElementById('new-part-note').value.trim();
    const archived = document.getElementById('new-part-archive').checked;

    if (!modelId || !article || !name) return alert('Заполните обязательные поля: Модель, Артикул, Наименование');

    const model = modelsDB.find(m => m.id == modelId);
    if (!model) return alert('Модель не найдена');

    const allParts = modelsDB.flatMap(m => m.parts || []);
    if (allParts.some(p => p.article && p.article.toUpperCase() === article.toUpperCase())) {
        return alert('Деталь с таким артикулом уже существует.');
    }

    model.parts = model.parts || [];
    model.parts.push({
        id: Date.now(),
        article,
        name,
        img,
        cell,
        material,
        dimensions,
        desc,
        note,
        archived
    });

    document.getElementById('modal-part').classList.add('hidden');
    document.getElementById('modal-part').classList.remove('flex');
    renderAdminPartsTable();
}

// --- Редактирование детали ---
function openEditPartAdminModal(partId) {
    const loc = findPartLocation(partId);
    if (!loc) return;
    const { model, part } = loc;

    document.getElementById('modal-part-title').innerText = `Редактирование: ${part.name}`;
    document.getElementById('new-part-article').value = part.article || '';
    document.getElementById('new-part-cell').value = part.cell || '';
    document.getElementById('new-part-name').value = part.name;
    document.getElementById('new-part-img').value = part.img || '';
    document.getElementById('new-part-material').value = part.material || '';
    document.getElementById('new-part-dimensions').value = part.dimensions || '';
    document.getElementById('new-part-desc').value = part.desc || '';
    document.getElementById('new-part-note').value = part.note || '';
    document.getElementById('new-part-archive').checked = !!part.archived;

    document.getElementById('modal-part-save').setAttribute('onclick', `saveEditedPartAdmin(${partId})`);
    document.getElementById('modal-part-save').innerText = 'Сохранить изменения';

    const select = document.getElementById('new-part-model');
    select.innerHTML = '';
    modelsDB.forEach(m => {
        const brand = brandsDB.find(b => b.id === m.brandId);
        select.innerHTML += `<option value="${m.id}" ${m.id === model.id ? 'selected' : ''}>${brand ? brand.name : ''} — ${m.sku} — ${m.name.substring(0, 30)}</option>`;
    });

    document.getElementById('modal-part').classList.remove('hidden');
    document.getElementById('modal-part').classList.add('flex');
}

function saveEditedPartAdmin(partId) {
    const loc = findPartLocation(partId);
    if (!loc) return;
    const { model: oldModel, part } = loc;

    const modelId = document.getElementById('new-part-model').value;
    const newModel = modelsDB.find(m => m.id == modelId);
    if (!newModel) return alert('Модель не найдена');

    const article = document.getElementById('new-part-article').value.trim();
    const name = document.getElementById('new-part-name').value.trim();
    if (!article || !name) return alert('Артикул и наименование обязательны.');

    const allParts = modelsDB.flatMap(m => m.parts || []);
    if (allParts.some(p => p.id !== partId && p.article && p.article.toUpperCase() === article.toUpperCase())) {
        return alert('Деталь с таким артикулом уже существует.');
    }

    part.article = article;
    part.name = name;
    part.cell = document.getElementById('new-part-cell').value.trim();
    part.img = document.getElementById('new-part-img').value.trim() || part.img;
    part.material = document.getElementById('new-part-material').value.trim();
    part.dimensions = document.getElementById('new-part-dimensions').value.trim();
    part.desc = document.getElementById('new-part-desc').value.trim();
    part.note = document.getElementById('new-part-note').value.trim();
    part.archived = document.getElementById('new-part-archive').checked;

    if (newModel.id !== oldModel.id) {
        oldModel.parts = oldModel.parts.filter(p => p.id !== partId);
        newModel.parts = newModel.parts || [];
        newModel.parts.push(part);
    }

    document.getElementById('modal-part').classList.add('hidden');
    document.getElementById('modal-part').classList.remove('flex');
    renderAdminPartsTable();
}

function togglePartArchiveAdmin(partId) {
    const loc = findPartLocation(partId);
    if (!loc) return;
    loc.part.archived = !loc.part.archived;
    renderAdminPartsTable();
}

function renderBrandsTable() {
    const tbody = document.getElementById('brands-table-body');
    if (!tbody) return;
    const q = (document.getElementById('brand-search')?.value || '').toLowerCase();
    const hideArchived = document.getElementById('hide-archived-brands')?.checked || false;

    tbody.innerHTML = '';
    brandsDB.filter(b => b.name.toLowerCase().includes(q) && (!hideArchived || !b.archived)).forEach(b => {
        const modelCount = modelsDB.filter(m => m.brandId === b.id).length;
        tbody.innerHTML += `
            <tr class="hover:bg-slate-50 ${b.archived ? 'opacity-60 bg-slate-50' : ''}">
                <td class="p-3 font-bold">${b.name}</td>
                <td class="p-3 text-center">${modelCount}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-bold ${b.archived ? 'bg-slate-200 text-slate-500' : 'bg-emerald-100 text-emerald-700'}">${b.archived ? 'В архиве' : 'Активен'}</span></td>
                <td class="p-3 text-right space-x-2">
                    <button type="button" onclick="openEditBrandModal(${b.id})" class="text-xs text-blue-600 hover:underline"><i class="fa-solid fa-pen mr-1"></i>Ред.</button>
                    <button type="button" onclick="toggleBrandArchive(${b.id})" class="text-xs text-slate-600 hover:underline">${b.archived ? 'Восстановить' : 'В архив'}</button>
                </td>
            </tr>
        `;
    });
}

function openAddBrandModal() {
    resetBrandModal();
    const modal = document.getElementById('modal-brand');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function saveNewBrand() {
    const name = document.getElementById('new-brand-name').value.trim();
    const archived = document.getElementById('new-brand-archive').checked;
    if (!name) return alert('Введите название бренда.');
    if (brandsDB.some(b => b.name.toUpperCase() === name.toUpperCase())) {
        return alert('Бренд с таким названием уже существует.');
    }
    brandsDB.push({
        id: Date.now(),
        name: name.toUpperCase(),
        archived,
        img: 'https://mns-basket-cdn-03.geobasket.net/vol2549/part254927/254927148/images/big/1.webp'
    });
    document.getElementById('modal-brand').classList.add('hidden');
    document.getElementById('modal-brand').classList.remove('flex');
    renderBrandsTable();
    updateModelBrandFilters();
}

function toggleBrandArchive(id) {
    const b = brandsDB.find(x => x.id === id);
    if (b) { b.archived = !b.archived; renderBrandsTable(); }
}

function updateModelBrandFilters() {
    const filter = document.getElementById('model-brand-filter');
    const modalSelect = document.getElementById('new-model-brand');
    if (!filter || !modalSelect) return;
    filter.innerHTML = '<option value="">Все бренды</option>';
    modalSelect.innerHTML = '';
    brandsDB.filter(b => !b.archived).forEach(b => {
        filter.innerHTML += `<option value="${b.id}">${b.name}</option>`;
        modalSelect.innerHTML += `<option value="${b.id}">${b.name}</option>`;
    });
}

function renderModelsTable() {
    const tbody = document.getElementById('models-table-body');
    if (!tbody) return;
    const filterEl = document.getElementById('model-brand-filter');
    const currentFilter = filterEl ? filterEl.value : '';
    updateModelBrandFilters();
    if (filterEl) filterEl.value = currentFilter;

    const q = (document.getElementById('model-search')?.value || '').toLowerCase();
    const brandId = filterEl ? filterEl.value : '';
    const hideArchived = document.getElementById('hide-archived-models')?.checked || false;

    tbody.innerHTML = '';
    modelsDB.filter(m =>
        (m.sku.toLowerCase().includes(q) || m.name.toLowerCase().includes(q)) &&
        (!brandId || m.brandId == brandId) &&
        (!hideArchived || !m.archived)
    ).forEach(m => {
        const brand = brandsDB.find(b => b.id === m.brandId);
        tbody.innerHTML += `
            <tr class="hover:bg-slate-50 ${m.archived ? 'opacity-60 bg-slate-50' : ''}">
                <td class="p-3 text-slate-600">${brand ? brand.name : '—'}</td>
                <td class="p-3 font-mono text-xs">${m.sku}</td>
                <td class="p-3 font-medium">${m.name}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded text-xs font-bold ${m.archived ? 'bg-slate-200 text-slate-500' : 'bg-emerald-100 text-emerald-700'}">${m.archived ? 'В архиве' : 'Активна'}</span></td>
                <td class="p-3 text-right space-x-2">
                    <button type="button" onclick="openEditModelModal(${m.id})" class="text-xs text-blue-600 hover:underline"><i class="fa-solid fa-pen mr-1"></i>Ред.</button>
                    <button type="button" onclick="toggleModelArchive(${m.id})" class="text-xs text-slate-600 hover:underline">${m.archived ? 'Восстановить' : 'В архив'}</button>
                </td>
            </tr>
        `;
    });
}

function openAddModelModal() {
    resetModelModal();
    updateModelBrandFilters();
    const modal = document.getElementById('modal-model');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function saveNewModel() {
    const brandId = document.getElementById('new-model-brand').value;
    const sku = document.getElementById('new-model-sku').value.trim();
    const name = document.getElementById('new-model-name').value.trim();
    const archived = document.getElementById('new-model-archive').checked;

    if (!brandId || !sku || !name) {
        return alert('Заполните все обязательные поля (Бренд, Артикул, Наименование).');
    }
    if (modelsDB.some(m => m.sku.toUpperCase() === sku.toUpperCase())) {
        return alert('Модель с таким артикулом уже существует.');
    }

    modelsDB.push({
        id: Date.now(),
        brandId: parseInt(brandId, 10),
        sku,
        name,
        archived,
        img: 'https://mns-basket-cdn-03.geobasket.net/vol2549/part254927/254927148/images/big/1.webp',
        parts: []
    });
    document.getElementById('modal-model').classList.add('hidden');
    document.getElementById('modal-model').classList.remove('flex');
    renderModelsTable();
    renderBrandsTable();
}

function toggleModelArchive(id) {
    const m = modelsDB.find(x => x.id === id);
    if (m) { m.archived = !m.archived; renderModelsTable(); }
}

function openEditBrandModal(id) {
    const b = brandsDB.find(x => x.id === id);
    if (!b) return;
    document.getElementById('modal-brand-title').innerText = `Редактирование: ${b.name}`;
    document.getElementById('new-brand-name').value = b.name;
    document.getElementById('new-brand-archive').checked = b.archived;
    document.getElementById('modal-brand-save').setAttribute('onclick', `saveEditedBrand(${id})`);
    document.getElementById('modal-brand-save').innerText = 'Сохранить изменения';
    const modal = document.getElementById('modal-brand');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function saveEditedBrand(id) {
    const b = brandsDB.find(x => x.id === id);
    if (!b) return;
    const newName = document.getElementById('new-brand-name').value.trim().toUpperCase();
    if (!newName) return alert('Введите название.');
    if (brandsDB.some(x => x.id !== id && x.name === newName)) return alert('Бренд уже существует.');
    b.name = newName;
    b.archived = document.getElementById('new-brand-archive').checked;
    document.getElementById('modal-brand').classList.add('hidden');
    document.getElementById('modal-brand').classList.remove('flex');
    resetBrandModal();
    renderBrandsTable();
    renderModelsTable();
}

function openEditModelModal(id) {
    const m = modelsDB.find(x => x.id === id);
    if (!m) return;
    updateModelBrandFilters();
    document.getElementById('modal-model-title').innerText = `Редактирование: ${m.sku}`;
    document.getElementById('new-model-brand').value = m.brandId;
    document.getElementById('new-model-sku').value = m.sku;
    document.getElementById('new-model-name').value = m.name;
    document.getElementById('new-model-archive').checked = m.archived;
    document.getElementById('modal-model-save').setAttribute('onclick', `saveEditedModel(${id})`);
    document.getElementById('modal-model-save').innerText = 'Сохранить изменения';
    const modal = document.getElementById('modal-model');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function saveEditedModel(id) {
    const m = modelsDB.find(x => x.id === id);
    if (!m) return;
    const brandId = document.getElementById('new-model-brand').value;
    const sku = document.getElementById('new-model-sku').value.trim();
    const name = document.getElementById('new-model-name').value.trim();
    if (!brandId || !sku || !name) return alert('Заполните все поля.');
    if (modelsDB.some(x => x.id !== id && x.sku === sku)) return alert('Артикул уже существует.');
    m.brandId = parseInt(brandId, 10);
    m.sku = sku;
    m.name = name;
    m.archived = document.getElementById('new-model-archive').checked;
    document.getElementById('modal-model').classList.add('hidden');
    document.getElementById('modal-model').classList.remove('flex');
    resetModelModal();
    renderModelsTable();
}

function resetBrandModal() {
    document.getElementById('new-brand-name').value = '';
    document.getElementById('new-brand-archive').checked = false;
    document.getElementById('modal-brand-title').innerText = 'Новый бренд';
    document.getElementById('modal-brand-save').setAttribute('onclick', 'saveNewBrand()');
    document.getElementById('modal-brand-save').innerText = 'Сохранить';
}

function resetModelModal() {
    document.getElementById('new-model-sku').value = '';
    document.getElementById('new-model-name').value = '';
    document.getElementById('new-model-archive').checked = false;
    document.getElementById('modal-model-title').innerText = 'Новая модель';
    document.getElementById('modal-model-save').setAttribute('onclick', 'saveNewModel()');
    document.getElementById('modal-model-save').innerText = 'Сохранить';
}

// ==========================================
// СПРАВОЧНИК (reference.html)
// ==========================================
let refState = { screen: 'brands', brandId: null, modelId: null, query: '' };

function refGoBack() {
    if (refState.screen === 'parts') {
        refState.screen = 'models';
        refState.modelId = null;
    } else if (refState.screen === 'models') {
        refState.screen = 'brands';
        refState.brandId = null;
    }
    document.getElementById('ref-search').value = '';
    refState.query = '';
    refRender();
}

function refSearch() {
    refState.query = (document.getElementById('ref-search')?.value || '').toLowerCase();
    refRender();
}

function refRender() {
    const brandsScreen = document.getElementById('ref-screen-brands');
    const modelsScreen = document.getElementById('ref-screen-models');
    const partsScreen = document.getElementById('ref-screen-parts');
    const backBtn = document.getElementById('ref-back-btn');
    const title = document.getElementById('ref-title');
    if (!brandsScreen) return;

    brandsScreen.classList.add('hidden');
    modelsScreen.classList.add('hidden');
    partsScreen.classList.add('hidden');

    if (refState.screen === 'brands') {
        brandsScreen.classList.remove('hidden');
        backBtn.classList.add('hidden');
        title.innerText = 'Справочник — Бренды';

        const grid = document.getElementById('ref-brands-grid');
        grid.innerHTML = '';
        const filtered = brandsDB.filter(b => !b.archived && (!refState.query || b.name.toLowerCase().includes(refState.query)));

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="text-slate-400 italic">Нет брендов</div>';
            return;
        }

        filtered.forEach(b => {
            const modelCount = modelsDB.filter(m => m.brandId === b.id && !m.archived).length;
            grid.innerHTML += `
                <div onclick="refOpenBrand(${b.id})" class="w-56 bg-white rounded-xl border border-slate-200 overflow-hidden cursor-pointer hover:shadow-lg hover:border-blue-400 transition">
                    <div class="h-48 bg-slate-50 flex items-center justify-center p-3 border-b border-slate-100">
                        <img src="${b.img}" class="max-w-full max-h-full object-contain">
                    </div>
                    <div class="p-4">
                        <div class="font-bold text-slate-800">${b.name}</div>
                        <div class="text-xs text-slate-500 mt-1">${modelCount} моделей</div>
                    </div>
                </div>
            `;
        });
    }

    if (refState.screen === 'models') {
        modelsScreen.classList.remove('hidden');
        backBtn.classList.remove('hidden');
        const brand = brandsDB.find(b => b.id === refState.brandId);
        title.innerText = `Справочник — ${brand ? brand.name : ''}`;

        const grid = document.getElementById('ref-models-grid');
        grid.innerHTML = '';
        const filtered = modelsDB.filter(m =>
            m.brandId === refState.brandId &&
            !m.archived &&
            (!refState.query || m.sku.toLowerCase().includes(refState.query) || m.name.toLowerCase().includes(refState.query))
        );

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="text-slate-400 italic">Нет моделей</div>';
            return;
        }

        filtered.forEach(m => {
            grid.innerHTML += `
                <div onclick="refOpenModel(${m.id})" class="w-56 bg-white rounded-xl border border-slate-200 overflow-hidden cursor-pointer hover:shadow-lg hover:border-blue-400 transition">
                    <div class="h-48 bg-slate-50 flex items-center justify-center p-3 border-b border-slate-100">
                        <img src="${m.img}" class="max-w-full max-h-full object-contain">
                    </div>
                    <div class="p-4">
                        <div class="text-xs font-mono text-slate-500">${m.sku}</div>
                        <div class="font-bold text-slate-800 text-sm leading-tight mt-1">${m.name}</div>
                        <div class="text-xs text-blue-600 mt-2">Деталей: ${(m.parts || []).length}</div>
                    </div>
                </div>
            `;
        });
    }

    if (refState.screen === 'parts') {
        partsScreen.classList.remove('hidden');
        backBtn.classList.remove('hidden');
        const model = modelsDB.find(m => m.id === refState.modelId);
        title.innerText = `Справочник — ${model ? model.sku : ''}`;

        const grid = document.getElementById('ref-parts-grid');
        grid.innerHTML = '';
        if (!model) return;

        const filtered = (model.parts || []).filter(p =>
            !refState.query ||
            p.name.toLowerCase().includes(refState.query) ||
            (p.article || '').toLowerCase().includes(refState.query)
        );

        if (filtered.length === 0) {
            grid.innerHTML = '<div class="text-slate-400 italic">Нет деталей</div>';
            return;
        }

        filtered.forEach(p => {
            const stockPart = parts.find(sp => sp.article === p.article);
            const stockQty = stockPart ? stockPart.stock : 0;
            const stockBadge = stockPart
                ? (stockQty > 0
                    ? `<span class="text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">На складе: ${stockQty}</span>`
                    : `<span class="text-[11px] text-red-700 font-bold bg-red-50 border border-red-200 px-2 py-0.5 rounded">Нет на складе</span>`)
                : `<span class="text-[11px] text-slate-500 font-bold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">Не поставляется</span>`;

            grid.innerHTML += `
                <div class="w-64 bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg hover:border-blue-400 transition flex flex-col">
                    <div class="h-48 bg-slate-50 flex items-center justify-center p-3 border-b border-slate-100">
                        <img src="${p.img}" class="max-w-full max-h-full object-contain">
                    </div>
                    <div class="p-4 flex flex-col flex-1">
                        <div class="text-[11px] font-mono text-slate-500">${p.article || '—'}</div>
                        <div class="font-bold text-slate-800 text-sm leading-snug mt-1">${p.name}</div>
                        <div class="mt-3 text-xs text-slate-600 space-y-1">
                            ${p.material ? `<div><span class="text-slate-400">Материал:</span> ${p.material}</div>` : ''}
                            ${p.dimensions ? `<div><span class="text-slate-400">Размеры:</span> ${p.dimensions}</div>` : ''}
                        </div>
                        ${p.desc ? `<div class="mt-2 text-xs text-slate-500 leading-snug">${p.desc}</div>` : ''}
                        ${p.note ? `<div class="mt-2 text-[11px] text-yellow-800 bg-yellow-50 p-2 rounded border border-yellow-100">📝 ${p.note}</div>` : ''}
                        <div class="mt-auto pt-3">${stockBadge}</div>
                    </div>
                </div>
            `;
        });
    }
}

function refOpenBrand(brandId) {
    refState.screen = 'models';
    refState.brandId = brandId;
    refState.query = '';
    document.getElementById('ref-search').value = '';
    refRender();
}

function refOpenModel(modelId) {
    refState.screen = 'parts';
    refState.modelId = modelId;
    refState.query = '';
    document.getElementById('ref-search').value = '';
    refRender();
}

// ==========================================
// НОВЫЙ АЛГОРИТМ РЕМОНТА И "МОЙ СТОЛ"
// ==========================================
function getDeskParts(userId) {
    if (!userId) return [];
    const saved = localStorage.getItem('tgt_desk_' + userId);
    const list = saved ? JSON.parse(saved) : [];
    return list.map(p => ({ ...p, qty: p.qty || 1 }));
}

function saveDeskParts(userId, deskParts) {
    if (!userId) return;
    localStorage.setItem('tgt_desk_' + userId, JSON.stringify(deskParts));
}

function isOnDesk(userId, article) {
    return getDeskParts(userId).some(p => p.article === article);
}

function addNeededPartFromInput() {
    const input = document.getElementById('needed-part-input');
    const val = input.value.trim();
    if (!val) return;

    const model = modelsDB.find(m => m.sku === activeOrder.device);
    if (!model) return alert('Модель не найдена в справочнике');
    const part = (model.parts || []).find(p => val.startsWith(p.article));
    if (!part) return alert('Деталь не найдена. Выберите вариант из списка.');

    activeOrder.diagnosis.neededParts = activeOrder.diagnosis.neededParts || [];
    if (activeOrder.diagnosis.neededParts.some(p => p.id === part.id)) {
        return alert('Эта деталь уже в списке.');
    }

    activeOrder.diagnosis.neededParts.push({
        id: part.id,
        article: part.article,
        name: part.name,
        img: part.img,
        cell: part.cell,
        qty: 1
    });
    input.value = '';
    renderWorkArea();
}

function removeNeededPart(partId) {
    activeOrder.diagnosis.neededParts = (activeOrder.diagnosis.neededParts || []).filter(p => p.id !== partId);
    renderWorkArea();
}

function confirmPartsTaken() {
    const user = getCurrentUser();
    const authorName = user ? `${user.fullName} (ID: ${user.id})` : 'Инженер';
    const needed = activeOrder.diagnosis.neededParts || [];
    const textEl = document.getElementById('defect-text');
    activeOrder.diagnosis.text = textEl ? textEl.value.trim() : '';

    needed.forEach(p => {
        const onDesk = user && isOnDesk(user.id, p.article);
        addLog(`Взял: ${p.name} (${p.article})${onDesk ? ' — со стола инженера' : ` из ячейки ${p.cell || '—'}`}`);
    });

    activeOrder.diagnosis.usedParts = [...needed];

    activeOrder.stepLogs[1] = {
        time: new Date().toLocaleString('ru-RU'),
        user: authorName,
        desc: `Диагностика завершена. Взято деталей: ${needed.length}. Заключение: ${activeOrder.diagnosis.text || '—'}`
    };
    activeOrder.currentStep = 2;
    updateUI();
}

function togglePartUsed(partId, isUsed) {
    const user = getCurrentUser();
    if (!user) return;
    const part = (activeOrder.diagnosis.neededParts || []).find(p => p.id === partId);
    if (!part) return;

    activeOrder.diagnosis.usedParts = activeOrder.diagnosis.usedParts || [];

    if (isUsed) {
        if (!activeOrder.diagnosis.usedParts.some(u => u.id === partId)) {
            activeOrder.diagnosis.usedParts.push(part);
        }
    } else {
        activeOrder.diagnosis.usedParts = activeOrder.diagnosis.usedParts.filter(u => u.id !== partId);

        const action = confirm(
            `Деталь «${part.name}» не пригодилась.\n\n` +
            `Нажмите ОК — вернуть в ячейку ${part.cell || 'склада'}\n` +
            `Нажмите Отмена — оставить на своём столе`
        );
        if (action) {
            addLog(`Возвращена в ячейку ${part.cell || '—'}: ${part.name}`);
        } else {
            const desk = getDeskParts(user.id);
            const existing = desk.find(d => d.article === part.article);
            if (existing) {
                existing.qty = (existing.qty || 1) + 1;
            } else {
                desk.push({ article: part.article, name: part.name, img: part.img, cell: part.cell, qty: 1 });
            }
            saveDeskParts(user.id, desk);
            addLog(`Оставлено на столе инженера: ${part.name}`);
            renderSidebar();
            alert(`Деталь «${part.name}» теперь на вашем столе.\nВ следующем ремонте программа подскажет, что она у вас есть.`);
        }
    }
    renderWorkArea();
}

function openDeskModal() {
    const user = getCurrentUser();
    if (!user) return;

    let modal = document.getElementById('modal-desk');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-desk';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 hidden items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 m-4 max-h-[85vh] flex flex-col">
                <div class="flex justify-between items-center mb-4">
                    <h3 class="text-lg font-bold text-slate-800"><i class="fa-solid fa-toolbox mr-2 text-blue-600"></i>Мой стол</h3>
                    <button type="button" onclick="closeDeskModal()" class="text-slate-400 hover:text-slate-700"><i class="fa-solid fa-xmark text-xl"></i></button>
                </div>
                <div class="flex-1 overflow-y-auto mb-4">
                    <table class="w-full text-sm">
                        <thead class="bg-slate-50 text-xs uppercase text-slate-500 sticky top-0">
                            <tr>
                                <th class="p-2 text-left">Артикул</th>
                                <th class="p-2 text-left">Наименование</th>
                                <th class="p-2 text-left">Ячейка</th>
                                <th class="p-2 text-center">Кол-во</th>
                                <th class="p-2 text-right">Действия</th>
                            </tr>
                        </thead>
                        <tbody id="desk-table-body" class="divide-y"></tbody>
                    </table>
                    <div id="desk-empty" class="hidden text-center text-slate-400 py-8 text-sm">
                        <i class="fa-solid fa-toolbox text-4xl mb-2 text-slate-300"></i>
                        <p>На вашем столе пусто</p>
                    </div>
                </div>
                <div class="border-t pt-4">
                    <label class="text-xs font-bold text-slate-600 mb-1 block">Взять ещё со склада</label>
                    <div class="flex gap-2">
                        <input list="all-parts-list" id="desk-take-input" placeholder="Артикул или название..." class="flex-1 border rounded-lg p-2 text-sm">
                        <datalist id="all-parts-list"></datalist>
                        <input type="number" id="desk-take-qty" value="1" min="1" class="w-20 border rounded-lg p-2 text-sm text-center">
                        <button type="button" onclick="takePartToDesk()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold"><i class="fa-solid fa-plus mr-1"></i>Взять</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const datalist = document.getElementById('all-parts-list');
    if (datalist) {
        const allParts = [
            ...(typeof masterPartsList !== 'undefined' ? masterPartsList : []),
            ...(typeof availablePartsDB !== 'undefined' ? Object.values(availablePartsDB) : []),
            ...(typeof modelsDB !== 'undefined' ? modelsDB.flatMap(m => m.parts || []) : [])
        ];
        const uniq = [];
        const seen = new Set();
        allParts.forEach(p => {
            if (p && p.article && !seen.has(p.article)) {
                seen.add(p.article);
                uniq.push(p);
            }
        });
        datalist.innerHTML = uniq.map(p => `<option value="${p.article} — ${p.name}">`).join('');
    }

    renderDeskTable();
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeDeskModal() {
    const modal = document.getElementById('modal-desk');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function renderDeskTable() {
    const user = getCurrentUser();
    if (!user) return;
    const tbody = document.getElementById('desk-table-body');
    const empty = document.getElementById('desk-empty');
    const desk = getDeskParts(user.id);

    tbody.innerHTML = '';
    if (desk.length === 0) {
        empty.classList.remove('hidden');
    } else {
        empty.classList.add('hidden');
        desk.forEach((p, idx) => {
            tbody.innerHTML += `
                <tr class="hover:bg-slate-50">
                    <td class="p-2 font-mono text-xs">${p.article}</td>
                    <td class="p-2 font-medium">${p.name}</td>
                    <td class="p-2 font-mono text-xs text-slate-500">${p.cell || '—'}</td>
                    <td class="p-2 text-center font-bold">${p.qty || 1}</td>
                    <td class="p-2 text-right space-x-2">
                        <button type="button" onclick="returnFromDesk(${idx})" class="text-xs text-red-600 hover:underline"><i class="fa-solid fa-arrow-rotate-left mr-1"></i>Вернуть</button>
                    </td>
                </tr>
            `;
        });
    }

    const counter = document.getElementById('desk-counter');
    if (counter) counter.textContent = desk.reduce((s, p) => s + (p.qty || 1), 0);
}

function takePartToDesk() {
    const user = getCurrentUser();
    if (!user) return;
    const val = document.getElementById('desk-take-input').value.trim();
    const qty = parseInt(document.getElementById('desk-take-qty').value, 10) || 1;
    if (!val) return alert('Введите артикул или название.');

    const allParts = [
        ...(typeof masterPartsList !== 'undefined' ? masterPartsList : []),
        ...(typeof availablePartsDB !== 'undefined' ? Object.values(availablePartsDB) : []),
        ...modelsDB.flatMap(m => m.parts || [])
    ];
    const part = allParts.find(p => p.article && val.startsWith(p.article));
    if (!part) return alert('Деталь не найдена.');

    const desk = getDeskParts(user.id);
    const existing = desk.find(d => d.article === part.article);
    if (existing) {
        existing.qty = (existing.qty || 1) + qty;
    } else {
        desk.push({ article: part.article, name: part.name, img: part.img, cell: part.cell, qty });
    }
    saveDeskParts(user.id, desk);

    if (activeOrder) addLog(`Взял со склада: ${part.name} x${qty} (ячейка ${part.cell || '—'})`);

    document.getElementById('desk-take-input').value = '';
    document.getElementById('desk-take-qty').value = 1;
    renderDeskTable();
    renderSidebar();
}

function returnFromDesk(index) {
    const user = getCurrentUser();
    if (!user) return;
    const desk = getDeskParts(user.id);
    const p = desk[index];
    if (!p) return;

    const qty = parseInt(prompt(`Сколько вернуть «${p.name}»? (на столе: ${p.qty || 1})`, p.qty || 1), 10) || 0;
    if (qty <= 0) return;

    p.qty = (p.qty || 1) - qty;
    if (p.qty <= 0) desk.splice(index, 1);

    saveDeskParts(user.id, desk);
    if (activeOrder) addLog(`Возвращено в ячейку ${p.cell || '—'}: ${p.name} x${qty}`);
    renderDeskTable();
    renderSidebar();
}
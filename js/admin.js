// admin.js
// ====== MOCK DEFAULT - BUAT FALLBACK ======
const initialUmkmList = [
    {
        name: 'Warung Makan Bu Tejo',
        category: 'Kuliner',
        description: 'Soto ayam segar, pecel lele, dan aneka masakan rumahan lezat.',
        phone: '6281234567890',
        image: 'https://picsum.photos/seed/umkm1/600/800'
    },
    {
        name: 'Bambu Lestari',
        category: 'Kriya',
        description: 'Kerajinan anyaman bambu perabot rumah tangga & hiasan.',
        phone: '6281234567890',
        image: 'https://picsum.photos/seed/umkm2/600/800'
    }
];

const initialNewsList = [
    {
        category: 'Gotong Royong',
        date: '12 Jul 2026',
        title: 'Kerja Bakti Rutin Pembersihan Saluran Air',
        description: 'Warga RT 04 & 05 bergotong royong membersihkan saluran air dan lingkungan sekitar menyambut musim hujan.',
        image: 'https://picsum.photos/seed/kb/800/600',
        body: `<p class="font-semibold text-lg text-slate-900 mb-4">Dusun Salehan kembali menunjukkan semangat guyub rukun melalui kegiatan kerja bakti pembersihan lingkungan rutin.</p><p>Fokus utama kerja bakti kali ini adalah pembersihan saluran pembuangan air dan selokan di sepanjang jalan utama RT 04 dan RT 05 demi mengantisipasi potensi banjir saat musim hujan tiba.</p>`
    }
];

// ====== STATE ======
let umkmData = [];
let beritaData = [];
let mapsData = { iframe_code: '', maps_link: '' };

// ====== LOAD DATA DARI SUPABASE ======
async function loadData() {
    const { data: umkm, error: err1 } = await supabaseClient
     .from('umkm')
     .select('*')
     .order('created_at', { ascending: false });

    const { data: berita, error: err2 } = await supabaseClient
     .from('berita')
     .select('*')
     .order('created_at', { ascending: false });

    const { data: maps, error: err3 } = await supabaseClient
     .from('maps_config')
     .select('*')
     .eq('id', 1)
     .single();

    if (err1) console.error('Error UMKM:', err1);
    if (err2) console.error('Error Berita:', err2);
    if (err3) console.error('Error Maps:', err3);

    umkmData =!umkm || umkm.length === 0? initialUmkmList : umkm;
    beritaData =!berita || berita.length === 0? initialNewsList : berita;
    mapsData = err3? { iframe_code: '', maps_link: '' } : maps;

    renderAll();
}

function switchTab(tab) {
    const tabs = ['dashboard', 'umkm', 'berita', 'settings'];
    const titles = {
        'dashboard': ['Dashboard Overview', 'Ringkasan statistik dan konten Dusun Salehan'],
        'umkm': ['Kelola Katalog UMKM', 'Tambah, sunting, atau hapus daftar usaha warga'],
        'berita': ['Kelola Berita & Kegiatan', 'Publikasi dan kelola kabar warga Dusun Salehan'],
        'settings': ['Pengaturan Data System', 'Backup data atau setel ulang data sampel']
    };

    tabs.forEach(t => {
        const view = document.getElementById(`view-${t}`);
        const btn = document.getElementById(`nav-tab-${t}`);
        if (t === tab) {
            view?.classList.remove('hidden');
            btn?.classList.add('bg-salehan-500', 'text-slate-950', 'shadow-md');
            btn?.classList.remove('text-slate-400', 'hover:text-white');
        } else {
            view?.classList.add('hidden');
            btn?.classList.remove('bg-salehan-500', 'text-slate-950', 'shadow-md');
            btn?.classList.add('text-slate-400', 'hover:text-white');
        }
    });

    if (titles[tab]) {
        document.getElementById('page-title').innerText = titles[tab][0];
        document.getElementById('page-subtitle').innerText = titles[tab][1];
    }
}

// Toggle Mobile Sidebar
document.getElementById('mobile-toggle')?.addEventListener('click', () => {
    const menu = document.getElementById('nav-menu');
    menu?.classList.toggle('hidden');
});

function renderUmkmTable() {
    const searchVal = document.getElementById('umkm-search').value.toLowerCase();
    const catVal = document.getElementById('umkm-category-filter').value;
    const tbody = document.getElementById('umkm-table-body');
    const emptyRow = document.getElementById('umkm-empty-row');

    const filtered = umkmData.filter(item => {
        const matchSearch = item.name.toLowerCase().includes(searchVal) || (item.description || '').toLowerCase().includes(searchVal);
        const matchCat = catVal === 'ALL' || item.category === catVal;
        return matchSearch && matchCat;
    });

    tbody.innerHTML = '';

    if (filtered.length === 0) {
        emptyRow.classList.remove('hidden');
    } else {
        emptyRow.classList.add('hidden');
        filtered.forEach(item => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50/80 transition-colors';
            tr.innerHTML = `
                <td class="py-3 px-5">
                    <div class="flex items-center gap-3">
                        <img src="${item.image || 'https://picsum.photos/seed/'+item.id+'/100/100'}" class="w-10 h-10 rounded-xl object-cover bg-slate-100 border border-slate-200">
                        <span class="font-bold text-slate-900">${item.name}</span>
                    </div>
                </td>
                <td class="py-3 px-5">
                    <span class="inline-block px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold text-xs uppercase rounded-full">${item.category}</span>
                </td>
                <td class="py-3 px-5 text-slate-500 max-w-xs truncate">${item.description || '-'}</td>
                <td class="py-3 px-5 font-mono text-slate-600">${item.phone || '-'}</td>
                <td class="py-3 px-5 text-right space-x-1">
                    <button onclick="editUmkm('${item.id}')" class="p-2 text-slate-600 hover:text-salehan-600 hover:bg-salehan-50 rounded-lg transition-colors" title="Edit">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button onclick="confirmDeleteUmkm('${item.id}')" class="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

function filterUmkmTable() {
    renderUmkmTable();
}

function openUmkmModal(id = null) {
    const modal = document.getElementById('modal-umkm');
    const form = document.getElementById('form-umkm');
    form.reset();

    if (id) {
        const target = umkmData.find(x => x.id === id);
        if (target) {
            document.getElementById('modal-umkm-title').innerText = 'Sunting Data UMKM';
            document.getElementById('umkm-id').value = target.id;
            document.getElementById('umkm-name').value = target.name;
            document.getElementById('umkm-category').value = target.category;
            document.getElementById('umkm-phone').value = target.phone || '';
            document.getElementById('umkm-desc').value = target.description || '';
            document.getElementById('umkm-image').value = target.image || '';
            document.getElementById('umkm-preview').src = target.image || 'https://picsum.photos/seed/placeholder/600/400';
        }
    } else {
        document.getElementById('modal-umkm-title').innerText = 'Tambah UMKM Baru';
        document.getElementById('umkm-id').value = '';
        document.getElementById('umkm-preview').src = 'https://picsum.photos/seed/placeholder/600/400';
    }

    modal.classList.remove('hidden');
}

function closeUmkmModal() {
    document.getElementById('modal-umkm').classList.add('hidden');
}

async function saveUmkm(e) {
    e.preventDefault();
    const id = document.getElementById('umkm-id').value;
    const data = {
        name: document.getElementById('umkm-name').value.trim(),
        category: document.getElementById('umkm-category').value,
        phone: document.getElementById('umkm-phone').value.trim(),
        description: document.getElementById('umkm-desc').value.trim(),
        image: document.getElementById('umkm-image').value.trim() || `https://picsum.photos/seed/${Date.now()}/600/800`
    };

    let error;
    if (id) {
        ({ error } = await supabaseClient.from('umkm').update(data).eq('id', id));
    } else {
        ({ error } = await supabaseClient.from('umkm').insert(data));
    }

    if (error) {
        showToast('Gagal: ' + error.message, 'error');
        return;
    }

    await loadData();
    closeUmkmModal();
    showToast(id? 'Data UMKM berhasil diperbarui!' : 'UMKM baru berhasil ditambahkan!');
}

function editUmkm(id) {
    openUmkmModal(id);
}

function confirmDeleteUmkm(id) {
    const target = umkmData.find(x => x.id === id);
    showConfirmModal(
        'Hapus UMKM?',
        `Apakah Anda yakin ingin menghapus "${target?.name || 'Usaha ini'}" dari katalog?`,
        async () => {
            const { error } = await supabaseClient.from('umkm').delete().eq('id', id);
            if (error) {
                showToast('Gagal: ' + error.message, 'error');
                return;
            }
            await loadData();
            showToast('UMKM berhasil dihapus');
        }
    );
}

function renderBeritaTable() {
    const searchVal = document.getElementById('berita-search').value.toLowerCase();
    const tbody = document.getElementById('berita-table-body');
    const emptyRow = document.getElementById('berita-empty-row');

    const filtered = beritaData.filter(item => item.title.toLowerCase().includes(searchVal) || item.category.toLowerCase().includes(searchVal));

    tbody.innerHTML = '';

    if (filtered.length === 0) {
        emptyRow.classList.remove('hidden');
    } else {
        emptyRow.classList.add('hidden');
        filtered.forEach(item => {
            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50/80 transition-colors';
            tr.innerHTML = `
                <td class="py-3 px-5">
                    <div class="flex items-center gap-3">
                        <img src="${item.image || 'https://picsum.photos/seed/'+item.id+'/100/100'}" class="w-12 h-10 rounded-xl object-cover bg-slate-100 border border-slate-200">
                        <div>
                            <span class="font-bold text-slate-900 block line-clamp-1">${item.title}</span>
                            <span class="text-xs text-slate-400 block line-clamp-1">${item.description}</span>
                        </div>
                    </div>
                </td>
                <td class="py-3 px-5">
                    <span class="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 font-semibold text-xs uppercase rounded-full">${item.category}</span>
                </td>
                <td class="py-3 px-5 text-slate-500 text-xs">${item.date || '-'}</td>
                <td class="py-3 px-5 text-right space-x-1">
                    <button onclick="editBerita('${item.id}')" class="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>
                    <button onclick="confirmDeleteBerita('${item.id}')" class="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }
}

function filterBeritaTable() {
    renderBeritaTable();
}

function openBeritaModal(id = null) {
    const modal = document.getElementById('modal-berita');
    const form = document.getElementById('form-berita');
    form.reset();

    if (id) {
        const target = beritaData.find(x => x.id === id);
        if (target) {
            document.getElementById('modal-berita-title').innerText = 'Sunting Artikel Berita';
            document.getElementById('berita-id').value = target.id;
            document.getElementById('berita-title').value = target.title;
            document.getElementById('berita-category').value = target.category;
            document.getElementById('berita-date').value = target.date || '';
            document.getElementById('berita-description').value = target.description || '';
            document.getElementById('berita-body').value = target.body || '';
            document.getElementById('berita-image').value = target.image || '';
            document.getElementById('berita-preview').src = target.image || 'https://picsum.photos/seed/news/800/600';
        }
    } else {
        document.getElementById('modal-berita-title').innerText = 'Tulis Artikel Berita Baru';
        document.getElementById('berita-id').value = '';
        document.getElementById('berita-date').value = new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        document.getElementById('berita-preview').src = 'https://picsum.photos/seed/news/800/600';
    }

    modal.classList.remove('hidden');
}

function closeBeritaModal() {
    document.getElementById('modal-berita').classList.add('hidden');
}

async function saveBerita(e) {
    e.preventDefault();
    const id = document.getElementById('berita-id').value;
    const data = {
        title: document.getElementById('berita-title').value.trim(),
        category: document.getElementById('berita-category').value.trim(),
        date: document.getElementById('berita-date').value.trim(),
        description: document.getElementById('berita-description').value.trim(),
        body: document.getElementById('berita-body').value.trim(),
        image: document.getElementById('berita-image').value.trim() || `https://picsum.photos/seed/${Date.now()}/800/600`
    };

    let error;
    if (id) {
        ({ error } = await supabaseClient.from('berita').update(data).eq('id', id));
    } else {
        ({ error } = await supabaseClient.from('berita').insert(data));
    }

    if (error) {
        showToast('Gagal: ' + error.message, 'error');
        return;
    }

    await loadData();
    closeBeritaModal();
    showToast(id? 'Artikel berita berhasil diperbarui!' : 'Artikel baru berhasil dipublikasikan!');
}

function editBerita(id) {
    openBeritaModal(id);
}

function confirmDeleteBerita(id) {
    const target = beritaData.find(x => x.id === id);
    showConfirmModal(
        'Hapus Artikel?',
        `Apakah Anda yakin ingin menghapus berita "${target?.title || 'Artikel'}"?`,
        async () => {
            const { error } = await supabaseClient.from('berita').delete().eq('id', id);
            if (error) {
                showToast('Gagal: ' + error.message, 'error');
                return;
            }
            await loadData();
            showToast('Artikel berita telah dihapus');
        }
    );
}

function renderDashboardStats() {
    document.getElementById('stat-umkm-count').innerText = umkmData.length;
    document.getElementById('stat-berita-count').innerText = beritaData.length;

    const recentUmkmEl = document.getElementById('dashboard-recent-umkm');
    recentUmkmEl.innerHTML = umkmData.slice(0, 3).map(u => `
        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div class="flex items-center gap-3">
                <img src="${u.image || 'https://picsum.photos/seed/'+u.id+'/100/100'}" class="w-9 h-9 rounded-lg object-cover">
                <div>
                    <div class="font-bold text-xs text-slate-900">${u.name}</div>
                    <div class="text-xs text-slate-400">${u.category}</div>
                </div>
            </div>
            <span class="text-xs bg-salehan-50 text-salehan-700 px-2 py-0.5 rounded-full font-bold">Aktif</span>
        </div>
    `).join('') || '<p class="text-xs text-slate-400">Belum ada UMKM</p>';

    const recentBeritaEl = document.getElementById('dashboard-recent-berita');
    recentBeritaEl.innerHTML = beritaData.slice(0, 3).map(b => `
        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
            <div class="flex items-center gap-3">
                <img src="${b.image || 'https://picsum.photos/seed/'+b.id+'/100/100'}" class="w-9 h-9 rounded-lg object-cover">
                <div>
                    <div class="font-bold text-xs text-slate-900 line-clamp-1">${b.title}</div>
                    <div class="text-xs text-slate-400">${b.date || 'Terkini'}</div>
                </div>
            </div>
        </div>
    `).join('') || '<p class="text-xs text-slate-400">Belum ada Berita</p>';
}

function renderAll() {
    renderDashboardStats();
    renderUmkmTable();
    renderBeritaTable();
}

function previewImage(inputId, imgId) {
    const url = document.getElementById(inputId).value;
    if (url) {
        document.getElementById(imgId).src = url;
    }
}

// Confirmation Modal Generic Helper
let pendingConfirmAction = null;
function showConfirmModal(title, msg, onConfirm) {
    document.getElementById('confirm-title').innerText = title;
    document.getElementById('confirm-message').innerText = msg;
    pendingConfirmAction = onConfirm;
    document.getElementById('modal-confirm').classList.remove('hidden');
}

function closeConfirmModal() {
    document.getElementById('modal-confirm').classList.add('hidden');
    pendingConfirmAction = null;
}

document.getElementById('confirm-action-btn')?.addEventListener('click', async () => {
    if (pendingConfirmAction) await pendingConfirmAction();
    closeConfirmModal();
});

// Reset All Data
function confirmResetData() {
    showConfirmModal(
        'Reset Semua Data Demo?',
        'Tindakan ini akan menghapus seluruh data di Supabase dan ganti ke sampel awal.',
        async () => {
            await supabaseClient.from('umkm').delete().neq('id', '00000000-0000-0000-0000-000000000000');
            await supabaseClient.from('berita').delete().neq('id', '00000000-0000-0000-0000-000000000000');
            await supabaseClient.from('umkm').insert(initialUmkmList.map(u => ({
                name: u.name, category: u.category, description: u.description, phone: u.phone, image: u.image
            })));
            await supabaseClient.from('berita').insert(initialNewsList);
            await loadData();
            showToast('Data berhasil di-reset ke versi demo!');
        }
    );
}

// Toast Helper
function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const color = type === 'error'? 'red' : 'salehan';
    const icon = type === 'error'? 'fa-circle-xmark' : 'fa-circle-check';
    const toast = document.createElement('div');
    toast.className = `bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 border border-slate-800 transition-all transform translate-y-2 opacity-0 pointer-events-auto`;
    toast.innerHTML = `<i class="fa-solid ${icon} text-${color}-400"></i> <span>${msg}</span>`;

    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
    }, 10);

    setTimeout(() => {
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Export Modal Helper
function openExportModal() {
    const data = {
        umkm: umkmData,
        berita: beritaData
    };
    document.getElementById('export-json-text').value = JSON.stringify(data, null, 2);
    document.getElementById('modal-export').classList.remove('hidden');
}

function closeExportModal() {
    document.getElementById('modal-export').classList.add('hidden');
}

function copyExportJson() {
    const textarea = document.getElementById('export-json-text');
    textarea.select();
    document.execCommand('copy');
    showToast('JSON berhasil disalin ke clipboard!');
    closeExportModal();
}

// Initial Load
window.addEventListener('DOMContentLoaded', () => {
    loadData();
});
(function () {
    'use strict';

    // Toast notifikasi singkat (otomatis hilang dalam 2 detik agar layar bersih)
    function tampilkanNotifikasi(pesan) {
        const lama = document.getElementById('sim-toast-minerba');
        if (lama) lama.remove();

        const toast = document.createElement('div');
        toast.id = 'sim-toast-minerba';
        toast.textContent = pesan;
        toast.style.cssText = `
            position: fixed; bottom: 18px; right: 18px; z-index: 999999;
            background: #0f4c5c; color: #fff; padding: 8px 14px; border-radius: 6px;
            font-size: 12px; font-family: sans-serif; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transition: opacity 0.3s ease;
        `;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }

    if (window.__MINERBA_BOOKMARKLET_ACTIVE) {
        tampilkanNotifikasi('Mode Simulasi sudah aktif');
        return;
    }
    window.__MINERBA_BOOKMARKLET_ACTIVE = true;

    // =========================================================================
    // KONFIGURASI DATA & PENYERAGAMAN HURUF BESAR / KECIL
    // =========================================================================
    const URL_LISTING_PATH = '/publik/badan-usaha';
    const URL_DETAIL_PATH = '/publik/badan-usaha/detail/611426550646182093';

    const DATA_SIMULASI = {
        namaBadanUsaha: 'KURNIAWAN JAYA MANDIRI',
        kodeBadanUsaha: '***',
        jenisBadanUsaha: 'Perseroan Terbatas (PT)',
        kelurahan: '-',
        npwp: '0021 1997 2483 2000',
        rtRw: '- / -',
        kodePos: '-',
        alamat: 'JL. DESA TATABA, BANGGAI KEPULAUAN RT.000 RW.000 TATABA, BUKO KAB. BANGGAI KEPULAUAN, SULAWESI TENGAH',
        direksi: [
            { no: '1', nama: 'AKBAR', mulai: '-', akhir: '-', jabatan: 'Komisaris' },
            { no: '2', nama: 'SUDIRMAN USMAN', mulai: '-', akhir: '-', jabatan: 'Direktur' }
        ],
        perizinan: [
            {
                no: '1',
                nomorIzin: '540.3/SK048/DESDM/II/2011',
                jenisIzin: 'IUP',
                tahapKegiatan: 'OPERASI PRODUKSI',
                golongan: '',
                komoditas: 'Nikel DMP',
                luas: '142 Ha',
                tanggalBerlaku: '21 Februari 2011',
                tanggalBerakhir: '21 Februari 2031',
                statusCnc: 'CNC',
                lokasi: 'KAB. MOROWALI',
                kodeWiup: '***'
            }
        ]
    };

    let templateRowHTML = null;

    // =========================================================================
    // BAGIAN 1: PENYISIPAN DATA PENCARIAN "KURNIAWAN" PADA TABEL LISTING
    // =========================================================================
    function cocokKataKunciKurniawan(inputVal) {
        const q = (inputVal || '').trim().toUpperCase().replace(/\s+/g, ' ');
        if (q.length < 3) return false;
        const tanpaPrefix = q.replace(/^(PT|CV|UD|FIRMA|KOPERASI)\.?\s+/i, '').trim();
        return tanpaPrefix.length >= 3 && tanpaPrefix.includes('KURNIA');
    }

    function simpanTemplateBaris(tbody) {
        if (templateRowHTML) return;
        const rows = tbody.querySelectorAll('tr:not([data-simulated="true"])');
        for (const r of rows) {
            if (r.querySelectorAll('td').length >= 5 && !r.querySelector('.dt-empty')) {
                templateRowHTML = r.outerHTML;
                break;
            }
        }
    }

    function buatBarisListingSimulasi() {
        const tempContainer = document.createElement('tbody');
        let row;

        if (templateRowHTML) {
            tempContainer.innerHTML = templateRowHTML;
            row = tempContainer.querySelector('tr');
            const cells = row.querySelectorAll('td');
            if (cells.length >= 5) {
                cells[0].textContent = '1';
                cells[1].textContent = DATA_SIMULASI.namaBadanUsaha;
                cells[2].textContent = DATA_SIMULASI.jenisBadanUsaha;
                cells[3].textContent = DATA_SIMULASI.perizinan[0].jenisIzin;
                cells[4].textContent = DATA_SIMULASI.alamat;
            }
        } else {
            row = document.createElement('tr');
            row.innerHTML = `
                <td>1</td>
                <td>${DATA_SIMULASI.namaBadanUsaha}</td>
                <td>${DATA_SIMULASI.jenisBadanUsaha}</td>
                <td>${DATA_SIMULASI.perizinan[0].jenisIzin}</td>
                <td>${DATA_SIMULASI.alamat}</td>
                <td><button type="button" style="background:#0d4754;color:#fff;border:none;padding:6px 16px;border-radius:6px;font-size:13px;font-weight:500;cursor:pointer;">Detail</button></td>
            `;
        }
        row.setAttribute('data-simulated', 'true');
        const detailBtn = row.querySelector('a, button');
        if (detailBtn && detailBtn.tagName === 'A') {
            detailBtn.setAttribute('href', URL_DETAIL_PATH);
        }
        return row;
    }

    function perbaruiFooterGabungan(table, jumlahBarisSekarang) {
        if (!table) return;
        const container = table.closest('.dt-container, .dataTables_wrapper') || table.parentElement?.parentElement;
        if (!container) return;

        const infoEl = container.querySelector('.dt-info, .dataTables_info');
        if (infoEl) {
            const teksSaatIni = infoEl.textContent.trim();
            if (teksSaatIni !== infoEl.dataset.adjustedText) {
                const match = teksSaatIni.match(/Menampilkan data (\d+) sampai (\d+) dari (\d+) data/i);
                let teksBaru = `Menampilkan data 1 sampai ${jumlahBarisSekarang} dari ${jumlahBarisSekarang} data`;
                if (match) {
                    const start = parseInt(match[1], 10);
                    const end = parseInt(match[2], 10);
                    const total = parseInt(match[3], 10);
                    teksBaru = total === 0
                        ? 'Menampilkan data 1 sampai 1 dari 1 data'
                        : `Menampilkan data ${start} sampai ${end + 1} dari ${total + 1} data`;
                }
                infoEl.dataset.adjustedText = teksBaru;
                infoEl.textContent = teksBaru;
            }
        }

        const paginationList = container.querySelector('.dt-paging ul.pagination, .dataTables_paginate ul.pagination');
        if (paginationList && !paginationList.querySelector('.page-item.active')) {
            const nextBtn = paginationList.querySelector('.next')?.closest('li');
            if (nextBtn) {
                const pageOneLi = document.createElement('li');
                pageOneLi.className = 'dt-paging-button page-item active';
                pageOneLi.innerHTML = '<button class="page-link" type="button" aria-current="page">1</button>';
                paginationList.insertBefore(pageOneLi, nextBtn);
            }
        }
    }

    function prosesHalamanListing() {
        // Jangan proses listing jika sedang berada di tampilan detail virtual
        if (document.getElementById('virtual-detail-container')) return;

        const searchInput = document.querySelector('#dt-search-0, input[placeholder="Nama Badan Usaha"]');
        const table = document.querySelector('#DataTables_Table_0, table');
        const tbody = table?.querySelector('tbody');
        if (!searchInput || !tbody) return;

        simpanTemplateBaris(tbody);
        if (!cocokKataKunciKurniawan(searchInput.value)) return;

        const container = table.closest('.dt-container, .dataTables_wrapper') || document;
        const processingEl = container.querySelector('.dt-processing, .dataTables_processing');
        if (processingEl && window.getComputedStyle(processingEl).display !== 'none') return;

        const barisAsli = Array.from(tbody.querySelectorAll('tr:not([data-simulated="true"])'));
        const adaBarisEmpty = barisAsli.some(r => r.querySelector('.dt-empty'));
        const barisDataAsli = barisAsli.filter(r => !r.querySelector('.dt-empty') && r.querySelectorAll('td').length >= 2);

        const adaDataCocok = barisDataAsli.some(r => r.textContent.toUpperCase().includes('KURNIA'));
        if (!adaBarisEmpty && !adaDataCocok) return;

        if (adaBarisEmpty) barisAsli.forEach(r => r.remove());

        const sudahAdaSimulasi = tbody.querySelector('tr[data-simulated="true"]');
        const sudahAdaAsliSama = barisDataAsli.some(
            r => r.querySelectorAll('td')[1]?.textContent.trim().toUpperCase() === DATA_SIMULASI.namaBadanUsaha
        );

        if (!sudahAdaSimulasi && !sudahAdaAsliSama) {
            const barisBaru = buatBarisListingSimulasi();
            let disisipkan = false;
            for (const rowAsli of barisDataAsli) {
                const namaAsli = rowAsli.querySelectorAll('td')[1]?.textContent.trim() || '';
                if (DATA_SIMULASI.namaBadanUsaha.localeCompare(namaAsli, 'id', { sensitivity: 'base' }) < 0) {
                    tbody.insertBefore(barisBaru, rowAsli);
                    disisipkan = true;
                    break;
                }
            }
            if (!disisipkan) tbody.appendChild(barisBaru);
        }

        const semuaBarisTampil = Array.from(tbody.querySelectorAll('tr')).filter(r => !r.querySelector('.dt-empty'));
        const nomorAwal = parseInt(barisDataAsli[0]?.querySelectorAll('td')[0]?.textContent.trim(), 10) || 1;

        semuaBarisTampil.forEach((row, index) => {
            const firstCell = row.querySelectorAll('td')[0];
            const nomorUrut = String(nomorAwal + index);
            if (firstCell && firstCell.textContent.trim() !== nomorUrut) {
                firstCell.textContent = nomorUrut;
            }
        });

        perbaruiFooterGabungan(table, semuaBarisTampil.length);
    }

    // =========================================================================
    // BAGIAN 2: NAVIGASI VIRTUAL (history.pushState) & TAMPILAN DETAIL
    // =========================================================================
    function cariWrapperKontenUtama() {
        const table = document.querySelector('#DataTables_Table_0, table');
        if (!table) return null;

        // Telusuri ke atas dari tabel hingga menemukan container utama tepat di bawah navbar
        let current = table.parentElement;
        while (current && current !== document.body) {
            const parent = current.parentElement;
            if (!parent || parent === document.body) break;
            // Berhenti jika parent sudah memuat header/navbar logo Minerbaone
            if (parent.querySelector('nav, header') || parent.innerText.includes('Listing Badan Usaha') && !current.innerText.includes('Listing Badan Usaha')) {
                if (current.innerText.includes('Listing Badan Usaha')) return current;
                return parent.querySelector('nav, header') ? current : parent;
            }
            current = parent;
        }
        return table.closest('.container, .container-fluid, main') || table.parentElement;
    }

    function bukaHalamanDetailVirtual(ubahHistory = true) {
        if (document.getElementById('virtual-detail-container')) return;

        const listingWrapper = cariWrapperKontenUtama();
        if (!listingWrapper) return;

        // Simpan posisi scroll dan sembunyikan konten listing tanpa mereload halaman
        window.__MINERBA_SCROLL_Y = window.scrollY;
        listingWrapper.style.display = 'none';
        listingWrapper.setAttribute('data-hidden-by-sim', 'true');

        // Ubah URL di address bar browser menggunakan history.pushState
        if (ubahHistory) {
            window.history.pushState({ minerbaVirtualDetail: true }, 'Detail Badan Usaha - Minerbaone', URL_DETAIL_PATH);
        }
        document.title = 'Detail Badan Usaha - Minerbaone';

        const d = DATA_SIMULASI;
        const detailContainer = document.createElement('div');
        detailContainer.id = 'virtual-detail-container';
        detailContainer.style.cssText = `
            max-width: 1320px; margin: 0 auto; padding: 24px 20px 40px;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            color: #212529;
        `;

        detailContainer.innerHTML = `
            <!-- Header Judul & Tombol Tutup (×) -->
            <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 20px;">
                <button id="btn-tutup-detail-virtual" type="button" title="Kembali ke Listing" style="
                    width: 28px; height: 28px; border: 1px solid #dee2e6; border-radius: 5px;
                    background: #fff; color: #6c757d; font-size: 16px; line-height: 1;
                    cursor: pointer; display: flex; align-items: center; justify-content: center; margin-top: 2px;
                ">×</button>
                <div>
                    <h4 style="margin: 0; font-size: 20px; font-weight: 700; color: #1e293b;">Detail Badan Usaha</h4>
                    <div style="font-size: 13px; color: #64748b; margin-top: 2px;">Menampilkan semua Badan Usaha</div>
                </div>
            </div>

            <!-- Card 1: Informasi Badan Usaha -->
            <div style="background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px 24px; margin-bottom: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; margin-bottom: 16px;">
                    <span style="font-weight: 600; font-size: 15px; color: #1e293b;">Informasi Badan Usaha</span>
                    <span style="color: #64748b; font-size: 13px;">^</span>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px 32px; font-size: 13px;">
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">Nama Badan Usaha</span>
                        <span style="color: #1e293b;">${d.namaBadanUsaha}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">Kode Badan Usaha</span>
                        <span style="color: #1e293b;">${d.kodeBadanUsaha}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">Jenis Badan Usaha</span>
                        <span style="color: #1e293b;">${d.jenisBadanUsaha}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">Kelurahan</span>
                        <span style="color: #1e293b;">${d.kelurahan}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">NPWP</span>
                        <span style="color: #1e293b;">${d.npwp}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">RT/RW</span>
                        <span style="color: #1e293b;">${d.rtRw}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">Kode Pos</span>
                        <span style="color: #1e293b;">${d.kodePos}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 160px 1fr; gap: 8px; align-items: baseline;">
                        <span style="font-weight: 600; color: #334155;">Alamat</span>
                        <span style="color: #1e293b; line-height: 1.5;">${d.alamat}</span>
                    </div>
                </div>
            </div>

            <!-- Card 2: Susunan Direksi dan Komisaris -->
            <div style="background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px 24px; margin-bottom: 20px;">
                <div style="font-weight: 600; font-size: 15px; color: #1e293b;">Susunan Direksi dan Komisaris</div>
                <div style="font-size: 12px; color: #64748b; margin-top: 2px; margin-bottom: 14px;">Data Susunan Kepengurusan yang masih menjabat</div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                    <div style="font-size: 13px; color: #475569;">
                        <select style="border: 1px solid #cbd5e1; border-radius: 5px; padding: 4px 8px; background: #fff; margin-right: 6px;">
                            <option>25</option>
                        </select> per halaman
                    </div>
                    <input type="text" placeholder="Cari" style="border: 1px solid #cbd5e1; border-radius: 5px; padding: 5px 10px; font-size: 13px; width: 180px;">
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 12px;">
                        <thead>
                            <tr style="border-bottom: 1px solid #e2e8f0; text-align: left; color: #334155;">
                                <th style="padding: 10px 8px; width: 60px;">No. ^</th>
                                <th style="padding: 10px 8px;">Nama Direksi</th>
                                <th style="padding: 10px 8px;">Mulai Menjabat</th>
                                <th style="padding: 10px 8px;">Akhir Menjabat</th>
                                <th style="padding: 10px 8px;">Jabatan</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${d.direksi.map(item => `
                                <tr style="border-bottom: 1px solid #f1f5f9;">
                                    <td style="padding: 10px 8px;">${item.no}</td>
                                    <td style="padding: 10px 8px;">${item.nama}</td>
                                    <td style="padding: 10px 8px;">${item.mulai}</td>
                                    <td style="padding: 10px 8px;">${item.akhir}</td>
                                    <td style="padding: 10px 8px;">${item.jabatan}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #475569;">
                    <div>Menampilkan data 1 sampai 2 dari 2 data</div>
                    <div style="display: flex; gap: 6px; align-items: center;">
                        <span style="color: #94a3b8; padding: 4px 6px;">«</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">‹</span>
                        <span style="background: #0f4c5c; color: #fff; padding: 4px 10px; border-radius: 5px; font-weight: 600;">1</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">›</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">»</span>
                    </div>
                </div>
            </div>

            <!-- Card 3: Pemegang Kepemilikan Saham -->
            <div style="background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px 24px; margin-bottom: 20px;">
                <div style="font-weight: 600; font-size: 15px; color: #1e293b;">Pemegang Kepemilikan Saham</div>
                <div style="font-size: 12px; color: #64748b; margin-top: 2px; margin-bottom: 14px;">Data Pemegang Saham</div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                    <div style="font-size: 13px; color: #475569;">
                        <select style="border: 1px solid #cbd5e1; border-radius: 5px; padding: 4px 8px; background: #fff; margin-right: 6px;">
                            <option>25</option>
                        </select> per halaman
                    </div>
                    <input type="text" placeholder="Cari" style="border: 1px solid #cbd5e1; border-radius: 5px; padding: 5px 10px; font-size: 13px; width: 180px;">
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 12px;">
                        <thead>
                            <tr style="border-bottom: 1px solid #e2e8f0; text-align: left; color: #334155;">
                                <th style="padding: 10px 8px; width: 60px;">No. ^</th>
                                <th style="padding: 10px 8px;">Jenis Kepemilikan</th>
                                <th style="padding: 10px 8px;">Nama</th>
                                <th style="padding: 10px 8px;">Kewarganegaraan</th>
                                <th style="padding: 10px 8px;">Asal Negara</th>
                                <th style="padding: 10px 8px;">Persentase Saham</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr style="border-bottom: 1px solid #f1f5f9;">
                                <td colspan="6" style="padding: 18px 8px; text-align: center; color: #64748b;">Tidak ada data</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #475569;">
                    <div>Menampilkan data 0 sampai 0 dari 0 data</div>
                    <div style="display: flex; gap: 6px; align-items: center;">
                        <span style="color: #94a3b8; padding: 4px 6px;">«</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">‹</span>
                        <span style="background: #0f4c5c; color: #fff; padding: 4px 10px; border-radius: 5px; font-weight: 600;">1</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">›</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">»</span>
                    </div>
                </div>
            </div>

            <!-- Card 4: Daftar Perizinan -->
            <div style="background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; padding: 20px 24px;">
                <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 12px; margin-bottom: 14px;">
                    <span style="font-weight: 600; font-size: 15px; color: #1e293b;">Daftar Perizinan</span>
                    <span style="color: #64748b; font-size: 13px;">^</span>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
                    <div style="font-size: 13px; color: #475569;">
                        <select style="border: 1px solid #cbd5e1; border-radius: 5px; padding: 4px 8px; background: #fff; margin-right: 6px;">
                            <option>10</option>
                        </select> per halaman
                    </div>
                    <div>
                        <div style="font-size: 12px; font-weight: 600; color: #334155; margin-bottom: 4px;">Cari Nomor Izin</div>
                        <input type="text" placeholder="Nomor Izin" style="border: 1px solid #cbd5e1; border-radius: 5px; padding: 5px 10px; font-size: 13px; width: 180px;">
                    </div>
                </div>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 12px;">
                        <thead>
                            <tr style="border-bottom: 1px solid #e2e8f0; text-align: left; color: #334155;">
                                <th style="padding: 10px 8px;">No ^</th>
                                <th style="padding: 10px 8px;">Nomor Izin</th>
                                <th style="padding: 10px 8px;">Jenis Izin</th>
                                <th style="padding: 10px 8px;">Tahap Kegiatan</th>
                                <th style="padding: 10px 8px;">Golongan</th>
                                <th style="padding: 10px 8px;">Komoditas</th>
                                <th style="padding: 10px 8px;">Luas (ha)</th>
                                <th style="padding: 10px 8px;">Tanggal Berlaku</th>
                                <th style="padding: 10px 8px;">Tanggal Berakhir</th>
                                <th style="padding: 10px 8px;">Status CNC</th>
                                <th style="padding: 10px 8px;">Lokasi</th>
                                <th style="padding: 10px 8px;">Kode WI</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${d.perizinan.map(p => `
                                <tr style="border-bottom: 1px solid #f1f5f9;">
                                    <td style="padding: 10px 8px;">${p.no}</td>
                                    <td style="padding: 10px 8px;">${p.nomorIzin}</td>
                                    <td style="padding: 10px 8px;">${p.jenisIzin}</td>
                                    <td style="padding: 10px 8px;">${p.tahapKegiatan}</td>
                                    <td style="padding: 10px 8px;">${p.golongan}</td>
                                    <td style="padding: 10px 8px;">${p.komoditas}</td>
                                    <td style="padding: 10px 8px;">${p.luas}</td>
                                    <td style="padding: 10px 8px;">${p.tanggalBerlaku}</td>
                                    <td style="padding: 10px 8px;">${p.tanggalBerakhir}</td>
                                    <td style="padding: 10px 8px;">${p.statusCnc}</td>
                                    <td style="padding: 10px 8px;">${p.lokasi}</td>
                                    <td style="padding: 10px 8px;">${p.kodeWiup}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #475569;">
                    <div>Menampilkan data 1 sampai 1 dari 1 data</div>
                    <div style="display: flex; gap: 6px; align-items: center;">
                        <span style="color: #94a3b8; padding: 4px 6px;">«</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">‹</span>
                        <span style="background: #0f4c5c; color: #fff; padding: 4px 10px; border-radius: 5px; font-weight: 600;">1</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">›</span>
                        <span style="color: #94a3b8; padding: 4px 6px;">»</span>
                    </div>
                </div>
            </div>
        `;

        listingWrapper.parentElement.insertBefore(detailContainer, listingWrapper.nextSibling);
        window.scrollTo({ top: 0, behavior: 'instant' });

        document.getElementById('btn-tutup-detail-virtual').addEventListener('click', () => {
            tutupHalamanDetailVirtual(true);
        });
    }

    function tutupHalamanDetailVirtual(ubahHistory = true) {
        const detailContainer = document.getElementById('virtual-detail-container');
        if (detailContainer) detailContainer.remove();

        const listingWrapper = document.querySelector('[data-hidden-by-sim="true"]');
        if (listingWrapper) {
            listingWrapper.style.display = '';
            listingWrapper.removeAttribute('data-hidden-by-sim');
        }

        if (ubahHistory) {
            window.history.pushState({}, 'Listing Badan Usaha - Minerbaone', URL_LISTING_PATH);
        }
        document.title = 'Listing Badan Usaha - Minerbaone';
        window.scrollTo({ top: window.__MINERBA_SCROLL_Y || 0, behavior: 'instant' });
    }

    // =========================================================================
    // EVENT LISTENERS & PEMANTAU PERUBAHAN TABEL
    // =========================================================================
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('a, button');
        const simulatedRow = e.target.closest('tr[data-simulated="true"]');
        if (btn && simulatedRow) {
            e.preventDefault();
            e.stopImmediatePropagation();
            bukaHalamanDetailVirtual(true);
        }
    }, true);

    // Mendukung tombol Back / Forward bawaan browser
    window.addEventListener('popstate', () => {
        if (window.location.pathname.includes('/detail/611426550646182093')) {
            bukaHalamanDetailVirtual(false);
        } else {
            tutupHalamanDetailVirtual(false);
        }
    });

    const observer = new MutationObserver(() => prosesHalamanListing());
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    document.addEventListener('input', (e) => {
        if (e.target && (e.target.id === 'dt-search-0' || e.target.placeholder === 'Nama Badan Usaha')) {
            setTimeout(prosesHalamanListing, 150);
        }
    });

    prosesHalamanListing();
    tampilkanNotifikasi('Mode Simulasi MinerbaOne Aktif');
})();

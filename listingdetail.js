/*(function () {
    'use strict';

    // =========================================================================
    // KONFIGURASI DATA & PENYERAGAMAN HURUF BESAR / KECIL
    // =========================================================================
    const URL_DETAIL_TARGET = 'https://minerbaone.esdm.go.id/publik/badan-usaha/detail/611426550646182093';

    const DATA_SIMULASI = {
        // Informasi Badan Usaha
        namaBadanUsaha: 'KURNIAWAN JAYA MANDIRI',
        kodeBadanUsaha: '***',
        jenisBadanUsaha: 'Perseroan Terbatas (PT)',
        kelurahan: '-',
        npwp: '0021 1997 2483 2000',
        rtRw: '- / -',
        kodePos: '-',
        alamat: 'JL. DESA TATABA, BANGGAI KEPULAUAN RT.000 RW.000 TATABA, BUKO KAB. BANGGAI KEPULAUAN, SULAWESI TENGAH',

        // Susunan Direksi dan Komisaris
        direksi: [
            { no: '1', nama: 'AKBAR', mulai: '-', akhir: '-', jabatan: 'Komisaris' },
            { no: '2', nama: 'SUDIRMAN USMAN', mulai: '-', akhir: '-', jabatan: 'Direktur' }
        ],

        // Daftar Perizinan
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

    function cocokKataKunciKurniawan(inputVal) {
        const q = (inputVal || '').trim().toUpperCase().replace(/\s+/g, ' ');
        if (q.length < 3) return false;

        const tanpaPrefix = q.replace(/^(PT|CV|UD|FIRMA|KOPERASI)\.?\s+/i, '').trim();
        if (tanpaPrefix.length < 3) return false;

        return tanpaPrefix.includes('KURNIA');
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
                <td><a href="${URL_DETAIL_TARGET}" class="btn btn-sm btn-primary">Detail</a></td>
            `;
        }

        row.setAttribute('data-simulated', 'true');

        const detailBtn = row.querySelector('a, button');
        if (detailBtn && detailBtn.tagName === 'A') {
            detailBtn.setAttribute('href', URL_DETAIL_TARGET);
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

                    if (total === 0) {
                        teksBaru = 'Menampilkan data 1 sampai 1 dari 1 data';
                    } else {
                        teksBaru = `Menampilkan data ${start} sampai ${end + 1} dari ${total + 1} data`;
                    }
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

    // =========================================================================
    // BAGIAN 1: HALAMAN LISTING (/publik/badan-usaha)
    // =========================================================================
    function prosesHalamanListing() {
        const searchInput = document.querySelector('#dt-search-0, input[placeholder="Nama Badan Usaha"]');
        const table = document.querySelector('#DataTables_Table_0, table');
        const tbody = table?.querySelector('tbody');

        if (!searchInput || !tbody) return;

        simpanTemplateBaris(tbody);

        if (!cocokKataKunciKurniawan(searchInput.value)) {
            return;
        }

        const container = table.closest('.dt-container, .dataTables_wrapper') || document;
        const processingEl = container.querySelector('.dt-processing, .dataTables_processing');
        if (processingEl && window.getComputedStyle(processingEl).display !== 'none') {
            return;
        }

        const barisAsli = Array.from(tbody.querySelectorAll('tr:not([data-simulated="true"])'));
        const adaBarisEmpty = barisAsli.some((r) => r.querySelector('.dt-empty'));
        const barisDataAsli = barisAsli.filter((r) => !r.querySelector('.dt-empty') && r.querySelectorAll('td').length >= 2);

        const adaDataCocok = barisDataAsli.some((r) => r.textContent.toUpperCase().includes('KURNIA'));
        if (!adaBarisEmpty && !adaDataCocok) {
            return;
        }

        if (adaBarisEmpty) {
            barisAsli.forEach((r) => r.remove());
        }

        const sudahAdaSimulasi = tbody.querySelector('tr[data-simulated="true"]');
        const sudahAdaAsliSama = barisDataAsli.some(
            (r) => r.querySelectorAll('td')[1]?.textContent.trim().toUpperCase() === DATA_SIMULASI.namaBadanUsaha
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
            if (!disisipkan) {
                tbody.appendChild(barisBaru);
            }
        }

        const semuaBarisTampil = Array.from(tbody.querySelectorAll('tr')).filter((r) => !r.querySelector('.dt-empty'));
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

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('a, button');
        const simulatedRow = e.target.closest('tr[data-simulated="true"]');
        if (btn && simulatedRow) {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.location.href = URL_DETAIL_TARGET;
        }
    }, true);

    // =========================================================================
    // BAGIAN 2: HALAMAN DETAIL (/publik/badan-usaha/detail/...)
    // =========================================================================
    function ubahFieldInformasi(labelTarget, nilaiBaru) {
        const targetLower = labelTarget.toLowerCase();
        const kandidatLabel = document.querySelectorAll('div, span, p, th, td, label, dt, strong, b');

        for (const el of kandidatLabel) {
            if (el.children.length > 0) continue;

            const teksBersih = el.textContent.replace(/:/g, '').trim().toLowerCase();
            if (teksBersih !== targetLower) continue;

            const pembungkusKolom = el.closest('td, th, dt, [class*="col-"]');
            const kandidatNilai = [
                el.nextElementSibling,
                el.parentElement?.nextElementSibling,
                pembungkusKolom?.nextElementSibling
            ];

            for (const valueEl of kandidatNilai) {
                if (valueEl && valueEl.textContent.replace(/:/g, '').trim().toLowerCase() !== targetLower) {
                    const targetTextEl = (valueEl.children.length === 1 && valueEl.firstElementChild.children.length === 0)
                        ? valueEl.firstElementChild
                        : valueEl;

                    if (targetTextEl.textContent.trim() !== nilaiBaru) {
                        targetTextEl.textContent = nilaiBaru;
                    }
                    break;
                }
            }
        }
    }

    function perbaruiFooterDetail(table, teksInfo) {
        if (!table) return;
        const container = table.closest('.dt-container, .dataTables_wrapper') || table.parentElement?.parentElement;
        if (!container) return;

        const infoEl = container.querySelector('.dt-info, .dataTables_info');
        if (infoEl && infoEl.textContent.trim() !== teksInfo) {
            infoEl.textContent = teksInfo;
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

    function prosesHalamanDetail() {
        ubahFieldInformasi('Nama Badan Usaha', DATA_SIMULASI.namaBadanUsaha);
        ubahFieldInformasi('Kode Badan Usaha', DATA_SIMULASI.kodeBadanUsaha);
        ubahFieldInformasi('Jenis Badan Usaha', DATA_SIMULASI.jenisBadanUsaha);
        ubahFieldInformasi('Kelurahan', DATA_SIMULASI.kelurahan);
        ubahFieldInformasi('NPWP', DATA_SIMULASI.npwp);
        ubahFieldInformasi('RT/RW', DATA_SIMULASI.rtRw);
        ubahFieldInformasi('Kode Pos', DATA_SIMULASI.kodePos);
        ubahFieldInformasi('Alamat', DATA_SIMULASI.alamat);

        const semuaTabel = document.querySelectorAll('table');
        semuaTabel.forEach((table) => {
            const headerText = (table.querySelector('thead')?.textContent || '').toLowerCase();
            const tbody = table.querySelector('tbody');
            if (!tbody) return;

            if (headerText.includes('nama direksi') && headerText.includes('jabatan')) {
                if (!tbody.querySelector('tr[data-simulated="true"]')) {
                    tbody.innerHTML = DATA_SIMULASI.direksi.map((d) => `
                        <tr data-simulated="true">
                            <td>${d.no}</td>
                            <td>${d.nama}</td>
                            <td>${d.mulai}</td>
                            <td>${d.akhir}</td>
                            <td>${d.jabatan}</td>
                        </tr>
                    `).join('');
                }
                perbaruiFooterDetail(table, 'Menampilkan data 1 sampai 2 dari 2 data');
            }

            if (headerText.includes('jenis kepemilikan') || headerText.includes('persentase saham')) {
                const colCount = table.querySelectorAll('thead th').length || 6;
                if (!tbody.querySelector('tr[data-simulated="true"]')) {
                    tbody.innerHTML = `
                        <tr data-simulated="true">
                            <td colspan="${colCount}" class="dt-empty" style="text-align: center;">Tidak ada data</td>
                        </tr>
                    `;
                }
                perbaruiFooterDetail(table, 'Menampilkan data 0 sampai 0 dari 0 data');
            }

            if (headerText.includes('nomor izin') && headerText.includes('tahap kegiatan')) {
                if (!tbody.querySelector('tr[data-simulated="true"]')) {
                    tbody.innerHTML = DATA_SIMULASI.perizinan.map((p) => `
                        <tr data-simulated="true">
                            <td>${p.no}</td>
                            <td>${p.nomorIzin}</td>
                            <td>${p.jenisIzin}</td>
                            <td>${p.tahapKegiatan}</td>
                            <td>${p.golongan}</td>
                            <td>${p.komoditas}</td>
                            <td>${p.luas}</td>
                            <td>${p.tanggalBerlaku}</td>
                            <td>${p.tanggalBerakhir}</td>
                            <td>${p.statusCnc}</td>
                            <td>${p.lokasi}</td>
                            <td>${p.kodeWiup}</td>
                        </tr>
                    `).join('');
                }
                perbaruiFooterDetail(table, 'Menampilkan data 1 sampai 1 dari 1 data');
            }
        });
    }

    // =========================================================================
    // PEMANTAU PERUBAHAN DOM & AJAX
    // =========================================================================
    function jalankanSesuaiHalaman() {
        const path = window.location.pathname;
        if (path.includes('/publik/badan-usaha/detail/')) {
            prosesHalamanDetail();
        } else if (path.startsWith('/publik/badan-usaha')) {
            prosesHalamanListing();
        }
    }

    const observer = new MutationObserver(() => {
        jalankanSesuaiHalaman();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });

    document.addEventListener('input', (e) => {
        if (e.target && (e.target.id === 'dt-search-0' || e.target.placeholder === 'Nama Badan Usaha')) {
            setTimeout(prosesHalamanListing, 150);
        }
    });

    jalankanSesuaiHalaman();
    const intervalId = setInterval(jalankanSesuaiHalaman, 300);
    setTimeout(() => clearInterval(intervalId), 15000);
})();
*/

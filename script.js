async function tambahData() {
    let nama = document.getElementById("nama").value.trim();
    let gol = document.getElementById("golongan").value;
    let kota = document.getElementById("kota").value.trim();
    let jadwal = document.getElementById("jadwal").value;

    if (!nama || !gol || !kota || !jadwal) {
        alert("Isi semua data!");
        return;
    }

    await addDoc(collection(db, "pendonor"), {
        nama: nama,
        gol: gol,
        kota: kota,
        jadwal: jadwal,
        tanggal: new Date().toLocaleDateString("id-ID")
    });

    alert("Data berhasil ditambahkan!");

    document.getElementById("nama").value = "";
    document.getElementById("golongan").value = "";
    document.getElementById("kota").value = "";
    document.getElementById("jadwal").value = "";

    tampilkanData();
}

async function tampilkanData() {
    let list = document.getElementById("list");
    if (!list) return;

    list.innerHTML = "";

    const snapshot = await getDocs(collection(db, "pendonor"));

    if (snapshot.empty) {
        list.innerHTML = `
            <div class="card">
                <p>Belum ada data pendonor</p>
            </div>
        `;
        return;
    }

    snapshot.forEach(docItem => {
        tampilkanCard(docItem);
    });
}

function tampilkanCard(docItem) {
    let p = docItem.data();
    let id = docItem.id;
    let warna = (p.gol || "").toLowerCase();

    let list = document.getElementById("list");

    let statusJadwal = "-";

    if (p.jadwal) {
        let today = new Date();
        let jadwal = new Date(p.jadwal);

        let selisih = (jadwal - today) / (1000 * 60 * 60 * 24);

        if (selisih < 0) {
            statusJadwal = "Sudah lewat";
        } else if (selisih <= 3) {
            statusJadwal = "Segera donor";
        } else {
            statusJadwal = "Aman";
        }
    }

    list.innerHTML += `
        <div class="card ${warna}">
            <h3>${p.nama}</h3>
            <p>Golongan Darah: ${p.gol}</p>
            <p>Kota: ${p.kota}</p>
            <p>Jadwal Donor: ${p.jadwal || "-"}</p>
            <p>Status: ${statusJadwal}</p>
            <p>Tanggal Input: ${p.tanggal || "-"}</p>
<button onclick="editData('${id}','${p.nama}','${p.gol}','${p.kota}','${p.jadwal}')">Edit</button>
<button onclick="hapusData('${id}')">Hapus</button>
        </div>
    `;
}

async function hapusData(id) {
    if (!confirm("Yakin mau hapus data ini?")) return;

    await deleteDoc(doc(db, "pendonor", id));

    alert("Data berhasil dihapus!");
    tampilkanData();
}

async function filterData() {
    let filterGol = document.getElementById("filterGolongan").value;
    let filterKota = document.getElementById("filterKota").value.toLowerCase();

    let list = document.getElementById("list");
    list.innerHTML = "";

    const snapshot = await getDocs(collection(db, "pendonor"));

    let adaData = false;

    snapshot.forEach(docItem => {
        let p = docItem.data();

        let cocokGol = !filterGol || p.gol === filterGol;
        let cocokKota = !filterKota || (p.kota && p.kota.toLowerCase().includes(filterKota));

        if (cocokGol && cocokKota) {
            adaData = true;
            tampilkanCard(docItem);
        }
    });

    if (!adaData) {
        list.innerHTML = `
            <div class="card">
                <p>Tidak ada data pendonor ditemukan</p>
            </div>
        `;
    }
}

function ambilLokasi() {
    if (!navigator.geolocation) {
        alert("Browser tidak mendukung lokasi");
        return;
    }

    navigator.geolocation.getCurrentPosition(
        function(position) {
            let lat = position.coords.latitude;
            let lon = position.coords.longitude;

            fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`)
                .then(res => res.json())
                .then(data => {
                    let kota =
                        data.address.city ||
                        data.address.town ||
                        data.address.village ||
                        data.address.county ||
                        "Tidak diketahui";

                    document.getElementById("kota").value = kota;
                })
                .catch(() => {
                    alert("Gagal mengambil nama kota");
                });
        },
        function() {
            alert("Lokasi gagal diambil");
        }
    );
}
async function simpanData() {
    let id = document.getElementById("editId").value;

    let nama = document.getElementById("nama").value.trim();
    let gol = document.getElementById("golongan").value;
    let kota = document.getElementById("kota").value.trim();
    let jadwal = document.getElementById("jadwal").value;

    if (!nama || !gol || !kota || !jadwal) {
        alert("Isi semua data!");
        return;
    }

    if (id) {
        // EDIT DATA
        await updateDoc(doc(db, "pendonor", id), {
            nama: nama,
            gol: gol,
            kota: kota,
            jadwal: jadwal
        });

        alert("Data berhasil diupdate!");
    } else {
        // TAMBAH DATA
        await addDoc(collection(db, "pendonor"), {
            nama: nama,
            gol: gol,
            kota: kota,
            jadwal: jadwal,
            tanggal: new Date().toLocaleDateString("id-ID")
        });

        alert("Data berhasil ditambahkan!");
    }

    // reset form
    document.getElementById("editId").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("golongan").value = "";
    document.getElementById("kota").value = "";
    document.getElementById("jadwal").value = "";

    tampilkanData();
}
function editData(id, nama, gol, kota, jadwal) {
    document.getElementById("editId").value = id;
    document.getElementById("nama").value = nama;
    document.getElementById("golongan").value = gol;
    document.getElementById("kota").value = kota;
    document.getElementById("jadwal").value = jadwal;
}
async function tampilkanDataUser() {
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
        let p = docItem.data();
        let warna = (p.gol || "").toLowerCase();

        list.innerHTML += `
            <div class="card ${warna}">
                <h3>${p.nama}</h3>
                <p>Golongan Darah: ${p.gol}</p>
                <p>Kota: ${p.kota}</p>
                <p>Jadwal Donor: ${p.jadwal || "-"}</p>
                <p>Donor Terakhir: ${p.donorTerakhir || "-"}</p>
                <p>Tanggal Input: ${p.tanggal || "-"}</p>
            </div>
        `;
    });
}
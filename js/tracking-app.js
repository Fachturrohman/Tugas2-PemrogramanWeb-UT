var app = new Vue({
  el: "#app",
  data: {
    // Data master
    pengirimanList: [
      { kode: "REG", nama: "Reguler (3-5 hari)" },
      { kode: "EXP", nama: "Ekspres (1-2 hari)" },
    ],
    paket: [
      {
        kode: "PAKET-UT-001",
        nama: "PAKET IPS Dasar",
        isi: ["EKMA4116", "EKMA4115"],
        harga: 120000,
      },
      {
        kode: "PAKET-UT-002",
        nama: "PAKET IPA Dasar",
        isi: ["BIOL4201", "FISIP4001"],
        harga: 140000,
      },
      {
        kode: "PAKET-UT-003",
        nama: "PAKET Matematika",
        isi: ["MATE4101", "MATE4102"],
        harga: 110000,
      },
    ],

    // Data stok untuk mendapatkan nama mata kuliah
    stok: [
      { kode: "EKMA4116", judul: "Pengantar Manajemen" },
      { kode: "EKMA4115", judul: "Pengantar Akuntansi" },
      { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)" },
      { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi" },
      { kode: "MATE4101", judul: "Matematika Dasar" },
      { kode: "MATE4102", judul: "Kalkulus 1" },
    ],

    // Tracking DO
    tracking: {
      "DO2025-0001": {
        nim: "123456789",
        nama: "Rina Wulandari",
        status: "Dalam Perjalanan",
        ekspedisi: "JNE REG",
        tanggalKirim: "2025-01-20",
        paket: "PAKET-UT-001",
        total: 120000,
        perjalanan: [
          {
            waktu: "2025-01-20 10:12:20",
            keterangan: "Penerimaan di Loket: TANGSEL",
          },
          { waktu: "2025-01-20 14:07:56", keterangan: "Tiba di Hub: JAKSEL" },
          {
            waktu: "2025-01-21 08:44:01",
            keterangan: "Diteruskan ke Kantor Tujuan",
          },
        ],
      },
      "DO2025-0002": {
        nim: "987654321",
        nama: "Budi Santoso",
        status: "Terkirim",
        ekspedisi: "JNE EXP",
        tanggalKirim: "2025-01-15",
        paket: "PAKET-UT-002",
        total: 140000,
        perjalanan: [
          {
            waktu: "2025-01-15 09:00:00",
            keterangan: "Paket diterima di Gudang UT",
          },
          {
            waktu: "2025-01-15 13:30:00",
            keterangan: "Dalam perjalanan ke Hub Jakarta",
          },
          {
            waktu: "2025-01-16 07:15:00",
            keterangan: "Paket telah diterima oleh penerima",
          },
        ],
      },
    },

    // Form state
    newDO: {
      nim: "",
      nama: "",
      ekspedisi: "",
      tanggalKirim: "", // Akan diisi di mounted()
    },
    selectedPaket: "",
    errors: {},

    // Counter untuk sequence number DO
    doCounter: 3, // Karena sudah ada DO2025-0001 dan DO2025-0002
  },

  // COMPUTED PROPERTIES
  computed: {
    // Generate nomor DO otomatis
    generatedDoNumber() {
      const year = new Date().getFullYear();
      const sequence = String(this.doCounter).padStart(4, "0");
      return `DO${year}-${sequence}`;
    },

    // Get detail paket yang dipilih
    selectedPaketDetail() {
      if (!this.selectedPaket) return null;
      return this.paket.find((p) => p.kode === this.selectedPaket);
    },

    // Total harga dari paket yang dipilih
    totalHarga() {
      if (this.selectedPaketDetail) {
        return this.selectedPaketDetail.harga;
      }
      return 0;
    },
  },

  // WATCHERS
  watch: {
    // Watcher 1: Monitor perubahan paket yang dipilih
    selectedPaket(newVal, oldVal) {
      if (newVal) {
        const paket = this.paket.find((p) => p.kode === newVal);
        console.log(
          `Paket dipilih: ${paket.nama} - Rp ${this.formatRupiah(paket.harga)}`
        );
      }
    },

    // Watcher 2: Monitor perubahan ekspedisi
    "newDO.ekspedisi"(newVal) {
      if (newVal) {
        const eks = this.pengirimanList.find((e) => e.kode === newVal);
        console.log(`Ekspedisi dipilih: JNE ${eks.nama}`);
      }
    },

    // Watcher 3 (bonus): Monitor NIM input untuk validasi realtime
    "newDO.nim"(newVal) {
      if (newVal && !newVal.match(/^[0-9]*$/)) {
        this.errors.nim = "NIM harus berisi angka saja";
      } else if (newVal && newVal.length > 0 && newVal.length < 9) {
        this.errors.nim = "NIM minimal 9 digit";
      } else {
        this.errors.nim = "";
      }
    },
  },

  // METHODS
  methods: {
    // Get today's date in YYYY-MM-DD format
    getTodayDate() {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },

    // Format Rupiah
    formatRupiah(angka) {
      return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },

    // Get nama mata kuliah berdasarkan kode
    getMataKuliahName(kode) {
      const mk = this.stok.find((s) => s.kode === kode);
      return mk ? mk.judul : "Tidak ditemukan";
    },

    // Get status class untuk styling
    getStatusClass(status) {
      if (status === "Terkirim") return "aman";
      if (status === "Dalam Perjalanan") return "menipis";
      if (status === "Diproses") return "kosong";
      return "aman";
    },

    // Validasi form
    validateForm() {
      this.errors = {};
      let isValid = true;

      // Validasi NIM (harus 9 digit angka)
      if (!this.newDO.nim.match(/^[0-9]{9,}$/)) {
        this.errors.nim = "NIM harus berisi minimal 9 digit angka";
        isValid = false;
      }

      // Validasi Nama (minimal 3 karakter)
      if (this.newDO.nama.length < 3) {
        this.errors.nama = "Nama minimal 3 karakter";
        isValid = false;
      }

      // Validasi paket dipilih
      if (!this.selectedPaket) {
        alert("Pilih paket bahan ajar terlebih dahulu!");
        isValid = false;
      }

      // Validasi ekspedisi dipilih
      if (!this.newDO.ekspedisi) {
        alert("Pilih ekspedisi terlebih dahulu!");
        isValid = false;
      }

      return isValid;
    },

    // Create Delivery Order
    createDO() {
      if (!this.validateForm()) {
        alert("Mohon lengkapi form dengan benar!");
        return;
      }

      const noDO = this.generatedDoNumber;
      const ekspedisiName = this.pengirimanList.find(
        (e) => e.kode === this.newDO.ekspedisi
      ).nama;

      // Buat data DO baru
      const newTrackingData = {
        nim: this.newDO.nim,
        nama: this.newDO.nama,
        status: "Diproses",
        ekspedisi: `JNE ${this.newDO.ekspedisi}`,
        tanggalKirim: this.newDO.tanggalKirim,
        paket: this.selectedPaket,
        total: this.totalHarga,
        perjalanan: [
          {
            waktu: this.getCurrentDateTime(),
            keterangan: `DO dibuat - Menunggu pengambilan paket ${this.selectedPaket}`,
          },
        ],
      };

      // Tambahkan ke tracking menggunakan Vue.set untuk reaktivitas
      this.$set(this.tracking, noDO, newTrackingData);

      // Increment counter
      this.doCounter++;

      alert(
        `Delivery Order ${noDO} berhasil dibuat!\nPaket: ${
          this.selectedPaketDetail.nama
        }\nTotal: Rp ${this.formatRupiah(this.totalHarga)}`
      );

      // Reset form
      this.resetForm();
    },

    // Get current date time
    getCurrentDateTime() {
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");

      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    },

    // Reset form
    resetForm() {
      this.newDO = {
        nim: "",
        nama: "",
        ekspedisi: "",
        tanggalKirim: this.getTodayDate(),
      };
      this.selectedPaket = "";
      this.errors = {};
    },
  },

  // LIFECYCLE HOOKS
  mounted() {
    console.log("Aplikasi Tracking DO Vue.js berhasil dimuat!");
    console.log("Total DO yang ada:", Object.keys(this.tracking).length);

    // Set tanggal kirim default ke hari ini
    this.newDO.tanggalKirim = this.getTodayDate();
  },
});

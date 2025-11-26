var app = new Vue({
  el: "#app",
  data: {
    upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
    kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
    stok: [
      {
        kode: "EKMA4116",
        judul: "Pengantar Manajemen",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A3",
        harga: 65000,
        qty: 28,
        safety: 20,
        catatanHTML: "<em>Edisi 2024, cetak ulang</em>",
      },
      {
        kode: "EKMA4115",
        judul: "Pengantar Akuntansi",
        kategori: "MK Wajib",
        upbjj: "Jakarta",
        lokasiRak: "R1-A4",
        harga: 60000,
        qty: 7,
        safety: 15,
        catatanHTML: "<strong>Cover baru</strong>",
      },
      {
        kode: "BIOL4201",
        judul: "Biologi Umum (Praktikum)",
        kategori: "Praktikum",
        upbjj: "Surabaya",
        lokasiRak: "R3-B2",
        harga: 80000,
        qty: 12,
        safety: 10,
        catatanHTML: "Butuh <u>pendingin</u> untuk kit basah",
      },
      {
        kode: "FISIP4001",
        judul: "Dasar-Dasar Sosiologi",
        kategori: "MK Pilihan",
        upbjj: "Makassar",
        lokasiRak: "R2-C1",
        harga: 55000,
        qty: 2,
        safety: 8,
        catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder",
      },
      {
        kode: "MATE4101",
        judul: "Matematika Dasar",
        kategori: "MK Wajib",
        upbjj: "Padang",
        lokasiRak: "R1-B1",
        harga: 58000,
        qty: 0,
        safety: 12,
        catatanHTML:
          "<strong style='color:red;'>HABIS! Segera reorder</strong>",
      },
      {
        kode: "ISIP4111",
        judul: "Asas-Asas Manajemen",
        kategori: "MK Pilihan",
        upbjj: "Denpasar",
        lokasiRak: "R2-A5",
        harga: 62000,
        qty: 25,
        safety: 15,
        catatanHTML: "<em>Stok aman</em>",
      },
    ],

    // Filter & Sort states
    selectedUpbjj: "",
    selectedKategori: "",
    filterMenipis: false,
    sortBy: "",

    // Edit states
    editingIndex: -1,
    editedQty: 0,

    // Add form states
    showAddForm: false,
    newStok: {
      kode: "",
      judul: "",
      kategori: "",
      upbjj: "",
      lokasiRak: "",
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: "",
    },
    errors: {},
  },

  // COMPUTED PROPERTIES
  computed: {
    // Computed untuk filtering dan sorting (tidak perlu recompute setiap kali)
    filteredStok() {
      let result = this.stok;

      // Filter berdasarkan UT-Daerah
      if (this.selectedUpbjj) {
        result = result.filter((item) => item.upbjj === this.selectedUpbjj);
      }

      // Filter berdasarkan Kategori (dependent on UT-Daerah)
      if (this.selectedKategori) {
        result = result.filter(
          (item) => item.kategori === this.selectedKategori
        );
      }

      // Filter menipis/kosong
      if (this.filterMenipis) {
        result = result.filter(
          (item) => item.qty < item.safety || item.qty === 0
        );
      }

      // Sorting
      if (this.sortBy) {
        result = [...result]; // Clone array agar tidak mengubah original

        switch (this.sortBy) {
          case "judul":
            result.sort((a, b) => a.judul.localeCompare(b.judul));
            break;
          case "judul-desc":
            result.sort((a, b) => b.judul.localeCompare(a.judul));
            break;
          case "qty":
            result.sort((a, b) => a.qty - b.qty);
            break;
          case "qty-desc":
            result.sort((a, b) => b.qty - a.qty);
            break;
          case "harga":
            result.sort((a, b) => a.harga - b.harga);
            break;
          case "harga-desc":
            result.sort((a, b) => b.harga - a.harga);
            break;
        }
      }

      return result;
    },

    // Computed untuk summary
    countMenipis() {
      return this.stok.filter((item) => item.qty < item.safety && item.qty > 0)
        .length;
    },

    countKosong() {
      return this.stok.filter((item) => item.qty === 0).length;
    },
  },

  // WATCHERS
  watch: {
    // Watcher 1: Reset kategori ketika UT-Daerah berubah
    selectedUpbjj(newVal, oldVal) {
      if (oldVal && newVal !== oldVal) {
        this.selectedKategori = "";
      }
      console.log(`UT-Daerah berubah dari "${oldVal}" ke "${newVal}"`);
    },

    // Watcher 2: Monitoring filter menipis
    filterMenipis(newVal) {
      if (newVal) {
        console.log(
          `Filter menipis aktif. Ditemukan ${
            this.countMenipis + this.countKosong
          } item yang perlu di-reorder`
        );
      } else {
        console.log("Filter menipis dimatikan");
      }
    },

    // Watcher 3 (bonus): Monitoring sort changes
    sortBy(newVal) {
      if (newVal) {
        console.log(`Data diurutkan berdasarkan: ${newVal}`);
      }
    },
  },

  // METHODS
  methods: {
    // Format Rupiah
    formatRupiah(angka) {
      return angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },

    // Reset Filter
    resetFilter() {
      this.selectedUpbjj = "";
      this.selectedKategori = "";
      this.filterMenipis = false;
      this.sortBy = "";
    },

    // Sort Table (alternative sorting via header click)
    sortTable(field) {
      if (this.sortBy === field) {
        this.sortBy = field + "-desc";
      } else if (this.sortBy === field + "-desc") {
        this.sortBy = "";
      } else {
        this.sortBy = field;
      }
    },

    // Edit Stok
    editStok(index) {
      this.editingIndex = index;
      this.editedQty = this.filteredStok[index].qty;
    },

    saveEdit(index) {
      // Cari index asli di array stok
      const item = this.filteredStok[index];
      const originalIndex = this.stok.findIndex((s) => s.kode === item.kode);

      if (originalIndex !== -1) {
        this.stok[originalIndex].qty = this.editedQty;
      }

      this.editingIndex = -1;
      this.editedQty = 0;
      alert("Stok berhasil diupdate!");
    },

    cancelEdit() {
      this.editingIndex = -1;
      this.editedQty = 0;
    },

    // Validasi Form
    validateForm() {
      this.errors = {};
      let isValid = true;

      // Validasi kode (harus huruf kapital dan angka)
      if (!this.newStok.kode.match(/^[A-Z0-9]+$/)) {
        this.errors.kode = "Kode harus huruf kapital dan angka tanpa spasi";
        isValid = false;
      }

      // Validasi judul (minimal 3 karakter)
      if (this.newStok.judul.length < 3) {
        this.errors.judul = "Judul minimal 3 karakter";
        isValid = false;
      }

      // Validasi harga (harus positif)
      if (this.newStok.harga <= 0) {
        this.errors.harga = "Harga harus lebih dari 0";
        isValid = false;
      }

      // Cek duplikasi kode
      if (this.stok.find((item) => item.kode === this.newStok.kode)) {
        this.errors.kode = "Kode mata kuliah sudah ada";
        isValid = false;
      }

      return isValid;
    },

    // Tambah Stok Baru
    addStok() {
      if (!this.validateForm()) {
        alert("Mohon perbaiki error pada form!");
        return;
      }

      // Tambahkan ke array stok
      this.stok.push({
        kode: this.newStok.kode,
        judul: this.newStok.judul,
        kategori: this.newStok.kategori,
        upbjj: this.newStok.upbjj,
        lokasiRak: this.newStok.lokasiRak,
        harga: this.newStok.harga,
        qty: this.newStok.qty,
        safety: this.newStok.safety,
        catatanHTML: this.newStok.catatanHTML,
      });

      alert("Data bahan ajar berhasil ditambahkan!");
      this.cancelAdd();
    },

    cancelAdd() {
      this.showAddForm = false;
      this.newStok = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
      this.errors = {};
    },
  },

  // LIFECYCLE HOOK
  mounted() {
    console.log("Aplikasi Stok Bahan Ajar Vue.js berhasil dimuat!");
    console.log("Total stok:", this.stok.length, "item");
  },
});

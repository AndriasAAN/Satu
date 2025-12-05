import imageData from './placeholder-images.json';
const placeholderImages = imageData.placeholderImages;

const findImage = (id: string) => {
    const img = placeholderImages.find(img => img.id === id);
    return img || { id: '', imageUrl: 'https://placehold.co/600x400', imageHint: 'placeholder', description: 'Image not found' };
};

export type Berita = {
  id: string;
  judul: string;
  isiBerita: string;
  tanggalPublish: string; // ISO string date
  penulis: string;
  desaId: string;
  image: {
    imageUrl: string;
    description: string;
    imageHint: string;
  }
}

export const navItems = [
  { name: 'Beranda', href: '/' },
  { name: 'Berita', href: '/berita' },
  { name: 'Profil Desa', href: '/profil' },
  { name: 'Layanan', href: '/layanan' },
  { name: 'UMKM', href: '/umkm' },
  { name: 'Galeri', href: '/galeri' },
  { name: 'Peta Desa', href: '/peta' },
];

export const galleryImages = [
    findImage('gallery-kades-cup'),
    findImage('gallery-bimtek-narkoba'),
    findImage('gallery-pembangunan-jalan'),
    findImage('gallery-bantuan-hamil'),
    findImage('gallery-linmas'),
    findImage('gallery-musyawarah'),
    findImage('gallery-bimtek'),
    findImage('gallery-posyandu'),
];

export const publicServices = [
    {
        title: "Surat Pengantar",
        description: "Layanan pembuatan surat pengantar untuk berbagai keperluan administrasi (KTP, KK, SKCK).",
        icon: "FileText"
    },
    {
        title: "Layanan Kependudukan",
        description: "Informasi terkait pengurusan akta kelahiran, kematian, dan pindah domisili.",
        icon: "Users"
    },
    {
        title: "Pengaduan Masyarakat",
        description: "Saluran untuk menyampaikan aspirasi, keluhan, dan pengaduan terkait pelayanan desa.",
        icon: "Megaphone"
    },
    {
        title: "Peta Digital Desa",
        description: "Peta digital untuk melihat lokasi penting dan direktori UMKM di Desa Batumarta 1.",
        icon: "Map"
    }
];

export const umkmList = [
    {
        name: "Kedai Al Fazza",
        category: "Cafe & Eatery",
        description: "Cafe dan tempat makan yang menyediakan berbagai minuman dan makanan ringan. Tempat yang nyaman untuk bersantai.",
        contact: "+62 812 7314 9574",
        image: findImage('umkm-4')
    },
    {
        name: "Ketahanan Pangan Desa Batumarta 1",
        category: "Peternakan",
        description: "Program ketahanan pangan di bidang Peternakan Kambing untuk meningkatkan kemandirian dan perekonomian warga.",
        contact: "-",
        image: findImage('umkm-kambing')
    }
];

export const eventCalendar = [
    {
        date: "2024-11-01",
        title: "Penyuluhan Pertanian Organik",
        description: "Dinas Pertanian akan mengadakan penyuluhan mengenai teknik pertanian organik untuk meningkatkan hasil panen."
    },
    {
        date: "2024-10-28",
        title: "Peringatan Hari Sumpah Pemuda",
        description: "Karang Taruna mengadakan berbagai lomba dan pentas seni untuk memperingati Hari Sumpah Pemuda."
    },
    {
        date: "2024-08-17",
        title: "Upacara dan Lomba Kemerdekaan RI",
        description: "Perayaan HUT RI ke-79 di lapangan desa, dimeriahkan dengan berbagai lomba untuk anak-anak dan dewasa."
    },
];

export const profileData = {
    history: {
        title: "Sejarah Desa Batumarta 1",
        content: "Desa Batumarta I merupakan salah satu desa transmigrasi lokal yang berdiri pada tanggal 15 Mei 1978 dengan nama awal UPT Batumarta VII. Desa ini adalah bagian dari program transmigrasi pemerintah yang bertujuan untuk pemerataan penduduk dan pengembangan wilayah. Para pendatang dari berbagai daerah di Jawa dan Bali bersatu padu, membuka lahan, dan membangun komunitas baru yang harmonis di atas tanah Sumatera. Sejak awal, sektor pertanian, khususnya tanaman pangan dan perkebunan karet, menjadi tulang punggung perekonomian desa.",
        image: findImage('profile-history')
    },
    geography: {
        title: "Letak Geografis",
        area: "1.637 Ha",
        boundaries: [
            { direction: "Utara", location: "Desa Batumarta II" },
            { direction: "Selatan", location: "Desa Marta V Jaya" },
            { direction: "Timur", location: "Desa Batumarta II" },
            { direction: "Barat", location: "Desa Batu Winangun" },
        ]
    },
    demography: {
        title: "Demografi dan Kependudukan",
        content: "Berdasarkan data dari Wikipedia, Desa Batumarta 1 memiliki jumlah penduduk sebanyak 5.670 jiwa. Sebagai salah satu desa di Kecamatan Lubuk Raja, Kabupaten Ogan Komering Ulu, komposisi masyarakatnya cukup beragam. Mayoritas penduduknya merupakan suku Jawa, yang membawa serta kekayaan budaya dan tradisi yang telah berakulturasi dengan kearifan lokal. Kehidupan sosial masyarakat berjalan harmonis, diwarnai dengan semangat gotong royong dan toleransi yang tinggi.",
        image: findImage('profile-demography')
    },
    visionMission: {
        vision: {
            title: "Visi",
            content: "Terwujudnya Desa Batumarta I yang maju, sejahtera, berkeadilan dan agamis."
        },
        mission: {
            title: "Misi",
            items: [
                "Mewujudkan keamanan dan ketertiban lingkungan desa.",
                "Meningkatkan kesehatan dan kebersihan desa serta mengusahakan Jaminan Kesehatan Masyarakat (Jamkesmas).",
                "Mewujudkan dan meningkatkan serta meneruskan tata kelola pemerintahan desa yang baik.",
                "Meningkatkan pelayanan yang maksimal kepada masyarakat desa dan daya saing desa.",
                "Meningkatkan kesejahteraan masyarakat desa dengan mewujudkan Badan Usaha Milik Desa (BUMDes) dan program lain untuk membuka lapangan kerja bagi masyarakat desa, serta meningkatkan produksi rumah tangga kecil."
            ]
        }
    },
    potential: {
        title: "Potensi Desa",
        items: [
            {
                name: "Pertanian",
                description: "Lahan sawah yang subur menjadikan desa ini sebagai salah satu lumbung padi di kecamatan. Selain itu, perkebunan karet dan kelapa sawit juga menjadi komoditas unggulan."
            },
            {
                name: "Peternakan",
                description: "Banyak warga yang mengembangkan usaha peternakan sapi, kambing, dan ayam untuk memenuhi kebutuhan lokal dan regional."
            },
            {
                name: "UMKM",
                description: "Usaha mikro, kecil, dan menengah berkembang pesat, mulai dari kuliner, kerajinan tangan, hingga jasa, yang turut menggerakkan roda perekonomian desa."
            },
            {
                name: "Pariwisata Alam",
                description: "Keindahan alam pedesaan, area persawahan yang hijau, dan beberapa sungai kecil memiliki potensi untuk dikembangkan menjadi agrowisata dan ekowisata."
            }
        ]
    }
};

export const publicComplaints = [
    {
        name: "Warga RT 01",
        date: "2024-07-20",
        message: "Mohon perbaikan lampu jalan di pertigaan utama, sudah beberapa minggu mati dan rawan kecelakaan."
    },
    {
        name: "Warga RT 03",
        date: "2024-07-18",
        message: "Saran agar diadakan kembali kerja bakti rutin setiap hari Minggu untuk menjaga kebersihan lingkungan desa."
    },
    {
        name: "Warga RT 02",
        date: "2024-07-15",
        message: "Apresiasi untuk pemerintah desa atas cepatnya perbaikan jalan yang rusak akibat hujan deras minggu lalu. Terima kasih!"
    }
];

const balaiDesaLat = -4.2043579;
const balaiDesaLng = 104.2741977;

export const mapLocations = [
    { id: "balai_desa", name: "Kantor Kepala Desa Batumarta 1", lat: balaiDesaLat, lng: balaiDesaLng, type: "pemerintahan" },
    ...umkmList.map((umkm, index) => ({
        id: `umkm_${index}`,
        name: umkm.name,
        lat: balaiDesaLat + (Math.random() - 0.5) * 0.005, // Randomize slightly around the village center
        lng: balaiDesaLng + (Math.random() - 0.5) * 0.005,
        type: 'umkm'
    }))
];
    
export const beritaSeedData: Omit<Berita, 'id'>[] = [
    {
      judul: "Desa Batumarta 1 Gelar Class Balita untuk Tumbuh Kembang Anak",
      isiBerita: "Dalam rangka meningkatkan kualitas tumbuh kembang anak usia dini, PKK Desa Batumarta 1 menyelenggarakan 'Class Balita'. Kegiatan ini diisi dengan permainan edukatif, pemeriksaan kesehatan ringan, dan penyuluhan gizi bagi para orang tua. Antusiasme warga sangat tinggi, menunjukkan kesadaran akan pentingnya pendidikan dan kesehatan anak sejak dini.",
      tanggalPublish: "2024-07-21T10:00:00Z",
      penulis: "Admin Desa",
      desaId: "Batumarta-1",
      image: findImage('news-1')
    },
    {
      judul: "Gubernur Kunjungi Batumarta, Tinjau Pembangunan dan Serap Aspirasi",
      isiBerita: "Gubernur Sumatera Selatan, H. Herman Deru, melakukan kunjungan kerja ke Desa Batumarta 1 untuk meninjau langsung progres pembangunan infrastruktur. Dalam kunjungannya, beliau juga berdialog dengan warga untuk menyerap aspirasi dan memastikan program pemerintah berjalan dengan baik. Warga menyambut baik kunjungan ini dan berharap pembangunan dapat terus berlanjut.",
      tanggalPublish: "2024-07-20T10:00:00Z",
      penulis: "Admin Desa",
      desaId: "Batumarta-1",
      image: findImage('news-gubernur')
    },
    {
      judul: "Stadion Mini Batumarta 1 Jadi Pusat Kegiatan Olahraga Warga",
      isiBerita: "Stadion mini kebanggaan Desa Batumarta 1 kini semakin ramai menjadi pusat aktivitas olahraga masyarakat. Mulai dari latihan sepak bola, jogging, hingga senam bersama, semuanya dilakukan di sini. Pemerintah Desa berkomitmen untuk terus merawat dan meningkatkan fasilitas stadion demi mendukung gaya hidup sehat warganya.",
      tanggalPublish: "2024-07-19T10:00:00Z",
      penulis: "Admin Desa",
      desaId: "Batumarta-1",
      image: findImage('news-stadion')
    },
    {
      judul: "Paguyuban Pujasuma Dikukuhkan, Pererat Tali Persaudaraan di Batumarta 1",
      isiBerita: "Pengurus paguyuban Putra Jawa Kelahiran Sumatera (Pujasuma) tingkat desa resmi dikukuhkan. Acara ini dihadiri oleh tokoh masyarakat dan anggota paguyuban. Diharapkan dengan adanya kepengurusan baru, tali persaudaraan antar warga semakin erat dan kegiatan sosial budaya dapat lebih sering diadakan.",
      tanggalPublish: "2024-07-18T10:00:00Z",
      penulis: "Admin Desa",
      desaId: "Batumarta-1",
      image: findImage('news-pujasuma')
    },
];    
    

    
    

    

    
    

    
    

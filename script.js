// Inisialisasi data
let waterLevel = 45;
let historyData = [];
let historyLabels = [];
let historyChart = null;
let detailedHistory = []; // Data historis detail
let currentPage = 1;
const itemsPerPage = 10;

// Fungsi untuk menginisialisasi grafik
function initializeChart() {
    const ctx = document.getElementById('historyChart').getContext('2d');
    historyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historyLabels,
            datasets: [{
                label: 'Tinggi Air (cm)',
                data: historyData,
                borderColor: '#1a6ca0',
                backgroundColor: 'rgba(26, 108, 160, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 3,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            return `Tinggi: ${context.parsed.y} cm`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 200,
                    title: {
                        display: true,
                        text: 'Ketinggian (cm)'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.1)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Waktu'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        callback: function(value, index, values) {
                            // Tampilkan label setiap 3 data
                            return index % 3 === 0 ? this.getLabelForValue(value) : '';
                        }
                    }
                }
            }
        }
    });
}

// Fungsi untuk menambahkan data historis detail
function addDetailedHistory(level, status, change = 0) {
    const now = new Date();
    const historyEntry = {
        id: Date.now(),
        timestamp: now.getTime(),
        time: now.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit', second: '2-digit'}),
        date: now.toLocaleDateString('id-ID', {day: '2-digit', month: '2-digit', year: 'numeric'}),
        level: level,
        status: status,
        change: change,
        note: generateNote(level, status, change)
    };
    
    detailedHistory.unshift(historyEntry); // Tambah di awal array
    
    // Batasi jumlah data historis (misal: 1000 data)
    if (detailedHistory.length > 1000) {
        detailedHistory.pop();
    }
    
    // Update tabel dan statistik
    updateHistoryTable();
    updateChartStats();
}

// Fungsi untuk menghasilkan keterangan berdasarkan data
function generateNote(level, status, change) {
    let note = '';
    
    if (change > 10) {
        note = 'Kenaikan signifikan';
    } else if (change < -10) {
        note = 'Penurunan signifikan';
    } else if (change > 5) {
        note = 'Kenaikan sedang';
    } else if (change < -5) {
        note = 'Penurunan sedang';
    } else if (Math.abs(change) <= 2) {
        note = 'Stabil';
    } else {
        note = 'Perubahan kecil';
    }
    
    if (status === 'danger') {
        note += ' - Waspada bahaya banjir!';
    } else if (status === 'warning') {
        note += ' - Tingkat waspada';
    } else if (status === 'safe') {
        note += ' - Kondisi aman';
    }
    
    return note;
}

// Fungsi untuk memperbarui tampilan
function updateDisplay() {
    const waterLevelElement = document.getElementById('waterLevel');
    const waterValueElement = document.getElementById('waterValue');
    const currentHeightElement = document.getElementById('currentHeight');
    const currentStatusElement = document.getElementById('currentStatus');
    const statusIndicator = document.getElementById('statusIndicator');
    const lastUpdateElement = document.getElementById('lastUpdate');
    
    // Hitung perubahan dari data sebelumnya
    let change = 0;
    if (detailedHistory.length > 0) {
        const lastEntry = detailedHistory[0];
        change = waterLevel - lastEntry.level;
    }
    
    // Update level air visual
    const levelPercentage = Math.min(waterLevel / 200 * 100, 100);
    waterLevelElement.style.height = `${levelPercentage}%`;
    
    // Update nilai ketinggian
    waterValueElement.textContent = `${waterLevel} cm`;
    currentHeightElement.textContent = `${waterLevel} cm`;
    
    // Update status berdasarkan level air
    let status, statusClass, statusIcon, statusCode;
    
    if (waterLevel <= 100) {
        status = "Kondisi Air Masih Dibawah rata rata";
        statusCode = "safe";
        statusClass = "status-safe";
        statusIcon = "<i class='fas fa-check-circle'></i>";
    } else if (waterLevel <= 150) {
        status = "Kondisi Air Masih Setara atau Sedang";
        statusCode = "warning";
        statusClass = "status-warning";
        statusIcon = "<i class='fas fa-exclamation-triangle'></i>";
    } else {
        status = "Kondisi Air Di Atas Rata Rata";
        statusCode = "danger";
        statusClass = "status-danger";
        statusIcon = "<i class='fas fa-exclamation-circle'></i>";
    }
    
    // Update elemen status
    currentStatusElement.textContent = status;
    statusIndicator.className = `status-indicator ${statusClass}`;
    statusIndicator.innerHTML = `${statusIcon} Status: ${status}`;
    
    // Update waktu terakhir
    const now = new Date();
    lastUpdateElement.textContent = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    // Tambahkan data ke histori sederhana (untuk grafik)
    const timeLabel = now.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'});
    
    historyData.push(waterLevel);
    historyLabels.push(timeLabel);
    
    // Batasi jumlah data histori sederhana
    if (historyData.length > 24) { // 24 data (2 jam dengan interval 5 menit)
        historyData.shift();
        historyLabels.shift();
    }
    
    // Tambahkan data historis detail
    addDetailedHistory(waterLevel, statusCode, change);
    
    // Update grafik
    if (historyChart) {
        historyChart.update();
    }
}

// Fungsi untuk mengupdate statistik grafik
function updateChartStats() {
    if (detailedHistory.length === 0) return;
    
    const levels = detailedHistory.map(entry => entry.level);
    const highest = Math.max(...levels);
    const lowest = Math.min(...levels);
    const average = Math.round(levels.reduce((a, b) => a + b, 0) / levels.length);
    
    document.getElementById('highestValue').textContent = `${highest} cm`;
    document.getElementById('lowestValue').textContent = `${lowest} cm`;
    document.getElementById('averageValue').textContent = `${average} cm`;
}

// Fungsi untuk mengupdate tabel historis
function updateHistoryTable() {
    const tableBody = document.getElementById('historyTableBody');
    const pageInfo = document.getElementById('pageInfo');
    const dataCount = document.getElementById('dataCount');
    
    // Filter data berdasarkan kriteria
    let filteredData = filterHistoryData();
    
    // Update info data
    dataCount.textContent = `${filteredData.length} data`;
    
    // Hitung pagination
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageData = filteredData.slice(startIndex, endIndex);
    
    // Update info halaman
    pageInfo.textContent = `Halaman ${currentPage}/${totalPages}`;
    
    // Update tombol pagination
    document.getElementById('prevPage').disabled = currentPage <= 1;
    document.getElementById('nextPage').disabled = currentPage >= totalPages;
    
    // Kosongkan tabel
    tableBody.innerHTML = '';
    
    // Tambahkan data ke tabel
    pageData.forEach((entry, index) => {
        const row = document.createElement('tr');
        const rowNumber = startIndex + index + 1;
        
        // Tentukan badge status
        let statusBadge = '';
        let statusClass = '';
        if (entry.status === 'safe') {
            statusBadge = 'Kondisi Air Di Bawah Rata Rata';
            statusClass = 'safe';
        } else if (entry.status === 'warning') {
            statusBadge = 'Kondisi Air Masih Setara atau Sedang';
            statusClass = 'warning';
        } else {
            statusBadge = 'Kondisi Air Di Atas Rata Rata';
            statusClass = 'danger';
        }
        
        // Tentukan indikator perubahan
        let changeClass = 'change-stable';
        let changeSymbol = '→';
        
        if (entry.change > 5) {
            changeClass = 'change-up';
            changeSymbol = '↑';
        } else if (entry.change < -5) {
            changeClass = 'change-down';
            changeSymbol = '↓';
        }
        
        const changeText = entry.change > 0 ? `+${entry.change.toFixed(1)}` : entry.change.toFixed(1);
        
        row.innerHTML = `
            <td>${rowNumber}</td>
            <td><strong>${entry.time}</strong></td>
            <td>${entry.date}</td>
            <td><strong>${entry.level} cm</strong></td>
            <td><span class="status-badge ${statusClass}">${statusBadge}</span></td>
            <td><span class="change-indicator ${changeClass}">${changeSymbol} ${changeText} cm</span></td>
            <td>${entry.note}</td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Fungsi untuk memfilter data historis
function filterHistoryData() {
    const timeFilter = document.getElementById('timeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const now = new Date().getTime();
    
    let filteredData = [...detailedHistory];
    
    // Filter berdasarkan waktu
    if (timeFilter !== 'all') {
        let hours = 1;
        switch(timeFilter) {
            case '6h': hours = 6; break;
            case '12h': hours = 12; break;
            case '24h': hours = 24; break;
        }
        
        const timeThreshold = now - (hours * 60 * 60 * 1000);
        filteredData = filteredData.filter(entry => entry.timestamp >= timeThreshold);
    }
    
    // Filter berdasarkan status
    if (statusFilter !== 'all') {
        filteredData = filteredData.filter(entry => entry.status === statusFilter);
    }
    
    return filteredData;
}

// Fungsi untuk mensimulasikan perubahan level air
function simulateWaterChange() {
    // Generate perubahan acak antara -20 sampai +30 cm
    const change = Math.floor(Math.random() * 51) - 20;
    const newLevel = waterLevel + change;
    
    // Pastikan level tetap dalam batas 0-200 cm
    waterLevel = Math.max(0, Math.min(newLevel, 200));
    
    updateDisplay();
}

// Fungsi untuk refresh data (dalam implementasi nyata akan mengambil dari server)
function refreshData() {
    // Simulasi pembaruan data dengan perubahan kecil
    const change = Math.floor(Math.random() * 11) - 5;
    const newLevel = waterLevel + change;
    
    // Pastikan level tetap dalam batas 0-200 cm
    waterLevel = Math.max(0, Math.min(newLevel, 200));
    
    updateDisplay();
    
    // Tampilkan notifikasi
    showNotification("Data berhasil diperbarui");
}

// Fungsi untuk export data
function exportData() {
    if (detailedHistory.length === 0) {
        showNotification("Tidak ada data untuk diexport", "warning");
        return;
    }
    
    const filteredData = filterHistoryData();
    
    // Format data CSV
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "No,Waktu,Tanggal,Tinggi Air (cm),Status,Perubahan (cm),Keterangan\n";
    
    filteredData.forEach((entry, index) => {
        const row = [
            index + 1,
            entry.time,
            entry.date,
            entry.level,
            entry.status === 'safe' ? 'Aman' : entry.status === 'warning' ? 'Waspada' : 'Bahaya',
            entry.change.toFixed(1),
            entry.note
        ];
        csvContent += row.join(",") + "\n";
    });
    
    // Buat link download
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `data_tinggi_air_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification("Data berhasil diexport", "success");
}

// Fungsi untuk menghapus histori
function clearHistory() {
    if (confirm("Apakah Anda yakin ingin menghapus semua data historis?")) {
        detailedHistory = [];
        historyData = [];
        historyLabels = [];
        currentPage = 1;
        
        // Reset grafik
        if (historyChart) {
            historyChart.data.labels = [];
            historyChart.data.datasets[0].data = [];
            historyChart.update();
        }
        
        // Reset tabel
        updateHistoryTable();
        updateChartStats();
        
        showNotification("Histori berhasil dihapus", "success");
    }
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = "success") {
    // Buat elemen notifikasi
    const notification = document.createElement('div');
    
    let bgColor, icon;
    switch(type) {
        case "success":
            bgColor = "#28a745";
            icon = "fa-check-circle";
            break;
        case "warning":
            bgColor = "#ffc107";
            icon = "fa-exclamation-triangle";
            break;
        case "danger":
            bgColor = "#dc3545";
            icon = "fa-exclamation-circle";
            break;
        default:
            bgColor = "#17a2b8";
            icon = "fa-info-circle";
    }
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: ${bgColor};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        z-index: 1000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
        max-width: 350px;
    `;
    
    // Tambahkan CSS untuk animasi
    if (!document.querySelector('#notificationStyles')) {
        const style = document.createElement('style');
        style.id = 'notificationStyles';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    notification.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
    document.body.appendChild(notification);
    
    // Hapus notifikasi setelah 3 detik
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                document.body.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Inisialisasi data awal
function initializeData() {
    // Generate data historis awal (24 titik data - 2 jam terakhir)
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 5 * 60 * 1000); // Setiap 5 menit
        
        // Generate nilai acak antara 30-160 cm untuk data historis
        const historicalValue = Math.floor(Math.random() * 131) + 30;
        const timeLabel = time.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'});
        
        // Tambahkan ke data sederhana untuk grafik
        historyData.push(historicalValue);
        historyLabels.push(timeLabel);
        
        // Tambahkan ke data detail
        let status = 'safe';
        if (historicalValue > 150) status = 'danger';
        else if (historicalValue > 100) status = 'warning';
        
        const historyEntry = {
            id: Date.now() - i * 5 * 60 * 1000,
            timestamp: time.getTime(),
            time: time.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit', second: '2-digit'}),
            date: time.toLocaleDateString('id-ID', {day: '2-digit', month: '2-digit', year: 'numeric'}),
            level: historicalValue,
            status: status,
            change: i === 0 ? 0 : Math.floor(Math.random() * 21) - 10,
            note: generateNote(historicalValue, status, 0)
        };
        
        detailedHistory.push(historyEntry);
    }
    
    // Set level air awal dari data historis terakhir
    waterLevel = historyData[historyData.length - 1];
    
    // Inisialisasi grafik
    initializeChart();
    
    // Update tampilan awal
    updateDisplay();
    updateChartStats();
    updateHistoryTable();
}

// Event listeners
function setupEventListeners() {
    document.getElementById('refreshBtn').addEventListener('click', refreshData);
    document.getElementById('simulateBtn').addEventListener('click', simulateWaterChange);
    document.getElementById('exportBtn').addEventListener('click', exportData);
    document.getElementById('clearHistoryBtn').addEventListener('click', clearHistory);
    
    // Filter listeners
    document.getElementById('timeFilter').addEventListener('change', () => {
        currentPage = 1;
        updateHistoryTable();
        updateChartStats();
    });
    
    document.getElementById('statusFilter').addEventListener('change', () => {
        currentPage = 1;
        updateHistoryTable();
        updateChartStats();
    });
    
    // Pagination listeners
    document.getElementById('prevPage').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            updateHistoryTable();
        }
    });
    
    document.getElementById('nextPage').addEventListener('click', () => {
        const filteredData = filterHistoryData();
        const totalPages = Math.ceil(filteredData.length / itemsPerPage);
        
        if (currentPage < totalPages) {
            currentPage++;
            updateHistoryTable();
        }
    });
}

// Inisialisasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    setupEventListeners();
    
    // Simulasikan perubahan otomatis setiap 10 detik
    setInterval(simulateWaterChange, 10000);
});
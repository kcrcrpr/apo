const App = {
    allPhotos: [],
    credentials: { user: 'apo', pass: 'kırşehir' },
    
    init() {
        this.setupLogin();
        
        // Oturum kontrolü (Basit)
        if (sessionStorage.getItem('isLoggedIn') === 'true') {
            this.showMainContent();
        }
    },

    setupLogin() {
        const form = document.getElementById('login-form');
        const errorMsg = document.getElementById('login-error');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = document.getElementById('username').value;
            const p = document.getElementById('password').value;

            if (u === this.credentials.user && p === this.credentials.pass) {
                sessionStorage.setItem('isLoggedIn', 'true');
                this.showMainContent();
            } else {
                errorMsg.style.display = 'block';
                setTimeout(() => errorMsg.style.display = 'none', 3000);
            }
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            sessionStorage.removeItem('isLoggedIn');
            location.reload();
        });
    },

    async showMainContent() {
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('main-content').style.display = 'block';
        await this.loadGallery();
    },

    async loadGallery() {
        const container = document.getElementById('app-container');
        const statusText = document.getElementById('status-text');

        // Verileri düzleştir
        imageData.forEach(folder => {
            folder.images.forEach(imgPath => {
                this.allPhotos.push({
                    folderName: folder.folder,
                    path: imgPath,
                    fileName: imgPath.split('/').pop()
                });
            });
        });

        const pageSize = 4;
        const totalPages = Math.ceil(this.allPhotos.length / pageSize);

        for (let i = 0; i < totalPages; i++) {
            const pagePhotos = this.allPhotos.slice(i * pageSize, (i + 1) * pageSize);
            const pageEl = await this.createPage(pagePhotos, i + 1, totalPages);
            container.appendChild(pageEl);
            
            const progress = Math.min(((i + 1) * pageSize), this.allPhotos.length);
            statusText.textContent = `Kanıt Dosyası Hazırlanıyor: %${Math.round((progress/this.allPhotos.length)*100)}`;
        }

        document.getElementById('loader').style.display = 'none';
        document.getElementById('print-btn').addEventListener('click', () => window.print());
    },

    async createPage(photos, pageNum, totalPages) {
        const page = document.createElement('div');
        page.className = 'page';
        
        const now = new Date().toLocaleDateString('tr-TR', { 
            day: '2-digit', month: '2-digit', year: 'numeric'
        });

        page.innerHTML = `
            <div class="page-header">
                <div class="report-title">⚖️ FOTOĞRAF KANIT RAPORU</div>
                <div class="page-info">
                    Dosya No: ${now.replace(/\./g, '')}-${pageNum}<br>
                    Sunum Tarihi: ${now}
                </div>
            </div>
            <div class="photo-grid"></div>
            <div class="page-footer">
                <div>Dijital Veri Doğrulama Sistemi (V.2.0)</div>
                <div>Sayfa ${pageNum} / ${totalPages}</div>
            </div>
        `;

        const grid = page.querySelector('.photo-grid');

        for (const photo of photos) {
            const photoItem = document.createElement('div');
            photoItem.className = 'photo-item';
            
            let displaySrc = photo.path;
            if (photo.path.toLowerCase().endsWith('.heic')) {
                displaySrc = await this.convertHeic(photo.path);
            }

            photoItem.innerHTML = `
                <div class="image-wrapper">
                    <img src="${displaySrc}" alt="${photo.fileName}" 
                         onerror="this.src='https://via.placeholder.com/300?text=Resim+Bulunamadi'">
                </div>
                <div class="metadata">
                    <div class="meta-row"><span class="meta-label">KLASÖR:</span><span class="meta-value">${photo.folderName}</span></div>
                    <div class="meta-row"><span class="meta-label">DOSYA:</span><span class="meta-value">${photo.fileName}</span></div>
                    <div class="meta-row"><span class="meta-label">DİZİN:</span><span class="meta-value">${photo.path}</span></div>
                </div>
            `;
            grid.appendChild(photoItem);
        }

        return page;
    },

    async convertHeic(url) {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const converted = await heic2any({ blob, toType: "image/jpeg", quality: 0.5 });
            return URL.createObjectURL(Array.isArray(converted) ? converted[0] : converted);
        } catch (e) {
            return url;
        }
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
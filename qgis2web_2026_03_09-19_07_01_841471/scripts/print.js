/**
 * =====================================================
 * MODULE D'IMPRESSION - GÉOPORTAIL
 * Fonctionnalité: Impression de plans cartographiques
 * =====================================================
 */

class MapPrinter {
    /**
     * Constructeur du module d'impression
     * @param {ol.Map} map - Instance de la carte
     */
    constructor(map) {
        this.map = map;
        this.panel = null;
        this.dpi = 150;
        this.format = 'a4';
        this.orientation = 'portrait';
        this.title = 'Plan cadastral';
        this.includeScale = true;
        this.includeNorth = true;
        this.includeLegend = false;
        this.includeDate = true;
        
        this.formats = {
            'a4': { width: 210, height: 297 },
            'a3': { width: 297, height: 420 },
            'a5': { width: 148, height: 210 }
        };

        this.init();
    }

    /**
     * Initialise le module
     */
    init() {
        this.createPrintUI();
        this.bindEvents();
        console.log('[Print] Module initialisé');
    }

    /**
     * Crée l'interface d'impression
     */
    createPrintUI() {
        const oldPanel = document.getElementById('print-panel');
        if (oldPanel) oldPanel.remove();

        const panel = document.createElement('div');
        panel.id = 'print-panel';
        panel.className = 'print-panel';
        panel.innerHTML = `
            <div class="print-header">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
                </svg>
                <h3>Impression du plan</h3>
            </div>
            <div class="print-body">
                <div class="print-option">
                    <label>Format du papier</label>
                    <select id="print-format" class="print-select">
                        <option value="a4">A4 (210 × 297 mm)</option>
                        <option value="a3">A3 (297 × 420 mm)</option>
                        <option value="a5">A5 (148 × 210 mm)</option>
                    </select>
                </div>
                
                <div class="print-option">
                    <label>Orientation</label>
                    <select id="print-orientation" class="print-select">
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Paysage</option>
                    </select>
                </div>

                <div class="print-option">
                    <label>Résolution (DPI)</label>
                    <select id="print-dpi" class="print-select">
                        <option value="96">96 DPI (rapide)</option>
                        <option value="150" selected>150 DPI (standard)</option>
                        <option value="300">300 DPI (haute qualité)</option>
                    </select>
                </div>

                <div class="print-title-input">
                    <label for="print-title">Titre du plan</label>
                    <input type="text" id="print-title" class="print-input" 
                           value="Plan cadastral - Arrondissement de Fidjrossè"
                           placeholder="Titre du plan">
                </div>

                <div class="print-checkboxes">
                    <label class="checkbox-wrapper">
                        <input type="checkbox" id="print-scale" checked>
                        <span class="checkbox-label">Inclure l'échelle</span>
                    </label>
                    <label class="checkbox-wrapper">
                        <input type="checkbox" id="print-north" checked>
                        <span class="checkbox-label">Inclure l'orientation nord</span>
                    </label>
                    <label class="checkbox-wrapper">
                        <input type="checkbox" id="print-legend">
                        <span class="checkbox-label">Inclure la légende</span>
                    </label>
                    <label class="checkbox-wrapper">
                        <input type="checkbox" id="print-date" checked>
                        <span class="checkbox-label">Inclure la date</span>
                    </label>
                </div>

                <button class="btn-print" id="btn-execute-print">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
                    </svg>
                    Imprimer
                </button>
            </div>
        `;

        // Ajouter au conteneur de carte
        const mapViewport = this.map.getViewport();
        if (mapViewport) {
            mapViewport.appendChild(panel);
        } else {
            document.body.appendChild(panel);
        }

        this.panel = panel;
        this.elements = {
            format: document.getElementById('print-format'),
            orientation: document.getElementById('print-orientation'),
            dpi: document.getElementById('print-dpi'),
            title: document.getElementById('print-title'),
            scale: document.getElementById('print-scale'),
            north: document.getElementById('print-north'),
            legend: document.getElementById('print-legend'),
            date: document.getElementById('print-date'),
            printBtn: document.getElementById('btn-execute-print')
        };
    }

    /**
     * Attache les événements
     */
    bindEvents() {
        this.elements.printBtn.addEventListener('click', () => {
            this.print();
        });
    }

    /**
     * Affiche/cache le panneau d'impression
     * @returns {boolean} Nouvel état (true = visible)
     */
    toggle() {
        const isVisible = this.panel.classList.contains('active');
        
        if (isVisible) {
            this.panel.classList.remove('active');
        } else {
            this.panel.classList.add('active');
        }
        
        return !isVisible;
    }

    /**
     * Lance l'impression
     */
    async print() {
        // Récupérer les options
        this.format = this.elements.format.value;
        this.orientation = this.elements.orientation.value;
        this.dpi = parseInt(this.elements.dpi.value);
        this.title = this.elements.title.value;
        this.includeScale = this.elements.scale.checked;
        this.includeNorth = this.elements.north.checked;
        this.includeLegend = this.elements.legend.checked;
        this.includeDate = this.elements.date.checked;

        // Désactiver le bouton pendant l'impression
        this.elements.printBtn.disabled = true;
        this.elements.printBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="animation: spin 1s linear infinite;">
                <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
            </svg>
            Préparation...
        `;

        try {
            // Générer le canvas
            const canvas = await this.generatePrintCanvas();
            
            // Créer une fenêtre d'impression
            this.openPrintWindow(canvas);
            
        } catch (error) {
            console.error('[Print] Erreur:', error);
            alert('Erreur lors de la préparation de l\'impression: ' + error.message);
        } finally {
            // Réactiver le bouton
            this.elements.printBtn.disabled = false;
            this.elements.printBtn.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
                </svg>
                Imprimer
            `;
        }
    }

    /**
     * Génère le canvas pour l'impression
     * @returns {Promise<HTMLCanvasElement>}
     */
    async generatePrintCanvas() {
        return new Promise((resolve, reject) => {
            try {
                // Calculer les dimensions en pixels
                const formatSize = this.formats[this.format];
                const mmToInch = 1 / 25.4;
                
                let width, height;
                if (this.orientation === 'landscape') {
                    width = formatSize.height * mmToInch * this.dpi;
                    height = formatSize.width * mmToInch * this.dpi;
                } else {
                    width = formatSize.width * mmToInch * this.dpi;
                    height = formatSize.height * mmToInch * this.dpi;
                }

                // Dimensions réduites pour le rendu (performance)
                const scale = Math.min(1, 2000 / Math.max(width, height));
                const renderWidth = Math.round(width * scale);
                const renderHeight = Math.round(height * scale);

                // Sauvegarder l'état de la vue
                const view = this.map.getView();
                const originalResolution = view.getResolution();
                const originalCenter = view.getCenter();

                // Calculer la nouvelle résolution pour le rendu
                const mapSize = this.map.getSize();
                const currentWidth = mapSize[0];
                const targetWidth = renderWidth;
                const resolutionScale = currentWidth / targetWidth;
                
                // Créer un canvas temporaire
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = renderWidth;
                tempCanvas.height = renderHeight;

                // Ajuster la taille de la carte temporairement
                this.map.getTargetElement().style.width = renderWidth + 'px';
                this.map.getTargetElement().style.height = renderHeight + 'px';
                this.map.updateSize();
                this.map.renderSync();

                // Attendre le rendu
                setTimeout(() => {
                    try {
                        // Capturer le canvas de la carte
                        const mapCanvas = this.getMapCanvas();
                        
                        // Créer le canvas final
                        const finalCanvas = document.createElement('canvas');
                        finalCanvas.width = renderWidth;
                        finalCanvas.height = renderHeight;
                        const ctx = finalCanvas.getContext('2d');

                        // Fond blanc
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

                        // Zone de carte (avec marges pour titre/échelle)
                        const margin = 40;
                        const headerHeight = this.title ? 60 : 0;
                        const footerHeight = (this.includeScale || this.includeDate) ? 50 : 0;
                        
                        const mapAreaY = margin + headerHeight;
                        const mapAreaHeight = finalCanvas.height - margin - headerHeight - footerHeight;
                        const mapAreaWidth = finalCanvas.width - margin * 2;

                        // Dessiner le titre
                        if (this.title) {
                            ctx.fillStyle = '#2c5f8a';
                            ctx.font = 'bold 20px Arial';
                            ctx.textAlign = 'center';
                            ctx.fillText(this.title, finalCanvas.width / 2, margin + 30);
                            
                            // Ligne sous le titre
                            ctx.strokeStyle = '#2c5f8a';
                            ctx.lineWidth = 2;
                            ctx.beginPath();
                            ctx.moveTo(margin, margin + 45);
                            ctx.lineTo(finalCanvas.width - margin, margin + 45);
                            ctx.stroke();
                        }

                        // Dessiner la carte
                        if (mapCanvas) {
                            // Cadre de la carte
                            ctx.strokeStyle = '#cccccc';
                            ctx.lineWidth = 1;
                            ctx.strokeRect(margin, mapAreaY, mapAreaWidth, mapAreaHeight);

                            // Dessiner la carte
                            ctx.drawImage(mapCanvas, margin, mapAreaY, mapAreaWidth, mapAreaHeight);
                        }

                        // Dessiner l'échelle
                        if (this.includeScale) {
                            this.drawScaleBar(ctx, margin, finalCanvas.height - margin - 30);
                        }

                        // Dessiner la date
                        if (this.includeDate) {
                            ctx.fillStyle = '#666666';
                            ctx.font = '12px Arial';
                            ctx.textAlign = 'right';
                            const dateStr = new Date().toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric'
                            });
                            ctx.fillText('Date: ' + dateStr, finalCanvas.width - margin, finalCanvas.height - margin - 10);
                        }

                        // Dessiner le nord
                        if (this.includeNorth) {
                            this.drawNorthArrow(ctx, finalCanvas.width - margin - 40, mapAreaY + 50);
                        }

                        // Restaurer l'état de la carte
                        this.map.getTargetElement().style.width = '';
                        this.map.getTargetElement().style.height = '';
                        this.map.updateSize();
                        this.map.renderSync();

                        resolve(finalCanvas);
                    } catch (err) {
                        reject(err);
                    }
                }, 500);

            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Récupère le canvas de la carte
     * @returns {HTMLCanvasElement|null}
     */
    getMapCanvas() {
        const mapCanvas = this.map.getViewport().querySelector('canvas');
        return mapCanvas;
    }

    /**
     * Dessine la barre d'échelle
     * @param {CanvasRenderingContext2D} ctx - Contexte de dessin
     * @param {number} x - Position X
     * @param {number} y - Position Y
     */
    drawScaleBar(ctx, x, y) {
        const view = this.map.getView();
        const resolution = view.getResolution();
        const scale = Math.round(resolution * 100); // Approximation
        
        // Trouver une longueur ronde
        const scaleLengths = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
        let scaleLength = 100;
        for (const len of scaleLengths) {
            if (len <= scale) {
                scaleLength = len;
            } else {
                break;
            }
        }

        const barWidth = 100;

        // Fond
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.fillRect(x, y - 5, barWidth + 10, 25);

        // Barre
        ctx.fillStyle = '#333333';
        ctx.fillRect(x, y, barWidth / 2, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + barWidth / 2, y, barWidth / 2, 5);

        // Bordure
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, barWidth, 5);

        // Texte
        ctx.fillStyle = '#333333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('0', x, y + 18);
        ctx.textAlign = 'center';
        ctx.fillText(scaleLength + ' m', x + barWidth / 2, y + 18);
    }

    /**
     * Dessine la flèche du nord
     * @param {CanvasRenderingContext2D} ctx - Contexte
     * @param {number} x - Position X
     * @param {number} y - Position Y
     */
    drawNorthArrow(ctx, x, y) {
        const size = 25;

        // Fond
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x, y, size + 5, 0, Math.PI * 2);
        ctx.fill();

        // Flèche
        ctx.fillStyle = '#2c5f8a';
        ctx.beginPath();
        ctx.moveTo(x, y - size);
        ctx.lineTo(x - size / 2, y + size / 3);
        ctx.lineTo(x, y);
        ctx.lineTo(x + size / 2, y + size / 3);
        ctx.closePath();
        ctx.fill();

        // Texte N
        ctx.fillStyle = '#2c5f8a';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('N', x, y - size - 5);
    }

    /**
     * Ouvre la fenêtre d'impression
     * @param {HTMLCanvasElement} canvas - Canvas à imprimer
     */
    openPrintWindow(canvas) {
        const printWindow = window.open('', '_blank');
        
        const formatSize = this.formats[this.format];
        let paperWidth, paperHeight;
        
        if (this.orientation === 'landscape') {
            paperWidth = formatSize.height + 'mm';
            paperHeight = formatSize.width + 'mm';
        } else {
            paperWidth = formatSize.width + 'mm';
            paperHeight = formatSize.height + 'mm';
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${this.title}</title>
                <style>
                    @page {
                        size: ${this.format.toUpperCase()} ${this.orientation};
                        margin: 0;
                    }
                    body {
                        margin: 0;
                        padding: 0;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        min-height: 100vh;
                        background: #f0f0f0;
                    }
                    img {
                        max-width: 100%;
                        height: auto;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
                    }
                    @media print {
                        body {
                            background: white;
                        }
                        img {
                            box-shadow: none;
                            max-width: 100%;
                            max-height: 100vh;
                            object-fit: contain;
                        }
                    }
                </style>
            </head>
            <body>
                <img src="${canvas.toDataURL('image/png')}" alt="Plan à imprimer">
                <script>
                    window.onload = function() {
                        setTimeout(function() {
                            window.print();
                            // window.close();
                        }, 500);
                    };
                <\/script>
            </body>
            </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
    }

    /**
     * Export en PDF (simulation)
     * @returns {Promise<void>}
     */
    async exportPDF() {
        // Note: Une vraie implémentation nécessiterait une lib comme jsPDF
        // Pour l'instant, on utilise l'impression navigateur
        this.print();
    }

    /**
     * Détruit le module
     */
    destroy() {
        if (this.panel) {
            this.panel.remove();
        }
        console.log('[Print] Module détruit');
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MapPrinter;
}

window.MapPrinter = MapPrinter;
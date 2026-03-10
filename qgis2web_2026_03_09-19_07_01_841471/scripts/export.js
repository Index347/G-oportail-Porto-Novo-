/**
 * =====================================================
 * MODULE D'EXPORT - GÉOPORTAIL
 * Fonctionnalité: Export des données (GeoJSON / CSV)
 * =====================================================
 */

class DataExporter {
    /**
     * Constructeur du module d'export
     * @param {ol.Map} map - Instance de la carte
     * @param {Array} layers - Couches exportables
     */
    constructor(map, layers = []) {
        this.map = map;
        this.layers = layers || [];
        this.panel = null;
        this.selectedFormat = 'geojson';
        this.selectedLayers = [];
        this.includeGeometry = true;
        
        this.init();
    }

    /**
     * Initialise le module
     */
    init() {
        this.createExportUI();
        this.bindEvents();
        console.log('[Export] Module initialisé');
    }

    /**
     * Crée l'interface d'export
     */
    createExportUI() {
        const oldPanel = document.getElementById('export-panel');
        if (oldPanel) oldPanel.remove();

        const panel = document.createElement('div');
        panel.id = 'export-panel';
        panel.className = 'export-panel';
        panel.innerHTML = `
            <div class="export-header">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                </svg>
                <h3>Export des données</h3>
            </div>
            <div class="export-body">
                <div class="export-format">
                    <div class="format-option active" data-format="geojson">
                        <div class="format-icon geojson">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                            </svg>
                        </div>
                        <div class="format-info">
                            <span class="format-name">GeoJSON</span>
                            <span class="format-desc">Format standard SIG</span>
                        </div>
                    </div>
                    <div class="format-option" data-format="csv">
                        <div class="format-icon csv">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                            </svg>
                        </div>
                        <div class="format-info">
                            <span class="format-name">CSV</span>
                            <span class="format-desc">Tableur Excel</span>
                        </div>
                    </div>
                </div>

                <div class="export-options">
                    <label class="checkbox-wrapper">
                        <input type="checkbox" id="export-geometry" checked>
                        <span class="checkbox-label">Inclure la géométrie</span>
                    </label>
                </div>

                <div id="export-layer-list" style="margin-top: 15px; display: none;">
                    <p style="font-size: 13px; font-weight: 600; color: #2c3e50; margin-bottom: 8px;">
                        Couches à exporter:
                    </p>
                    <div id="layer-checkboxes"></div>
                </div>

                <button class="btn-export" id="btn-execute-export">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                    </svg>
                    Télécharger
                </button>
            </div>
        `;

        const mapViewport = this.map.getViewport();
        if (mapViewport) {
            mapViewport.appendChild(panel);
        } else {
            document.body.appendChild(panel);
        }

        this.panel = panel;
        this.elements = {
            formatOptions: panel.querySelectorAll('.format-option'),
            geometryCheckbox: document.getElementById('export-geometry'),
            layerList: document.getElementById('export-layer-list'),
            layerCheckboxes: document.getElementById('layer-checkboxes'),
            exportBtn: document.getElementById('btn-execute-export')
        };

        // Construire la liste des couches
        this.buildLayerList();
    }

    /**
     * Construit la liste des couches exportables
     */
    buildLayerList() {
        if (!this.layers || this.layers.length === 0) return;

        const html = this.layers.map((layer, index) => {
            const name = layer.get('title') || layer.get('name') || `Couche ${index + 1}`;
            return `
                <label class="checkbox-wrapper" style="margin: 5px 0;">
                    <input type="checkbox" 
                           value="${index}" 
                           class="layer-checkbox"
                           checked>
                    <span class="checkbox-label">${name}</span>
                </label>
            `;
        }).join('');

        this.elements.layerCheckboxes.innerHTML = html;
        this.elements.layerList.style.display = 'block';
    }

    /**
     * Attache les événements
     */
    bindEvents() {
        // Sélection du format
        this.elements.formatOptions.forEach(option => {
            option.addEventListener('click', () => {
                this.elements.formatOptions.forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                this.selectedFormat = option.dataset.format;
                
                // Désactiver l'option géométrie pour CSV
                if (this.selectedFormat === 'csv') {
                    this.elements.geometryCheckbox.checked = false;
                    this.elements.geometryCheckbox.disabled = true;
                } else {
                    this.elements.geometryCheckbox.disabled = false;
                }
            });
        });

        // Bouton d'export
        this.elements.exportBtn.addEventListener('click', () => {
            this.export();
        });

        // Checkbox géométrie
        this.elements.geometryCheckbox.addEventListener('change', (e) => {
            this.includeGeometry = e.target.checked;
        });
    }

    /**
     * Affiche/cache le panneau
     * @returns {boolean} Nouvel état
     */
    toggle() {
        const isVisible = this.panel.classList.contains('active');
        this.panel.classList.toggle('active');
        return !isVisible;
    }

    /**
     * Lance l'export
     */
    export() {
        // Récupérer les couches sélectionnées
        const selectedIndices = [];
        this.panel.querySelectorAll('.layer-checkbox:checked').forEach(cb => {
            selectedIndices.push(parseInt(cb.value));
        });

        if (selectedIndices.length === 0 && this.layers.length > 0) {
            alert('Veuillez sélectionner au moins une couche à exporter.');
            return;
        }

        // Récupérer les options
        this.includeGeometry = this.elements.geometryCheckbox.checked;

        // Exporter
        this.elements.exportBtn.disabled = true;
        this.elements.exportBtn.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="animation: spin 1s linear infinite;">
                <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>
            </svg>
            Export...
        `;

        setTimeout(() => {
            try {
                if (this.selectedFormat === 'geojson') {
                    this.exportGeoJSON(selectedIndices);
                } else {
                    this.exportCSV(selectedIndices);
                }
            } catch (error) {
                console.error('[Export] Erreur:', error);
                alert('Erreur lors de l\'export: ' + error.message);
            } finally {
                this.elements.exportBtn.disabled = false;
                this.elements.exportBtn.innerHTML = `
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                    </svg>
                    Télécharger
                `;
            }
        }, 100);
    }

    /**
     * Exporte en GeoJSON
     * @param {Array} layerIndices - Indices des couches
     */
    exportGeoJSON(layerIndices) {
        const geojson = {
            type: 'FeatureCollection',
            features: [],
            metadata: {
                title: 'Export Géoportail Fidjrossè',
                date: new Date().toISOString(),
                crs: 'EPSG:32631'
            }
        };

        // Si aucune couche spécifiée, exporter toutes les couches
        const indicesToExport = layerIndices.length > 0 ? layerIndices : 
            this.layers.map((_, i) => i);

        indicesToExport.forEach(index => {
            const layer = this.layers[index];
            if (!layer) return;

            const source = layer.getSource();
            if (!source || typeof source.getFeatures !== 'function') return;

            const features = source.getFeatures();
            
            features.forEach(feature => {
                const clonedFeature = this.featureToGeoJSON(feature);
                if (clonedFeature) {
                    geojson.features.push(clonedFeature);
                }
            });
        });

        // Télécharger
        const jsonString = JSON.stringify(geojson, null, 2);
        this.downloadFile(jsonString, 'export.geojson', 'application/geo+json');

        console.log('[Export] GeoJSON exporté:', geojson.features.length, 'entités');
        this.showNotification('success', 'Export GeoJSON', `${geojson.features.length} entités exportées`);
    }

    /**
     * Exporte en CSV
     * @param {Array} layerIndices - Indices des couches
     */
    exportCSV(layerIndices) {
        const allRows = [];
        let headers = [];

        const indicesToExport = layerIndices.length > 0 ? layerIndices : 
            this.layers.map((_, i) => i);

        indicesToExport.forEach((index, layerIdx) => {
            const layer = this.layers[index];
            if (!layer) return;

            const source = layer.getSource();
            if (!source || typeof source.getFeatures !== 'function') return;

            const features = source.getFeatures();

            features.forEach((feature, fIdx) => {
                const properties = feature.getProperties();
                delete properties.geometry;

                // Collecter les en-têtes
                Object.keys(properties).forEach(key => {
                    if (!headers.includes(key)) {
                        headers.push(key);
                    }
                });

                // Créer la ligne
                const row = { __layer: layer.get('title') || layer.get('name') || `Layer ${index}` };
                Object.keys(properties).forEach(key => {
                    row[key] = properties[key];
                });
                allRows.push(row);
            });
        });

        // Ajouter les colonnes layer et id
        headers = ['ID', 'Couche', ...headers.sort()];

        // Générer le CSV
        let csv = headers.map(h => this.escapeCSV(h)).join(',') + '\n';

        allRows.forEach((row, idx) => {
            const values = headers.map(h => {
                if (h === 'ID') return idx + 1;
                if (h === 'Couche') return row.__layer || '';
                return this.escapeCSV(row[h] !== undefined ? row[h] : '');
            });
            csv += values.join(',') + '\n';
        });

        // Télécharger
        this.downloadFile(csv, 'export.csv', 'text/csv');

        console.log('[Export] CSV exporté:', allRows.length, 'lignes');
        this.showNotification('success', 'Export CSV', `${allRows.length} lignes exportées`);
    }

    /**
     * Convertit une feature en GeoJSON
     * @param {ol.Feature} feature - Feature OL
     * @returns {Object} Feature GeoJSON
     */
    featureToGeoJSON(feature) {
        const geometry = feature.getGeometry();
        const properties = feature.getProperties();
        delete properties.geometry;

        let geojsonGeometry = null;
        
        if (geometry && this.includeGeometry) {
            const writer = new ol.format.GeoJSON();
            geojsonGeometry = writer.writeGeometryObject(geometry, {
                featureProjection: 'EPSG:32631',
                dataProjection: 'EPSG:4326'
            });
        }

        return {
            type: 'Feature',
            id: feature.getId() || null,
            properties: properties,
            geometry: geojsonGeometry
        };
    }

    /**
     * Exporte une seule feature
     * @param {ol.Feature} feature - Feature à exporter
     */
    exportSingle(feature) {
        if (!feature) return;

        const geojson = {
            type: 'FeatureCollection',
            features: [this.featureToGeoJSON(feature)]
        };

        const numero = feature.get('Numero') || feature.get('ID') || 'feature';
        const jsonString = JSON.stringify(geojson, null, 2);
        
        this.downloadFile(jsonString, `parcelle_${numero}.geojson`, 'application/geo+json');
        
        this.showNotification('success', 'Export', 'Fichier téléchargé');
    }

    /**
     * Échappe une valeur pour CSV
     * @param {*} value - Valeur à échapper
     * @returns {string}
     */
    escapeCSV(value) {
        if (value === null || value === undefined) return '';
        
        let str = String(value);
        
        // Si contient virgule, guillemets ou retour à la ligne
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
            str = '"' + str.replace(/"/g, '""') + '"';
        }
        
        return str;
    }

    /**
     * Télécharge un fichier
     * @param {string} content - Contenu
     * @param {string} filename - Nom du fichier
     * @param {string} mimeType - Type MIME
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType || 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }, 100);
    }

    /**
     * Affiche une notification
     * @param {string} type - Type (success/error/warning)
     * @param {string} title - Titre
     * @param {string} message - Message
     */
    showNotification(type, title, message) {
        // Utiliser le gestionnaire de toasts global ou alert simple
        if (window.showToast) {
            window.showToast(type, title, message);
        } else {
            console.log(`[${type.toUpperCase()}] ${title}: ${message}`);
        }
    }

    /**
     * Ajoute une couche exportable
     * @param {ol.layer.Layer} layer - Couche à ajouter
     */
    addLayer(layer) {
        if (!this.layers.includes(layer)) {
            this.layers.push(layer);
            this.buildLayerList();
        }
    }

    /**
     * Détruit le module
     */
    destroy() {
        if (this.panel) {
            this.panel.remove();
        }
        console.log('[Export] Module détruit');
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataExporter;
}

window.DataExporter = DataExporter;
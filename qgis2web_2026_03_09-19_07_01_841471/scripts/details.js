/**
 * =====================================================
 * MODULE DE DÉTAILS - GÉOPORTAIL
 * Fonctionnalité: Consultation détaillée des attributs
 * =====================================================
 */

class FeatureDetails {
    /**
     * Constructeur du module de détails
     * @param {ol.Map} map - Instance de la carte
     */
    constructor(map) {
        this.map = map;
        this.modal = null;
        this.currentFeature = null;
        this.exportModule = null;
        
        this.init();
    }

    /**
     * Initialise le module
     */
    init() {
        this.createModal();
        this.bindEvents();
        console.log('[Details] Module initialisé');
    }

    /**
     * Crée la structure du modal
     */
    createModal() {
        // Supprimer l'ancien modal si existant
        const oldModal = document.getElementById('details-modal');
        if (oldModal) oldModal.remove();

        const modal = document.createElement('div');
        modal.id = 'details-modal';
        modal.className = 'modal-overlay';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'modal-title-text');
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-title">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                        </svg>
                        <h2 id="modal-title-text">Détails de la parcelle</h2>
                    </div>
                    <button class="modal-close" aria-label="Fermer">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                        </svg>
                    </button>
                </div>
                <div class="modal-body">
                    <!-- Contenu dynamique -->
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" id="btn-close-modal">
                        Fermer
                    </button>
                    <button class="btn btn-primary" id="btn-export-single">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                        </svg>
                        Exporter
                    </button>
                    <button class="btn btn-warning" id="btn-print-single">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>
                        </svg>
                        Imprimer
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        this.modal = modal;

        // Références
        this.elements = {
            overlay: modal,
            content: modal.querySelector('.modal-body'),
            title: modal.querySelector('#modal-title-text'),
            closeBtn: modal.querySelector('.modal-close'),
            closeFooterBtn: modal.querySelector('#btn-close-modal'),
            exportBtn: modal.querySelector('#btn-export-single'),
            printBtn: modal.querySelector('#btn-print-single')
        };
    }

    /**
     * Attache les événements
     */
    bindEvents() {
        // Fermeture par bouton
        this.elements.closeBtn.addEventListener('click', () => this.close());
        this.elements.closeFooterBtn.addEventListener('click', () => this.close());

        // Fermeture par clic sur l'overlay
        this.elements.overlay.addEventListener('click', (e) => {
            if (e.target === this.elements.overlay) {
                this.close();
            }
        });

        // Fermeture par Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        });

        // Bouton export
        this.elements.exportBtn.addEventListener('click', () => {
            if (this.currentFeature && this.exportModule) {
                this.exportModule.exportSingle(this.currentFeature);
            }
        });

        // Bouton imprimer
        this.elements.printBtn.addEventListener('click', () => {
            if (this.currentFeature) {
                this.printFeature(this.currentFeature);
            }
        });
    }

    /**
     * Vérifie si le modal est ouvert
     * @returns {boolean}
     */
    isOpen() {
        return this.modal.classList.contains('active');
    }

    /**
     * Ouvre le modal avec les détails d'une feature
     * @param {ol.Feature} feature - Feature à afficher
     * @param {string} layerName - Nom de la couche
     */
    show(feature, layerName = 'Parcelle') {
        if (!feature) {
            console.warn('[Details] Aucune feature à afficher');
            return;
        }

        this.currentFeature = feature;
        
        // Générer le contenu
        const content = this.generateContent(feature, layerName);
        
        // Mettre à jour le titre
        const numero = feature.get('Numero') || feature.get('ID') || 'N/A';
        this.elements.title.textContent = `${layerName} ${numero}`;
        
        // Mettre à jour le contenu
        this.elements.content.innerHTML = content;
        
        // Afficher le modal
        this.modal.classList.add('active');
        
        // Focus sur le bouton de fermeture pour accessibilité
        setTimeout(() => {
            this.elements.closeBtn.focus();
        }, 100);

        // Événement personnalisé
        this.modal.dispatchEvent(new CustomEvent('detailsOpened', {
            detail: { feature, layerName }
        }));
    }

    /**
     * Ferme le modal
     */
    close() {
        this.modal.classList.remove('active');
        this.currentFeature = null;
        
        // Événement personnalisé
        this.modal.dispatchEvent(new CustomEvent('detailsClosed'));
    }

    /**
     * Génère le contenu HTML du modal
     * @param {ol.Feature} feature - Feature source
     * @param {string} layerName - Nom de la couche
     * @returns {string} HTML du contenu
     */
    generateContent(feature, layerName) {
        const properties = feature.getProperties();
        const geometry = feature.getGeometry();
        
        // Supprimer la géométrie des propriétés
        delete properties.geometry;
        delete properties.extent;

        // Récupérer les informations géométriques
        const geomInfo = this.getGeometryInfo(geometry);

        let html = '';

        // Section Identification
        html += this.createSection(
            'Identification',
            'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z',
            this.extractProperties(properties, ['Numero', 'ID', 'FID', 'id'])
        );

        // Section Propriétaire
        html += this.createSection(
            'Propriétaire',
            'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
            this.extractProperties(properties, ['Proprietai', 'Proprietaire', 'Owner', 'Nom', 'Prenom'])
        );

        // Section Caractéristiques
        html += this.createSection(
            'Caractéristiques',
            'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z',
            {
                'Superficie': this.formatSuperficie(properties['Superficie'] || properties['superficie'] || properties['Area']),
                'Type': properties['Type'] || properties['type'] || layerName,
                'Source': properties['Source'] || properties['source'] || 'Base de données',
                'Date MAJ': properties['Date'] || properties['date_maj'] || '-'
            }
        );

        // Section Géométrie
        html += this.createSection(
            'Informations géométriques',
            'M12 2l-5.5 9h11z',
            geomInfo
        );

        // Section Autres attributs
        const otherProps = this.extractOtherProperties(properties);
        if (Object.keys(otherProps).length > 0) {
            html += this.createSection(
                'Autres informations',
                'M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z',
                otherProps
            );
        }

        return html;
    }

    /**
     * Crée une section HTML
     * @param {string} title - Titre de la section
     * @param {string} iconPath - Chemin SVG de l'icône
     * @param {Object} data - Données à afficher
     * @returns {string} HTML de la section
     */
    createSection(title, iconPath, data) {
        if (!data || Object.keys(data).length === 0) return '';

        const rows = Object.entries(data)
            .filter(([key, value]) => value !== undefined && value !== null && value !== '')
            .map(([key, value]) => `
                <div class="detail-row">
                    <span class="detail-label">${this.formatLabel(key)}</span>
                    <span class="detail-value">${this.formatValue(value)}</span>
                </div>
            `).join('');

        if (!rows) return '';

        return `
            <div class="detail-section">
                <div class="detail-section-title">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="${iconPath}"/>
                    </svg>
                    ${title}
                </div>
                <div class="detail-grid">
                    ${rows}
                </div>
            </div>
        `;
    }

    /**
     * Extrait des propriétés spécifiques
     * @param {Object} properties - Toutes les propriétés
     * @param {Array} keys - Clés à extraire
     * @returns {Object} Propriétés extraites
     */
    extractProperties(properties, keys) {
        const result = {};
        keys.forEach(key => {
            const lowerKey = key.toLowerCase();
            const foundKey = Object.keys(properties).find(
                k => k.toLowerCase() === lowerKey || k === key
            );
            if (foundKey && properties[foundKey] !== undefined) {
                result[this.formatLabel(foundKey)] = properties[foundKey];
            }
        });
        return result;
    }

    /**
     * Extrait les autres propriétés non catégorisées
     * @param {Object} properties - Propriétés
     * @returns {Object} Autres propriétés
     */
    extractOtherProperties(properties) {
        const excludeKeys = [
            'numero', 'id', 'fid', 'proprietai', 'proprietaire', 'owner',
            'nom', 'prenom', 'superficie', 'superficie', 'area', 'type',
            'source', 'date', 'date_maj', 'nom_eq', 'nom_ens', 'nom_san'
        ];

        const result = {};
        Object.entries(properties).forEach(([key, value]) => {
            const lowerKey = key.toLowerCase();
            if (!excludeKeys.some(ex => lowerKey.includes(ex)) && 
                value !== undefined && value !== null && value !== '' &&
                typeof value !== 'object') {
                result[this.formatLabel(key)] = value;
            }
        });

        return result;
    }

    /**
     * Récupère les infos géométriques
     * @param {ol.geom.Geometry} geometry - Géométrie
     * @returns {Object} Informations géométriques
     */
    getGeometryInfo(geometry) {
        if (!geometry) return {};

        const info = {};
        const extent = geometry.getExtent();
        const center = ol.extent.getCenter(extent);

        info['Type'] = this.getGeometryType(geometry);
        info['Centre X'] = center[0].toFixed(2) + ' m';
        info['Centre Y'] = center[1].toFixed(2) + ' m';

        if (geometry.getType() === 'Polygon') {
            const area = ol.sphere.getArea(geometry, { projection: 'EPSG:32631' });
            info['Surface calculée'] = this.formatSuperficie(area);
            info['Périmètre'] = this.formatLength(ol.sphere.getLength(geometry, { projection: 'EPSG:32631' }));
        }

        if (geometry.getType() === 'LineString') {
            info['Longueur'] = this.formatLength(ol.sphere.getLength(geometry, { projection: 'EPSG:32631' }));
        }

        return info;
    }

    /**
     * Obtient le type de géométrie en français
     * @param {ol.geom.Geometry} geometry - Géométrie
     * @returns {string} Type en français
     */
    getGeometryType(geometry) {
        const types = {
            'Point': 'Point',
            'MultiPoint': 'Multi-points',
            'LineString': 'Ligne',
            'MultiLineString': 'Multi-lignes',
            'Polygon': 'Polygone',
            'MultiPolygon': 'Multi-polygones',
            'GeometryCollection': 'Collection'
        };
        return types[geometry.getType()] || geometry.getType();
    }

    /**
     * Formate une étiquette
     * @param {string} key - Clé à formater
     * @returns {string} Étiquette formatée
     */
    formatLabel(key) {
        return key
            .replace(/_/g, ' ')
            .replace(/([A-Z])/g, ' $1')
            .replace(/\b\w/g, l => l.toUpperCase())
            .replace(/\s+/g, ' ')
            .trim();
    }

    /**
     * Formate une valeur
     * @param {*} value - Valeur à formater
     * @returns {string} Valeur formatée
     */
    formatValue(value) {
        if (value === null || value === undefined) return '-';
        if (typeof value === 'number') {
            return value.toLocaleString('fr-FR');
        }
        if (typeof value === 'boolean') {
            return value ? 'Oui' : 'Non';
        }
        return String(value);
    }

    /**
     * Formate une superficie
     * @param {number} area - Surface en m²
     * @returns {string} Surface formatée
     */
    formatSuperficie(area) {
        if (!area || isNaN(area)) return '-';
        if (area >= 10000) {
            return (area / 10000).toFixed(4) + ' ha';
        } else if (area >= 100) {
            return (area / 100).toFixed(2) + ' a';
        } else {
            return area.toFixed(2) + ' m²';
        }
    }

    /**
     * Formate une longueur
     * @param {number} length - Longueur en m
     * @returns {string} Longueur formatée
     */
    formatLength(length) {
        if (!length || isNaN(length)) return '-';
        if (length >= 1000) {
            return (length / 1000).toFixed(3) + ' km';
        } else {
            return length.toFixed(2) + ' m';
        }
    }

    /**
     * Imprime les détails d'une feature
     * @param {ol.Feature} feature - Feature à imprimer
     */
    printFeature(feature) {
        if (!feature) return;

        const properties = feature.getProperties();
        delete properties.geometry;

        const printWindow = window.open('', '_blank');
        const numero = feature.get('Numero') || feature.get('ID') || 'Parcelle';

        let printContent = `
            <!DOCTYPE html>
            <html lang="fr">
            <head>
                <meta charset="UTF-8">
                <title>Fiche ${numero}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        padding: 40px;
                        max-width: 800px;
                        margin: 0 auto;
                        color: #333;
                    }
                    h1 {
                        color: #2c5f8a;
                        border-bottom: 3px solid #2c5f8a;
                        padding-bottom: 15px;
                        margin-bottom: 30px;
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        margin-bottom: 30px;
                        border-bottom: 1px solid #ddd;
                        padding-bottom: 20px;
                    }
                    .date {
                        color: #666;
                        font-size: 12px;
                    }
                    table {
                        width: 100%;
                        border-collapse: collapse;
                        margin-top: 20px;
                    }
                    th, td {
                        padding: 12px 15px;
                        text-align: left;
                        border-bottom: 1px solid #ddd;
                    }
                    th {
                        background-color: #f5f5f5;
                        font-weight: 600;
                        width: 35%;
                    }
                    .footer {
                        margin-top: 50px;
                        padding-top: 20px;
                        border-top: 1px solid #ddd;
                        font-size: 12px;
                        color: #666;
                        text-align: center;
                    }
                    @media print {
                        body { padding: 20px; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Fiche ${numero}</h1>
                    <div class="date">Généré le ${new Date().toLocaleDateString('fr-FR', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    })}</div>
                </div>
                <table>
                    <tbody>
        `;

        Object.entries(properties).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && typeof value !== 'object') {
                printContent += `
                    <tr>
                        <th>${this.formatLabel(key)}</th>
                        <td>${this.formatValue(value)}</td>
                    </tr>
                `;
            }
        });

        printContent += `
                    </tbody>
                </table>
                <div class="footer">
                    Géoportail - Arrondissement de Fidjrossè | Document généré automatiquement
                </div>
                <script>window.onload = () => window.print();<\/script>
            </body>
            </html>
        `;

        printWindow.document.write(printContent);
        printWindow.document.close();
    }

    /**
     * Définit le module d'export
     * @param {Object} exportModule - Instance du module d'export
     */
    setExportModule(exportModule) {
        this.exportModule = exportModule;
    }

    /**
     * Détruit le module
     */
    destroy() {
        this.close();
        if (this.modal) {
            this.modal.remove();
        }
        console.log('[Details] Module détruit');
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FeatureDetails;
}

window.FeatureDetails = FeatureDetails;
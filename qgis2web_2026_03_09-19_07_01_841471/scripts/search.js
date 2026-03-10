/**
 * =====================================================
 * MODULE DE RECHERCHE - GÉOPORTAIL
 * Fonctionnalité: Recherche de parcelles par numéro
 * =====================================================
 */

class ParcelleSearch {
    /**
     * Constructeur du module de recherche
     * @param {ol.Map} map - Instance de la carte OpenLayers
     * @param {ol.layer.Vector} parcelleLayer - Couche des parcelles
     * @param {Function} onSelectCallback - Callback appelé lors de la sélection
     */
    constructor(map, parcelleLayer, onSelectCallback = null) {
        this.map = map;
        this.parcelleLayer = parcelleLayer;
        this.onSelectCallback = onSelectCallback;
        this.searchIndex = [];
        this.currentHighlight = null;
        this.searchTimeout = null;
        this.minSearchLength = 1;
        
        this.init();
    }

    /**
     * Initialise le module de recherche
     */
    init() {
        this.buildSearchIndex();
        this.createSearchUI();
        this.bindEvents();
        console.log('[Search] Module initialisé -', this.searchIndex.length, 'parcelles indexées');
    }

    /**
     * Construit l'index de recherche à partir des features
     */
    buildSearchIndex() {
        this.searchIndex = [];
        
        if (!this.parcelleLayer || !this.parcelleLayer.getSource()) {
            console.warn('[Search] Couche de parcelles non disponible');
            return;
        }

        const source = this.parcelleLayer.getSource();
        const features = source.getFeatures();

        features.forEach((feature, index) => {
            const numero = feature.get('Numero') || feature.get('ID') || '';
            const proprietaire = feature.get('Proprietai') || '';
            const superficie = feature.get('Superficie') || 0;
            const geometry = feature.getGeometry();

            if (numero) {
                this.searchIndex.push({
                    id: feature.getId() || `parcelle_${index}`,
                    numero: String(numero).trim(),
                    numeroNormalized: this.normalizeString(String(numero)),
                    proprietaire: String(proprietaire).trim(),
                    proprietaireNormalized: this.normalizeString(String(proprietaire)),
                    superficie: parseFloat(superficie) || 0,
                    feature: feature,
                    geometry: geometry,
                    centroid: geometry ? ol.extent.getCenter(geometry.getExtent()) : null
                });
            }
        });

        // Tri par numéro
        this.searchIndex.sort((a, b) => a.numero.localeCompare(b.numero, undefined, { numeric: true }));
    }

    /**
     * Normalise une chaîne pour la recherche
     * @param {string} str - Chaîne à normaliser
     * @returns {string} Chaîne normalisée
     */
    normalizeString(str) {
        return str
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/g, '');
    }

    /**
     * Crée l'interface utilisateur de recherche
     */
    createSearchUI() {
        // Supprimer l'ancien panneau si existant
        const oldPanel = document.getElementById('search-panel');
        if (oldPanel) oldPanel.remove();

        const panel = document.createElement('div');
        panel.id = 'search-panel';
        panel.className = 'search-panel';
        panel.innerHTML = `
            <div class="search-header">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                </svg>
                <h3>Recherche de parcelle</h3>
            </div>
            <div class="search-body">
                <div class="search-input-wrapper">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                    <input type="text" 
                           id="search-input" 
                           class="search-input" 
                           placeholder="Entrez le numéro de parcelle..."
                           autocomplete="off"
                           aria-label="Numéro de parcelle">
                </div>
                <select id="search-type" class="search-select" aria-label="Type de recherche">
                    <option value="numero">Recherche par numéro</option>
                    <option value="proprietaire">Recherche par propriétaire</option>
                </select>
                <button id="search-btn" class="btn-search" type="button">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                    Rechercher
                </button>
                <div id="search-results" class="search-results" style="display: none;">
                    <div class="search-results-title">Résultats</div>
                    <div id="results-list"></div>
                </div>
            </div>
        `;

        // Insérer après le contrôle de layers
        const layersControl = document.querySelector('.layer-switcher');
        if (layersControl) {
            layersControl.parentElement.insertBefore(panel, layersControl);
        } else {
            document.body.appendChild(panel);
        }

        // Références aux éléments
        this.elements = {
            panel: panel,
            input: document.getElementById('search-input'),
            type: document.getElementById('search-type'),
            btn: document.getElementById('search-btn'),
            results: document.getElementById('search-results'),
            resultsList: document.getElementById('results-list')
        };
    }

    /**
     * Attache les événements
     */
    bindEvents() {
        // Recherche en temps réel
        this.elements.input.addEventListener('input', (e) => {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                this.handleSearch(e.target.value);
            }, 300);
        });

        // Recherche sur Enter
        this.elements.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                clearTimeout(this.searchTimeout);
                this.handleSearch(e.target.value);
            }
        });

        // Bouton de recherche
        this.elements.btn.addEventListener('click', () => {
            this.handleSearch(this.elements.input.value);
        });

        // Changement de type de recherche
        this.elements.type.addEventListener('change', () => {
            if (this.elements.input.value) {
                this.handleSearch(this.elements.input.value);
            }
        });
    }

    /**
     * Gère la recherche
     * @param {string} query - Terme de recherche
     */
    handleSearch(query) {
        const trimmedQuery = query.trim();
        
        if (trimmedQuery.length < this.minSearchLength) {
            this.hideResults();
            this.clearHighlight();
            return;
        }

        const searchType = this.elements.type.value;
        const results = this.search(trimmedQuery, searchType);
        
        this.displayResults(results);
    }

    /**
     * Effectue la recherche dans l'index
     * @param {string} query - Terme de recherche
     * @param {string} type - Type de recherche (numero/proprietaire)
     * @returns {Array} Résultats de recherche
     */
    search(query, type = 'numero') {
        const normalizedQuery = this.normalizeString(query);
        const results = [];

        this.searchIndex.forEach(item => {
            let score = 0;
            let matched = false;

            if (type === 'numero') {
                // Recherche par numéro
                if (item.numeroNormalized === normalizedQuery) {
                    score = 100; // Correspondance exacte
                    matched = true;
                } else if (item.numeroNormalized.startsWith(normalizedQuery)) {
                    score = 80; // Commence par
                    matched = true;
                } else if (item.numeroNormalized.includes(normalizedQuery)) {
                    score = 60; // Contient
                    matched = true;
                }

                // Recherche également dans le numéro non normalisé pour les chiffres
                if (!matched && item.numero.includes(query)) {
                    score = 50;
                    matched = true;
                }
            } else {
                // Recherche par propriétaire
                if (item.proprietaireNormalized.includes(normalizedQuery)) {
                    score = 70;
                    matched = true;
                } else if (item.proprietaire.toLowerCase().includes(query.toLowerCase())) {
                    score = 60;
                    matched = true;
                }
            }

            if (matched && score > 0) {
                results.push({
                    ...item,
                    score: score
                });
            }
        });

        // Trier par score décroissant, puis par numéro
        results.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            return a.numero.localeCompare(b.numero, undefined, { numeric: true });
        });

        return results.slice(0, 20); // Limiter à 20 résultats
    }

    /**
     * Affiche les résultats de recherche
     * @param {Array} results - Résultats à afficher
     */
    displayResults(results) {
        if (results.length === 0) {
            this.elements.resultsList.innerHTML = `
                <div class="no-results">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                    <p>Aucune parcelle trouvée</p>
                </div>
            `;
            this.elements.results.style.display = 'block';
            return;
        }

        const html = results.map((result, index) => `
            <div class="result-item" 
                 data-index="${index}" 
                 data-feature-id="${result.id}"
                 role="button"
                 tabindex="0"
                 aria-label="Parcelle ${result.numero}">
                <div class="result-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                    </svg>
                </div>
                <div class="result-content">
                    <div class="result-title">Parcelle N° ${result.numero}</div>
                    <div class="result-subtitle">
                        ${result.proprietaire ? result.proprietaire + ' • ' : ''}
                        ${this.formatSuperficie(result.superficie)}
                    </div>
                </div>
            </div>
        `).join('');

        this.elements.resultsList.innerHTML = html;
        this.elements.results.style.display = 'block';

        // Attacher les événements aux résultats
        this.elements.resultsList.querySelectorAll('.result-item').forEach((item) => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.selectResult(results[index]);
            });

            item.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const index = parseInt(item.dataset.index);
                    this.selectResult(results[index]);
                }
            });
        });
    }

    /**
     * Cache les résultats
     */
    hideResults() {
        if (this.elements && this.elements.results) {
            this.elements.results.style.display = 'none';
        }
    }

    /**
     * Sélectionne un résultat
     * @param {Object} result - Résultat sélectionné
     */
    selectResult(result) {
        // Mettre à jour l'input
        this.elements.input.value = result.numero;

        // Mettre en surbrillance le résultat
        this.highlightFeature(result);

        // Zoom sur la parcelle
        this.zoomToFeature(result);

        // Callback
        if (this.onSelectCallback && typeof this.onSelectCallback === 'function') {
            this.onSelectCallback(result);
        }

        // Déclencher un événement personnalisé
        this.elements.panel.dispatchEvent(new CustomEvent('parcelleSelected', {
            detail: result
        }));

        console.log('[Search] Parcelle sélectionnée:', result.numero);
    }

    /**
     * Met en surbrillance une feature
     * @param {Object} result - Résultat à surbriller
     */
    highlightFeature(result) {
        this.clearHighlight();

        // Créer une couche de surbrillance
        const highlightSource = new ol.source.Vector();
        const highlightLayer = new ol.layer.Vector({
            source: highlightSource,
            style: new ol.style.Style({
                fill: new ol.style.Fill({
                    color: 'rgba(52, 152, 219, 0.3)'
                }),
                stroke: new ol.style.Stroke({
                    color: '#3498db',
                    width: 3
                })
            }),
            zIndex: 1000
        });

        highlightLayer.set('name', 'searchHighlight');
        this.map.addLayer(highlightLayer);

        // Cloner et ajouter la feature
        const clone = result.feature.clone();
        highlightSource.addFeature(clone);

        this.currentHighlight = highlightLayer;
    }

    /**
     * Supprime la surbrillance
     */
    clearHighlight() {
        if (this.currentHighlight) {
            this.map.removeLayer(this.currentHighlight);
            this.currentHighlight = null;
        }
    }

    /**
     * Zoom sur une feature
     * @param {Object} result - Résultat à zoomer
     */
    zoomToFeature(result) {
        if (result.geometry) {
            const extent = result.geometry.getExtent();
            this.map.getView().fit(extent, {
                size: this.map.getSize(),
                padding: [50, 50, 50, 50],
                duration: 500,
                maxZoom: 18
            });
        }
    }

    /**
     * Formate la superficie
     * @param {number} superficie - Superficie en m²
     * @returns {string} Superficie formatée
     */
    formatSuperficie(superficie) {
        if (!superficie || superficie <= 0) return '';
        
        if (superficie >= 10000) {
            return (superficie / 10000).toFixed(2) + ' ha';
        } else if (superficie >= 1000) {
            return (superficie / 1000).toFixed(1) + ' ares';
        } else {
            return superficie.toFixed(0) + ' m²';
        }
    }

    /**
     * Recherche une parcelle par ID
     * @param {string} id - ID de la parcelle
     * @returns {Object|null} Parcelle trouvée ou null
     */
    findById(id) {
        return this.searchIndex.find(item => item.id === id) || null;
    }

    /**
     * Recherche une parcelle par numéro exact
     * @param {string} numero - Numéro de parcelle
     * @returns {Object|null} Parcelle trouvée ou null
     */
    findByNumero(numero) {
        const normalized = this.normalizeString(numero);
        return this.searchIndex.find(item => item.numeroNormalized === normalized) || null;
    }

    /**
     * Met à jour l'index (après modification des données)
     */
    refresh() {
        this.buildSearchIndex();
        console.log('[Search] Index rafraîchi');
    }

    /**
     * Détruit le module
     */
    destroy() {
        this.clearHighlight();
        if (this.elements && this.elements.panel) {
            this.elements.panel.remove();
        }
        this.searchIndex = [];
        console.log('[Search] Module détruit');
    }
}

// Export pour utilisation en module
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ParcelleSearch;
}

// Exposition globale pour compatibilité
window.ParcelleSearch = ParcelleSearch;
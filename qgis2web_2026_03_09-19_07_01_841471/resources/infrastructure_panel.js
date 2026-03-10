/**
 * Gestion des infrastructures urbaines
 * Affiche et permet de filtrer les équipements par type et arrondissement
 */
class InfrastructurePanel {
    constructor(map, layers) {
        this.map = map;
        this.layers = layers;
        this.panel = null;
        this.currentType = 'ecoles';
        this.currentOverlay = null;
        this.init();
    }

    init() {
        this.createPanel();
    }

    createPanel() {
        this.panel = document.createElement('div');
        this.panel.id = 'infrastructure-panel';
        this.panel.className = 'infrastructure-panel';
        this.panel.innerHTML = `
            <div class="panel-header">
                <h3>🏗️ Gestion des Infrastructures</h3>
                <button class="close-btn" onclick="infraPanel.toggle()">×</button>
            </div>
            <div class="panel-content">
                <div class="infra-tabs">
                    <button class="tab-btn active" onclick="infraPanel.switchTab('ecoles')">🏫 Écoles</button>
                    <button class="tab-btn" onclick="infraPanel.switchTab('hopitaux')">🏥 Hôpitaux</button>
                    <button class="tab-btn" onclick="infraPanel.switchTab('restaurants')">🍽️ Restaurants</button>
                    <button class="tab-btn" onclick="infraPanel.switchTab('equipements')">🏛️ Équip.</button>
                    <button class="tab-btn" onclick="infraPanel.switchTab('points_eau')">💧 Eau</button>
                </div>

                <div class="infra-filters">
                    <h4>🔍 Filtres</h4>
                    <div class="filter-group">
                        <label>
                            <input type="checkbox" id="show-all-infra" checked onchange="infraPanel.toggleAllLayers()">
                            Afficher toutes les infrastructures sur la carte
                        </label>
                    </div>
                    <div class="filter-group">
                        <label for="infra-arrondissement">Arrondissement :</label>
                        <select id="infra-arrondissement" onchange="infraPanel.filterByArrondissement(this.value)">
                            <option value="">Tous</option>
                        </select>
                    </div>
                </div>

                <div id="infra-content">
                    <!-- Contenu dynamique -->
                </div>

                <div id="infra-stats" class="infra-stats">
                    <!-- Statistiques -->
                </div>
            </div>
        `;
        document.body.appendChild(this.panel);
        this.populateArrondissements();
        this.switchTab('ecoles');
    }

    switchTab(type) {
        this.currentType = type;
        
        // Mettre à jour les onglets actifs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');

        this.loadInfrastructureData(type);
        this.updateLayerVisibility(type);
    }

    loadInfrastructureData(type) {
        const container = document.getElementById('infra-content');
        const layer = this.getLayerByType(type);

        if (!layer || !layer.getSource) {
            container.innerHTML = '<p class="error">⚠️ Couche non disponible</p>';
            return;
        }

        const source = layer.getSource();
        if (!source.getFeatures) {
            container.innerHTML = '<p class="info">Chargement en cours...</p>';
            return;
        }

        const features = source.getFeatures();
        
        let html = `
            <div class="infra-list">
                <div class="list-header">
                    📍 ${features.length} ${this.getTypeLabel(type)} trouvé(s)
                </div>
                <div class="list-content">
        `;

        features.forEach((feature, index) => {
            const props = feature.getProperties();
            const name = props.Nom_ENS || props.Nom_SAN || props.name || 'Sans nom';
            const typeInfo = props.Type || props.Nature || '';
            const remarque = props.Remarque || '';
            
            html += `
                <div class="infra-item" onclick="infraPanel.zoomToInfra('${type}', ${index})">
                    <div class="infra-icon">${this.getIcon(type)}</div>
                    <div class="infra-info">
                        <strong>${name}</strong>
                        ${typeInfo ? `<p class="infra-type">${typeInfo}</p>` : ''}
                        ${remarque ? `<p class="infra-remark">ℹ️ ${remarque}</p>` : ''}
                    </div>
                </div>
            `;
        });

        html += '</div></div>';
        container.innerHTML = html;

        this.updateStats(type, features);
    }

    updateStats(type, features) {
        const statsContainer = document.getElementById('infra-stats');
        
        // Calculer les statistiques simples
        const typeCounts = {};
        features.forEach(f => {
            const t = f.getProperties().Type || f.getProperties().Nature || 'Non classé';
            typeCounts[t] = (typeCounts[t] || 0) + 1;
        });

        let html = '<h4>📊 Répartition</h4><div class="stats-grid">';
        
        for (const [typeName, count] of Object.entries(typeCounts)) {
            html += `
                <div class="stat-item">
                    <span class="stat-type">${typeName}</span>
                    <span class="stat-count">${count}</span>
                </div>
            `;
        }
        
        html += '</div>';
        statsContainer.innerHTML = html;
    }

    getLayerByType(type) {
        const layerMap = {
            'ecoles': 'Ecole',
            'hopitaux': 'Hôpital',
            'restaurants': 'Restaurant',
            'equipements': 'Equipement',
            'points_eau': 'Point d\'eau'
        };

        const searchTitle = layerMap[type];
        return this.layers.find(l => {
            const title = l.get('title');
            return title && title.includes(searchTitle);
        });
    }

    getTypeLabel(type) {
        const labels = {
            'ecoles': 'écoles',
            'hopitaux': 'hôpitaux/centres de santé',
            'restaurants': 'restaurants',
            'equipements': 'équipements',
            'points_eau': 'points d\'eau'
        };
        return labels[type] || type;
    }

    getIcon(type) {
        const icons = {
            'ecoles': '🏫',
            'hopitaux': '🏥',
            'restaurants': '🍽️',
            'equipements': '🏛️',
            'points_eau': '💧'
        };
        return icons[type] || '📍';
    }

    zoomToInfra(type, index) {
        const layer = this.getLayerByType(type);
        if (!layer || !layer.getSource) return;

        const source = layer.getSource();
        if (!source.getFeatures) return;

        const features = source.getFeatures();
        const feature = features[index];
        if (!feature) return;

        const geometry = feature.getGeometry();
        if (!geometry) return;

        // Fermer l'overlay précédent
        this.closePopup();

        // Zoom sur l'infrastructure
        if (geometry.getType() === 'Point') {
            this.map.getView().animate({
                center: geometry.getCoordinates(),
                zoom: 17,
                duration: 1000
            });
        } else {
            this.map.getView().fit(geometry.getExtent(), {
                duration: 1000,
                padding: [100, 100, 100, 100],
                maxZoom: 17
            });
        }

        // Afficher la popup
        this.showInfraPopup(feature, type);
    }

    showInfraPopup(feature, type) {
        const props = feature.getProperties();
        const geometry = feature.getGeometry();
        
        let coordinate;
        if (geometry.getType() === 'Point') {
            coordinate = geometry.getCoordinates();
        } else {
            coordinate = ol.extent.getCenter(geometry.getExtent());
        }

        const name = props.Nom_ENS || props.Nom_SAN || props.name || 'Infrastructure';
        const typeInfo = props.Type || props.Nature || '';
        const source = props.Source || '';
        const remarque = props.Remarque || '';

        const element = document.createElement('div');
        element.className = 'infra-popup';
        element.innerHTML = `
            <button class="popup-close" onclick="infraPanel.closePopup()">×</button>
            <h4>${this.getIcon(type)} ${name}</h4>
            <div class="popup-content">
                ${typeInfo ? `<p><strong>Type :</strong> ${typeInfo}</p>` : ''}
                ${source ? `<p><strong>Source :</strong> ${source}</p>` : ''}
                ${remarque ? `<p class="remark"><strong>ℹ️ Remarque :</strong> ${remarque}</p>` : ''}
            </div>
        `;

        const overlay = new ol.Overlay({
            element: element,
            position: coordinate,
            positioning: 'bottom-center',
            stopEvent: false
        });

        this.map.addOverlay(overlay);
        this.currentOverlay = overlay;
    }

    closePopup() {
        if (this.currentOverlay) {
            this.map.removeOverlay(this.currentOverlay);
            this.currentOverlay = null;
        }
    }

    updateLayerVisibility(type) {
        const targetLayer = this.getLayerByType(type);
        
        this.layers.forEach(layer => {
            const title = layer.get('title');
            if (title && (
                title.includes('Ecole') ||
                title.includes('Hôpital') ||
                title.includes('Restaurant') ||
                title.includes('Equipement') ||
                title.includes('Point d\'eau')
            )) {
                layer.setVisible(layer === targetLayer);
            }
        });
    }

    toggleAllLayers() {
        const show = document.getElementById('show-all-infra').checked;
        
        this.layers.forEach(layer => {
            const title = layer.get('title');
            if (title && (
                title.includes('Ecole') ||
                title.includes('Hôpital') ||
                title.includes('Restaurant') ||
                title.includes('Equipement') ||
                title.includes('Point d\'eau')
            )) {
                layer.setVisible(show);
            }
        });
    }

    filterByArrondissement(arrondissementId) {
        // Fonction de filtrage (à implémenter si les données contiennent le champ arrondissement)
        this.loadInfrastructureData(this.currentType);
    }

    populateArrondissements() {
        const select = document.getElementById('infra-arrondissement');
        const arrValues = ['1er Arrondissement', '2ème Arrondissement', '3ème Arrondissement', 
                          '4ème Arrondissement', '5ème Arrondissement'];
        
        arrValues.forEach(arr => {
            const option = document.createElement('option');
            option.value = arr;
            option.textContent = arr;
            select.appendChild(option);
        });
    }

    toggle() {
        this.panel.classList.toggle('open');
    }
}
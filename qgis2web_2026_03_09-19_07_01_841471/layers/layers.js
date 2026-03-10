ol.proj.proj4.register(proj4);
//ol.proj.get("EPSG:32631").setExtent([455199.919537, 716488.031364, 461372.974079, 721036.597869]);
var wms_layers = [];


        var lyr_OSMStandard_0 = new ol.layer.Tile({
            'title': 'OSM Standard',
            'opacity': 1.000000,
            
            
            source: new ol.source.XYZ({
            attributions: '&nbsp;&middot; <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors, CC-BY-SA</a>',
                url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
            })
        });
var format_Limitedarrondissement_1 = new ol.format.GeoJSON();
var features_Limitedarrondissement_1 = format_Limitedarrondissement_1.readFeatures(json_Limitedarrondissement_1, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Limitedarrondissement_1 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Limitedarrondissement_1.addFeatures(features_Limitedarrondissement_1);
var lyr_Limitedarrondissement_1 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Limitedarrondissement_1, 
                style: style_Limitedarrondissement_1,
                popuplayertitle: 'Limite d\'arrondissement',
                interactive: true,
                title: '<img src="styles/legend/Limitedarrondissement_1.png" /> Limite d\'arrondissement'
            });
var format_Parcelle_2 = new ol.format.GeoJSON();
var features_Parcelle_2 = format_Parcelle_2.readFeatures(json_Parcelle_2, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Parcelle_2 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Parcelle_2.addFeatures(features_Parcelle_2);
var lyr_Parcelle_2 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Parcelle_2, 
                style: style_Parcelle_2,
                popuplayertitle: 'Parcelle',
                interactive: true,
                title: '<img src="styles/legend/Parcelle_2.png" /> Parcelle'
            });
var format_Piste_3 = new ol.format.GeoJSON();
var features_Piste_3 = format_Piste_3.readFeatures(json_Piste_3, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Piste_3 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Piste_3.addFeatures(features_Piste_3);
var lyr_Piste_3 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Piste_3, 
                style: style_Piste_3,
                popuplayertitle: 'Piste',
                interactive: true,
                title: '<img src="styles/legend/Piste_3.png" /> Piste'
            });
var format_Route_4 = new ol.format.GeoJSON();
var features_Route_4 = format_Route_4.readFeatures(json_Route_4, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Route_4 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Route_4.addFeatures(features_Route_4);
var lyr_Route_4 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Route_4, 
                style: style_Route_4,
                popuplayertitle: 'Route',
                interactive: true,
                title: '<img src="styles/legend/Route_4.png" /> Route'
            });
var format_Restaurant_5 = new ol.format.GeoJSON();
var features_Restaurant_5 = format_Restaurant_5.readFeatures(json_Restaurant_5, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Restaurant_5 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Restaurant_5.addFeatures(features_Restaurant_5);
var lyr_Restaurant_5 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Restaurant_5, 
                style: style_Restaurant_5,
                popuplayertitle: 'Restaurant',
                interactive: true,
                title: '<img src="styles/legend/Restaurant_5.png" /> Restaurant'
            });
var format_Equipement_6 = new ol.format.GeoJSON();
var features_Equipement_6 = format_Equipement_6.readFeatures(json_Equipement_6, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Equipement_6 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Equipement_6.addFeatures(features_Equipement_6);
var lyr_Equipement_6 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Equipement_6, 
                style: style_Equipement_6,
                popuplayertitle: 'Equipement',
                interactive: true,
    title: 'Equipement<br />\
    <img src="styles/legend/Equipement_6_0.png" /> ARRONDISSEMENT<br />\
    <img src="styles/legend/Equipement_6_1.png" /> CIMETIERE<br />\
    <img src="styles/legend/Equipement_6_2.png" /> EQUIPEMENT_ADMINISTRATIF<br />\
    <img src="styles/legend/Equipement_6_3.png" /> EQUIPEMENT_SPORTIF<br />\
    <img src="styles/legend/Equipement_6_4.png" /> MARCHE<br />\
    <img src="styles/legend/Equipement_6_5.png" /> POLICE<br />\
    <img src="styles/legend/Equipement_6_6.png" /> POSTE<br />\
    <img src="styles/legend/Equipement_6_7.png" /> STATION_ESSENCE<br />' });
var format_Pointdeau_7 = new ol.format.GeoJSON();
var features_Pointdeau_7 = format_Pointdeau_7.readFeatures(json_Pointdeau_7, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Pointdeau_7 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Pointdeau_7.addFeatures(features_Pointdeau_7);
var lyr_Pointdeau_7 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Pointdeau_7, 
                style: style_Pointdeau_7,
                popuplayertitle: 'Point d\'eau',
                interactive: true,
                title: '<img src="styles/legend/Pointdeau_7.png" /> Point d\'eau'
            });
var format_Hpital_8 = new ol.format.GeoJSON();
var features_Hpital_8 = format_Hpital_8.readFeatures(json_Hpital_8, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Hpital_8 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Hpital_8.addFeatures(features_Hpital_8);
var lyr_Hpital_8 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Hpital_8, 
                style: style_Hpital_8,
                popuplayertitle: 'Hôpital',
                interactive: true,
                title: '<img src="styles/legend/Hpital_8.png" /> Hôpital'
            });
var format_Ecole_9 = new ol.format.GeoJSON();
var features_Ecole_9 = format_Ecole_9.readFeatures(json_Ecole_9, 
            {dataProjection: 'EPSG:4326', featureProjection: 'EPSG:32631'});
var jsonSource_Ecole_9 = new ol.source.Vector({
    attributions: ' ',
});
jsonSource_Ecole_9.addFeatures(features_Ecole_9);
var lyr_Ecole_9 = new ol.layer.Vector({
                declutter: false,
                source:jsonSource_Ecole_9, 
                style: style_Ecole_9,
                popuplayertitle: 'Ecole',
                interactive: true,
                title: '<img src="styles/legend/Ecole_9.png" /> Ecole'
            });

lyr_OSMStandard_0.setVisible(true);lyr_Limitedarrondissement_1.setVisible(true);lyr_Parcelle_2.setVisible(true);lyr_Piste_3.setVisible(true);lyr_Route_4.setVisible(true);lyr_Restaurant_5.setVisible(true);lyr_Equipement_6.setVisible(true);lyr_Pointdeau_7.setVisible(true);lyr_Hpital_8.setVisible(true);lyr_Ecole_9.setVisible(true);
var layersList = [lyr_OSMStandard_0,lyr_Limitedarrondissement_1,lyr_Parcelle_2,lyr_Piste_3,lyr_Route_4,lyr_Restaurant_5,lyr_Equipement_6,lyr_Pointdeau_7,lyr_Hpital_8,lyr_Ecole_9];
lyr_Limitedarrondissement_1.set('fieldAliases', {'FID_arr__b': 'FID_arr__b', 'OBJECTID_1': 'OBJECTID_1', 'OBJECTID': 'OBJECTID', 'ID': 'ID', 'BN_NIV1': 'BN_NIV1', 'BN_NIV2': 'BN_NIV2', 'BN_NIV3': 'BN_NIV3', 'BN_NIV4': 'BN_NIV4', 'AREA_KM': 'AREA_KM', 'POP_79': 'POP_79', 'POP_92': 'POP_92', 'POP_02': 'POP_02', 'Shape_Leng': 'Shape_Leng', 'Centre': 'Centre', 'Centre_Y': 'Centre_Y', 'Shape_Le_1': 'Shape_Le_1', 'Shape_Le_2': 'Shape_Le_2', 'Shape_Area': 'Shape_Area', 'Shape_Le_3': 'Shape_Le_3', 'nom_com': 'nom_com', 'population': 'population', 'code_com': 'code_com', 'source': 'source', 'OBJECTID_2': 'OBJECTID_2', 'Shape_Le_4': 'Shape_Le_4', });
lyr_Parcelle_2.set('fieldAliases', {'ID': 'ID', 'Numero': 'Numero', 'Proprietai': 'Proprietai', 'Superficie': 'Superficie', });
lyr_Piste_3.set('fieldAliases', {'Type': 'Type', 'Praticab': 'Praticab', 'Ech_Carto': 'Ech_Carto', 'Source': 'Source', 'Commentair': 'Commentair', 'SHAPE_Leng': 'SHAPE_Leng', });
lyr_Route_4.set('fieldAliases', {'Num_ROUTE': 'Num_ROUTE', 'Type': 'Type', 'Cl_Admin': 'Cl_Admin', 'Revetement': 'Revetement', 'Praticab': 'Praticab', 'Chaussee_S': 'Chaussee_S', 'Voie_local': 'Voie_local', 'Etat': 'Etat', 'Date': 'Date', 'Franchisst': 'Franchisst', 'Ech_Carto': 'Ech_Carto', 'Source': 'Source', 'Commentair': 'Commentair', 'SHAPE_Leng': 'SHAPE_Leng', });
lyr_Restaurant_5.set('fieldAliases', {'full_id': 'full_id', 'osm_id': 'osm_id', 'osm_type': 'osm_type', 'amenity': 'amenity', 'phone': 'phone', 'name_fr': 'name_fr', 'name': 'name', });
lyr_Equipement_6.set('fieldAliases', {'Type': 'Type', 'Source': 'Source', 'Nom_EQ': 'Nom_EQ', 'Remarque': 'Remarque', });
lyr_Pointdeau_7.set('fieldAliases', {'Type': 'Type', 'Source': 'Source', 'Nom_PE': 'Nom_PE', });
lyr_Hpital_8.set('fieldAliases', {'Type': 'Type', 'Nature': 'Nature', 'Source': 'Source', 'Nom_SAN': 'Nom_SAN', 'Remarque': 'Remarque', });
lyr_Ecole_9.set('fieldAliases', {'Type': 'Type', 'Nature': 'Nature', 'Source': 'Source', 'Nom_ENS': 'Nom_ENS', 'Remarque': 'Remarque', });
lyr_Limitedarrondissement_1.set('fieldImages', {'FID_arr__b': '', 'OBJECTID_1': '', 'OBJECTID': '', 'ID': '', 'BN_NIV1': '', 'BN_NIV2': '', 'BN_NIV3': '', 'BN_NIV4': '', 'AREA_KM': '', 'POP_79': '', 'POP_92': '', 'POP_02': '', 'Shape_Leng': '', 'Centre': '', 'Centre_Y': '', 'Shape_Le_1': '', 'Shape_Le_2': '', 'Shape_Area': '', 'Shape_Le_3': '', 'nom_com': '', 'population': '', 'code_com': '', 'source': '', 'OBJECTID_2': '', 'Shape_Le_4': '', });
lyr_Parcelle_2.set('fieldImages', {'ID': '', 'Numero': '', 'Proprietai': '', 'Superficie': '', });
lyr_Piste_3.set('fieldImages', {'Type': 'TextEdit', 'Praticab': 'TextEdit', 'Ech_Carto': 'TextEdit', 'Source': 'TextEdit', 'Commentair': 'TextEdit', 'SHAPE_Leng': 'TextEdit', });
lyr_Route_4.set('fieldImages', {'Num_ROUTE': '', 'Type': '', 'Cl_Admin': '', 'Revetement': '', 'Praticab': '', 'Chaussee_S': '', 'Voie_local': '', 'Etat': '', 'Date': '', 'Franchisst': '', 'Ech_Carto': '', 'Source': '', 'Commentair': '', 'SHAPE_Leng': '', });
lyr_Restaurant_5.set('fieldImages', {'full_id': 'TextEdit', 'osm_id': 'TextEdit', 'osm_type': 'TextEdit', 'amenity': 'TextEdit', 'phone': 'TextEdit', 'name_fr': 'TextEdit', 'name': 'TextEdit', });
lyr_Equipement_6.set('fieldImages', {'Type': '', 'Source': '', 'Nom_EQ': '', 'Remarque': '', });
lyr_Pointdeau_7.set('fieldImages', {'Type': 'TextEdit', 'Source': 'TextEdit', 'Nom_PE': 'TextEdit', });
lyr_Hpital_8.set('fieldImages', {'Type': 'TextEdit', 'Nature': 'TextEdit', 'Source': 'TextEdit', 'Nom_SAN': 'TextEdit', 'Remarque': 'TextEdit', });
lyr_Ecole_9.set('fieldImages', {'Type': 'TextEdit', 'Nature': 'TextEdit', 'Source': 'TextEdit', 'Nom_ENS': 'TextEdit', 'Remarque': 'TextEdit', });
lyr_Limitedarrondissement_1.set('fieldLabels', {'FID_arr__b': 'no label', 'OBJECTID_1': 'no label', 'OBJECTID': 'no label', 'ID': 'no label', 'BN_NIV1': 'header label - always visible', 'BN_NIV2': 'header label - always visible', 'BN_NIV3': 'header label - always visible', 'BN_NIV4': 'header label - always visible', 'AREA_KM': 'no label', 'POP_79': 'no label', 'POP_92': 'no label', 'POP_02': 'no label', 'Shape_Leng': 'no label', 'Centre': 'no label', 'Centre_Y': 'no label', 'Shape_Le_1': 'no label', 'Shape_Le_2': 'no label', 'Shape_Area': 'header label - always visible', 'Shape_Le_3': 'no label', 'nom_com': 'no label', 'population': 'no label', 'code_com': 'no label', 'source': 'no label', 'OBJECTID_2': 'no label', 'Shape_Le_4': 'no label', });
lyr_Parcelle_2.set('fieldLabels', {'ID': 'header label - always visible', 'Numero': 'header label - always visible', 'Proprietai': 'header label - always visible', 'Superficie': 'header label - always visible', });
lyr_Piste_3.set('fieldLabels', {'Type': 'header label - always visible', 'Praticab': 'no label', 'Ech_Carto': 'no label', 'Source': 'no label', 'Commentair': 'no label', 'SHAPE_Leng': 'no label', });
lyr_Route_4.set('fieldLabels', {'Num_ROUTE': 'no label', 'Type': 'no label', 'Cl_Admin': 'header label - always visible', 'Revetement': 'no label', 'Praticab': 'no label', 'Chaussee_S': 'no label', 'Voie_local': 'no label', 'Etat': 'no label', 'Date': 'no label', 'Franchisst': 'no label', 'Ech_Carto': 'no label', 'Source': 'no label', 'Commentair': 'no label', 'SHAPE_Leng': 'no label', });
lyr_Restaurant_5.set('fieldLabels', {'full_id': 'no label', 'osm_id': 'no label', 'osm_type': 'no label', 'amenity': 'no label', 'phone': 'header label - always visible', 'name_fr': 'header label - always visible', 'name': 'header label - always visible', });
lyr_Equipement_6.set('fieldLabels', {'Type': 'header label - always visible', 'Source': 'no label', 'Nom_EQ': 'header label - always visible', 'Remarque': 'no label', });
lyr_Pointdeau_7.set('fieldLabels', {'Type': 'header label - always visible', 'Source': 'no label', 'Nom_PE': 'header label - always visible', });
lyr_Hpital_8.set('fieldLabels', {'Type': 'header label - always visible', 'Nature': 'no label', 'Source': 'no label', 'Nom_SAN': 'header label - always visible', 'Remarque': 'no label', });
lyr_Ecole_9.set('fieldLabels', {'Type': 'header label - always visible', 'Nature': 'no label', 'Source': 'no label', 'Nom_ENS': 'header label - always visible', 'Remarque': 'no label', });
lyr_Ecole_9.on('precompose', function(evt) {
    evt.context.globalCompositeOperation = 'normal';
});
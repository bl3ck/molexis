from flask import Flask, jsonify
import pubchempy as pcp
import requests

app = Flask(__name__)

def extract_property_value(value):
    """Extract value from PubChem property value object"""
    if not value:
        return ''
    
    if isinstance(value, dict):
        if 'StringWithMarkup' in value:
            return ' '.join([item.get('String', '') for item in value['StringWithMarkup']])
        elif 'Number' in value:
            unit = value.get('Unit', '')
            return f"{value['Number']}{' ' + unit if unit else ''}"
    
    if isinstance(value, str):
        return value
    
    if isinstance(value, list):
        return ', '.join([extract_property_value(v) for v in value])
    
    return str(value)

def find_section(sections, target_heading):
    """Recursively find a section by heading"""
    for section in sections:
        if section.get('TOCHeading') == target_heading:
            return section
        if 'Section' in section:
            found = find_section(section['Section'], target_heading)
            if found:
                return found
    return None

def fetch_experimental_properties(cid):
    """Fetch experimental properties from PubChem sections"""
    try:
        sections_to_fetch = [
            'Physical Description',
            'Melting Point',
            'Boiling Point', 
            'Density',
            'Solubility',
            'Refractive Index',
            'Vapor Pressure',
            'Flash Point',
            'LogP',
            'Henry\'s Law Constant',
            'Atmospheric OH Rate Constant'
        ]

        experimental_props = {}

        for section_name in sections_to_fetch:
            try:
                encoded_section = section_name.replace(' ', '%20').replace('\'', '%27')
                url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/{cid}/JSON/?heading={encoded_section}"
                
                response = requests.get(url, timeout=10)
                if response.ok:
                    data = response.json()
                    if data.get('Record', {}).get('Section'):
                        target_section = find_section(data['Record']['Section'], section_name)
                        
                        if target_section and 'Information' in target_section:
                            properties = []
                            for info in target_section['Information']:
                                prop_data = {
                                    'name': info.get('Name', section_name),
                                    'value': extract_property_value(info.get('Value')),
                                    'description': info.get('Description'),
                                    'reference': info.get('ReferenceNumber')
                                }
                                if prop_data['value']:  # Only add if there's a value
                                    properties.append(prop_data)
                            
                            if properties:
                                experimental_props[section_name] = properties
                                
            except Exception as e:
                print(f"Failed to fetch {section_name}: {e}")
                continue

        return experimental_props if experimental_props else None

    except Exception as e:
        print(f"Error fetching experimental properties for CID {cid}: {e}")
        return None

@app.route("/api/substance/<name>")
def substance(name):
    try:
        # Get compounds from PubChem
        compounds = pcp.get_compounds(name, 'name')
        if not compounds or not compounds[0]:
            return jsonify({"error": "Compound not found"}), 404
        
        compound = compounds[0]
        
        # Basic identifiers
        cid = compound.cid
        smiles = getattr(compound, "canonical_smiles", None)
        iupac_name = getattr(compound, "iupac_name", None)
        molecular_formula = getattr(compound, "molecular_formula", None)
        molecular_weight = getattr(compound, "molecular_weight", None)
        
        # Get synonyms
        synonyms = getattr(compound, "synonyms", [])
        
        # Try to get additional data from PubChem REST API
        additional_data = {}
        try:
            # Get InChI Key and other properties
            props_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/property/InChI,InChIKey,CanonicalSMILES,IsomericSMILES,MolecularFormula,MolecularWeight,MonoisotopicMass,ExactMass,HeavyAtomCount,Charge,Complexity/JSON"
            props_response = requests.get(props_url, timeout=10)
            if props_response.ok:
                props_data = props_response.json()
                if 'PropertyTable' in props_data and 'Properties' in props_data['PropertyTable']:
                    properties = props_data['PropertyTable']['Properties'][0]
                    additional_data['inchi'] = properties.get('InChI')
                    additional_data['inchi_key'] = properties.get('InChIKey')
                    additional_data['isomeric_smiles'] = properties.get('IsomericSMILES')
                    additional_data['monoisotopic_mass'] = properties.get('MonoisotopicMass')
                    additional_data['exact_mass'] = properties.get('ExactMass')
                    additional_data['heavy_atom_count'] = properties.get('HeavyAtomCount')
                    additional_data['charge'] = properties.get('Charge')
                    additional_data['complexity'] = properties.get('Complexity')
                    
            # Get SID (Substance ID) if available
            sids_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/sids/JSON"
            sids_response = requests.get(sids_url, timeout=10)
            if sids_response.ok:
                sids_data = sids_response.json()
                if 'InformationList' in sids_data and 'Information' in sids_data['InformationList']:
                    sids = sids_data['InformationList']['Information'][0].get('SID', [])
                    if sids:
                        additional_data['sid'] = str(sids[0])  # Take the first SID

            # Fetch experimental properties
            experimental_props = fetch_experimental_properties(cid)
            if experimental_props:
                additional_data['experimental_properties'] = experimental_props
                        
        except Exception as e:
            print(f"Error fetching additional data: {e}")
        
        # Prepare response data
        response_data = {
            "name": name,
            "cid": str(cid) if cid else None,
            "smiles": smiles,
            "iupac_name": iupac_name,
            "molecular_formula": molecular_formula,
            "molecular_weight": molecular_weight,
            "synonyms": synonyms[:20] if synonyms else [],  # Limit to first 20 synonyms
        }
        
        # Add additional data
        response_data.update(additional_data)
        
        # Use IUPAC name or first synonym as resolved name if available
        resolved_name = iupac_name or (synonyms[0] if synonyms else name)
        response_data["name"] = resolved_name
        
        return jsonify(response_data)
        
    except Exception as e:
        print(f"Error in substance endpoint: {e}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/api/smiles-to-name/<smiles>")
def smiles_to_name(smiles):
    try:
        compounds = pcp.get_compounds(smiles, 'smiles')
        if compounds and compounds[0]:
            compound = compounds[0]
            name = getattr(compound, "iupac_name", None)
            if not name:
                synonyms = getattr(compound, "synonyms", [])
                name = synonyms[0] if synonyms else smiles
        else:
            name = smiles
    except Exception:
        name = smiles
    return jsonify({"name": name})


# Vercel-compatible entrypoint
def handler(request):
    with app.test_request_context(
        path=request.path,
        base_url=request.base_url,
        method=request.method,
        headers=request.headers,
        query_string=request.query_string,
        data=request.get_data()
    ):
        response = app.full_dispatch_request()
        return {
            "statusCode": response.status_code,
            "headers": dict(response.headers),
            "body": response.get_data(as_text=True)
        }

# if __name__ == '__main__':
#     app.run(debug=True, port=5000)


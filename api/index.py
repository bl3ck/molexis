from flask import Flask, jsonify, request
from werkzeug.exceptions import NotFound
import pubchempy as pcp
import requests
import ssl
import urllib.request

# Configure SSL context to handle certificate verification
ssl_context = ssl.create_default_context()
ssl_context.check_hostname = False
ssl_context.verify_mode = ssl.CERT_NONE

# Set the default SSL context for urllib
ssl._create_default_https_context = ssl._create_unverified_context

app = Flask(__name__)

# Handle favicon requests to prevent 404 errors
@app.route('/favicon.ico')
@app.route('/api/favicon.ico')
@app.route('/api/substance/favicon.ico')
def favicon():
    """Return a 204 No Content response for favicon requests"""
    return '', 204

def detect_input_type(input_string):
    """Detect if input is SMILES, CID, or compound name"""
    # Check if it's a CID (all digits)
    if input_string.isdigit():
        return 'cid'
    
    # More sophisticated SMILES detection
    # SMILES strings typically contain specific patterns and characters
    smiles_indicators = [
        '=', '#',  # Double and triple bonds
        '(', ')', '[', ']',  # Branching and atom specifications
        '@',  # Stereochemistry
        '+', '-',  # Charges (when not at start/end)
        '\\', '/'  # Stereochemistry bonds
    ]
    
    # Count SMILES-specific characters
    smiles_char_count = sum(1 for char in input_string if char in smiles_indicators)
    
    # If it has multiple SMILES indicators, likely a SMILES string
    if smiles_char_count >= 2:
        return 'smiles'
    
    # Additional SMILES patterns
    # Check for organic chemistry patterns like C=C, C#C, etc.
    if any(pattern in input_string for pattern in ['=C', 'C=', '#C', 'C#', '=O', 'O=', '=N', 'N=']):
        return 'smiles'
    
    # Check for ring indicators (numbers in SMILES)
    has_ring_numbers = any(char.isdigit() for char in input_string[1:-1])  # Exclude first/last chars
    has_organic_atoms = any(char in 'CNOPSFClBrI' for char in input_string)
    
    if has_ring_numbers and has_organic_atoms and len(input_string) <= 100:
        return 'smiles'
    
    # Default to name search for simple words
    return 'name'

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

@app.route("/api/substance/<query>")
def substance(query):
    try:
        # Detect input type
        input_type = detect_input_type(query)
        
        # Get compounds from PubChem based on input type
        if input_type == 'cid':
            compounds = pcp.get_compounds(query, 'cid')
        elif input_type == 'smiles':
            compounds = pcp.get_compounds(query, 'smiles')
        else:  # name
            compounds = pcp.get_compounds(query, 'name')
            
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

            # Get experimental properties
            experimental_props = fetch_experimental_properties(cid)
            if experimental_props:
                additional_data['experimental_properties'] = experimental_props
                
        except Exception as e:
            print(f"Error fetching additional data for CID {cid}: {e}")

        # Create response
        response_data = {
            "name": query if input_type != 'name' else (iupac_name or query),
            "cid": str(cid),
            "smiles": smiles,
            "iupac_name": iupac_name,
            "molecular_formula": molecular_formula,
            "molecular_weight": molecular_weight,
            "synonyms": synonyms[:20] if synonyms else [],  # Limit synonyms
            **additional_data
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        print(f"Server error while fetching substance data for '{query}': {e}")
        print(f"Exception type: {type(e).__name__}")
        import traceback
        traceback.print_exc()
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
def vercel_handler(environ, start_response):
    path = environ['PATH_INFO']
    
    # Route to the appropriate Flask view
    if path.startswith('/api'):
        return app(environ, start_response)
    
    # Handle other cases
    start_response('404 Not Found', [])
    return [b'Not Found']

if __name__ == '__main__':
    app.run(debug=True, port=5328)

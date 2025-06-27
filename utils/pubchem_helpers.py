import requests

def extract_property_value(value):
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
    for section in sections:
        if section.get('TOCHeading') == target_heading:
            return section
        if 'Section' in section:
            found = find_section(section['Section'], target_heading)
            if found:
                return found
    return None

def fetch_experimental_properties(cid):
    try:
        sections = [
            'Physical Description', 'Melting Point', 'Boiling Point', 
            'Density', 'Solubility', 'Refractive Index', 'Vapor Pressure',
            'Flash Point', 'LogP', 'Henry\'s Law Constant', 'Atmospheric OH Rate Constant'
        ]
        results = {}
        for section in sections:
            try:
                heading = section.replace(' ', '%20').replace('\'', '%27')
                url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/{cid}/JSON/?heading={heading}"
                r = requests.get(url, timeout=10)
                if r.ok:
                    data = r.json()
                    target = find_section(data.get('Record', {}).get('Section', []), section)
                    if target and 'Information' in target:
                        props = []
                        for info in target['Information']:
                            val = extract_property_value(info.get('Value'))
                            if val:
                                props.append({
                                    "name": info.get('Name', section),
                                    "value": val,
                                    "description": info.get('Description'),
                                    "reference": info.get('ReferenceNumber')
                                })
                        if props:
                            results[section] = props
            except Exception as e:
                print(f"Fetch error in section {section}: {e}")
        return results
    except Exception as e:
        print(f"Property fetch error: {e}")
        return None

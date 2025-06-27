from flask import Flask, jsonify, request
import pubchempy as pcp
import requests
from utils.pubchem_helpers import fetch_experimental_properties

app = Flask(__name__)

@app.route("/api/substance/<name>")
def substance(name):
    try:
        compounds = pcp.get_compounds(name, 'name')
        if not compounds or not compounds[0]:
            return jsonify({"error": "Compound not found"}), 404

        compound = compounds[0]
        cid = compound.cid
        smiles = getattr(compound, "canonical_smiles", None)
        iupac_name = getattr(compound, "iupac_name", None)
        molecular_formula = getattr(compound, "molecular_formula", None)
        molecular_weight = getattr(compound, "molecular_weight", None)
        synonyms = getattr(compound, "synonyms", [])

        additional_data = {}
        try:
            props_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/property/InChI,InChIKey,CanonicalSMILES,IsomericSMILES,MolecularFormula,MolecularWeight,MonoisotopicMass,ExactMass,HeavyAtomCount,Charge,Complexity/JSON"
            props_response = requests.get(props_url, timeout=10)
            if props_response.ok:
                properties = props_response.json().get("PropertyTable", {}).get("Properties", [{}])[0]
                additional_data = {
                    "inchi": properties.get("InChI"),
                    "inchi_key": properties.get("InChIKey"),
                    "isomeric_smiles": properties.get("IsomericSMILES"),
                    "monoisotopic_mass": properties.get("MonoisotopicMass"),
                    "exact_mass": properties.get("ExactMass"),
                    "heavy_atom_count": properties.get("HeavyAtomCount"),
                    "charge": properties.get("Charge"),
                    "complexity": properties.get("Complexity")
                }

            sids_url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/sids/JSON"
            sids_response = requests.get(sids_url, timeout=10)
            if sids_response.ok:
                sids_data = sids_response.json().get("InformationList", {}).get("Information", [{}])[0]
                sid = sids_data.get("SID", [])
                if sid:
                    additional_data["sid"] = str(sid[0])

            experimental_props = fetch_experimental_properties(cid)
            if experimental_props:
                additional_data["experimental_properties"] = experimental_props

        except Exception as e:
            print(f"Error fetching additional data: {e}")

        response_data = {
            "name": iupac_name or synonyms[0] if synonyms else name,
            "cid": str(cid),
            "smiles": smiles,
            "iupac_name": iupac_name,
            "molecular_formula": molecular_formula,
            "molecular_weight": molecular_weight,
            "synonyms": synonyms[:20]
        }

        response_data.update(additional_data)
        return jsonify(response_data)

    except Exception as e:
        print(f"Error in substance endpoint: {e}")
        return jsonify({"error": "Internal server error"}), 500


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

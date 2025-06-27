from flask import Flask, jsonify
from pubchempy import get_compounds

app = Flask(__name__)

@app.route("/api/substance/<name>")
def substance(name):
    try:
        compounds = get_compounds(name, 'name')
        if compounds and compounds[0]:
            compound = compounds[0]
            smiles = getattr(compound, "canonical_smiles", None)
            iupac_name = getattr(compound, "iupac_name", None)
            synonyms = getattr(compound, "synonyms", [])
            resolved_name = iupac_name or (synonyms[0] if synonyms else name)
        else:
            smiles = None
            iupac_name = None
            resolved_name = name
    except Exception:
        smiles = None
        iupac_name = None
        resolved_name = name
    return jsonify({"name": resolved_name, "smiles": smiles, "iupac_name": iupac_name})

@app.route("/api/smiles-to-name/<smiles>")
def smiles_to_name(smiles):
    try:
        compounds = get_compounds(smiles, 'smiles')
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
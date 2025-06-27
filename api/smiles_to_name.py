from flask import Flask, jsonify
import pubchempy as pcp

app = Flask(__name__)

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

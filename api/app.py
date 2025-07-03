# Molexis Flask API
# A comprehensive chemical analysis API using RDKit

import os
import logging
from datetime import datetime, timezone
from typing import Dict, Any, Optional

from flask import Flask, request, jsonify
from flask_cors import CORS
from rdkit import Chem
from rdkit.Chem import Descriptors, rdMolDescriptors, Crippen, AllChem
from rdkit.Chem.SaltRemover import SaltRemover

from utils.resolver import MoleculeResolver
import config

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Comprehensive CORS configuration for Cloud Run deployment
CORS(app, 
     origins="*",  # Allow all origins for Cloud Run
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
     allow_headers=['Content-Type', 'Authorization', 'Accept', 'Origin', 'X-Requested-With', 'X-Forwarded-For', 'X-Forwarded-Proto'],
     supports_credentials=False)  # Disable credentials for public API

# Initialize the molecule resolver
resolver = MoleculeResolver()

# Response helpers
def api_response(data: Dict[str, Any], status: int = 200) -> tuple:
    """Standard API response format."""
    response = {
        **data,
        "service": config.SERVICE_NAME,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "version": config.VERSION
    }
    return jsonify(response), status

def error_response(message: str, status: int = 400) -> tuple:
    """Standard error response format."""
    return api_response({"error": message, "status": "error"}, status)

# Simplified error handlers
@app.errorhandler(500)
def handle_internal_error(error):
    """Handle internal server errors."""
    logger.error(f"Internal server error: {error}")
    return jsonify({"error": "Internal server error", "status": "error"}), 500

# Enhanced CORS preflight handler for Cloud Run
@app.before_request
def handle_preflight():
    # Log all requests for debugging
    logger.info(f"Request: {request.method} {request.path} from {request.headers.get('Origin', 'unknown')}")
    
    if request.method == "OPTIONS":
        logger.info(f"CORS preflight request from {request.headers.get('Origin', 'unknown')}")
        response = jsonify({"message": "CORS preflight OK"})
        response.headers.add("Access-Control-Allow-Origin", "*")
        response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization,Accept,Origin,X-Requested-With,X-Forwarded-For,X-Forwarded-Proto")
        response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
        response.headers.add("Access-Control-Max-Age", "86400")  # Cache preflight for 24 hours
        return response

# Ensure CORS headers on all responses
@app.after_request
def after_request(response):
    response.headers.add("Access-Control-Allow-Origin", "*")
    response.headers.add("Access-Control-Allow-Headers", "Content-Type,Authorization,Accept,Origin,X-Requested-With,X-Forwarded-For,X-Forwarded-Proto")
    response.headers.add("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
    return response


@app.route("/")
@app.route("/health")
def health():
    """Health check endpoint."""
    return api_response({
        "status": "healthy",
        "endpoints": ["/health", "/analyze", "/resolve", "/3d"],
        "cors_origins": "*",  # Show that CORS is configured for all origins
        "deployment": "cloud-run"
    })


@app.route("/analyze", methods=["POST", "OPTIONS"])
def analyze():
    """Analyze molecule from SMILES or name."""
    if request.method == "OPTIONS":
        return api_response({"message": "OPTIONS allowed"})
        
    try:
        data = request.get_json()
        if not data or "query" not in data:
            return error_response("Missing required field: query")

        query = data["query"].strip()
        if not query:
            return error_response("Query cannot be empty")

        # Resolve if needed, then analyze
        if resolver._is_valid_smiles(query):
            smiles = query
            name = data.get("name", "")
        else:
            resolution = resolver.get_full_molecule_info(query)
            smiles = resolution.get("smiles")
            name = query
            
            if not smiles:
                return error_response("Could not resolve molecule")

        # Perform analysis
        analysis = perform_comprehensive_analysis(smiles, name)
        if not analysis:
            return error_response("Failed to analyze molecule")

        return api_response({
            "input": {"query": query, "smiles": smiles},
            "analysis": analysis
        })

    except Exception as e:
        logger.error(f"Analysis error: {e}")
        return error_response("Internal server error", 500)


@app.route("/resolve", methods=["POST", "OPTIONS"])
def resolve():
    """Resolve molecule name to structured data."""
    if request.method == "OPTIONS":
        return api_response({"message": "OPTIONS allowed"})
        
    try:
        data = request.get_json()
        if not data or "query" not in data:
            return error_response("Missing required field: query")

        query = data["query"].strip()
        if not query:
            return error_response("Query cannot be empty")

        result = resolver.get_full_molecule_info(query)
        return api_response(result)

    except Exception as e:
        logger.error(f"Resolution error: {e}")
        return error_response("Internal server error", 500)


@app.route("/3d", methods=["POST", "OPTIONS"])
def get_3d_structure():
    """Generate 3D structure for molecule."""
    if request.method == "OPTIONS":
        return api_response({"message": "OPTIONS allowed"})
        
    try:
        data = request.get_json()
        # Accept both 'query' and 'smiles' for frontend compatibility
        query = data.get("query") or data.get("smiles")
        
        if not query:
            return error_response("Missing required field: query or smiles")

        query = query.strip()
        if not query:
            return error_response("Query cannot be empty")
            
        format_type = data.get("format", "sdf")
        num_conformers = data.get("conformers", 1)

        # Resolve to SMILES if needed
        smiles = query if resolver._is_valid_smiles(query) else resolver.get_full_molecule_info(query).get("smiles")
        
        if not smiles:
            return error_response("Could not resolve molecule")

        # Generate structure
        if num_conformers > 1:
            structures = resolver.get_multiple_conformers(smiles, num_conformers)
            result = {"conformers": structures, "format": "sdf"}
        else:
            structure = resolver.get_3d_structure(smiles, format_type)
            result = {"structure": structure, "format": format_type}

        return api_response({
            "input": {"query": query, "smiles": smiles},
            **result
        })

    except Exception as e:
        logger.error(f"3D structure error: {e}")
        return error_response("Internal server error", 500)


# Alias endpoints for frontend compatibility
@app.route("/3d_structure", methods=["POST", "OPTIONS"])
@app.route("/get-3d-structure", methods=["POST", "OPTIONS"])
def get_3d_structure_alias():
    """Alias for 3D structure endpoint."""
    return get_3d_structure()


def perform_comprehensive_analysis(
    smiles: str, compound_name: Optional[str] = None
) -> Optional[Dict[str, Any]]:
    """
    Perform comprehensive molecular analysis using RDKit.
    """
    try:
        # Parse molecule
        mol = Chem.MolFromSmiles(smiles)
        if mol is None:
            logger.warning(f"Failed to parse SMILES: {smiles}")
            return None

        # Clean and standardize molecule
        mol = clean_molecule(mol)
        if mol is None:
            logger.warning(f"Failed to clean molecule: {smiles}")
            return None

        # Generate 3D conformer for additional properties
        try:
            mol_3d = Chem.AddHs(mol)
            AllChem.EmbedMolecule(mol_3d, randomSeed=42)
            AllChem.MMFFOptimizeMolecule(mol_3d)
            conformer_generated = True
        except Exception:
            mol_3d = mol
            conformer_generated = False

        # Comprehensive analysis
        analysis = {
            "molecular_properties": get_molecular_properties(mol),
            "physicochemical_properties": get_physicochemical_properties(mol),
            "drug_likeness": assess_drug_likeness(mol),
            "safety_assessment": assess_safety(mol),
            "structural_features": get_structural_features(mol),
            "three_dimensional": get_3d_properties(mol_3d, conformer_generated),
        }

        return analysis

    except Exception as e:
        logger.error(f"Error in comprehensive analysis: {str(e)}")
        return None


def clean_molecule(mol: Chem.Mol) -> Optional[Chem.Mol]:
    """Clean and standardize molecule."""
    try:
        # Remove salts
        remover = SaltRemover()
        mol = remover.StripMol(mol)

        # Sanitize
        Chem.SanitizeMol(mol)

        return mol
    except Exception:
        return None


def get_molecular_properties(mol: Chem.Mol) -> Dict[str, Any]:
    """Get basic molecular properties."""
    return {
        "molecular_formula": rdMolDescriptors.CalcMolFormula(mol),
        "molecular_weight": round(Descriptors.MolWt(mol), 2),
        "canonical_smiles": Chem.MolToSmiles(mol),
        "inchi": Chem.MolToInchi(mol),
        "inchi_key": Chem.MolToInchiKey(mol),
    }


def get_physicochemical_properties(mol: Chem.Mol) -> Dict[str, Any]:
    """Get physicochemical properties."""
    return {
        "logp": round(Crippen.MolLogP(mol), 2),
        "tpsa": round(rdMolDescriptors.CalcTPSA(mol), 2),
        "hbd_count": rdMolDescriptors.CalcNumHBD(mol),
        "hba_count": rdMolDescriptors.CalcNumHBA(mol),
        "rotatable_bonds": rdMolDescriptors.CalcNumRotatableBonds(mol),
        "heavy_atom_count": mol.GetNumHeavyAtoms(),
        "heteroatom_count": rdMolDescriptors.CalcNumHeteroatoms(mol),
        "formal_charge": Chem.rdmolops.GetFormalCharge(mol),
        "molar_refractivity": round(Crippen.MolMR(mol), 2),
    }


def assess_drug_likeness(mol: Chem.Mol) -> Dict[str, Any]:
    """Assess drug-likeness using Lipinski's Rule of Five."""
    try:
        mw = Descriptors.MolWt(mol)
        logp = Crippen.MolLogP(mol)
        hbd = rdMolDescriptors.CalcNumHBD(mol)
        hba = rdMolDescriptors.CalcNumHBA(mol)
        
        violations = sum([
            mw > 500,
            logp > 5,
            hbd > 5,
            hba > 10
        ])
        
        return {
            "lipinski_violations": violations,
            "lipinski_compliant": violations <= 1,
            "drug_like_score": 1.0 if violations <= 1 else 0.0,
        }
    except Exception:
        return {"lipinski_violations": 0, "lipinski_compliant": True, "drug_like_score": 1.0}


def assess_safety(mol: Chem.Mol) -> Dict[str, Any]:
    """Basic safety assessment."""
    # Placeholder for PAINS and toxicity alerts
    return {"pains_alerts": [], "toxicity_alerts": [], "overall_safety_score": 1.0}


def get_structural_features(mol: Chem.Mol) -> Dict[str, Any]:
    """Get structural features."""
    ring_info = mol.GetRingInfo()
    rings = ring_info.AtomRings()
    aromatic_rings = sum(1 for ring in rings if all(mol.GetAtomWithIdx(i).GetIsAromatic() for i in ring))
    
    return {
        "ring_count": len(rings),
        "aromatic_rings": aromatic_rings,
        "aliphatic_rings": len(rings) - aromatic_rings,
    }


def get_3d_properties(mol: Chem.Mol, conformer_generated: bool) -> Dict[str, Any]:
    """Get 3D molecular properties."""
    if not conformer_generated:
        return {"conformer_generated": False}

    try:
        return {
            "conformer_generated": True,
            "asphericity": round(rdMolDescriptors.CalcAsphericity(mol), 4),
            "spherocity_index": round(rdMolDescriptors.CalcSpherocityIndex(mol), 4),
        }
    except Exception:
        return {"conformer_generated": True}


if __name__ == "__main__":
    app.run(host=config.HOST, port=config.PORT, debug=config.DEBUG)

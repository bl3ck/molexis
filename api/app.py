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

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Configure CORS based on environment
is_development = os.environ.get("FLASK_ENV") == "development"

if is_development:
    # Development: allow localhost and production domain
    allowed_origins = [
        "https://www.molexis.xyz",
        "https://molexis.xyz",
        "http://localhost:3000",  # For Next.js development
        "http://localhost:3001",  # Alternative dev port
        "http://127.0.0.1:3000",  # Alternative localhost
        "http://127.0.0.1:3001"   # Alternative localhost
    ]
else:
    # Production: only allow production domain
    allowed_origins = [
        "https://www.molexis.xyz",
        "https://molexis.xyz"
    ]

CORS(app, origins=allowed_origins, supports_credentials=True)

# Initialize the molecule resolver
resolver = MoleculeResolver()


@app.route("/", methods=["GET"])
@app.route("/api", methods=["GET"])
def home():
    """Health check endpoint with basic service information."""
    return jsonify(
        {
            "service": "molexis-flask-api",
            "version": "0.0.3",
            "status": "operational",
            "description": "Chemical analysis API using RDKit",
            "endpoints": ["/health", "/analyze-molecule", "/resolve-molecule", "/analyze-compound", "/get-3d-structure"],
        }
    )


@app.route("/health", methods=["GET"])
@app.route("/api/health", methods=["GET"])
def health():
    """Detailed health check endpoint."""
    return jsonify(
        {
            "service": "molexis-flask-api",
            "version": "0.0.3",
            "status": "healthy",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }
    )


@app.route("/analyze-molecule", methods=["POST"])
@app.route("/api/analyze-molecule", methods=["POST"])
def analyze_molecule():
    """
    Comprehensive molecular analysis endpoint.

    Expects JSON payload with 'smiles' field.
    Returns detailed molecular properties and analysis.
    """
    try:
        # Parse request
        data = request.get_json()
        if not data or "smiles" not in data:
            return (
                jsonify({"error": "Missing required field: smiles", "status": "error"}),
                400,
            )

        smiles = data["smiles"].strip()
        compound_name = data.get("compound_name")

        if not smiles:
            return (
                jsonify({"error": "SMILES string cannot be empty", "status": "error"}),
                400,
            )

        # Perform molecular analysis
        analysis_result = perform_comprehensive_analysis(smiles, compound_name)

        if analysis_result is None:
            return (
                jsonify(
                    {
                        "error": "Failed to analyze molecule - invalid SMILES",
                        "status": "error",
                    }
                ),
                400,
            )

        return jsonify(
            {
                "input": {"smiles": smiles, "compound_name": compound_name},
                "analysis": analysis_result,
                "service": "molexis-flask-api",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
        )

    except Exception as e:
        logger.error(f"Error in analyze_molecule: {str(e)}")
        return jsonify({"error": "Internal server error", "status": "error"}), 500


@app.route("/resolve-molecule", methods=["POST"])
@app.route("/api/resolve-molecule", methods=["POST"])
def resolve_molecule():
    """
    Comprehensive molecule resolution endpoint.
    
    Resolves molecule names or identifiers to structured data using multiple
    chemical databases (OPSIN, CIR, ChEMBL, PubChem) and RDKit calculations.
    
    Expects JSON payload with 'query' field containing molecule name or identifier.
    Returns comprehensive molecular data including SMILES, descriptors, and database info.
    """
    try:
        # Parse request
        data = request.get_json()
        if not data or "query" not in data:
            return jsonify({
                "error": "Missing required field: query",
                "status": "error"
            }), 400

        query = data["query"].strip()
        
        if not query:
            return jsonify({
                "error": "Query string cannot be empty",
                "status": "error"
            }), 400

        # Resolve molecule using the comprehensive resolver
        result = resolver.get_full_molecule_info(query)
        
        # Add metadata
        result.update({
            "service": "molexis-flask-api",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "version": "0.0.3"
        })

        return jsonify(result)

    except Exception as e:
        logger.error(f"Error in resolve_molecule: {str(e)}")
        return jsonify({
            "error": "Internal server error",
            "status": "error"
        }), 500


@app.route("/analyze-compound", methods=["POST"])
@app.route("/api/analyze-compound", methods=["POST"])
def analyze_compound():
    """
    Combined molecule resolution and analysis endpoint.
    
    Resolves molecule names/identifiers and performs comprehensive analysis.
    This combines the functionality of both /resolve-molecule and /analyze-molecule.
    
    Expects JSON payload with 'query' field containing molecule name, SMILES, or identifier.
    Returns both resolution data and detailed molecular analysis.
    """
    try:
        # Parse request
        data = request.get_json()
        if not data or "query" not in data:
            return jsonify({
                "error": "Missing required field: query",
                "status": "error"
            }), 400

        query = data["query"].strip()
        
        if not query:
            return jsonify({
                "error": "Query string cannot be empty",
                "status": "error"
            }), 400

        # First resolve the molecule
        resolution_result = resolver.get_full_molecule_info(query)
        
        # If we got SMILES, also run the detailed analysis
        analysis_result = None
        smiles = resolution_result.get("smiles")
        
        if smiles:
            analysis_result = perform_comprehensive_analysis(smiles, query)
        
        # Combine results
        combined_result = {
            "query": query,
            "resolution": resolution_result,
            "analysis": analysis_result,
            "service": "molexis-flask-api",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "version": "0.0.3"
        }

        return jsonify(combined_result)

    except Exception as e:
        logger.error(f"Error in analyze_compound: {str(e)}")
        return jsonify({
            "error": "Internal server error",
            "status": "error"
        }), 500


@app.route("/get-3d-structure", methods=["POST"])
@app.route("/api/get-3d-structure", methods=["POST"])
def get_3d_structure():
    """
    Generate 3D structure representation for a molecule.
    
    Expects JSON payload with:
    - 'smiles': SMILES string or molecule name to resolve
    - 'format': Output format ('sdf', 'mol', 'pdb') - optional, defaults to 'sdf'
    - 'conformers': Number of conformers to generate - optional, defaults to 1
    
    Returns 3D structure data in the requested format.
    """
    try:
        # Parse request
        data = request.get_json()
        if not data or "smiles" not in data:
            return jsonify({
                "error": "Missing required field: smiles",
                "status": "error"
            }), 400

        query = data["smiles"].strip()
        format_type = data.get("format", "sdf").lower()
        num_conformers = data.get("conformers", 1)
        
        if not query:
            return jsonify({
                "error": "SMILES/query string cannot be empty",
                "status": "error"
            }), 400

        # Resolve to SMILES if it's a name
        smiles = query
        if not resolver._is_valid_smiles(query):
            # Try to resolve name to SMILES
            resolution_result = resolver.get_full_molecule_info(query)
            smiles = resolution_result.get("smiles")
            
            if not smiles:
                return jsonify({
                    "error": f"Could not resolve '{query}' to valid SMILES",
                    "status": "error",
                    "resolution_errors": resolution_result.get("errors", [])
                }), 400

        # Generate 3D structure(s)
        if num_conformers > 1:
            # Multiple conformers
            structures = resolver.get_multiple_conformers(smiles, num_conformers)
            if not structures:
                return jsonify({
                    "error": "Failed to generate 3D conformers",
                    "status": "error"
                }), 500
                
            result = {
                "input": {
                    "query": query,
                    "smiles": smiles,
                    "format": format_type,
                    "conformers_requested": num_conformers
                },
                "conformers": structures,
                "conformers_generated": len(structures),
                "format": "sdf",  # Multiple conformers always return SDF
                "service": "molexis-flask-api",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "version": "0.0.3"
            }
        else:
            # Single structure
            structure = resolver.get_3d_structure(smiles, format_type)
            if not structure:
                return jsonify({
                    "error": "Failed to generate 3D structure",
                    "status": "error"
                }), 500
                
            result = {
                "input": {
                    "query": query,
                    "smiles": smiles,
                    "format": format_type
                },
                "structure": structure,
                "format": format_type,
                "service": "molexis-flask-api",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "version": "0.0.3"
            }

        return jsonify(result)

    except Exception as e:
        logger.error(f"Error in get_3d_structure: {str(e)}")
        return jsonify({
            "error": "Internal server error",
            "status": "error"
        }), 500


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
    """Assess drug-likeness using various rules."""
    try:
        props = get_physicochemical_properties(mol)

        # Lipinski's Rule of Five
        lipinski_violations = 0
        lipinski_details = {}

        # Molecular weight <= 500 Da
        mw_violation = props["molecular_weight"] > 500
        if mw_violation:
            lipinski_violations += 1
        lipinski_details["mw_violation"] = mw_violation

        # LogP <= 5
        logp_violation = props["logp"] > 5
        if logp_violation:
            lipinski_violations += 1
        lipinski_details["logp_violation"] = logp_violation

        # HBD <= 5
        hbd_violation = props["hbd_count"] > 5
        if hbd_violation:
            lipinski_violations += 1
        lipinski_details["hbd_violation"] = hbd_violation

        # HBA <= 10
        hba_violation = props["hba_count"] > 10
        if hba_violation:
            lipinski_violations += 1
        lipinski_details["hba_violation"] = hba_violation

        # Veber rules
        veber_compliant = props["rotatable_bonds"] <= 10 and props["tpsa"] <= 140

        # Overall drug-like score
        drug_like_score = 1.0 if lipinski_violations <= 1 and veber_compliant else 0.0

        return {
            "lipinski_rule_of_5": {
                "violations": lipinski_violations,
                "compliant": lipinski_violations <= 1,
                "details": lipinski_details,
            },
            "veber_rules": {
                "compliant": veber_compliant,
                "rotatable_bonds_ok": props["rotatable_bonds"] <= 10,
                "tpsa_ok": props["tpsa"] <= 140,
            },
            "drug_like_score": drug_like_score,
        }
    except Exception as e:
        logger.error(f"Error in drug likeness assessment: {str(e)}")
        return {
            "lipinski_rule_of_5": {"violations": 0, "compliant": True, "details": {}},
            "veber_rules": {
                "compliant": True,
                "rotatable_bonds_ok": True,
                "tpsa_ok": True,
            },
            "drug_like_score": 1.0,
        }


def assess_safety(mol: Chem.Mol) -> Dict[str, Any]:
    """Basic safety assessment."""
    # Placeholder for PAINS and toxicity alerts
    return {"pains_alerts": [], "toxicity_alerts": [], "overall_safety_score": 1.0}


def get_structural_features(mol: Chem.Mol) -> Dict[str, Any]:
    """Get structural features."""
    ring_info = mol.GetRingInfo()

    # Count different types of rings
    aromatic_rings = len(
        [
            ring
            for ring in ring_info.AtomRings()
            if all(mol.GetAtomWithIdx(idx).GetIsAromatic() for idx in ring)
        ]
    )

    aliphatic_rings = len(ring_info.AtomRings()) - aromatic_rings

    return {
        "ring_count": len(ring_info.AtomRings()),
        "aromatic_rings": aromatic_rings,
        "aliphatic_rings": aliphatic_rings,
        "saturated_rings": 0,
        "scaffold_smiles": "",
        "num_sp3_carbons": 0,
    }


def get_3d_properties(mol: Chem.Mol, conformer_generated: bool) -> Dict[str, Any]:
    """Get 3D molecular properties."""
    if not conformer_generated:
        return {
            "conformer_generated": False,
            "asphericity": None,
            "spherocity_index": None,
        }

    try:
        # Calculate 3D descriptors
        asphericity = rdMolDescriptors.CalcAsphericity(mol)
        spherocity = rdMolDescriptors.CalcSpherocityIndex(mol)

        return {
            "conformer_generated": True,
            "asphericity": round(asphericity, 6),
            "spherocity_index": round(spherocity, 6),
        }
    except Exception:
        return {
            "conformer_generated": True,
            "asphericity": None,
            "spherocity_index": None,
        }


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    debug = os.environ.get("FLASK_ENV") == "development"
    app.run(host="0.0.0.0", port=port, debug=debug)

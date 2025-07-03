"""
MoleculeResoimport logging
import requests
from typing import Dict, Any, Optional, List
from urllib.parse import quote

from rdkit import Chem
from rdkit.Chem import Descriptors, rdMolDescriptors, Crippen, AllChem
from rdkit.Chem.SaltRemover import SaltRemover

logger = logging.getLogger(__name__)ensive molecule name/SMILES resolution service

This module provides a unified interface for resolving molecule names into
structured molecular data by combining multiple chemical databases and APIs:

1. OPSIN API for name-to-SMILES conversion
2. CIR (Chemical Identifier Resolver) as fallback
3. ChEMBL API for compound metadata and target information
4. RDKit for comprehensive molecular descriptor calculations
5. PubChem as final fallback (when available)

The resolver attempts to gather as much information as possible about a molecule
from these sources and returns a comprehensive data structure.
"""

import logging
import requests
from typing import Dict, Any, Optional, List
from urllib.parse import quote

from rdkit import Chem
from rdkit.Chem import Descriptors, rdMolDescriptors, Crippen, AllChem
from rdkit.Chem.SaltRemover import SaltRemover

logger = logging.getLogger(__name__)

# Configure requests session with reasonable defaults
import urllib3
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)


class MoleculeResolver:
    """
    A comprehensive molecule resolver that attempts to resolve molecule names
    or SMILES into structured molecular data using multiple chemical databases.
    """

    def __init__(self, timeout: int = 10):
        """
        Initialize the MoleculeResolver.
        
        Args:
            timeout: Request timeout in seconds
        """
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Molexis-API/1.0 (Chemical Analysis Service)'
        })

    def get_full_molecule_info(self, query: str) -> Dict[str, Any]:
        """
        Get comprehensive molecule information for a given query.
        
        Args:
            query: Molecule name, SMILES, or other chemical identifier
            
        Returns:
            Dictionary containing all resolved molecular data
        """
        logger.info(f"Resolving molecule: {query}")
        
        result = {
            "query": query.strip(),
            "source": None,
            "smiles": None,
            "inchi_key": None,
            "rdkit": {},
            "chembl": {},
            "targets": [],
            "pubchem": {},
            "errors": []
        }
        
        # Try to resolve to SMILES if not already a SMILES
        smiles = self._resolve_to_smiles(query, result)
        
        if smiles:
            result["smiles"] = smiles
            
            # Calculate RDKit descriptors - always do this for any valid SMILES
            rdkit_data = self._get_rdkit_descriptors(smiles)
            if rdkit_data:
                result["rdkit"] = rdkit_data
                result["inchi_key"] = rdkit_data.get("inchi_key")
            
            # Try to get ChEMBL data
            chembl_data = self._get_chembl_data(smiles, query)
            if chembl_data:
                result["chembl"] = chembl_data
                
                # Get targets if ChEMBL ID found
                if chembl_data.get("chembl_id"):
                    targets = self._get_chembl_targets(chembl_data["chembl_id"])
                    result["targets"] = targets
            
            # Try PubChem as fallback (if ChEMBL fails)
            if not result["chembl"]:
                pubchem_data = self._get_pubchem_data(smiles)
                if pubchem_data:
                    result["pubchem"] = pubchem_data
        
        # Set source based on what worked, prioritizing local computation
        if result["smiles"]:
            if result["rdkit"]:
                # Always prefer RDKit as primary source since it's local and reliable
                result["source"] = "rdkit"
                # Add supplementary data sources
                if result["chembl"]:
                    result["source"] += "+chembl"
                if result["pubchem"]:
                    result["source"] += "+pubchem"
            elif result["chembl"]:
                result["source"] = "chembl"
            elif result["pubchem"]:
                result["source"] = "pubchem"
            else:
                result["source"] = "resolved"
        
        return result

    def _resolve_to_smiles(self, query: str, result: Dict[str, Any]) -> Optional[str]:
        """
        Attempt to resolve a query to SMILES using multiple services.
        
        Returns:
            SMILES string if successful, None otherwise
        """
        query = query.strip()
        
        # Check if input is already a valid SMILES
        if self._is_valid_smiles(query):
            logger.info(f"Input appears to be valid SMILES: {query}")
            return query
        
        # Try OPSIN first
        smiles = self._try_opsin(query, result)
        if smiles:
            return smiles
            
        # Try CIR as fallback
        smiles = self._try_cir(query, result)
        if smiles:
            return smiles
            
        # Try ChEMBL direct search
        smiles = self._try_chembl_search(query, result)
        if smiles:
            return smiles
            
        logger.warning(f"Could not resolve '{query}' to SMILES")
        result["errors"].append(f"Could not resolve '{query}' to SMILES")
        return None

    def _is_valid_smiles(self, smiles: str) -> bool:
        """Check if a string is a valid SMILES."""
        try:
            mol = Chem.MolFromSmiles(smiles)
            return mol is not None
        except Exception:
            return False

    def _try_opsin(self, name: str, result: Dict[str, Any]) -> Optional[str]:
        """Try to resolve name using OPSIN API."""
        try:
            encoded_name = quote(name, safe='')
            url = f"https://opsin.ch.cam.ac.uk/opsin/{encoded_name}.json"
            
            logger.debug(f"Trying OPSIN: {url}")
            response = self.session.get(url, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                smiles = data.get("smiles")
                if smiles and self._is_valid_smiles(smiles):
                    logger.info(f"OPSIN resolved '{name}' to SMILES: {smiles}")
                    return smiles
                    
        except Exception as e:
            logger.debug(f"OPSIN failed for '{name}': {str(e)}")
            result["errors"].append(f"OPSIN error: {str(e)}")
            
        return None

    def _try_cir(self, name: str, result: Dict[str, Any]) -> Optional[str]:
        """Try to resolve name using CIR (Chemical Identifier Resolver)."""
        try:
            encoded_name = quote(name, safe='')
            url = f"https://cactus.nci.nih.gov/chemical/structure/{encoded_name}/smiles"
            
            logger.debug(f"Trying CIR: {url}")
            response = self.session.get(url, timeout=self.timeout)
            
            if response.status_code == 200:
                smiles = response.text.strip()
                if smiles and self._is_valid_smiles(smiles):
                    logger.info(f"CIR resolved '{name}' to SMILES: {smiles}")
                    return smiles
                    
        except Exception as e:
            logger.debug(f"CIR failed for '{name}': {str(e)}")
            result["errors"].append(f"CIR error: {str(e)}")
            
        return None

    def _try_chembl_search(self, name: str, result: Dict[str, Any]) -> Optional[str]:
        """Try to find compound in ChEMBL by name search."""
        try:
            url = "https://www.ebi.ac.uk/chembl/api/data/molecule/search"
            params = {
                "q": name,
                "format": "json",
                "limit": 5
            }
            
            logger.debug(f"Searching ChEMBL for: {name}")
            response = self.session.get(url, params=params, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                molecules = data.get("molecules", [])
                
                for molecule in molecules:
                    smiles = molecule.get("molecule_structures", {}).get("canonical_smiles")
                    if smiles and self._is_valid_smiles(smiles):
                        logger.info(f"ChEMBL search resolved '{name}' to SMILES: {smiles}")
                        return smiles
                        
        except Exception as e:
            logger.debug(f"ChEMBL search failed for '{name}': {str(e)}")
            result["errors"].append(f"ChEMBL search error: {str(e)}")
            
        return None

    def _get_rdkit_descriptors(self, smiles: str) -> Dict[str, Any]:
        """Calculate comprehensive RDKit molecular descriptors."""
        try:
            mol = Chem.MolFromSmiles(smiles)
            if mol is None:
                return {}
            
            # Clean molecule
            remover = SaltRemover()
            mol = remover.StripMol(mol)
            Chem.SanitizeMol(mol)
            
            # Generate 3D conformer for additional properties
            mol_3d = None
            conformer_generated = False
            sdf_string = None
            try:
                mol_3d = Chem.AddHs(mol)
                AllChem.EmbedMolecule(mol_3d, randomSeed=42)
                AllChem.MMFFOptimizeMolecule(mol_3d)
                conformer_generated = True
                
                # Generate SDF string with 3D coordinates
                sdf_string = Chem.MolToMolBlock(mol_3d)
                
            except Exception as e:
                logger.debug(f"3D conformer generation failed: {str(e)}")
                mol_3d = mol
                conformer_generated = False
                sdf_string = None
            
            descriptors = {
                # Basic properties
                "molecular_formula": rdMolDescriptors.CalcMolFormula(mol),
                "molecular_weight": round(Descriptors.MolWt(mol), 2),
                "canonical_smiles": Chem.MolToSmiles(mol),
                "inchi": Chem.MolToInchi(mol),
                "inchi_key": Chem.MolToInchiKey(mol),
                
                # 3D Structure data
                "sdf_3d": sdf_string,
                "conformer_generated": conformer_generated,
                
                # Physicochemical properties
                "logp": round(Crippen.MolLogP(mol), 2),
                "tpsa": round(rdMolDescriptors.CalcTPSA(mol), 2),
                "hbd_count": rdMolDescriptors.CalcNumHBD(mol),
                "hba_count": rdMolDescriptors.CalcNumHBA(mol),
                "rotatable_bonds": rdMolDescriptors.CalcNumRotatableBonds(mol),
                "heavy_atom_count": mol.GetNumHeavyAtoms(),
                "heteroatom_count": rdMolDescriptors.CalcNumHeteroatoms(mol),
                "formal_charge": Chem.rdmolops.GetFormalCharge(mol),
                "molar_refractivity": round(Crippen.MolMR(mol), 2),
                
                # Ring analysis
                "num_rings": rdMolDescriptors.CalcNumRings(mol),
                "num_aromatic_rings": rdMolDescriptors.CalcNumAromaticRings(mol),
                "num_aliphatic_rings": rdMolDescriptors.CalcNumAliphaticRings(mol),
                "num_saturated_rings": rdMolDescriptors.CalcNumSaturatedRings(mol),
                
                # Additional descriptors
                "num_sp3_carbons": rdMolDescriptors.CalcNumAliphaticCarbocycles(mol),
                
                # Drug-likeness indicators
                "lipinski_violations": self._count_lipinski_violations(mol),
            }
            
            # Add 3D descriptors if conformer generated
            if conformer_generated and mol_3d and mol_3d.GetNumConformers() > 0:
                try:
                    descriptors.update({
                        "asphericity": round(rdMolDescriptors.CalcAsphericity(mol_3d), 6),
                        "spherocity": round(rdMolDescriptors.CalcSpherocityIndex(mol_3d), 6),
                        "pmi1": round(rdMolDescriptors.CalcPMI1(mol_3d), 6),
                        "pmi2": round(rdMolDescriptors.CalcPMI2(mol_3d), 6),
                        "pmi3": round(rdMolDescriptors.CalcPMI3(mol_3d), 6),
                    })
                except Exception as e:
                    logger.debug(f"3D descriptor calculation failed: {str(e)}")
                    pass
            
            return descriptors
            
        except Exception as e:
            logger.error(f"RDKit descriptor calculation failed: {str(e)}")
            return {}

    def _count_lipinski_violations(self, mol: Chem.Mol) -> int:
        """Count Lipinski Rule of Five violations."""
        violations = 0
        
        mw = Descriptors.MolWt(mol)
        logp = Crippen.MolLogP(mol)
        hbd = rdMolDescriptors.CalcNumHBD(mol)
        hba = rdMolDescriptors.CalcNumHBA(mol)
        
        if mw > 500:
            violations += 1
        if logp > 5:
            violations += 1
        if hbd > 5:
            violations += 1
        if hba > 10:
            violations += 1
            
        return violations

    def _get_chembl_data(self, smiles: str, original_query: str) -> Dict[str, Any]:
        """Get compound data from ChEMBL API."""
        try:
            # First try exact SMILES match
            url = "https://www.ebi.ac.uk/chembl/api/data/molecule"
            params = {
                "molecule_structures__canonical_smiles__exact": smiles,
                "format": "json",
                "limit": 1
            }
            
            response = self.session.get(url, params=params, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                molecules = data.get("molecules", [])
                
                if molecules:
                    molecule = molecules[0]
                    return self._extract_chembl_info(molecule)
            
            # If exact match fails, try similarity search
            return self._chembl_similarity_search(smiles)
            
        except Exception as e:
            logger.debug(f"ChEMBL lookup failed: {str(e)}")
            return {}

    def _chembl_similarity_search(self, smiles: str) -> Dict[str, Any]:
        """Perform similarity search in ChEMBL."""
        try:
            url = "https://www.ebi.ac.uk/chembl/api/data/similarity"
            data = {
                "smiles": smiles,
                "threshold": 85,
                "format": "json"
            }
            
            response = self.session.post(url, json=data, timeout=self.timeout)
            
            if response.status_code == 200:
                results = response.json()
                molecules = results.get("molecules", [])
                
                if molecules:
                    # Return the most similar compound
                    best_match = max(molecules, key=lambda x: x.get("similarity", 0))
                    return self._extract_chembl_info(best_match["molecule"])
                    
        except Exception as e:
            logger.debug(f"ChEMBL similarity search failed: {str(e)}")
            
        return {}

    def _extract_chembl_info(self, molecule: Dict[str, Any]) -> Dict[str, Any]:
        """Extract relevant information from ChEMBL molecule data."""
        return {
            "chembl_id": molecule.get("molecule_chembl_id"),
            "pref_name": molecule.get("pref_name"),
            "molecule_type": molecule.get("molecule_type"),
            "max_phase": molecule.get("max_phase"),
            "therapeutic_flag": molecule.get("therapeutic_flag"),
            "oral": molecule.get("oral"),
            "parenteral": molecule.get("parenteral"),
            "topical": molecule.get("topical"),
            "black_box_warning": molecule.get("black_box_warning"),
            "natural_product": molecule.get("natural_product"),
            "first_approval": molecule.get("first_approval"),
            "indication_class": molecule.get("indication_class"),
            "withdrawn_flag": molecule.get("withdrawn_flag"),
            "withdrawn_year": molecule.get("withdrawn_year"),
            "withdrawn_country": molecule.get("withdrawn_country"),
            "withdrawn_reason": molecule.get("withdrawn_reason"),
        }

    def _get_chembl_targets(self, chembl_id: str) -> List[Dict[str, Any]]:
        """Get target information for a ChEMBL compound."""
        try:
            url = "https://www.ebi.ac.uk/chembl/api/data/activity"
            params = {
                "molecule_chembl_id": chembl_id,
                "format": "json",
                "limit": 100
            }
            
            response = self.session.get(url, params=params, timeout=self.timeout)
            
            if response.status_code == 200:
                data = response.json()
                activities = data.get("activities", [])
                
                # Group by target and extract unique targets
                targets = {}
                for activity in activities:
                    target_chembl_id = activity.get("target_chembl_id")
                    if target_chembl_id and target_chembl_id not in targets:
                        targets[target_chembl_id] = {
                            "target_chembl_id": target_chembl_id,
                            "target_pref_name": activity.get("target_pref_name"),
                            "target_type": activity.get("target_type"),
                            "organism": activity.get("target_organism"),
                            "activities": []
                        }
                    
                    if target_chembl_id:
                        targets[target_chembl_id]["activities"].append({
                            "standard_type": activity.get("standard_type"),
                            "standard_value": activity.get("standard_value"),
                            "standard_units": activity.get("standard_units"),
                            "standard_relation": activity.get("standard_relation"),
                            "pchembl_value": activity.get("pchembl_value"),
                            "activity_comment": activity.get("activity_comment"),
                        })
                
                return list(targets.values())
                
        except Exception as e:
            logger.debug(f"ChEMBL targets lookup failed: {str(e)}")
            
        return []

    def _get_pubchem_data(self, smiles: str) -> Dict[str, Any]:
        """Get compound data from PubChem (fallback option with graceful degradation)."""
        try:
            # PubChem REST API - compound lookup by SMILES
            # Use shorter timeout for PubChem to avoid hanging
            encoded_smiles = quote(smiles, safe='')
            url = f"https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/smiles/{encoded_smiles}/JSON"
            
            # Use a shorter timeout specifically for PubChem (5 seconds instead of default 10)
            response = self.session.get(url, timeout=5)
            
            if response.status_code == 200:
                data = response.json()
                compounds = data.get("PC_Compounds", [])
                
                if compounds:
                    compound = compounds[0]
                    pubchem_info = self._extract_pubchem_info(compound)
                    if pubchem_info:
                        logger.info("Successfully retrieved PubChem data")
                        return pubchem_info
            
            elif response.status_code == 503:
                logger.warning("PubChem service temporarily unavailable (503)")
            elif response.status_code == 404:
                logger.debug(f"Compound not found in PubChem for SMILES: {smiles}")
            else:
                logger.debug(f"PubChem returned status {response.status_code}")
                    
        except requests.exceptions.Timeout:
            logger.warning("PubChem request timed out - continuing without PubChem data")
        except requests.exceptions.ConnectionError:
            logger.warning("Cannot connect to PubChem - continuing without PubChem data")
        except Exception as e:
            logger.debug(f"PubChem lookup failed: {str(e)}")
            
        # Always return empty dict on failure to ensure graceful degradation
        return {}

    def _extract_pubchem_info(self, compound: Dict[str, Any]) -> Dict[str, Any]:
        """Extract relevant information from PubChem compound data."""
        try:
            cid = compound.get("id", {}).get("id", {}).get("cid")
            
            # Extract properties
            props = {}
            for prop in compound.get("props", []):
                urn = prop.get("urn", {})
                label = urn.get("label")
                if label and "value" in prop:
                    if "sval" in prop["value"]:
                        props[label] = prop["value"]["sval"]
                    elif "ival" in prop["value"]:
                        props[label] = prop["value"]["ival"]
                    elif "fval" in prop["value"]:
                        props[label] = prop["value"]["fval"]
            
            return {
                "pubchem_cid": cid,
                "iupac_name": props.get("IUPAC Name"),
                "molecular_formula": props.get("Molecular Formula"),
                "molecular_weight": props.get("Molecular Weight"),
                "inchi": props.get("InChI"),
                "inchi_key": props.get("InChI Key"),
                "canonical_smiles": props.get("Canonical SMILES"),
                "isomeric_smiles": props.get("Isomeric SMILES"),
                "xlogp": props.get("XLogP"),
                "complexity": props.get("Complexity"),
                "hydrogen_bond_donor_count": props.get("Hydrogen Bond Donor Count"),
                "hydrogen_bond_acceptor_count": props.get("Hydrogen Bond Acceptor Count"),
                "rotatable_bond_count": props.get("Rotatable Bond Count"),
                "topological_polar_surface_area": props.get("Topological Polar Surface Area"),
                "heavy_atom_count": props.get("Heavy Atom Count"),
                "formal_charge": props.get("Formal Charge"),
            }
            
        except Exception as e:
            logger.debug(f"PubChem data extraction failed: {str(e)}")
            return {}

    def get_3d_structure(self, smiles: str, format_type: str = "sdf") -> Optional[str]:
        """
        Generate 3D structure representation in various formats.
        
        Args:
            smiles: SMILES string
            format_type: Output format ('sdf', 'mol', 'pdb', 'mol2')
            
        Returns:
            String representation of 3D structure or None if failed
        """
        try:
            mol = Chem.MolFromSmiles(smiles)
            if mol is None:
                return None
            
            # Clean molecule
            remover = SaltRemover()
            mol = remover.StripMol(mol)
            Chem.SanitizeMol(mol)
            
            # Generate 3D conformer
            mol_3d = Chem.AddHs(mol)
            result = AllChem.EmbedMolecule(mol_3d, randomSeed=42)
            if result != 0:
                logger.warning(f"Failed to embed 3D coordinates for SMILES: {smiles}")
                return None
                
            # Optimize geometry
            AllChem.MMFFOptimizeMolecule(mol_3d)
            
            # Generate output based on format
            if format_type.lower() in ['sdf', 'mol']:
                return Chem.MolToMolBlock(mol_3d)
            elif format_type.lower() == 'pdb':
                return Chem.MolToPDBBlock(mol_3d)
            else:
                logger.warning(f"Unsupported format type: {format_type}")
                return Chem.MolToMolBlock(mol_3d)  # Default to SDF
                
        except Exception as e:
            logger.error(f"3D structure generation failed: {str(e)}")
            return None

    def get_multiple_conformers(self, smiles: str, num_conformers: int = 10) -> List[str]:
        """
        Generate multiple 3D conformers for a molecule.
        
        Args:
            smiles: SMILES string
            num_conformers: Number of conformers to generate
            
        Returns:
            List of SDF strings for each conformer
        """
        try:
            mol = Chem.MolFromSmiles(smiles)
            if mol is None:
                return []
            
            # Clean molecule
            remover = SaltRemover()
            mol = remover.StripMol(mol)
            Chem.SanitizeMol(mol)
            
            # Generate multiple conformers
            mol_3d = Chem.AddHs(mol)
            conformer_ids = AllChem.EmbedMultipleConfs(
                mol_3d, 
                numConfs=num_conformers, 
                randomSeed=42,
                pruneRmsThresh=0.5  # Prune similar conformers
            )
            
            if not conformer_ids:
                logger.warning(f"Failed to generate conformers for SMILES: {smiles}")
                return []
            
            # Optimize each conformer
            for conf_id in conformer_ids:
                AllChem.MMFFOptimizeMolecule(mol_3d, confId=conf_id)
            
            # Generate SDF for each conformer
            sdf_blocks = []
            for conf_id in conformer_ids:
                try:
                    sdf_block = Chem.MolToMolBlock(mol_3d, confId=conf_id)
                    sdf_blocks.append(sdf_block)
                except Exception as e:
                    logger.warning(f"Failed to generate SDF for conformer {conf_id}: {str(e)}")
                    continue
            
            return sdf_blocks
            
        except Exception as e:
            logger.error(f"Multiple conformer generation failed: {str(e)}")
            return []

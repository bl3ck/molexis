from flask import Flask, jsonify

app = Flask(__name__)

@app.route("/api/python")
def hello_world():
    return "<p>Hello, World!</p>"

@app.route("/api/substance/<smiles>")
def substance(smiles):
    return jsonify({"smiles": smiles})
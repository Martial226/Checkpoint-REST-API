const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const morgan = require("morgan");
const cors = require("cors");

// Charger les variables d'environnement depuis ./config/.env
dotenv.config({ path: "./config/.env" });

// Importer le modèle User
const User = require("./models/User");

// Initialiser l'application Express
const app = express();

// Middlewares globaux
app.use(express.json()); // Permet de parser le JSON du body
app.use(cors());         // Autorise les requêtes cross-origin (utile pour tests front)
app.use(morgan("dev"));  // Log des requêtes pour le debug

// ------------------------------
// Connexion à la base MongoDB
// ------------------------------
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log(" Connecté à MongoDB"))
  .catch((err) => {
    console.error(" Erreur de connexion à MongoDB :", err.message);
    process.exit(1);
  });

// ------------------------------
/**
 * ROUTES CRUD /users
 * GET    /users        -> Récupérer tous les utilisateurs
 * POST   /users        -> Créer un nouvel utilisateur
 * PUT    /users/:id    -> Mettre à jour un utilisateur par ID
 * DELETE /users/:id    -> Supprimer un utilisateur par ID
 */
// ------------------------------

// GET : Retourner tous les utilisateurs
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST : Ajouter un nouvel utilisateur
app.post("/users", async (req, res) => {
  try {
    const { name, email, age } = req.body;
    const newUser = await User.create({ name, email, age });
    res.status(201).json(newUser);
  } catch (err) {
    // 11000 signifie violation d'unicité (ex: email déjà pris)
    if (err.code === 11000) {
      return res.status(409).json({ message: "Cet email est déjà utilisé." });
    }
    res.status(400).json({ message: err.message });
  }
});

// PUT : Modifier un utilisateur par ID
app.put("/users/:id", async (req, res) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // renvoie l'objet mis à jour + revalide le schéma
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE : Supprimer un utilisateur par ID
app.delete("/users/:id", async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }
    res.json({ message: "Utilisateur supprimé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Route de santé 
app.get("/", (_req, res) => {
  res.json({ status: "OK", message: "API REST opérationnelle" });
});

// Lancer le serveur
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(` Serveur lancé sur le port ${PORT}`));
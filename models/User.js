// Définition du modèle User avec Mongoose

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Le nom est requis"],
      trim: true,
      minlength: [2, "Le nom doit contenir au moins 2 caractères"],
    },
    email: {
      type: String,
      required: [true, "L'email est requis"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/,
        "Veuillez fournir un email valide",
      ],
    },
    age: {
      type: Number,
      min: [0, "L'âge ne peut pas être négatif"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
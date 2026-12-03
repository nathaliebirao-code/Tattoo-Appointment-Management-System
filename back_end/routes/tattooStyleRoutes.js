import express from "express";
import {
  addTattooStyle,
  getTattooStyles,
  removeTattooStyle,
} from "../controllers/TattooStyleController.js";

const router = express.Router();

router.get("/", getTattooStyles);
router.post("/", addTattooStyle);
router.delete("/:name", removeTattooStyle);

export default router;

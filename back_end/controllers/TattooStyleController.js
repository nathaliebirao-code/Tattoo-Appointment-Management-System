import TattooStyleCatalog from "../models/TattooStyleCatalogModel.js";

const CATALOG_KEY = "tattoo-styles";
const DEFAULT_STYLES = ["Fine line", "Blackwork", "Traditional", "Japanese"];

async function getCatalog() {
  return TattooStyleCatalog.findOneAndUpdate(
    { key: CATALOG_KEY },
    { $setOnInsert: { styles: DEFAULT_STYLES } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

export const getTattooStyles = async (_req, res) => {
  try {
    const catalog = await getCatalog();
    res.status(200).json({ styles: catalog.styles });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addTattooStyle = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  if (!name || name.length > 60) {
    return res.status(400).json({ error: "Style name must be between 1 and 60 characters." });
  }

  try {
    const catalog = await getCatalog();
    if (catalog.styles.some((style) => style.toLowerCase() === name.toLowerCase())) {
      return res.status(409).json({ error: "That tattoo style already exists." });
    }

    catalog.styles.push(name);
    await catalog.save();
    res.status(201).json({ styles: catalog.styles });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const removeTattooStyle = async (req, res) => {
  const name = req.params.name.trim();
  if (!name) {
    return res.status(400).json({ error: "A style name is required." });
  }

  try {
    const catalog = await getCatalog();
    if (!catalog.styles.includes(name)) {
      return res.status(404).json({ error: "Tattoo style not found." });
    }

    catalog.styles = catalog.styles.filter((style) => style !== name);
    await catalog.save();
    res.status(200).json({ styles: catalog.styles });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

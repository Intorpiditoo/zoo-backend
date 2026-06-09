// ============================================================================
//  EnclosureController.js  —  Controller HTTP dei recinti
// ============================================================================
//  Identico per struttura ad AnimalController: legge la richiesta, chiama il
//  service, risponde. Zero logica di business qui dentro.
// ============================================================================

export default class EnclosureController {
  constructor(enclosureService) {
    this.enclosureService = enclosureService;
  }

  // GET /api/enclosures
  getAll = async (req, res) => {
    const enclosures = await this.enclosureService.getAll();
    res.status(200).json(enclosures);
  };

  // GET /api/enclosures/:id
  getById = async (req, res) => {
    const id = Number(req.params.id);
    const enclosure = await this.enclosureService.getById(id);
    res.status(200).json(enclosure);
  };

  // POST /api/enclosures
  create = async (req, res) => {
    const created = await this.enclosureService.create(req.body);
    res.status(201).json(created);
  };

  // PUT /api/enclosures/:id
  update = async (req, res) => {
    const id = Number(req.params.id);
    const updated = await this.enclosureService.update(id, req.body);
    res.status(200).json(updated);
  };

  // DELETE /api/enclosures/:id
  delete = async (req, res) => {
    const id = Number(req.params.id);
    await this.enclosureService.delete(id);
    res.status(204).send();
  };
}

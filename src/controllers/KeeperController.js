// ============================================================================
//  KeeperController.js  —  Il "traduttore" tra HTTP e logica di business
// ============================================================================

export default class KeeperController {
  constructor(keeperService) {
    this.keeperService = keeperService;
  }

  // GET /api/keepers
  getAll = async (req, res) => {
    const keepers = await this.keeperService.getAll();
    res.status(200).json(keepers);
  };

  // GET /api/keepers/:id
  getById = async (req, res) => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const keeper = await this.keeperService.getById(id);
    res.status(200).json(keeper);
  };

  // POST /api/keepers
  create = async (req, res) => {
    const created = await this.keeperService.create(req.body);
    res.status(201).json(created); // 201 = Created
  };

  // PUT /api/keepers/:id
  update = async (req, res) => {
    const id = Number(req.params.id);
    const updated = await this.keeperService.update(id, req.body);
    res.status(200).json(updated);
  };

  // DELETE /api/keepers/:id
  delete = async (req, res) => {
    const id = Number(req.params.id);
    await this.keeperService.delete(id);
    res.status(204).send(); // 204 = No Content
  };
}

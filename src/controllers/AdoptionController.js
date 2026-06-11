// ============================================================================
//  AdoptionController.js  —  Il "traduttore" tra HTTP e logica di business
// ============================================================================

export default class AdoptionController {
  constructor(adoptionService) {
    this.adoptionService = adoptionService;
  }

  // GET /api/adoptions
  getAll = async (req, res) => {
    const adoptions = await this.adoptionService.getAll();
    res.status(200).json(adoptions);
  };

  // GET /api/adoptions/:id
  getById = async (req, res) => {
    const id = Number(req.params.id); // i params sono stringhe: convertiamo
    const adoption = await this.adoptionService.getById(id);
    res.status(200).json(adoption);
  };

  // POST /api/adoptions
  create = async (req, res) => {
    const created = await this.adoptionService.create(req.body);
    res.status(201).json(created); // 201 = Created
  };
}

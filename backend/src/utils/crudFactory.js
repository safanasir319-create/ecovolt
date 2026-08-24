const asyncHandler = require("express-async-handler");
const AppError = require("./AppError");

/**
 * Generic ownership-scoped CRUD factory used by the Energy, Bill, and
 * Appliance controllers. Behavior:
 *  - A plain "user" only ever sees/modifies records they own.
 *  - An "admin" can see/modify any record system-wide.
 *  - Ownership is ALWAYS re-checked server-side against req.user, never
 *    trusted from the request body or URL - this is what stops a user
 *    from editing someone else's record by guessing/changing an :id.
 *
 * @param {import('mongoose').Model} Model
 * @param {object} options
 * @param {string} options.ownerField - schema field that stores the owning user's id
 * @param {string} options.resourceName - human name used in response payload keys, e.g. "record"
 * @param {string} options.listName - plural payload key, e.g. "records"
 * @param {(doc:any, req:any) => Promise<void>|void} [options.beforeCreate]
 * @param {string[]} [options.populate] - paths to populate on read
 */
function crudFactory(Model, { ownerField, resourceName, listName, beforeCreate, populate = [] }) {
  const scopeQuery = (req) => {
    if (req.user.role === "admin") return {};
    return { [ownerField]: req.user._id };
  };

  const applyPopulate = (query) => {
    populate.forEach((p) => query.populate(p));
    return query;
  };

  const list = asyncHandler(async (req, res) => {
    const query = Model.find(scopeQuery(req)).sort({ createdAt: -1 });
    applyPopulate(query);
    const docs = await query;
    res.json({ success: true, [listName]: docs });
  });

  const getOne = asyncHandler(async (req, res) => {
    const query = Model.findOne({ _id: req.params.id, ...scopeQuery(req) });
    applyPopulate(query);
    const doc = await query;
    if (!doc) throw new AppError(`${resourceName} not found`, 404);
    res.json({ success: true, [resourceName]: doc });
  });

  const create = asyncHandler(async (req, res) => {
    const payload = { ...req.body, [ownerField]: req.user._id };
    if (beforeCreate) await beforeCreate(payload, req);
    const doc = await Model.create(payload);
    res.status(201).json({ success: true, [resourceName]: doc });
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findOne({ _id: req.params.id, ...scopeQuery(req) });
    if (!doc) throw new AppError(`${resourceName} not found`, 404);

    // Never allow the owner reference or _id to be reassigned via the body.
    const body = { ...req.body };
    delete body[ownerField];
    delete body._id;

    Object.assign(doc, body);
    await doc.save();
    res.json({ success: true, [resourceName]: doc });
  });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findOneAndDelete({ _id: req.params.id, ...scopeQuery(req) });
    if (!doc) throw new AppError(`${resourceName} not found`, 404);
    res.json({ success: true, message: `${resourceName} deleted` });
  });

  return { list, getOne, create, update, remove };
}

module.exports = crudFactory;

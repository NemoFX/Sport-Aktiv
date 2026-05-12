"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const settings_1 = require("../controllers/settings");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', settings_1.getSettings);
router.post('/', auth_1.authenticate, auth_1.isAdmin, settings_1.updateSettings);
exports.default = router;

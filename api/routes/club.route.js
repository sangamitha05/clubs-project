import express from "express";
import { joinClub, approveMember } from "../controllers/club.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/:id/join", verifyToken, joinClub);
router.patch("/:id/approve", verifyToken, approveMember);

export default router;

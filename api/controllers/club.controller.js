import prisma from "../db/prisma.js";
import createError from "../utils/createError.js";

export const joinClub = async (req, res, next) => {
    const clubId = parseInt(req.params.id);
    const userId = req.user.id;

    try {
        // Check if club exists
        const club = await prisma.club.findUnique({
            where: { id: clubId },
        });

        if (!club) return next(createError(404, "Club not found"));

        // Check if user is already a member
        const existingMember = await prisma.clubMember.findFirst({
            where: {
                clubId,
                userId,
            },
        });

        if (existingMember) {
            return next(createError(400, "You have already sent a request or are a member"));
        }

        const newMember = await prisma.clubMember.create({
            data: {
                clubId,
                userId,
                role: "MEMBER",
                status: "PENDING",
            },
        });

        res.status(201).json({ message: "Join request sent successfully", data: newMember });
    } catch (err) {
        next(createError(500, "Something went wrong"));
    }
};

export const approveMember = async (req, res, next) => {
    const clubId = parseInt(req.params.id);
    const { memberId, status } = req.body; // status: APPROVED or REJECTED

    try {
        // Check if the requester is the club leader or an admin
        const club = await prisma.club.findUnique({
            where: { id: clubId },
        });

        if (!club) return next(createError(404, "Club not found"));

        if (club.createdBy !== req.user.id && req.user.role !== "ADMIN") {
            return next(createError(403, "Only the club leader can approve members"));
        }

        if (!["APPROVED", "REJECTED"].includes(status)) {
            return next(createError(400, "Invalid status. Use APPROVED or REJECTED"));
        }

        const updatedMember = await prisma.clubMember.update({
            where: { id: memberId },
            data: { status },
        });

        res.status(200).json({ message: `Member ${status.toLowerCase()} successfully`, data: updatedMember });
    } catch (err) {
        if (err.code === "P2025") {
            return next(createError(404, "Membership record not found"));
        }
        next(createError(500, "Something went wrong"));
    }
};

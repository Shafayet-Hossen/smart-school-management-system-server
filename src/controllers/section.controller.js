import { createSection, getSectionsByClass } from "../services/sectionService.js";

export const createSectionController = async (req, res) => {
    try {
        const { classId } = req.params;

        const section = await createSection(
            req.auth,
            classId,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Section created successfully.",
            data: section,
        });
    } catch (error) {
        console.error("Create section error:", error);

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message:
                    "A section with this name already exists in this class.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create section.",
        });
    }
};

export const getSectionsByClassController = async (req, res) => {
    try {
        const { class_code } = req.params;

        const sections = await getSectionsByClass(
            req.auth,
            class_code
        );

        return res.status(200).json({
            success: true,
            data: sections,
        });
    } catch (error) {
        console.error("Get sections error:", error);

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to fetch sections.",
        });
    }
};

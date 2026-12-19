
const Department = require("../models/Department");
const Doctor = require("../models/Doctor");

// Get all active departments
const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find({
      isActive: true,
    }).sort({ name: 1 });

    res.status(200).json(departments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch departments",
      error: error.message,
    });
  }
};

// Create department
const createDepartment = async (req, res) => {
  try {
    const { name, description, icon } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Department name is required",
      });
    }

    const existingDepartment = await Department.findOne({
      name: name.trim(),
    });

    if (existingDepartment) {
      return res.status(400).json({
        message: "Department already exists",
      });
    }

    const department = await Department.create({
      name: name.trim(),
      description: description || "",
      icon: icon || "🩺",
    });

    res.status(201).json({
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create department",
      error: error.message,
    });
  }
};

// Update department
const updateDepartment = async (req, res) => {
  try {
    const { name, description, icon } = req.body;

    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          message: "Department name cannot be empty",
        });
      }

      const existingDepartment = await Department.findOne({
        name: name.trim(),
        _id: { $ne: department._id },
      });

      if (existingDepartment) {
        return res.status(400).json({
          message: "Another department already uses this name",
        });
      }

      department.name = name.trim();
    }

    if (description !== undefined) {
      department.description = description;
    }

    if (icon !== undefined) {
      department.icon = icon || "🩺";
    }

    await department.save();

    res.status(200).json({
      message: "Department updated successfully",
      department,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update department",
      error: error.message,
    });
  }
};

// Delete department
const deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    const doctorCount = await Doctor.countDocuments({
      department: department._id,
    });

    if (doctorCount > 0) {
      return res.status(400).json({
        message: "Cannot delete department because doctors are assigned to it",
      });
    }

    await Department.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Department deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete department",
      error: error.message,
    });
  }
};

module.exports = {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};

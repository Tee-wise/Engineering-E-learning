const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const db = require("./database");
require("dotenv").config();
const session = require("express-session");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = 4000;

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET is missing from the .env file.");
}

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 2 * 60 * 60 * 1000,
    },
  })
);

const uploadDir = path.join(__dirname, "uploads");


fs.mkdirSync(uploadDir, { recursive: true });

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
      ) {
        return callback(null, true);
      }

      callback(new Error("Origin not allowed."));
    },
    credentials: true,
  })
);
app.use(express.json());

// Make uploaded PDFs accessible by URL
app.use("/uploads", express.static(uploadDir));

// Configure where uploaded files are stored
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const courseId = req.params.courseId;
    const filename = `${courseId}-${randomUUID()}.pdf`;

    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const isPdf =
      file.mimetype === "application/pdf" &&
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (!isPdf) {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  },
});

// Test the backend
app.get("/", (req, res) => {
  res.send("CampusLearn backend is running!");
});


// Check whether a user is an authenticated administrator
function requireAdmin(req, res, next) {
  if (!req.session.adminId) {
    return res.status(401).json({
      message: "Please log in as an administrator.",
    });
  }

  next();
}

// Administrator login
app.post("/api/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !username.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Username and password are required.",
      });
    }

    const admin = db.prepare(`
      SELECT id, username, password_hash
      FROM admins
      WHERE username = ?
    `).get(username.trim());

    if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).json({
          message: "Could not create login session.",
        });
      }

      req.session.adminId = admin.id;
      req.session.adminUsername = admin.username;

      req.session.save((error) => {
        if (error) {
          return res.status(500).json({
            message: "Could not save login session.",
          });
        }

        res.json({
          message: "Login successful.",
          admin: {
            username: admin.username,
          },
        });
      });
    });
  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      message: "Could not log in.",
    });
  }
});

// Check administrator login status
app.get("/api/admin/me", (req, res) => {
  if (!req.session.adminId) {
    return res.status(401).json({
      message: "Not logged in.",
    });
  }

  res.json({
    admin: {
      username: req.session.adminUsername,
    },
  });
});

// Administrator logout
app.post("/api/admin/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: "Could not log out.",
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      message: "Logged out successfully.",
    });
  });
});

// Upload a PDF for a course
app.post(
  "/api/courses/:courseId/materials",
  requireAdmin,
  (req, res, next) => {
    const courseId = req.params.courseId;

    if (!/^[a-zA-Z0-9_-]+$/.test(courseId)) {
      return res.status(400).json({
        message: "Invalid course ID.",
      });
    }

    next();
  },
  upload.single("pdf"),
  (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a PDF file.",
      });
    }

    // Verify that the file actually begins with the PDF signature
    const fileBuffer = Buffer.alloc(5);

    let fd;

    try {
      fd = fs.openSync(req.file.path, "r");
      fs.readSync(fd, fileBuffer, 0, 5, 0);
    } catch (error) {
      return next(error);
    } finally {
      if (fd !== undefined) {
        fs.closeSync(fd);
      }
    }

    if (fileBuffer.toString() !== "%PDF-") {
      fs.unlinkSync(req.file.path);

      return res.status(400).json({
        message: "The selected file is not a valid PDF.",
      });
    }

    // Save uploaded PDF information in the database
try {
  const saveMaterial = db.prepare(`
    INSERT INTO materials (
      course_id,
      filename,
      original_name
    )
    VALUES (?, ?, ?)
  `);

  saveMaterial.run(
    req.params.courseId,
    req.file.filename,
    req.file.originalname
  );

  res.status(201).json({
    message: "PDF uploaded successfully.",
    material: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      courseId: req.params.courseId,
    },
  });
} catch (error) {
  // Remove the uploaded file if saving its details fails
  if (fs.existsSync(req.file.path)) {
    fs.unlinkSync(req.file.path);
  }

  console.error("Could not save PDF information:", error);

  res.status(500).json({
    message: "PDF uploaded, but its information could not be saved.",
  });
}
  }
);

// List PDFs uploaded for a course
app.get("/api/courses/:courseId/materials", (req, res) => {
  const courseId = req.params.courseId;

  if (!/^[a-zA-Z0-9_-]+$/.test(courseId)) {
    return res.status(400).json({
      message: "Invalid course ID.",
    });
  }

  try {
    const getMaterials = db.prepare(`
      SELECT
        course_id AS courseId,
        filename,
        original_name AS originalName,
        uploaded_at AS uploadedAt
      FROM materials
      WHERE course_id = ?
      ORDER BY uploaded_at DESC, id DESC
    `);

    const materials = getMaterials.all(courseId).map((material) => ({
      ...material,
      url: `/uploads/${material.filename}`,
    }));

    res.json(materials);
  } catch (error) {
    console.error("Could not load materials:", error);

    res.status(500).json({
      message: "Could not read course materials from the database.",
    });
  }
} 
);

//Handle delete PDF for a course

app.delete(
  "/api/courses/:courseId/materials/:filename",
  requireAdmin,
  (req, res) => {
    const { courseId, filename } = req.params;

    if (
      !/^[a-zA-Z0-9_-]+$/.test(courseId) ||
      path.basename(filename) !== filename ||
      !filename.startsWith(`${courseId}-`) ||
      !filename.endsWith(".pdf")
    ) {
      return res.status(400).json({
        message: "Invalid course ID or PDF filename.",
      });
      }

    try {
      // Check that this PDF belongs to the requested course
      const findMaterial = db.prepare(`
        SELECT filename
        FROM materials
        WHERE course_id = ? AND filename = ?
      `);

      const material = findMaterial.get(courseId, filename);

      if (!material) {
        return res.status(404).json({
          message: "PDF not found in the database.",
        });
      }

      const filePath = path.join(uploadDir, filename);

      // Remove the PDF file first
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          message: "The PDF file is missing from storage.",
        });
      }

      fs.unlinkSync(filePath);

      // Remove its database record
      const deleteMaterial = db.prepare(`
        DELETE FROM materials
        WHERE course_id = ? AND filename = ?
      `);

      deleteMaterial.run(courseId, filename);

      return res.json({
        message: "PDF and database record deleted successfully.",
      });
    } catch (error) {
      console.error("Could not delete PDF:", error);

      return res.status(500).json({
        message: "Could not delete the PDF.",
      });
    }
  }
);

// Handle upload errors
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    return res.status(status).json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "PDF must not exceed 20 MB."
          : error.message,
    });
  }

  if (error) {
    return res.status(400).json({
      message: error.message || "Something went wrong.",
    });
  }

  next();
});

app.listen(PORT, () => {
  console.log(
    `CampusLearn server running at http://localhost:${PORT}`
  );
});

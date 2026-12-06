import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, FileText, Upload } from "lucide-react";
import { coursesByLevel } from "../data/courses";
import { useAppContext } from "../context/AppContext";

const API_URL = "http://localhost:4000";

export default function CoursePage() {
  const { level, courseId } = useParams();
  const { admin, adminLoading } = useAppContext();

  const courses = coursesByLevel[level] || [];
  const course = courses.find(
    (item) => String(item.id) === courseId
  );

  const [materials, setMaterials] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    async function fetchMaterials() {
      setLoading(true);

      try {
        const response = await fetch(
          `${API_URL}/api/courses/${courseId}/materials`
        );

        if (!response.ok) {
          throw new Error("Could not load materials.");
        }

        const data = await response.json();
        setMaterials(data);
      } catch (error) {
        setMessage(
          "Could not connect to the backend. Check that your server is running."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMaterials();
  }, [courseId]);

  async function handleUpload(event) {
    event.preventDefault();

    if (!selectedFile) {
      setMessage("Please select a PDF file first.");
      return;
    }

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (selectedFile.size > 20 * 1024 * 1024) {
      setMessage("The PDF must not exceed 20 MB.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("pdf", selectedFile);

      const response = await fetch(
        `${API_URL}/api/courses/${courseId}/materials`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Upload failed.");
      }

      setMaterials((previous) => [
        ...previous,
        result.material,
      ]);

      setSelectedFile(null);
      event.target.reset();

      setMessage("PDF uploaded successfully!");
    } catch (error) {
      setMessage(error.message || "Could not upload the PDF.");
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(material) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${material.originalName || material.filename}"?`
  );

  if (!confirmed) return;

  setMessage("");

  try {
    const response = await fetch(
      `${API_URL}/api/courses/${courseId}/materials/${encodeURIComponent(material.filename)}`,
      {
        method: "DELETE",
        credentials: "include",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not delete PDF.");
    }

    setMaterials((previous) =>
      previous.filter(
        (item) => item.filename !== material.filename
      )
    );

    setMessage("PDF deleted successfully!");
  } catch (error) {
    setMessage(error.message || "Could not delete PDF.");
  }
}

  if (!course) {
    return (
      <div className="level-page">
        <h1>Course not found</h1>
        <Link to={`/courses/${level}`}>
          Back to courses
        </Link>
      </div>
    );
  }

  return (
    <div className="level-page">
      <Link to={`/courses/${level}`} className="back-link">
        <ArrowLeft size={16} />
        Back to courses
      </Link>

      <h1>{course.code}</h1>
      <p>{course.title}</p>

      <section className="course-materials">
        <BookOpen size={32} />
        <h2>Learning Materials</h2>
        <p>Upload and access lecture notes for this course.</p>

        {!adminLoading && admin && (
          <form onSubmit={handleUpload}>
            <label htmlFor="pdf-upload">
              Select a PDF (maximum 20 MB)
            </label>

            <input
              id="pdf-upload"
              type="file"
              accept=".pdf,application/pdf"
              onChange={(event) =>
                setSelectedFile(event.target.files[0] || null)
              }
            />

            {selectedFile && (
              <p>Selected: {selectedFile.name}</p>
            )}

            <button type="submit" disabled={uploading}>
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload PDF"}
            </button>
          </form>
        )}

        {!adminLoading && !admin && (
          <p>Browse and download your available learning materials.</p>
        )}

        {message && <p role="status">{message}</p>}

        <h3>Available PDFs</h3>

        {loading ? (
          <p>Loading materials...</p>
        ) : materials.length === 0 ? (
          <p>No PDF materials uploaded yet.</p>
        ) : (
          <div className="course-list">
            {materials.map((material) => (
              <div
                className="subject-card"
                key={material.filename}
              >
                <FileText size={22} />

                <span>{material.originalName || material.filename}</span>

                <a
                  href={`${API_URL}${material.url}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open / Download
                </a>

                {!adminLoading && admin && (
                  <button
                    type="button"
                    onClick={() => handleDelete(material)}
                  >
                    Delete PDF
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
